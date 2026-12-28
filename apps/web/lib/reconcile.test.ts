import test from 'node:test';
import assert from 'node:assert/strict';
import { INSUFFICIENT_DATA_LABEL } from '@migrantguard/domain';
import { computeShiftMinutes, formatMoneyMinor } from './reconcile';

test('overnight shift crosses midnight accurately [start, end)', () => {
  const shift = computeShiftMinutes('22:00', '06:00', 30);
  assert.ok(shift);
  assert.equal(shift.overnight, true);
  assert.equal(shift.totalMinutes, 450);
});

test('three-valued logic never displays 0 for null or missing money', () => {
  assert.equal(formatMoneyMinor(null, 'VND'), INSUFFICIENT_DATA_LABEL);
  assert.equal(formatMoneyMinor(undefined, 'USD'), INSUFFICIENT_DATA_LABEL);
  assert.equal(formatMoneyMinor(1240000, 'VND'), '1.240.000 ₫');
});
