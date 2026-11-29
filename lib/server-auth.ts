import crypto from 'node:crypto';
import type { UserRole } from './types';

// Ephemeral fallback secret per server boot (shared across Next.js route bundles via globalThis)
const globalForAuth = globalThis as unknown as {
  __mgSessionSecret?: string;
};

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) return envSecret;
  if (!globalForAuth.__mgSessionSecret) {
    globalForAuth.__mgSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalForAuth.__mgSessionSecret;
}

export function hashPasswordScrypt(password: string, existingSalt?: string): string {
  const salt = existingSalt ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordScrypt(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export interface SignedSessionPayload {
  sub: string;
  role: UserRole;
  displayName: string;
  contact: string;
  iat: number;
  exp: number;
}

export function signSessionToken(
  payload: Omit<SignedSessionPayload, 'iat' | 'exp'>,
  ttlSeconds = 60 * 60 * 8
): string {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: SignedSessionPayload = {
    ...payload,
