import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { color } from './tokens.js';

test('tokens.css declares exactly the colours of tokens.ts', () => {
  const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');
  const declared = [...css.matchAll(/--color-mg-([a-z-]+): (#[0-9A-F]{6});/g)].map((m) => [m[1], m[2]]);
  const expected = Object.entries(color).map(([k, v]) => [
    k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
    v,
  ]);
  expect(declared).toEqual(expected);
});
