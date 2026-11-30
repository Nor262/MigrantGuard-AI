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
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'Cross-Origin-Resource-Policy': 'same-origin',
};

export function jsonResponse<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status, headers: SECURITY_HEADERS });
}

/**
 * Derive a privacy-preserving hashed client IP bucket for rate limiting & anonymous budget isolation.
 */
export function getClientIpKey(req: NextRequest): string {
  const raw =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip')?.trim() ||
    'local';
  return crypto.createHash('sha256').update(raw).digest('hex').slice(0, 16);
}

/**
 * Defense-in-depth same-origin verification for state-changing requests (POST/PATCH/DELETE).
 * Blocks cross-site browser requests via Sec-Fetch-Site and mismatched Origin headers.
 */
export function verifySameOrigin(req: NextRequest): boolean {
  const secFetchSite = req.headers.get('sec-fetch-site')?.toLowerCase();
  if (secFetchSite === 'cross-site') {
    return false;
  }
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
