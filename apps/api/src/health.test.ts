import { expect, test } from 'vitest';
import { createApp } from './app.js';

test('GET /health answers ok', async () => {
  const app = await createApp();
  const res = await app.inject({ method: 'GET', url: '/health' });
  await app.close();
  expect(res.statusCode).toBe(200);
  expect(res.json()).toEqual({ status: 'ok' });
});
