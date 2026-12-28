// Display language and currency of the portal, shared by web and app.
import { LANGUAGES, TRANSLATIONS, type SupportedLang } from '@migrantguard/i18n';
import type { Ctx } from '../context.js';
import type { Store } from '../store.js';
import type { Call } from '../remote/request.js';
import { EN } from './en/index.js';
import { UI_TABLE } from './ui.js';

export { LANGUAGES, type SupportedLang };

const COLUMNS: SupportedLang[] = ['vi', 'en', 'id', 'th', 'tl', 'my', 'km', 'ne'];
const UI = new Map(
  UI_TABLE.trim()
    .split('\n')
    .map((line) => [line.split('|')[0]!, line.split('|')] as const),
);
// Texts the shared dictionary already translates, looked up by their Vietnamese wording.
const KNOWN = new Map(Object.entries(TRANSLATIONS.vi).map(([key, value]) => [value, key]));

// Texts with values in them, such as "Đã gửi ca {0}": longest wording first.
const PATTERNS = Object.keys(EN)
  .filter((key) => /\{\d\}/.test(key) && key.replace(/\{\d\}/g, '').trim().length > 1)
  .sort((a, b) => b.replace(/\{\d\}/g, '').length - a.replace(/\{\d\}/g, '').length)
  .map((key) => ({
    key,
    order: [...key.matchAll(/\{(\d)\}/g)].map((m) => Number(m[1])),
    match: new RegExp(`^${key.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d\}/g, '(.+?)')}$`, 's'),
  }));

function lookup(lang: SupportedLang, text: string): string | undefined {
  const own = UI.get(text)?.[COLUMNS.indexOf(lang)];
  if (own) return own;
  const key = KNOWN.get(text) as keyof (typeof TRANSLATIONS)['vi'] | undefined;
  // A text no one has translated into this language is shown in English.
  return (key && TRANSLATIONS[lang][key]) || EN[text];
}

/** The same, also for a wording used mid-sentence: "Kèm hợp đồng" holds "Hợp đồng". */
function word(lang: SupportedLang, text: string): string | undefined {
  const found = lookup(lang, text);
  if (found || text[0] !== text[0]?.toLowerCase()) return found;
  return lookup(lang, text[0]!.toUpperCase() + text.slice(1))?.toLowerCase();
}

export function tr(lang: SupportedLang, text: string): string {
  if (lang === 'vi' || !text) return text;
  const exact = word(lang, text);
  if (exact) return exact;
  for (const { key, order, match } of PATTERNS) {
    const found = match.exec(text);
    if (!found) continue;
    const values = new Map(order.map((slot, i) => [slot, tr(lang, found[i + 1]!)]));
    return lookup(lang, key)!.replace(/\{(\d)\}/g, (_, slot) => values.get(Number(slot)) ?? '');
  }
  return pieces(lang, text);
}

/** Lines put together from parts, such as "Ca #214 · Khấu trừ chỗ ở" or "Phiếu lương 30/11". */
function pieces(lang: SupportedLang, text: string): string {
  for (const mark of [' · ', ': ', ', '])
    if (text.includes(mark))
      return text
        .split(mark)
        .map((part) => tr(lang, part))
        .join(mark);
  // A wording followed by a date or a figure.
  const figure = /^(.+?) (\d[\d.,/]*)$/.exec(text);
  const head = figure && word(lang, figure[1]!);
  return head ? `${head} ${figure[2]}` : text;
}

const TEXT = new Set([
  'placeholder',
  'toast',
  'chip',
  'meta',
  'group',
  'title',
  'subtitle',
  'label',
  'submitLabel',
  'empty',
  'hint',
  'sub',
  'text',
  'name',
  'confirm',
  'note',
]);
// What people typed or must send back unchanged.
const DATA = new Set(['cells', 'values', 'options', 'messages']);

/** A translated copy of screen blocks or actions; functions and stored values are untouched. */
export function localize<T>(lang: SupportedLang, node: T): T {
  if (lang === 'vi') return node;
  if (Array.isArray(node)) return node.map((item) => localize(lang, item)) as T;
  if (!node || typeof node !== 'object') return node;
  return Object.fromEntries(
    Object.entries(node).map(([key, value]) => {
      if (DATA.has(key)) return [key, value];
      if (typeof value === 'string') return [key, TEXT.has(key) ? tr(lang, value) : value];
      return [key, localize(lang, value)];
    }),
  ) as T;
}

export const CURRENCIES = [
  'VND',
  'USD',
  'TWD',
  'KRW',
  'JPY',
  'MYR',
  'SGD',
  'THB',
  'IDR',
  'PHP',
  'NPR',
  'MMK',
  'KHR',
  'EUR',
  'AUD',
  'SAR',
];

const setting = (db: Store, key: string) => String(db.get('settings', 'settings')?.[key] ?? '');

export const langOf = (db: Store): SupportedLang =>
  LANGUAGES.find((l) => l.code === db.get('prefs', 'prefs')?.lang)?.code ?? 'vi';

export const setLang = (db: Store, lang: SupportedLang): void => db.replace('prefs', [{ id: 'prefs', lang }]);

/** `record` is what amounts are typed in; `display` is what they are shown in. */
export const currenciesOf = (db: Store) => {
  const record = setting(db, 'recordCurrency') || 'VND';
  return { record, display: setting(db, 'currency') || record };
};

export const ratesDate = (db: Store): string => String(db.get('rates', 'rates')?.date ?? '');

const number = (value: number, digits: number) =>
  value.toLocaleString('vi-VN', { maximumFractionDigits: digits });

/** An amount as recorded, or converted (marked ≈) when another display currency is chosen. */
export function money(ctx: Ctx, value: number): string {
  const { record, display } = currenciesOf(ctx.db);
  if (record === display) return number(value, 1);
  const rates = ctx.db.get('rates', 'rates');
  const from = Number(rates?.[record]);
  const to = Number(rates?.[display]);
  // Without a real rate the amount stays in its own currency, and says so.
  if (!from || !to) return `${number(value, 1)} ${record}`;
  const whole = ['VND', 'IDR', 'KHR', 'MMK', 'JPY', 'KRW'].includes(display);
  return `≈ ${number((value * to) / from, whole ? 0 : 2)} ${display}`;
}

/** Fetches today's rates once a conversion is needed; on failure amounts stay unconverted. */
export async function loadRates(store: Store, call: Call): Promise<void> {
  const { date, rates } = await call<{ date: string; rates: Record<string, number> }>('/api/rates');
  store.replace('rates', [{ id: 'rates', date, ...rates }]);
}
