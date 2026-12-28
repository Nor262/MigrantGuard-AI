// Every API handler goes through `defineRoute`, so origin, auth and role checks cannot be forgotten.
import type { NextRequest } from 'next/server';
import { authenticateRequest, jsonResponse, parseSafeJsonBody, verifySameOrigin } from '@/lib/api-helpers';
import { persistState } from '@/lib/db/postgres';
import type { SignedSessionPayload } from '@/lib/server-auth';
import { getServerStore } from '@/lib/server-store';
import type { UserRole } from '@/lib/types';

/** Throw from a handler to answer with `{ error }` and this status. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

interface Guard {
  /** Message for anonymous callers. Setting it makes a session mandatory. */
  signIn?: string;
  /** Restrict to one role. Requires `signIn`. */
  only?: { role: UserRole; message: string };
}

interface Context<G extends Guard> {
  req: NextRequest;
  store: ReturnType<typeof getServerStore>;
  session: G extends { signIn: string } ? SignedSessionPayload : SignedSessionPayload | null;
}

export function defineRoute<const G extends Guard>(
  guard: G,
  handler: (ctx: Context<G>) => Response | Promise<Response>,
) {
  return async (req: NextRequest): Promise<Response> => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD' && !verifySameOrigin(req)) {
        throw new ApiError(403, 'Nguồn yêu cầu không hợp lệ.');
      }
      const { session } = authenticateRequest(req);
      if (guard.signIn && !session) throw new ApiError(401, guard.signIn);
      if (guard.only && session?.role !== guard.only.role) throw new ApiError(403, guard.only.message);
      const response = await handler({
        req,
        store: getServerStore(),
        session: session as Context<G>['session'],
      });
      // Reads can also change state (audit entries); those are saved with the next change.
      if (req.method !== 'GET' && req.method !== 'HEAD') await persistState();
      return response;
    } catch (err) {
      if (err instanceof ApiError) return jsonResponse({ error: err.message }, err.status);
      // Never leak internals to the caller.
      console.error(`[api] ${req.method} ${req.nextUrl.pathname}`, err);
      return jsonResponse({ error: 'Lỗi máy chủ. Vui lòng thử lại.' }, 500);
    }
  };
}

/** Parses a JSON object body with the size and prototype-pollution limits, or throws a 400. */
export async function readJson(req: NextRequest, maxBytes?: number) {
  const parsed = await parseSafeJsonBody<Record<string, unknown>>(req, maxBytes);
  if (!parsed.ok) throw new ApiError(400, parsed.error);
  return parsed.data;
}
