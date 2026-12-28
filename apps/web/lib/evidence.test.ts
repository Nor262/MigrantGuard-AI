import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendEvidenceItem,
  buildSelectiveDisclosurePack,
  tombstoneEvidenceItem,
  verifyEvidenceChain,
} from '@migrantguard/domain';
import { createInitialEvidenceChain } from './seed-data';

test('SHA-256 evidence hash chain verifies validly', () => {
  const chain = createInitialEvidenceChain();
  const check = verifyEvidenceChain(chain);
  assert.equal(check.valid, true);
  assert.equal(check.brokenAtIndex, null);
  assert.equal(check.checkedCount, 3);
});

test('tampering payload is detected at the exact broken index', () => {
  const chain = createInitialEvidenceChain();
  const tampered = chain.map((item, idx) => (idx === 1 ? { ...item, payload: 'altered-by-attacker' } : item));
  const check = verifyEvidenceChain(tampered);
  assert.equal(check.valid, false);
  assert.equal(check.brokenAtIndex, 1);
});

test('DEC-26 tombstone erasure wipes payload without breaking chain integrity', () => {
  const chain = createInitialEvidenceChain();
  const tombstoned = tombstoneEvidenceItem(chain, 'ev-02');
  assert.equal(tombstoned[1].payload, '');
  assert.equal(tombstoned[1].status, 'tombstoned');

  const check = verifyEvidenceChain(tombstoned);
  assert.equal(check.valid, true);
  assert.equal(check.tombstonedCount, 1);

  const extended = appendEvidenceItem(tombstoned, {
    id: 'ev-04',
    title: 'Đính chính bổ sung',
    category: 'correction',
    capturedAt: '2026-12-12T10:00:00Z',
    summary: 'Bổ sung ảnh chấm công',
    payload: 'timesheet-ok',
    correctionOf: 'ev-01',
  });
  assert.equal(verifyEvidenceChain(extended).valid, true);
});

test('selective disclosure builds deterministic commitments', () => {
  const pack = buildSelectiveDisclosurePack([
    {
      key: 'name',
      label: 'Họ tên',
      value: 'Nguyễn Thị Lan',
      redactedValue: '[Đã che]',
      included: true,
      redacted: true,
    },
    {
      key: 'shortfall',
      label: 'Chênh lệch',
      value: '-1240000',
      redactedValue: '[Đã che]',
      included: true,
      redacted: false,
    },
  ]);
  assert.equal(pack.fields.length, 2);
  assert.equal(pack.fields[0].commitmentHash.length, 16);
  assert.equal(pack.casePackHash.length, 24);
});
