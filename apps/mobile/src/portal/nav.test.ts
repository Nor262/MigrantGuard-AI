import { findScreen, homeOf, type Role } from '@migrantguard/app-core';
import { expect, test } from 'vitest';
import { QUICK, TABS } from './nav';

test('every tab and quick action opens a screen that exists', () => {
  for (const role of Object.keys(TABS) as Role[]) {
    const missing = [...TABS[role], ...QUICK[role]].filter((t) => !findScreen(role, t.slug));
    expect(missing).toEqual([]);
    expect(TABS[role].map((t) => t.slug)).toContain(homeOf(role));
  }
});
