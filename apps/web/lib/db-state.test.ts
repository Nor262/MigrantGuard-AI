import assert from 'node:assert/strict';
import test from 'node:test';
import { fromRows, toRows } from './db/state-rows';

test('server state survives the trip through rows', () => {
  const state = {
    accounts: [{ id: 'u1' }, { id: 'u2' }],
    budgets: new Map([['u1', 3]]),
    revoked: new Set(['t']),
    policy: { days: 14 },
    none: [] as unknown[],
  };
  const rows = toRows(state).map((r) => ({ ...r, data: JSON.parse(r.json) }));
  const empty = { accounts: [], budgets: new Map(), revoked: new Set(), policy: { days: 0 }, none: [] };
  assert.deepEqual(fromRows(empty, rows), state);
});
