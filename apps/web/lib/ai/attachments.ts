import crypto from 'node:crypto';
import { sanitizePlainText } from '../security';
import { detectPromptInjection, redactPiiBeforeLlm } from './guardrails';

export const MAX_ATTACHMENTS_PER_MESSAGE = 3;
export const MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024; // 8 MB per file
export const MAX_TOTAL_ATTACHMENT_BYTES = 16 * 1024 * 1024; // 16 MB total
export const MAX_TEXT_ATTACHMENT_CHARS = 24_000;

export type SupportedAttachmentMime =
  'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf' | 'text/plain' | 'text/markdown' | 'text/csv';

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
  /** A picture or PDF, held only until the local reader has turned it into text. */
  base64Data?: string;
  /** The text that may go to the model: from a text file, or read off a picture or PDF. */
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
 * for contract analysis.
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

    const mimeRaw = String(item.mimeType ?? '')
      .trim()
      .toLowerCase();
    if (!ALLOWED_ATTACHMENT_MIMES.has(mimeRaw)) {
      return {
        ok: false,
        attachments: [],
        totalBytes: 0,
        error: `Định dạng tệp không được hỗ trợ (${mimeRaw || 'unknown'}). Chỉ hỗ trợ ảnh JPG/PNG/WebP, PDF và TXT/MD/CSV.`,
      };
    }
    const mimeType = mimeRaw as SupportedAttachmentMime;

    const cleanName = sanitizePlainText(String(item.name ?? 'document'), 120) || 'document';
    const rawB64 = typeof item.dataBase64 === 'string' ? stripDataUrlPrefix(item.dataBase64) : '';
    if (!rawB64) {
      return {
        ok: false,
        attachments: [],
        totalBytes: 0,
        error: `Tệp "${cleanName}" rỗng hoặc thiếu dữ liệu.`,
      };
    }

    // Fast pre-decode base64 size cap (~1.37x raw size)
    if (rawB64.length > Math.ceil((MAX_ATTACHMENT_BYTES * 4) / 3) + 64) {
      return {
        ok: false,
        attachments: [],
        totalBytes: 0,
        error: `Tệp "${cleanName}" vượt quá giới hạn 8 MB.`,
      };
    }

    if (!/^[A-Za-z0-9+/=]+$/.test(rawB64)) {
      return {
        ok: false,
        attachments: [],
        totalBytes: 0,
        error: `Dữ liệu mã hóa tệp "${cleanName}" không hợp lệ.`,
      };
    }

    const buf = Buffer.from(rawB64, 'base64');
    if (buf.length === 0 || buf.length > MAX_ATTACHMENT_BYTES) {
      return {
        ok: false,
        attachments: [],
        totalBytes: 0,
        error: `Tệp "${cleanName}" vượt quá giới hạn 8 MB hoặc rỗng.`,
      };
    }

    totalBytes += buf.length;
    if (totalBytes > MAX_TOTAL_ATTACHMENT_BYTES) {
      return {
        ok: false,
        attachments: [],
        totalBytes: 0,
        error: 'Tổng dung lượng các tệp đính kèm vượt quá 16 MB.',
      };
    }

    if (!verifyMagicBytes(buf, mimeType)) {
      return {
        ok: false,
        attachments: [],
        totalBytes: 0,
        error: `Nội dung tệp "${cleanName}" không khớp định dạng ${mimeType}.`,
      };
    }

    const sha256 = `sha256:${crypto.createHash('sha256').update(buf).digest('hex')}`;

    if (mimeType === 'text/plain' || mimeType === 'text/markdown' || mimeType === 'text/csv') {
      const rawText = buf.toString('utf8').slice(0, MAX_TEXT_ATTACHMENT_CHARS);
      const inj = detectPromptInjection(rawText);
      if (inj.flagged) {
        return {
          ok: false,
          attachments: [],
          totalBytes: 0,
          blockedInjection: true,
          error: 'Phát hiện chỉ thị hệ thống bất thường bên trong tệp văn bản đính kèm.',
        };
      }
      const pii = redactPiiBeforeLlm(rawText);
      prepared.push({
        name: cleanName,
        mimeType,
        kind: 'text',
        byteSize: buf.length,
        sha256,
        extractedText: pii.redactedText,
        piiRedactedCount: pii.redactedCategories.length,
      });
    } else if (mimeType === 'application/pdf') {
      prepared.push({
        name: cleanName,
        mimeType,
        kind: 'pdf',
        byteSize: buf.length,
        sha256,
        base64Data: buf.toString('base64'),
        piiRedactedCount: 0,
      });
    } else {
      prepared.push({
        name: cleanName,
        mimeType,
        kind: 'image',
        byteSize: buf.length,
        sha256,
        base64Data: buf.toString('base64'),
        piiRedactedCount: 0,
      });
    }
  }

  return { ok: true, attachments: prepared, totalBytes };
}

/**
 * Turns pictures and PDFs into masked text with the local reader (ml/serve.py), so the originals
 * never reach the model provider. Returns why it could not, and then nothing may be sent.
 */
export async function readScans(attachments: PreparedAttachment[]): Promise<string | null> {
  const base = process.env.AI_SEARCH_URL;
  for (const file of attachments) {
    if (!file.base64Data) continue;
    const failed = `Chưa đọc được tệp "${file.name}" trên máy chủ. Hãy dán nội dung dạng chữ.`;
    if (!base) return failed;
    try {
      const res = await fetch(`${base}/read`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ image: file.base64Data }),
        signal: AbortSignal.timeout(90_000),
      });
      const text = res.ok ? ((await res.json()) as { text?: unknown }).text : null;
      if (typeof text !== 'string' || !text.trim()) return failed;
      if (detectPromptInjection(text).flagged)
        return 'Phát hiện chỉ thị hệ thống bất thường bên trong tệp đính kèm.';
      file.extractedText = text.slice(0, MAX_TEXT_ATTACHMENT_CHARS);
    } catch {
      return failed;
    } finally {
      delete file.base64Data;
    }
  }
  return null;
}
