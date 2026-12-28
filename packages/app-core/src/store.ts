import type { Row, Values } from './model.js';

export type Db = Record<string, Row[]>;

/** Where the database is kept between sessions: localStorage on web, SQLite on the app. */
export interface Persistence {
  load(): string | null;
  save(data: string): void;
}

export class Store {
  private db: Db;
  private version = 0;
  private listeners = new Set<() => void>();

  constructor(
    private readonly seed: () => Db,
    private readonly persistence?: Persistence,
  ) {
    this.db = this.load() ?? seed();
  }

  private load(): Db | null {
    try {
      const raw = this.persistence?.load();
      const data: unknown = raw ? JSON.parse(raw) : null;
      // Unknown collections from an older build are filled from the seed.
      return data && typeof data === 'object' ? { ...this.seed(), ...(data as Db) } : null;
    } catch {
      return null;
    }
  }

  private commit(): void {
    this.version += 1;
    this.persistence?.save(JSON.stringify(this.db));
    this.listeners.forEach((listener) => listener());
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getVersion = (): number => this.version;

  list(collection: string): Row[] {
    return this.db[collection] ?? [];
  }

  get(collection: string, id: string): Row | undefined {
    return this.list(collection).find((row) => row.id === id);
  }

  /** Puts in rows that came from elsewhere, keeping their ids. */
  replace(collection: string, rows: Row[]): void {
    this.db[collection] = rows;
    this.commit();
  }

  insert(collection: string, values: Values, id?: string): Row {
    const next = this.list(collection).reduce(
      (max, row) => Math.max(max, Number(row.id.split('-')[1]) || 0),
      0,
    );
    const row: Row = { ...values, id: id ?? `${collection}-${next + 1}` };
    this.db[collection] = [row, ...this.list(collection)];
    this.commit();
    return row;
  }

  update(collection: string, id: string, values: Values): void {
    this.db[collection] = this.list(collection).map((row) =>
      row.id === id ? { ...row, ...values, id } : row,
    );
    this.commit();
  }

  remove(collection: string, id: string): void {
    this.db[collection] = this.list(collection).filter((row) => row.id !== id);
    this.commit();
  }

  reset(): void {
    // Choices about this device, such as the display language, outlive the account.
    const prefs = this.db.prefs;
    this.db = { ...this.seed(), ...(prefs && { prefs }) };
    this.commit();
  }
}
