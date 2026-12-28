// One engine for every server-backed part of the portal: load into local collections, send local
// edits, read back. What the server refuses therefore reverts.
import type { Row } from '../model.js';
import type { Store } from '../store.js';
import { messageOf } from './request.js';

export type Rows = Record<string, Row[]>;

export interface Change {
  added: Row[];
  removed: Row[];
  edited: { before: Row; after: Row }[];
  rows: Row[];
}

export interface Source {
  /** Collections this source owns. */
  collections: readonly string[];
  load(): Promise<Rows>;
  send(changes: Record<string, Change>, known: Rows): Promise<void>;
}

declare const setInterval: (run: () => void, ms: number) => unknown;
declare const clearInterval: (timer: unknown) => void;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function diff(before: Row[], rows: Row[]): Change {
  const old = new Map(before.map((row) => [row.id, row]));
  const ids = new Set(rows.map((row) => row.id));
  return {
    rows,
    added: rows.filter((row) => !old.has(row.id)),
    removed: before.filter((row) => !ids.has(row.id)),
    edited: rows.flatMap((after) => {
      const row = old.get(after.id);
      return row && !same(row, after) ? [{ before: row, after }] : [];
    }),
  };
}

export async function mirror(
  store: Store,
  source: Source,
  warn: (message: string) => void,
  active: () => boolean = () => true,
) {
  const { collections } = source;
  let known: Rows = {};
  let stopped = false;
  const local = () => Object.fromEntries(collections.map((c) => [c, store.list(c)]));
  const changed = () => collections.some((c) => !same(store.list(c), known[c]));

  /** `sent` is what the server has just been given; anything added after that is kept. */
  const load = async (sent: Rows) => {
    const rows = await source.load();
    if (stopped || !active()) return;
    // What changed locally while the request was in flight still has to be sent.
    const added: Rows = {};
    const edited: Record<string, Map<string, Row>> = {};
    for (const c of collections) {
      const had = new Map((sent[c] ?? []).map((row) => [row.id, row]));
      const current = sent[c] ? store.list(c) : [];
      added[c] = current.filter((row) => !had.has(row.id));
      edited[c] = new Map(
        current.filter((row) => had.has(row.id) && !same(had.get(row.id), row)).map((row) => [row.id, row]),
      );
    }
    known = Object.fromEntries(collections.map((c) => [c, rows[c] ?? []]));
    for (const c of collections) {
      const next = [...added[c]!, ...known[c]!.map((row) => edited[c]!.get(row.id) ?? row)];
      if (!same(store.list(c), next)) store.replace(c, next);
    }
  };

  await load({});
  let queue: Promise<unknown> = Promise.resolve();
  let pending = false;
  const run = (job: () => Promise<void>) => {
    queue = queue.then(job).catch((error: unknown) => warn(messageOf(error)));
    return queue;
  };
  const flush = async () => {
    pending = false;
    if (stopped || !active() || !changed()) return;
    const sent = local();
    try {
      await source.send(
        Object.fromEntries(collections.map((c) => [c, diff(known[c] ?? [], sent[c]!)])),
        known,
      );
    } finally {
      await load(sent);
    }
  };
  const schedule = () => {
    if (pending || stopped || !active() || !changed()) return;
    pending = true;
    void run(flush);
  };
  const unsubscribe = store.subscribe(schedule);
  // A local edit is always sent before reading, so polling never overwrites one.
  const refresh = () => run(() => (changed() ? flush() : load(local())));
  // shortcut: polls for other devices and the other side of a case; use push when the server has it.
  const timer = setInterval(() => void refresh(), 15_000);
  return {
    refresh,
    idle: () => queue,
    stop: () => {
      stopped = true;
      clearInterval(timer);
      unsubscribe();
    },
  };
}

export type Mirror = Awaited<ReturnType<typeof mirror>>;
