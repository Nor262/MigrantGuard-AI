import type {
  ContractRecord,
  ErrHypothesis,
  GuardProofAssertion,
  GuardProofCheck,
  LawPack,
  PayslipRecord,
  ReconcileLineItem,
  ReconcileResult,
  ThreeValuedStatus,
  WorkLogEvent,
} from './types';

export const INSUFFICIENT_DATA_LABEL = 'Chưa đủ dữ liệu';

/**
 * Format minor units cleanly without floating point drift.
 * For zero-decimal currencies like VND, TWD, JPY, KRW, minor unit = 1 currency unit.
 * For 2-decimal currencies like SGD, MYR, SAR, USD, minor unit = 1/100 unit.
 */
export function getCurrencyDecimals(currency: string): number {
  const zeroDec = new Set(['VND', 'JPY', 'KRW', 'TWD']);
  return zeroDec.has(currency.toUpperCase()) ? 0 : 2;
}

export function formatMoneyMinor(
  amountMinor: number | null | undefined,
  currency: string
): string {
  if (amountMinor === null || amountMinor === undefined || !Number.isFinite(amountMinor)) {
    return INSUFFICIENT_DATA_LABEL;
  }
  const decimals = getCurrencyDecimals(currency);
  const sign = amountMinor < 0 ? '−' : '';
  const abs = Math.abs(Math.round(amountMinor));

  if (decimals === 0) {
    const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    if (currency === 'VND') return `${sign}${formatted} ₫`;
    return `${sign}${formatted} ${currency}`;
  }

  const whole = Math.floor(abs / 100);
  const frac = (abs % 100).toString().padStart(2, '0');
  const wholeFmt = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}${wholeFmt},${frac} ${currency}`;
}

/**
 * Parse HH:mm into minutes from 00:00. Returns null if malformed.
 */
export function parseTimeToMinutes(hhmm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

/**
 * Compute worked minutes using half-open interval [start, end), handling overnight shifts
 * across midnight (e.g., 22:00 -> 06:00 = 480 minutes minus break).
 */
export function computeShiftMinutes(
  startTime: string,
  endTime: string,
  breakMinutes: number
): { totalMinutes: number; overnight: boolean } | null {
  const start = parseTimeToMinutes(startTime);
  const end = parseTimeToMinutes(endTime);
  if (start === null || end === null) return null;
  if (!Number.isFinite(breakMinutes) || breakMinutes < 0) return null;

  let duration = end - start;
  let overnight = false;
  if (duration <= 0) {
    duration += 24 * 60;
    overnight = true;
  }
  const net = Math.max(0, duration - Math.round(breakMinutes));
  return { totalMinutes: net, overnight };
}

/**
 * Effective worked minutes for a WorkLogEvent, honoring append-only corrections (latest wins).
 */
export function getEffectiveEventMinutes(ev: WorkLogEvent): number {
  if (ev.corrections.length > 0) {
    return ev.corrections[ev.corrections.length - 1].newMinutes;
  }
  const calc = computeShiftMinutes(ev.startTime, ev.endTime, ev.breakMinutes);
  return calc ? calc.totalMinutes : 0;
}

/**
 * Exact integer multiplication for (hourlyMinor * minutes * multiplierBps) / (60 * 10000).
 * Uses BigInt to avoid precision loss on large VND sums.
 */
export function calcPayMinor(
  hourlyMinor: number | null,
  minutes: number,
  multiplierBps: number | null
): number | null {
  if (
    hourlyMinor === null ||
    multiplierBps === null ||
    !Number.isFinite(hourlyMinor) ||
    !Number.isFinite(multiplierBps)
  ) {
    return null;
  }
  const num = BigInt(Math.round(hourlyMinor)) * BigInt(Math.round(minutes)) * BigInt(Math.round(multiplierBps));
  const den = BigInt(60 * 10000);
  // Round half up
  const half = den / BigInt(2);
  const rounded = (num + half) / den;
  return Number(rounded);
}

/**
 * Three-valued payslip arithmetic check: statedGross - sum(deductions) === statedNet.
 * Returns null if any required input is missing.
 */
export function verifyPayslipArithmetic(payslip: PayslipRecord): boolean | null {
  if (payslip.statedGrossMinor === null || payslip.statedNetMinor === null) {
    return null;
  }
  let deductionSum = 0;
  for (const d of payslip.deductions) {
    if (d.amountMinor === null) return null;
    deductionSum += Math.round(d.amountMinor);
  }
  return Math.round(payslip.statedGrossMinor) - deductionSum === Math.round(payslip.statedNetMinor);
}

function simpleTraceHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `gp_${(h >>> 0).toString(16).padStart(8, '0')}`;
}

/**
 * MG-Reconcile deterministic 4-source reconciliation engine:
 * Contract + WorkLog + Payslip + Actual Payments + Approved Law Pack.
 */
