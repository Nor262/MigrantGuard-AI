/** How a platform talks to the server. It rejects with the server's message on failure. */
export type Request = (
  path: `/api/${string}`,
  init: { method: 'GET' | 'POST' | 'PATCH'; body?: unknown; token?: string },
) => Promise<unknown>;

export type Call = <T>(
  path: `/api/${string}`,
  method?: 'POST' | 'PATCH',
  body?: Record<string, unknown>,
) => Promise<T>;

/** A failure carrying the HTTP status, so a stale write can be told from a broken one. */
export const statusOf = (error: unknown): number =>
  Number((error as { status?: unknown } | null)?.status) || 0;

export const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : 'Không kết nối được máy chủ';
