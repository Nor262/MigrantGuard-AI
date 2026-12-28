import { expect, test } from 'vitest';
import { SCREENS, Store, adopt, blankRows, recordCollections, seed, type Role } from '../index.js';
import { API_BACKED } from '../remote/collections.js';
import { tr } from './index.js';

const VIETNAMESE = /[ăâđêôơưàảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
// Names of people, and words typed to confirm or recover.
const NOT_TEXT = /^(Nguyễn|Trần|Lê |Phạm|Đỗ|Dũng|nắng suối|cầu-lá|Tiếng Việt)/;

function strings(node: unknown, out: Set<string>): void {
  if (typeof node === 'string') out.add(node.trim());
  else if (node && typeof node === 'object')
    Object.entries(node)
      .filter(([key]) => !['id', 'key', 'download', 'copy', 'icon', 'go', 'value'].includes(key))
      .forEach(([, v]) => strings(v, out));
}

test('every text the seeded screens show has an English wording', () => {
  const ctx = { db: new Store(seed), now: () => new Date('2026-12-24T09:00:00Z') };
  const found = new Set<string>();
  for (const screens of Object.values(SCREENS))
    for (const s of screens) strings([s.title, s.subtitle, s.group, s.build(ctx), s.actions?.(ctx)], found);
  const missing = [...found].filter((t) => VIETNAMESE.test(t) && !NOT_TEXT.test(t) && tr('en', t) === t);
  expect(missing.join(' | ')).toBe('');
});

test('wording only a server account sees has English too', () => {
  const found = new Set<string>();
  for (const role of ['worker', 'specialist', 'operator'] as Role[]) {
    const ctx = { db: new Store(seed), now: () => new Date('2026-12-24T09:00:00Z') };
    for (const name of recordCollections(role)) ctx.db.replace(name, blankRows(name, 'Mới'));
    for (const name of API_BACKED[role]) ctx.db.replace(name, []);
    adopt(ctx.db, { email: 'a@b.test', name: 'Mới', role });
    for (const s of SCREENS[role]) strings([s.build(ctx), s.actions?.(ctx)], found);
  }
  const missing = [...found].filter((t) => VIETNAMESE.test(t) && !NOT_TEXT.test(t) && tr('en', t) === t);
  expect(missing.join(' | ')).toBe('');
});
