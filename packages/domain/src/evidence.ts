// Append-only evidence log: each entry is sealed with SHA-256 over its content and the previous seal.
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';
import type { CasePackField, EvidenceChainCheck, EvidenceItem } from './evidence-types.js';

export const sha256Hex = (message: string): string => bytesToHex(sha256(utf8ToBytes(message)));

export const GENESIS_HASH = '0'.repeat(64);

function computeChainLinkHash(params: {
  id: string;
  index: number;
  category: string;
  capturedAt: string;
  contentHash: string;
  prevHash: string;
  correctionOf?: string;
}): string {
  const canonical = JSON.stringify({
    id: params.id,
    index: params.index,
    category: params.category,
    capturedAt: params.capturedAt,
    contentHash: params.contentHash,
    prevHash: params.prevHash,
    correctionOf: params.correctionOf ?? null,
  });
  return sha256Hex(canonical);
}

/**
 * Append a new sealed evidence item to the immutable hash chain.
 */
export function appendEvidenceItem(
  chain: EvidenceItem[],
  input: {
    id: string;
    title: string;
    category: EvidenceItem['category'];
    capturedAt: string;
    period?: string;
    summary: string;
    payload: string;
    correctionOf?: string;
  },
): EvidenceItem[] {
  const index = chain.length;
  const prevHash = index === 0 ? GENESIS_HASH : chain[index - 1]!.hash;
  const contentHash = sha256Hex(`${input.title}|${input.summary}|${input.payload}`);
  const hash = computeChainLinkHash({
    id: input.id,
    index,
    category: input.category,
    capturedAt: input.capturedAt,
    contentHash,
    prevHash,
    correctionOf: input.correctionOf,
  });

  const item: EvidenceItem = {
    id: input.id,
    index,
    title: input.title,
    category: input.category,
    capturedAt: input.capturedAt,
    period: input.period,
    summary: input.summary,
    payload: input.payload,
    status: 'sealed',
    correctionOf: input.correctionOf,
    contentHash,
    prevHash,
    hash,
  };

  return [...chain, item];
}

/**
 * Tombstone deletion (DEC-26): erases sensitive content payload while preserving
 * contentHash and prevHash -> hash linkage so the rest of the chain remains valid.
 */
export function tombstoneEvidenceItem(chain: EvidenceItem[], itemId: string): EvidenceItem[] {
  return chain.map((item) => {
    if (item.id !== itemId) return item;
    return {
      ...item,
      payload: '',
      summary: '[Nội dung đã xóa an toàn — giữ nguyên dấu niêm phong chuỗi]',
      status: 'tombstoned',
    };
  });
}

/**
 * Verify full SHA-256 hash chain integrity and detect tampering at the exact broken index.
 */
export function verifyEvidenceChain(chain: EvidenceItem[]): EvidenceChainCheck {
  let tombstonedCount = 0;
  for (let i = 0; i < chain.length; i++) {
    const item = chain[i]!; // i is within bounds
    const expectedPrev = i === 0 ? GENESIS_HASH : chain[i - 1]!.hash;

    if (item.index !== i || item.prevHash !== expectedPrev) {
      return {
        valid: false,
        brokenAtIndex: i,
        checkedCount: i + 1,
        tombstonedCount,
        message: `Phát hiện đứt liên kết chuỗi tại mục #${i + 1} (${item.title}).`,
      };
    }

    if (item.status === 'tombstoned') {
      tombstonedCount++;
    } else {
      const recomputedContentHash = sha256Hex(`${item.title}|${item.summary}|${item.payload}`);
      if (recomputedContentHash !== item.contentHash) {
        return {
          valid: false,
          brokenAtIndex: i,
          checkedCount: i + 1,
          tombstonedCount,
          message: `Nội dung mục #${i + 1} (${item.title}) đã bị sửa đổi so với mã niêm phong ban đầu.`,
        };
      }
    }

    const recomputedLinkHash = computeChainLinkHash({
      id: item.id,
      index: item.index,
      category: item.category,
      capturedAt: item.capturedAt,
      contentHash: item.contentHash,
      prevHash: item.prevHash,
      correctionOf: item.correctionOf,
    });

    if (recomputedLinkHash !== item.hash) {
      return {
        valid: false,
        brokenAtIndex: i,
        checkedCount: i + 1,
        tombstonedCount,
        message: `Mã băm niêm phong không khớp tại mục #${i + 1} (${item.title}).`,
      };
    }
  }

  return {
    valid: true,
    brokenAtIndex: null,
    checkedCount: chain.length,
    tombstonedCount,
    message:
      chain.length === 0
        ? 'Chưa có bằng chứng trong chuỗi.'
        : `Chuỗi ${chain.length} bằng chứng hợp lệ (${tombstonedCount} mục đã xóa nội dung kiểu bia mộ).`,
  };
}

/**
 * Selective Disclosure Case Pack builder: creates per-field SHA-256 commitments
 * and an aggregate Case Pack hash so Specialists can verify integrity without seeing redacted values.
 */
export function buildSelectiveDisclosurePack(
  rawFields: {
    key: string;
    label: string;
    value: string;
    redactedValue: string;
    included: boolean;
    redacted: boolean;
  }[],
): { fields: CasePackField[]; casePackHash: string } {
  const fields: CasePackField[] = rawFields.map((f) => {
    const salt = `mg-commit:${f.key}`;
    const commitmentHash = sha256Hex(`${salt}|${f.value}`).slice(0, 16);
    return { ...f, commitmentHash };
  });

  const includedCommitments = fields
    .filter((f) => f.included)
    .map((f) => `${f.key}:${f.redacted ? 'R' : 'V'}:${f.commitmentHash}`)
    .join('|');

  const casePackHash = sha256Hex(includedCommitments || 'empty').slice(0, 24);
  return { fields, casePackHash };
}
