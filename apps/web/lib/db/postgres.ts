// PostgreSQL storage for the server state. Without DATABASE_URL nothing here runs.
// shortcut: the app reads from memory and writes through, so run one server instance only.
// Move reads to SQL before scaling out.
import { Pool } from 'pg';
import { getServerStore } from '@/lib/server-store';
import { lawPassages } from './law-passages';
import { portalRecords } from './portal-records';
import { fromRows, rowKey, toRows, type StateRow } from './state-rows';

const MIGRATIONS = [
  `CREATE TABLE mg_state (
     collection text NOT NULL,
     id text NOT NULL,
     position integer NOT NULL,
     data jsonb NOT NULL,
     updated_at timestamptz NOT NULL DEFAULT now(),
     PRIMARY KEY (collection, id)
   );
   CREATE UNIQUE INDEX mg_account_contact ON mg_state (lower(data->>'contact')) WHERE collection = 'accounts';`,
];

const globalForDb = globalThis as unknown as {
  __mgDb?: { pool: Pool; written: Map<string, string>; queue: Promise<void> };
};

/** Everything that is persisted: the server store and the portal records. */
const snapshot = () => ({
  ...getServerStore(),
  portalRecords: portalRecords(),
  lawPassages: lawPassages(),
});

async function migrate(pool: Pool) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // One server at a time may migrate.
    await client.query('SELECT pg_advisory_xact_lock(724101)');
    await client.query('CREATE TABLE IF NOT EXISTS mg_migrations (version integer PRIMARY KEY)');
    const done = await client.query<{ version: number }>('SELECT version FROM mg_migrations');
    const applied = new Set(done.rows.map((r) => r.version));
    for (const [index, sql] of MIGRATIONS.entries()) {
      if (applied.has(index + 1)) continue;
      await client.query(sql);
      await client.query('INSERT INTO mg_migrations (version) VALUES ($1)', [index + 1]);
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function openDatabase(url: string): Promise<void> {
  if (globalForDb.__mgDb) return;
  const pool = new Pool({ connectionString: url, max: 5 });
  await migrate(pool);
  const saved = await pool.query<{ collection: string; id: string; data: unknown; position: number }>(
    'SELECT collection, id, data, position FROM mg_state ORDER BY collection, position',
  );
  const written = new Map<string, string>();
  const store = getServerStore();
  if (saved.rows.length) {
    const next = fromRows(snapshot(), saved.rows);
    const { portalRecords: records, lawPassages: passages, ...state } = next;
    Object.assign(store, state);
    portalRecords().clear();
    for (const [key, value] of records) portalRecords().set(key, value);
    lawPassages().splice(0, lawPassages().length, ...passages);
    for (const row of toRows(next)) written.set(rowKey(row), `${row.position}:${row.json}`);
  } else if (process.env.MG_SEED_DEMO !== '1') {
    // A real database starts with reference data only, never with sample people or cases.
    store.cases = [];
    store.grants = [];
    store.orgVerifications = [];
    store.incidents = [];
    store.auditLogs = [];
    store.knowledgeSources = [];
    store.workerWorkspaces.clear();
  }
  globalForDb.__mgDb = { pool, written, queue: Promise.resolve() };
  await persistState();
}

async function write(): Promise<void> {
  const db = globalForDb.__mgDb!;
  const rows = toRows(snapshot());
  const changed: StateRow[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    const key = rowKey(row);
    seen.add(key);
    if (db.written.get(key) !== `${row.position}:${row.json}`) changed.push(row);
  }
  const removed = [...db.written.keys()].filter((key) => !seen.has(key));
  if (!changed.length && !removed.length) return;

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    for (const key of removed)
      await client.query('DELETE FROM mg_state WHERE collection = $1 AND id = $2', key.split('\u0000'));
    for (const row of changed)
      await client.query(
        `INSERT INTO mg_state (collection, id, position, data) VALUES ($1, $2, $3, $4)
         ON CONFLICT (collection, id) DO UPDATE SET position = $3, data = $4, updated_at = now()`,
        [row.collection, row.id, row.position, row.json],
      );
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
  for (const key of removed) db.written.delete(key);
  for (const row of changed) db.written.set(rowKey(row), `${row.position}:${row.json}`);
}

/** Saves what changed. Writes are serialised; a failure rejects so the request can report it. */
export function persistState(): Promise<void> {
  const db = globalForDb.__mgDb;
  if (!db) return Promise.resolve();
  const next = db.queue.then(write);
  db.queue = next.catch(() => {});
  return next;
}
