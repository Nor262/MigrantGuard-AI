import crypto from 'node:crypto';
import { sanitizePlainText } from '../security';
import { detectPromptInjection, redactPiiBeforeLlm } from './guardrails';

export const MAX_ATTACHMENTS_PER_MESSAGE = 3;
export const MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024; // 8 MB per file
export const MAX_TOTAL_ATTACHMENT_BYTES = 16 * 1024 * 1024; // 16 MB total
export const MAX_TEXT_ATTACHMENT_CHARS = 24_000;

export type SupportedAttachmentMime =
  | 'image/jpeg'
  | 'image/png'
  | 'image/webp'
  | 'application/pdf'
  | 'text/plain'
  | 'text/markdown'
  | 'text/csv';

export const ALLOWED_ATTACHMENT_MIMES: ReadonlySet<string> = new Set<SupportedAttachmentMime>([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'text/plain',
  'text/markdown',
  'text/csv',
]);

export interface RawAttachmentInput {
  name?: unknown;
  mimeType?: unknown;
  dataBase64?: unknown;
}

export interface PreparedAttachment {
  name: string;
  mimeType: SupportedAttachmentMime;
  kind: 'image' | 'pdf' | 'text';
  byteSize: number;
  sha256: string;
  /** Clean base64 payload (without data: prefix) for multimodal Gemini image/document parts. */
  base64Data?: string;
  /** Redacted plain text extracted from UTF-8 text/markdown/csv attachments. */
  extractedText?: string;
  piiRedactedCount: number;
}

export interface AttachmentValidationResult {
  ok: boolean;
  attachments: PreparedAttachment[];
  error?: string;
  blockedInjection?: boolean;
  totalBytes: number;
}

function stripDataUrlPrefix(raw: string): string {
  const trimmed = raw.trim();
  const commaIdx = trimmed.indexOf(',');
  if (trimmed.startsWith('data:') && commaIdx !== -1) {
    return trimmed.slice(commaIdx + 1).replace(/\s+/g, '');
  }
  return trimmed.replace(/\s+/g, '');
}

/**
 * Defense-in-depth magic-byte verification.
 * Never trusts client-supplied MIME headers or filename extensions alone.
 */
export function verifyMagicBytes(buf: Buffer, mimeType: SupportedAttachmentMime): boolean {
  if (buf.length === 0) return false;

  if (mimeType === 'image/jpeg') {
    return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }

  if (mimeType === 'image/png') {
    return (
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }

  if (mimeType === 'image/webp') {
    return (
      buf.length >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }

  if (mimeType === 'application/pdf') {
    // Allow optional UTF-8 BOM or leading whitespace before %PDF-
    const head = buf.subarray(0, Math.min(buf.length, 64)).toString('ascii');
    return head.includes('%PDF-');
  }

  // text/plain, text/markdown, text/csv: disallow binary NUL bytes
  for (let i = 0; i < Math.min(buf.length, 4096); i++) {
    if (buf[i] === 0x00) return false;
  }
  return true;
}

/**
 * Validate, magic-byte check, fingerprint (SHA-256), and prepare ephemeral attachments
 * for multimodal OCR & contract analysis.
 * Zero files are ever written to disk (strict Z0 ephemeral processing).
 */
export function validateAndPrepareAttachments(raw: unknown): AttachmentValidationResult {
  if (raw === undefined || raw === null) {
    return { ok: true, attachments: [], totalBytes: 0 };
  }
  if (!Array.isArray(raw)) {
    return { ok: false, attachments: [], totalBytes: 0, error: 'Invalid attachments payload.' };
  }
  if (raw.length > MAX_ATTACHMENTS_PER_MESSAGE) {
    return {
      ok: false,
      attachments: [],
      totalBytes: 0,
      error: `Tối đa ${MAX_ATTACHMENTS_PER_MESSAGE} tệp đính kèm mỗi lượt hỏi.`,
    };
  }

  const prepared: PreparedAttachment[] = [];
  let totalBytes = 0;

  for (const item of raw as RawAttachmentInput[]) {
    if (!item || typeof item !== 'object') {
      return { ok: false, attachments: [], totalBytes: 0, error: 'Tệp đính kèm không hợp lệ.' };
    }

    const mimeRaw = String(item.mimeType ?? '').trim().toLowerCase();
    if (!ALLOWED_ATTACHMENT_MIMES.has(mimeRaw)) {
