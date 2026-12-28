// Enforces the ⛔ rules in CODING_RULES.md. Legacy offenders are frozen at their current size:
// these numbers may only go down.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const files = ['app', 'components', 'lib'].flatMap((dir) =>
  readdirSync(path.join(ROOT, dir), { recursive: true, encoding: 'utf8' })
    .map((f) => `${dir}/${f.replaceAll('\\', '/')}`)
    .filter((f) => /\.tsx?$/.test(f) && !/\.test\.ts$/.test(f)),
);
const source = (f: string) => readFileSync(path.join(ROOT, f), 'utf8');
const lines = (f: string) => source(f).split('\n').length - 1;

function ratchet(
  rule: string,
  measure: (f: string) => number,
  limit: number,
  legacy: Record<string, number>,
  scope = files,
) {
  const broken = scope
    .map((f) => [f, measure(f), legacy[f] ?? limit] as const)
    .filter(([, actual, allowed]) => actual > allowed)
    .map(([f, actual, allowed]) => `${f}: ${actual} > ${allowed}`);
  assert.deepEqual(broken, [], rule);
}

test('files stay under 400 lines', () => {
  ratchet(
    'split the file',
    lines,
    400,
    LEGACY_LINES,
    files.filter((f) => f !== 'lib/seed-data.ts'),
  );
});

test('lib does not depend on UI or routes', () => {
  ratchet(
    'lib must stay below components/ and app/',
    (f) => (/from '@\/(components|app)\//.test(source(f)) ? 1 : 0),
    0,
    {},
    files.filter((f) => f.startsWith('lib/')),
  );
});

test('UI reaches the server only through lib/client/api', () => {
  ratchet(
    'use api() from lib/client/api',
    (f) => source(f).match(/\bfetch\(/g)?.length ?? 0,
    0,
    LEGACY_FETCH,
    files.filter((f) => f.startsWith('components/') || (f.startsWith('app/') && f.endsWith('.tsx'))),
  );
});

test('route handlers are guarded', () => {
  ratchet(
    'use defineRoute',
    (f) => source(f).match(/export async function (GET|POST|PATCH|PUT|DELETE)\b/g)?.length ?? 0,
    0,
    LEGACY_ROUTES,
    files.filter((f) => f.endsWith('/route.ts')),
  );
});

test('only lib/ai talks to the model SDK', () => {
  ratchet(
    'go through lib/ai',
    (f) => (source(f).includes("'@google/genai'") ? 1 : 0),
    0,
    {},
    files.filter((f) => !f.startsWith('lib/ai/')),
  );
});

const LEGACY_LINES: Record<string, number> = {
  'app/api/auth/route.ts': 481,
  'components/landing/LandingPage.tsx': 1172,
  'lib/server-store.ts': 1096,
  'lib/types.ts': 522,
};

const LEGACY_FETCH: Record<string, number> = {
  'app/page.tsx': 1,
};

const LEGACY_ROUTES: Record<string, number> = {
  'app/api/auth/route.ts': 2,
  'app/api/mcp/route.ts': 1,
};
