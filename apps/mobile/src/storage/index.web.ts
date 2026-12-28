// The browser build exists only to compare screens with the design: evidence stays in memory.
import { memoryEvidenceStore, type EvidenceStore } from '@migrantguard/local-core';

export const newId = (): string => crypto.randomUUID();

export const keyValue = {
  get: (key: string): string | null => globalThis.localStorage?.getItem(key) ?? null,
  set: (key: string, value: string): void => globalThis.localStorage?.setItem(key, value),
};

const store = memoryEvidenceStore();
export const getEvidenceStore = (): Promise<EvidenceStore> => Promise.resolve(store);
