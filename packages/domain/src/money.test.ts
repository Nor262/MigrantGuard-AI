import * as fc from 'fast-check';
import { describe, expect, test } from 'vitest';
import { addMoney, calcPayMinor, formatMoneyMinor, money, subtractMoney } from './money.js';
import { combine, known, unknown } from './known.js';

const amount = fc.integer({ min: -1e12, max: 1e12 });

describe('Money', () => {
  test('subtraction undoes addition, addition commutes', () => {
    fc.assert(
      fc.property(amount, amount, (a, b) => {
        const x = money(a, 'VND');
        const y = money(b, 'VND');
        expect(subtractMoney(addMoney(x, y), y)).toEqual(x);
        expect(addMoney(x, y)).toEqual(addMoney(y, x));
      }),
    );
  });

  test('rejects fractions and mixed currencies', () => {
    expect(() => money(1.5, 'SGD')).toThrow(/số nguyên/);
    expect(() => addMoney(money(1, 'SGD'), money(1, 'VND'))).toThrow(/SGD/);
  });

  test('pay is never negative and never drops as minutes grow', () => {
    const nat = fc.integer({ min: 0, max: 1e7 });
    fc.assert(
      fc.property(nat, nat, nat, (rate, minutes, extra) => {
        const base = calcPayMinor(rate, minutes, 13400)!;
        expect(base).toBeGreaterThanOrEqual(0);
        expect(calcPayMinor(rate, minutes + extra, 13400)!).toBeGreaterThanOrEqual(base);
      }),
    );
  });

  test('missing data stays "not enough data" instead of 0', () => {
    expect(calcPayMinor(null, 60, 10000)).toBeNull();
    expect(formatMoneyMinor(null, 'TWD')).toBe('Chưa đủ dữ liệu');
    expect(combine(known(1), unknown('net'), (a, b: number) => a + b)).toEqual(unknown('net'));
  });
});
