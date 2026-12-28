import type { EvidenceItem } from '@migrantguard/domain';
import type { EvidenceStore, NewEvidence } from '@migrantguard/local-core';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { getEvidenceStore } from '../../storage';

/** `items` is undefined until the store has been read, so "unknown" is never shown as zero. */
export function useEvidence() {
  const [items, setItems] = useState<EvidenceItem[]>();
  const [failed, setFailed] = useState(false);

  const run = useCallback(async (job?: (store: EvidenceStore) => Promise<unknown>) => {
    try {
      const store = await getEvidenceStore();
      await job?.(store);
      setItems(await store.list());
      setFailed(false);
      return true;
    } catch {
      setFailed(true);
      return false;
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void run();
    }, [run]),
  );

  return {
    items,
    failed,
    reload: () => run(),
    add: (input: NewEvidence) => run((store) => store.append(input)),
    remove: (id: string) => run((store) => store.tombstone(id)),
  };
}
