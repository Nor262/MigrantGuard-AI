import { createHash } from 'node:crypto';
import * as fc from 'fast-check';
import { expect, test } from 'vitest';
import { appendEvidenceItem, sha256Hex, tombstoneEvidenceItem, verifyEvidenceChain } from './evidence.js';
import type { EvidenceItem } from './evidence-types.js';

const build = (payloads: string[]) =>
  payloads.reduce<EvidenceItem[]>(
    (chain, payload, i) =>
      appendEvidenceItem(chain, {
        id: `ev-${i}`,
        title: `Mục ${i}`,
        category: 'payslip',
        capturedAt: '2026-01-01T00:00:00Z',
        summary: 's',
        payload,
      }),
    [],
  );

test('sha256Hex matches the platform implementation', () => {
  fc.assert(
    fc.property(fc.string({ unit: 'grapheme' }), (s) => {
      expect(sha256Hex(s)).toBe(createHash('sha256').update(s, 'utf8').digest('hex'));
    }),
  );
});

test('any chain verifies, survives tombstoning, and breaks exactly where it is tampered', () => {
  fc.assert(
    fc.property(fc.array(fc.string(), { minLength: 1, maxLength: 6 }), fc.nat(), (payloads, pick) => {
      const chain = build(payloads);
      const i = pick % chain.length;
      expect(verifyEvidenceChain(chain).valid).toBe(true);
      expect(verifyEvidenceChain(tombstoneEvidenceItem(chain, `ev-${i}`)).valid).toBe(true);
      const tampered = chain.map((e, k) => (k === i ? { ...e, payload: `${e.payload}!` } : e));
      expect(verifyEvidenceChain(tampered).brokenAtIndex).toBe(i);
    }),
  );
});
