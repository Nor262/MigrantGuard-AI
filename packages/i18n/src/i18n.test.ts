import { expect, test } from 'vitest';
import { LANGUAGES, TRANSLATIONS, translate } from './index.js';
import type { TranslationKey } from './index.js';
import { APP_VI } from './app-vi.js';

// ICU treats braces and apostrophes specially: every shipped string must still render as written.
test('every string of every language renders with its placeholders filled', () => {
  const broken: string[] = [];
  for (const { code } of LANGUAGES) {
    for (const [key, template] of Object.entries(TRANSLATIONS[code])) {
      const names = [...template.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!);
      const vars = Object.fromEntries(names.map((n) => [n, 12345]));
      const expected = template.replace(/\{\w+\}/g, '12345');
      const actual = translate(code, key as TranslationKey, vars);
      if (actual !== expected) broken.push(`${code}.${key}: ${actual}`);
    }
  }
  // Another language asking for an app string gets the Vietnamese one, not the key.
  for (const [key, template] of Object.entries(APP_VI)) {
    const actual = translate('en', key as keyof typeof APP_VI, { count: 12345, name: 12345 });
    const expected = template.replace(/\{\w+\}/g, '12345');
    if (actual !== expected) broken.push(`app.${key}: ${actual}`);
  }
  expect(broken).toEqual([]);
});
