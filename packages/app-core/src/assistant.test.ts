import { expect, test } from 'vitest';
import { payContext, plainText } from './assistant.js';

test('Markdown marks leave the text, the wording and formulas stay', () => {
  expect(plainText('## Lương\n* **2 giờ đầu:** *1,34 lần*\n`base_hourly × 1.34`\n2 * 3 * 4')).toBe(
    'Lương\n• 2 giờ đầu: 1,34 lần\nbase_hourly × 1.34\n2 * 3 * 4',
  );
});

test('only entered pay terms are passed to the assistant', () => {
  expect(payContext({ id: 'contract', base: 0, hourly: 123, otText: '' }, 'TWD')).toContain(
    'hourly wage 123 TWD',
  );
  expect(payContext({ id: 'contract', base: 0, hourly: 0 }, 'TWD')).toBe('');
});
