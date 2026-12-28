import { expect, test } from 'vitest';
import { SCREENS, Store, adopt, blankRows, recordCollections, seed, type Ctx, type Role } from './index.js';
import { API_BACKED } from './remote/collections.js';

test('every screen opens for a new account that has entered nothing', () => {
  const broken: string[] = [];
  for (const role of ['worker', 'specialist', 'operator'] as Role[]) {
    const ctx: Ctx = { db: new Store(seed), now: () => new Date(2026, 11, 24) };
    for (const name of recordCollections(role)) ctx.db.replace(name, blankRows(name, 'Mới'));
    for (const name of API_BACKED[role]) ctx.db.replace(name, []);
    for (const screen of SCREENS[role]) {
      try {
        screen.build(ctx);
        if (typeof screen.actions === 'function') screen.actions(ctx);
      } catch (error) {
        broken.push(`${role}/${screen.slug}: ${(error as Error).message}`);
      }
    }
  }
  expect(broken).toEqual([]);
});

test('an operator with no incident can still lock an account', () => {
  const ctx: Ctx = { db: new Store(seed), now: () => new Date(2026, 11, 24) };
  ctx.db.replace('incidents', []);
  const screen = SCREENS.operator.find((s) => s.slug === 'su-co-bao-mat')!;
  expect(JSON.stringify(screen.build(ctx))).toContain('Khóa tài khoản');
});

test('a real account is never shown made-up records', () => {
  const made = /Điều \d|3 lần xem|MFA|2026\.1|Trang \d|Phụ lục 1|Nước [ABC]|MÃ-|cầu-lá/;
  const found: string[] = [];
  for (const role of ['worker', 'specialist', 'operator'] as Role[]) {
    const ctx: Ctx = { db: new Store(seed), now: () => new Date(2026, 11, 24) };
    for (const name of recordCollections(role)) ctx.db.replace(name, blankRows(name, 'Mới'));
    for (const name of API_BACKED[role]) ctx.db.replace(name, []);
    adopt(ctx.db, { email: 'a@b.test', name: 'Mới', role });
    for (const screen of SCREENS[role]) {
      const visible = [
        ...screen.build(ctx).filter((block) => !block.sample),
        ...(screen.actions?.(ctx) ?? []),
      ];
      // Choices offered in a form are not statements about the account.
      const text = JSON.stringify(visible, (key, value) => (key === 'options' ? undefined : value));
      const hit = made.exec(text);
      if (hit) found.push(`${role}/${screen.slug}: ${hit[0]}`);
    }
  }
  expect(found).toEqual([]);
});
