import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyLocalDpNoise,
  enforceKAnonymity,
  RADAR_MODE_B_ENABLED,
  validateRadarPrivacyBudget,
} from './radar';
import { INITIAL_RADAR_CELLS } from './seed-data';

test('Wage Radar Mode A applies bounded local DP noise', () => {
  const { noisyMonthlyMinor, noiseDeltaMinor } = applyLocalDpNoise({
    trueMonthlyMinor: 24000000,
    epsilon: 1.0,
    sensitivityMinor: 1000000,
    uniformRandom: 0.8,
  });
  assert.ok(noisyMonthlyMinor >= 0);
  assert.notEqual(noiseDeltaMinor, 0);
  assert.ok(Math.abs(noiseDeltaMinor) <= 3000000);
});

test('k-anonymity hides cells below threshold k', () => {
  const cells = enforceKAnonymity(INITIAL_RADAR_CELLS, 20);
  const jp = cells.find((c) => c.countryCode === 'JP')!;
  const tw = cells.find((c) => c.countryCode === 'TW')!;
  assert.equal(jp.suppressed, true);
  assert.equal(jp.medianMonthlyMinor, null);
  assert.equal(tw.suppressed, false);
  assert.equal(tw.medianMonthlyMinor, 23400000);
});

test('privacy budget blocks over-spending epsilon and Mode B remains blocked', () => {
  assert.equal(RADAR_MODE_B_ENABLED, false);
  const ok = validateRadarPrivacyBudget(1.0, 0.5, 4.0);
  assert.equal(ok.allowed, true);
  const denied = validateRadarPrivacyBudget(3.8, 0.5, 4.0);
  assert.equal(denied.allowed, false);
});
