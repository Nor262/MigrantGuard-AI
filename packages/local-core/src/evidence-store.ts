// The port for on-device (Z0) evidence. Entries can be added or have their content erased, nothing else.
import { appendEvidenceItem, tombstoneEvidenceItem, type EvidenceItem } from '@migrantguard/domain';

export type NewEvidence = Parameters<typeof appendEvidenceItem>[1];

export interface EvidenceStore {
  list(): Promise<EvidenceItem[]>;
  append(input: NewEvidence): Promise<EvidenceItem>;
  tombstone(id: string): Promise<void>;
}

/** What an adapter has to provide; sealing and ordering live here once. */
export interface EvidenceRows {
  load(): Promise<EvidenceItem[]>;
  insert(item: EvidenceItem): Promise<void>;
  replace(item: EvidenceItem): Promise<void>;
}

export function evidenceStore(rows: EvidenceRows): EvidenceStore {
  // Writes run one at a time, so two appends can never seal against the same previous entry.
  let queue: Promise<unknown> = Promise.resolve();
  const inTurn = <T>(job: () => Promise<T>): Promise<T> => {
    const result = queue.then(job);
    queue = result.catch(() => undefined);
    return result;
  };
  return {
    list: () => rows.load(),
    append: (input) =>
      inTurn(async () => {
        const item = appendEvidenceItem(await rows.load(), input).at(-1)!;
        await rows.insert(item);
        return item;
      }),
    tombstone: (id) =>
      inTurn(async () => {
        const item = tombstoneEvidenceItem(await rows.load(), id).find((e) => e.id === id);
        if (item) await rows.replace(item);
      }),
  };
}

export function memoryEvidenceStore(): EvidenceStore {
  const items: EvidenceItem[] = [];
  return evidenceStore({
    load: async () => [...items],
    insert: async (item) => void items.push(item),
    replace: async (item) => void (items[item.index] = item),
  });
}
