// The server state as flat rows, one per record, and back again.

export interface StateRow {
  collection: string;
  id: string;
  position: number;
  json: string;
}

const SINGLE = '_';

export const rowKey = (row: { collection: string; id: string }) => `${row.collection}\u0000${row.id}`;

export function toRows(state: object): StateRow[] {
  const rows: StateRow[] = [];
  const add = (collection: string, id: string, position: number, value: unknown) =>
    rows.push({ collection, id, position, json: JSON.stringify(value) });
  for (const [collection, value] of Object.entries(state)) {
    if (value instanceof Map) [...value].forEach(([id, item], i) => add(collection, String(id), i, item));
    else if (value instanceof Set) [...value].forEach((item, i) => add(collection, String(item), i, item));
    else if (Array.isArray(value))
      value.forEach((item, i) => add(collection, String((item as { id?: unknown })?.id ?? i), i, item));
    else if (value !== undefined) add(collection, SINGLE, 0, value);
  }
  return rows;
}

/** Lays saved rows over `base`, which says what kind each collection is. */
export function fromRows<T extends object>(
  base: T,
  rows: { collection: string; id: string; data: unknown }[],
): T {
  const byCollection = new Map<string, { id: string; data: unknown }[]>();
  for (const row of rows) {
    const list = byCollection.get(row.collection) ?? [];
    list.push(row);
    byCollection.set(row.collection, list);
  }
  const state: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [name, current] of Object.entries(state)) {
    const saved = byCollection.get(name) ?? [];
    if (current instanceof Map) state[name] = new Map(saved.map((r) => [r.id, r.data]));
    else if (current instanceof Set) state[name] = new Set(saved.map((r) => r.data));
    else if (Array.isArray(current)) state[name] = saved.map((r) => r.data);
    else if (saved.length) state[name] = saved[0]!.data;
  }
  return state as T;
}
