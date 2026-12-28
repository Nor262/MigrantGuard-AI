import type { Role, Row } from '../model.js';
import { blankRows, recordCollections } from './collections.js';
import type { Source } from './mirror.js';
import { statusOf, type Call } from './request.js';

type Sets = Record<string, { version: number; rows: Row[] }>;

/** Screen data with no dedicated API, stored whole per collection with a version check. */
export function recordSource(call: Call, role: Role, accountName: string): Source {
  const collections = recordCollections(role);
  const versions: Record<string, number> = {};
  return {
    collections,
    async load() {
      const { sets } = await call<{ sets: Sets }>('/api/portal');
      return Object.fromEntries(
        collections.map((name) => {
          versions[name] = sets[name]?.version ?? 0;
          return [name, sets[name]?.rows ?? blankRows(name, accountName)];
        }),
      );
    },
    async send(changes) {
      const notices: string[] = [];
      for (const collection of collections) {
        const change = changes[collection]!;
        if (!change.added.length && !change.removed.length && !change.edited.length) continue;
        try {
          const saved = await call<{ version: number; notice?: string }>('/api/portal', 'PATCH', {
            collection,
            version: versions[collection] ?? 0,
            rows: change.rows,
          });
          versions[collection] = saved.version;
          if (saved.notice) notices.push(saved.notice);
        } catch (error) {
          if (statusOf(error) !== 409) throw error;
          throw new Error('Dữ liệu vừa được đổi ở nơi khác. Đã tải bản mới, vui lòng nhập lại.');
        }
      }
      // Raised after every collection is sent, so the screen shows it without dropping changes.
      if (notices.length) throw new Error(notices.join(' '));
    },
  };
}
