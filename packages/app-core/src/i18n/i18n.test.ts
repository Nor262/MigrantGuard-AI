import { expect, test } from 'vitest';
import { seed } from '../fixtures/seed.js';
import { Store } from '../store.js';
import { LANGUAGES, langOf, loadRates, localize, money, setLang, tr } from './index.js';
import { UI_TABLE } from './ui.js';

test('every row has all eight languages', () => {
  for (const line of UI_TABLE.trim().split('\n')) {
    expect(line.split('|'), line).toHaveLength(8);
    expect(line.split('|').every(Boolean), line).toBe(true);
  }
  expect(LANGUAGES).toHaveLength(8);
});

test('translates known text only and leaves stored data alone', () => {
  expect(tr('en', 'Lưu')).toBe('Save');
  expect(tr('en', 'một câu chưa dịch')).toBe('một câu chưa dịch');
  const run = () => ({});
  expect(localize('en', [{ title: 'Lưu', run, rows: [{ cells: { title: 'Lưu' } }] }])).toEqual([
    { title: 'Save', run, rows: [{ cells: { title: 'Lưu' } }] },
  ]);
});

test('untranslated languages fall back to English, and filled-in texts still match', () => {
  expect(tr('th', 'Khoản có thể được trả thêm (phạm vi)')).toBe('Amounts you may be owed (range)');
  expect(tr('en', 'Đã gửi ca #214')).toBe('Case #214 sent');
  expect(tr('en', 'Kèm hợp đồng')).toBe('Includes contract');
  expect(tr('en', 'Giờ thường 144, Làm thêm 21,5')).toBe('Regular hours 144, Overtime 21,5');
  expect(tr('en', 'Nguyễn Văn A đã viết điều này')).toBe('Nguyễn Văn A đã viết điều này');
});

test('the chosen language survives signing out', () => {
  const store = new Store(seed);
  expect(langOf(store)).toBe('vi');
  setLang(store, 'th');
  store.reset();
  expect(langOf(store)).toBe('th');
});

test('money converts with a real rate and never invents one', async () => {
  const store = new Store(seed);
  const ctx = { db: store, now: () => new Date() };
  store.update('settings', 'settings', { recordCurrency: 'USD', currency: 'VND' });
  expect(money(ctx, 2)).toBe('2 USD');
  await loadRates(store, async <T>() => ({ date: 'd', rates: { USD: 1, VND: 25000 } }) as T);
  expect(money(ctx, 2)).toBe('≈ 50.000 VND');
  store.update('settings', 'settings', { currency: 'USD' });
  expect(money(ctx, 2)).toBe('2');
});
