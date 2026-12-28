import type { EvidenceItem } from '@migrantguard/domain';
import { evidenceStore, type EvidenceStore } from './evidence-store.js';

/** The subset of expo-sqlite's database that is used, so tests can supply node:sqlite. */
export interface SqlDatabase {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params: (string | number)[]): Promise<unknown>;
  getAllAsync<T>(sql: string): Promise<T[]>;
}

// The triggers keep the log append-only even against a bug that writes SQL directly.
const SCHEMA = `
CREATE TABLE IF NOT EXISTS evidence (
  idx INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, hash TEXT NOT NULL, status TEXT NOT NULL, body TEXT NOT NULL
);
CREATE TRIGGER IF NOT EXISTS evidence_no_delete BEFORE DELETE ON evidence
BEGIN SELECT RAISE(ABORT, 'evidence is append-only'); END;
CREATE TRIGGER IF NOT EXISTS evidence_only_tombstone BEFORE UPDATE ON evidence
WHEN NEW.status <> 'tombstoned' OR NEW.hash <> OLD.hash OR NEW.idx <> OLD.idx OR NEW.id <> OLD.id
BEGIN SELECT RAISE(ABORT, 'evidence is append-only'); END;
`;

// shortcut: the caller must open the database already keyed (SQLCipher); wired up with the app in stage 3.
export async function sqliteEvidenceStore(db: SqlDatabase): Promise<EvidenceStore> {
  await db.execAsync(SCHEMA);
  return evidenceStore({
    load: async () => {
      const rows = await db.getAllAsync<{ body: string }>('SELECT body FROM evidence ORDER BY idx');
      return rows.map((r) => JSON.parse(r.body) as EvidenceItem);
    },
    insert: async (item) => {
      await db.runAsync('INSERT INTO evidence (idx, id, hash, status, body) VALUES (?, ?, ?, ?, ?)', [
        item.index,
        item.id,
        item.hash,
        item.status,
        JSON.stringify(item),
      ]);
    },
    replace: async (item) => {
      await db.runAsync('UPDATE evidence SET status = ?, body = ? WHERE id = ?', [
        item.status,
        JSON.stringify(item),
        item.id,
      ]);
    },
  });
}
