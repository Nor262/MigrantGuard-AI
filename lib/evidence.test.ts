import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendEvidenceItem,
  buildSelectiveDisclosurePack,
  tombstoneEvidenceItem,
  verifyEvidenceChain,
} from './evidence';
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
  const tampered = chain.map((item, idx) =>
    idx === 1 ? { ...item, payload: 'altered-by-attacker' } : item
  );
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
