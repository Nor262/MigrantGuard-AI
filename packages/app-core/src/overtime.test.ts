import { describe, expect, it } from 'vitest';
import { checkPay, loggedOvertime } from './logic.js';
import type { Row } from './model.js';

const shifts: Row[] = [
  { id: 'a', date: '02/11/2026', start: '14:00', end: '01:00' }, // 10h: 2 over, both at night
  { id: 'b', date: '03/11/2026', start: '08:00', end: '18:00' }, // 9h: 1 over, by day
  { id: 'c', date: '04/11/2026', start: '08:00', end: '12:00', holiday: true },
];
const slip = { id: 'p', period: 'Tháng 11/2026', otHours: 7, otPay: 0 };
const contract = { id: 'contract', hourly: 100 };
const rule = (code: string, value: number) => ({ id: code, code, value, status: 'Đang dùng' });
const expected = (rules: ReturnType<typeof rule>[]) =>
  checkPay(slip, contract, rules, shifts).find((line) => line.item === 'Làm thêm giờ')!.expected;

describe('night and holiday overtime', () => {
  it('splits the logged hours by kind', () => {
    expect(loggedOvertime(shifts, slip.period)).toEqual({ total: 7, night: 2, holiday: 4 });
  });
  it('pays each kind at its own approved rate, and guesses none', () => {
    expect(expected([rule('OT_01', 1.5), rule('OT_DEM', 2), rule('OT_LE', 3)])).toBe(1750);
    expect(expected([rule('OT_01', 1.5)])).toBeNull();
  });
});
