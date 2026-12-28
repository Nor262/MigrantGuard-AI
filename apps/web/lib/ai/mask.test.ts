import assert from 'node:assert/strict';
import { test } from 'node:test';

import { maskPii } from './mask';

test('masking falls back to the rules and combines them with the model', async (t) => {
  const env = { url: process.env.AI_SEARCH_URL, key: process.env.GEMINI_API_KEY };
  const realFetch = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = realFetch;
    if (env.url === undefined) delete process.env.AI_SEARCH_URL;
    else process.env.AI_SEARCH_URL = env.url;
    if (env.key === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = env.key;
  });
  process.env.AI_SEARCH_URL = 'http://127.0.0.1:1';
  process.env.GEMINI_API_KEY = 'test-key-not-used';

  globalThis.fetch = async () =>
    Response.json({ text: '[REDACTED_NAME] so 0912.345.678', categories: ['name'] });
  const both = await maskPii('Lan so 0912.345.678');
  assert.equal(both.redactedText, '[REDACTED_NAME] so [REDACTED_NUMBER]');
  assert.deepEqual(both.redactedCategories, ['name', 'phone_or_account']);

  globalThis.fetch = async () => new Response('down', { status: 503 });
  assert.equal((await maskPii('so 0912.345.678')).redactedText, 'so [REDACTED_NUMBER]');
});
