import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calcPayMinor,
  computeShiftMinutes,
  formatMoneyMinor,
  INSUFFICIENT_DATA_LABEL,
  reconcilePayroll,
  verifyPayslipArithmetic,
} from './reconcile';
import {
  INITIAL_CONTRACT,
  INITIAL_LAW_PACKS,
  INITIAL_PAYSLIP,
  INITIAL_WORK_LOGS,
} from './seed-data';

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
  assert.equal(calcPayMinor(null, 60, 15000), null);
});

test('exact minor-unit arithmetic avoids float drift', () => {
  // 40,000 VND * 90 mins * 1.5x = 90,000 VND
  assert.equal(calcPayMinor(40000, 90, 15000), 90000);
  // Payslip statedGross 8,420,000 - deduction 1,240,000 === 7,180,000
  assert.equal(verifyPayslipArithmetic(INITIAL_PAYSLIP), true);
  assert.equal(
    verifyPayslipArithmetic({ ...INITIAL_PAYSLIP, statedGrossMinor: null }),
    null
  );
});

test('MG-Reconcile detects exact -1,240,000 VND shortfall on November sample', () => {
  const twPack = INITIAL_LAW_PACKS.find(
    (p) => p.countryCode === 'TW' && p.status === 'approved'
  )!;
  const result = reconcilePayroll({
    period: '2026-11',
    contract: INITIAL_CONTRACT,
    workLogs: INITIAL_WORK_LOGS,
    payslip: INITIAL_PAYSLIP,
    lawPack: twPack,
  });

  assert.equal(result.expectedTotalMinor, 8420000);
  assert.equal(result.actualPaidMinor, 7180000);
  assert.equal(result.shortfallMinor, -1240000);
  assert.equal(result.status, 'discrepancy');
  assert.equal(result.guardProof.jurisdictionSupported, true);
  assert.equal(result.guardProof.checks.length, 7);
});
