import { expect, test } from 'vitest';
import { seed } from '../fixtures/seed.js';
import { Store } from '../store.js';
import { blankRows } from './collections.js';
import { mirror } from './mirror.js';
import { recordSource } from './records.js';
import type { Call } from './request.js';
import { isoDate, viDate, workerSource, type WorkerData } from './worker.js';

test('a worker add, edit and delete each reach the server', async () => {
  const workspace: WorkerData['workspace'] = { workLogs: [], costLedger: [], evidenceChain: [] };
  const sent: unknown[] = [];
  const call: Call = async <T>(_: string, method?: string, body?: Record<string, unknown>) => {
    if (method) {
      sent.push(body);
      if (body!.action === 'add-cost')
        workspace.costLedger = [{ id: 'c1', date: '2026-12-24', label: 'Vé', amountMinor: 5 }];
      if (body!.action === 'delete-cost') workspace.costLedger = [];
    }
    return structuredClone({ workspace }) as T;
  };
  const store = new Store(seed);
  const sync = await mirror(store, workerSource(call), (message) => expect.fail(message));
  expect(store.list('expenses')).toEqual([]);

  store.insert('expenses', { date: '24/12/2026', name: 'Vé', kind: 'Đi lại', amount: 5 });
  await sync.idle();
  expect(store.list('expenses').map((e) => e.id)).toEqual(['c1']);
  store.remove('expenses', 'c1');
  await sync.idle();
  sync.stop();
  expect(sent).toEqual([
    { action: 'add-cost', label: 'Vé', amountMinor: 5, kind: 'Đi lại', date: '2026-12-24' },
    { action: 'delete-cost', costId: 'c1' },
  ]);
  expect(isoDate(viDate('2026-12-24'))).toBe('2026-12-24');
});

test('a new account starts without sample records and saves with the version it read', async () => {
  const writes: Record<string, unknown>[] = [];
  const call: Call = async <T>(_: string, method?: string, body?: Record<string, unknown>) => {
    if (!method) return { sets: {} } as T;
    writes.push(body!);
    return { version: 1 } as T;
  };
  const store = new Store(seed);
  const sync = await mirror(store, recordSource(call, 'worker', 'An'), (message) => expect.fail(message));
  expect(store.list('loans')).toEqual([]);
  expect(store.get('settings', 'settings')?.displayName).toBe('An');
  expect(blankRows('contracts', 'An')[0]?.base).toBe(0);

  store.insert('loans', { name: 'Vay', remaining: 1, monthly: 1, note: '' });
  await sync.idle();
  sync.stop();
  expect(writes).toMatchObject([{ collection: 'loans', version: 0 }]);
});

test('nothing is sent once the person who owned the data has gone', async () => {
  const writes: unknown[] = [];
  const call: Call = async <T>(_: string, method?: string, body?: Record<string, unknown>) => {
    if (method) writes.push(body);
    return { sets: {} } as T;
  };
  const store = new Store(seed);
  let signedIn = true;
  const sync = await mirror(store, recordSource(call, 'worker', 'An'), expect.fail, () => signedIn);
  signedIn = false;
  store.reset();
  await sync.idle();
  await sync.refresh();
  sync.stop();
  expect(writes).toEqual([]);
});

test('an edit made while a save is in flight is kept and then sent', async () => {
  const saved: string[] = [];
  let release = () => {};
  const store = new Store(seed);
  let rows: { id: string; text: string }[] = [];
  const sync = await mirror(
    store,
    {
      collections: ['chat'],
      load: async () => ({ chat: rows.map((r) => ({ ...r })) }),
      async send(changes) {
        rows = changes.chat!.rows.map((r) => ({ id: r.id, text: String(r.text) }));
        saved.push(rows[0]!.text);
        if (saved.length === 1) await new Promise<void>((done) => (release = done));
      },
    },
    expect.fail,
  );
  const row = store.insert('chat', { text: 'đang tra' });
  await new Promise((done) => setTimeout(done));
  store.update('chat', row.id, { text: 'trả lời' });
  release();
  await sync.idle();
  await sync.idle();
  sync.stop();
  expect(saved).toEqual(['đang tra', 'trả lời']);
  expect(store.list('chat')[0]?.text).toBe('trả lời');
});
