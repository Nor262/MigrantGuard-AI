import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  extractBearerToken,
  hashPasswordScrypt,
  signSessionToken,
  verifyPasswordScrypt,
  verifySessionToken,
  type SignedSessionPayload,
} from './server-auth';
import { getServerStore } from './server-store';

export const SECURITY_HEADERS: Record<string, string> = {
  'Cache-Control': 'no-store, max-age=0',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

export function jsonResponse<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status, headers: SECURITY_HEADERS });
}

/**
 * Defense-in-depth same-origin verification for state-changing requests (POST/PATCH/DELETE).
 * Allows same-origin browser requests and non-browser clients without an Origin header,
 * while rejecting mismatched cross-origin requests.
 */
export function verifySameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true;
  try {
    const reqOrigin = new URL(origin).origin;
    const expectedOrigin = req.nextUrl.origin;
    if (reqOrigin === expectedOrigin) return true;
    const appUrl = process.env.APP_URL?.trim();
    if (appUrl && new URL(appUrl).origin === reqOrigin) return true;
    return false;
  } catch {
    return false;
  }
}

export function safeTimingEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function authenticateRequest(req: NextRequest): {
  session: SignedSessionPayload | null;
  token: string | null;
} {
  const token = extractBearerToken(req.headers.get('authorization'));
  if (!token) return { session: null, token: null };
  const store = getServerStore();
  if (store.revokedTokens.has(token)) {
    return { session: null, token: null };
  }
  const session = verifySessionToken(token);
  if (!session) return { session: null, token: null };

  // Invalidate tokens minted before the user's latest password reset.
  const account = store.accounts.find((a) => a.id === session.sub);
  if (account && account.passwordChangedAtMs > 0 && session.iat * 1000 < account.passwordChangedAtMs) {
    return { session: null, token: null };
  }
  return { session, token };
}

function hasDangerousKeysDeep(value: unknown, depth = 0): boolean {
  if (depth > 8 || !value || typeof value !== 'object') return false;
  if (Array.isArray(value)) {
    return value.some((item) => hasDangerousKeysDeep(item, depth + 1));
  }
  const record = value as Record<string, unknown>;
  if (
    Object.prototype.hasOwnProperty.call(record, '__proto__') ||
    Object.prototype.hasOwnProperty.call(record, 'constructor') ||
    Object.prototype.hasOwnProperty.call(record, 'prototype')
  ) {
    return true;
  }
  return Object.values(record).some((v) => hasDangerousKeysDeep(v, depth + 1));
}

/**
 * Reject prototype-pollution keys (recursively) and oversized JSON payloads safely.
 */
export async function parseSafeJsonBody<T extends Record<string, unknown>>(
  req: NextRequest,
  maxBytes = 64 * 1024
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  const contentLength = Number(req.headers.get('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return { ok: false, error: 'Dữ liệu gửi lên vượt quá kích thước cho phép.' };
  }
  try {
    const raw = await req.text();
    if (raw.length > maxBytes) {
      return { ok: false, error: 'Dữ liệu gửi lên vượt quá kích thước cho phép.' };
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Định dạng JSON không hợp lệ.' };
    }
    if (hasDangerousKeysDeep(parsed)) {
      return { ok: false, error: 'Trường dữ liệu không hợp lệ.' };
    }
    return { ok: true, data: parsed as T };
  } catch {
    return { ok: false, error: 'Không thể đọc dữ liệu yêu cầu.' };
  }
}

export { hashPasswordScrypt, signSessionToken, verifyPasswordScrypt };
