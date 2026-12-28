// The only place client code talks to /api. Components never call fetch directly.
export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function api<T>(
  path: `/api/${string}`,
  { method = 'GET', token, body }: { method?: 'GET' | 'POST' | 'PATCH'; token?: string; body?: unknown } = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    // Longer than the slowest server path (reading a document, 90 s).
    signal: AbortSignal.timeout(120_000),
  }).catch(() => {
    throw new ApiRequestError(0, 'Không kết nối được máy chủ. Thử lại sau.');
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) throw new ApiRequestError(res.status, data?.error ?? `HTTP ${res.status}`);
  return data as T;
}
