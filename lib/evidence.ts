import type {
  CasePackField,
  EvidenceChainCheck,
  EvidenceItem,
} from './types';

/**
 * Pure TypeScript FIPS 180-4 SHA-256 implementation (synchronous, zero external dependencies).
 * Produces identical hex digests in browser (offline Z0) and Node.js (server / unit tests).
 */
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

export function sha256Hex(message: string): string {
  const bytes = new TextEncoder().encode(message);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;

  const view = new DataView(buf.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((v) => v.toString(16).padStart(8, '0'))
    .join('');
}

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
  }
): EvidenceItem[] {
  const index = chain.length;
  const prevHash = index === 0 ? GENESIS_HASH : chain[index - 1].hash;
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
export function tombstoneEvidenceItem(
  chain: EvidenceItem[],
  itemId: string
): EvidenceItem[] {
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
    const item = chain[i];
    const expectedPrev = i === 0 ? GENESIS_HASH : chain[i - 1].hash;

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
      const recomputedContentHash = sha256Hex(
        `${item.title}|${item.summary}|${item.payload}`
      );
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
  }[]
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
