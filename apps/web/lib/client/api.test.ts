import test from 'node:test';
import assert from 'node:assert/strict';
import { api, ApiRequestError } from './api';

test('api sends the token and body, and turns error responses into ApiRequestError', async () => {
  const original = globalThis.fetch;
  let seen: RequestInit | undefined;
  globalThis.fetch = async (_url, init) => {
    seen = init;
    return new Response(JSON.stringify({ error: 'Cấm' }), { status: 403 });
  };
  try {
    await assert.rejects(
      api('/api/grants', { method: 'PATCH', token: 't', body: { a: 1 } }),
      (e: unknown) => e instanceof ApiRequestError && e.status === 403 && e.message === 'Cấm',
    );
    assert.deepEqual(seen?.headers, { Authorization: 'Bearer t', 'Content-Type': 'application/json' });
    assert.equal(seen?.body, '{"a":1}');
  } finally {
    globalThis.fetch = original;
  }
});
