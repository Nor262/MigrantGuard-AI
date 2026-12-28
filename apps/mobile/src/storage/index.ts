import { sqliteEvidenceStore, type EvidenceStore } from '@migrantguard/local-core';
import { getRandomBytes, randomUUID } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import * as SQLite from 'expo-sqlite';
import { Storage } from 'expo-sqlite/kv-store';

export const newId = randomUUID;

export const keyValue = {
  get: (key: string): string | null => Storage.getItemSync(key),
  set: (key: string, value: string): void => Storage.setItemSync(key, value),
};

/** False in Expo Go, which has no SQLCipher and silently stores plain SQLite. */
export let vaultEncrypted = true;

async function openEvidence(): Promise<EvidenceStore> {
  let key = await SecureStore.getItemAsync('mg_db_key');
  if (!key) {
    key = Array.from(getRandomBytes(32), (b) => b.toString(16).padStart(2, '0')).join('');
    await SecureStore.setItemAsync('mg_db_key', key);
  }
  const db = await SQLite.openDatabaseAsync('evidence.db');
  await db.execAsync(`PRAGMA key = "x'${key}'"`);
  vaultEncrypted = Boolean(await db.getFirstAsync('PRAGMA cipher_version'));
  return sqliteEvidenceStore(db);
}

let opened: Promise<EvidenceStore> | undefined;

export const getEvidenceStore = (): Promise<EvidenceStore> =>
  (opened ??= openEvidence().catch((error: unknown) => {
    opened = undefined;
    throw error;
  }));
