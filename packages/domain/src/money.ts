// Money is an integer count of minor units. No floating point, no silent currency mixing.
import { DomainError } from './errors.js';
import { INSUFFICIENT_DATA_LABEL } from './known.js';

export interface Money {
  readonly minor: number;
  readonly currency: string;
}

export function money(minor: number, currency: string): Money {
  if (!Number.isSafeInteger(minor)) {
    throw new DomainError('NOT_AN_INTEGER_AMOUNT', `Số tiền phải là số nguyên đơn vị nhỏ: ${minor}`);
  }
  return { minor, currency: currency.toUpperCase() };
}

function sameCurrency(a: Money, b: Money) {
  if (a.currency !== b.currency) {
    throw new DomainError('CURRENCY_MISMATCH', `Không cộng trừ ${a.currency} với ${b.currency}.`);
  }
}

export function addMoney(a: Money, b: Money): Money {
  sameCurrency(a, b);
  return money(a.minor + b.minor, a.currency);
}

export function subtractMoney(a: Money, b: Money): Money {
  sameCurrency(a, b);
  return money(a.minor - b.minor, a.currency);
}

// shortcut: currency table lives in code, move into the Country Pack when packs carry currency data.
const ZERO_DECIMAL = new Set(['VND', 'JPY', 'KRW', 'TWD']);

export function getCurrencyDecimals(currency: string): number {
  return ZERO_DECIMAL.has(currency.toUpperCase()) ? 0 : 2;
}

export function formatMoneyMinor(amountMinor: number | null | undefined, currency: string): string {
  if (amountMinor === null || amountMinor === undefined || !Number.isFinite(amountMinor)) {
    return INSUFFICIENT_DATA_LABEL;
  }
  const decimals = getCurrencyDecimals(currency);
  const sign = amountMinor < 0 ? '−' : '';
  const abs = Math.abs(Math.round(amountMinor));
  const group = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  if (decimals === 0) {
    return `${sign}${group(abs)} ${currency === 'VND' ? '₫' : currency}`;
  }
  const frac = (abs % 100).toString().padStart(2, '0');
  return `${sign}${group(Math.floor(abs / 100))},${frac} ${currency}`;
}

/** Exact (hourlyMinor × minutes × multiplierBps) / (60 × 10000), rounded half up. */
export function calcPayMinor(
  hourlyMinor: number | null,
  minutes: number,
  multiplierBps: number | null,
): number | null {
  if (
    hourlyMinor === null ||
    multiplierBps === null ||
    !Number.isFinite(hourlyMinor) ||
    !Number.isFinite(multiplierBps)
  ) {
    return null;
  }
  const num =
    BigInt(Math.round(hourlyMinor)) * BigInt(Math.round(minutes)) * BigInt(Math.round(multiplierBps));
  const den = BigInt(60 * 10000);
  return Number((num + den / BigInt(2)) / den);
}
