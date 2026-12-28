import { expect, test } from 'vitest';
import { dateText, monthGrid, readPicked, shiftMonth } from './picker.js';
import { validate } from './query.js';

test('the calendar starts on Monday and keeps the stored text formats', () => {
  // 1 December 2026 is a Tuesday.
  expect(monthGrid(2026, 12).slice(0, 3)).toEqual([null, 1, 2]);
  expect(monthGrid(2028, 2).filter(Boolean)).toHaveLength(29);
  expect(shiftMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
  expect(dateText(2026, 3, 5)).toBe('05/03/2026');
  const now = new Date(2026, 11, 28);
  expect(readPicked('Tháng 03/2025', now)).toMatchObject({ month: 3, year: 2025, day: 0 });
  expect(readPicked('40/40/2025', now)).toMatchObject({ month: 12, year: 2026 });
});

test('month and pay period fields are checked like their pickers write them', () => {
  const fields = [
    { key: 'from', label: 'Từ', type: 'month' as const },
    { key: 'period', label: 'Kỳ', type: 'period' as const },
  ];
  expect(validate(fields, { from: '03/2025', period: 'Tháng 12/2026' })).toEqual({});
  expect(Object.keys(validate(fields, { from: '2025', period: '12/2026' }))).toEqual(['from', 'period']);
});
