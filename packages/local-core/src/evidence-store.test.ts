import { DatabaseSync } from 'node:sqlite';
import { verifyEvidenceChain } from '@migrantguard/domain';
import { describe, expect, test } from 'vitest';
import { memoryEvidenceStore, type EvidenceStore, type NewEvidence } from './evidence-store.js';
import { sqliteEvidenceStore, type SqlDatabase } from './sqlite.js';

const entry = (id: string): NewEvidence => ({
  id,
  title: id,
  category: 'payslip',
  capturedAt: '2026-01-01T00:00:00Z',
  summary: 's',
  payload: 'secret',
});

function nodeDb() {
  const db = new DatabaseSync(':memory:');
  const adapter: SqlDatabase = {
    execAsync: async (sql) => db.exec(sql),
    runAsync: async (sql, params) => db.prepare(sql).run(...params),
    getAllAsync: async <T>(sql: string) => db.prepare(sql).all() as T[],
  };
  return { db, adapter };
}

const adapters: [string, () => Promise<EvidenceStore>][] = [
  ['memory', async () => memoryEvidenceStore()],
  ['sqlite', () => sqliteEvidenceStore(nodeDb().adapter)],
];

describe.each(adapters)('%s evidence store', (_name, open) => {
  test('concurrent appends still form one valid chain, also after erasing content', async () => {
    const store = await open();
    await Promise.all([store.append(entry('a')), store.append(entry('b')), store.append(entry('c'))]);
    await store.tombstone('b');
    const items = await store.list();
    expect(items.map((i) => i.id)).toEqual(['a', 'b', 'c']);
    expect(items[1]!.payload).toBe('');
    expect(verifyEvidenceChain(items).valid).toBe(true);
  });
});

test('sqlite refuses to delete or rewrite a sealed entry', async () => {
  const { db, adapter } = nodeDb();
  await (await sqliteEvidenceStore(adapter)).append(entry('a'));
  expect(() => db.exec('DELETE FROM evidence')).toThrow(/append-only/);
  expect(() => db.exec("UPDATE evidence SET body = '{}'")).toThrow(/append-only/);
});
