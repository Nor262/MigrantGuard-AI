// Time-based one-time codes (RFC 6238: SHA-1, 6 digits, 30 seconds), as authenticator apps make them.
import crypto from 'node:crypto';
import { safeTimingEqual } from './api-helpers';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export const newTotpSecret = () =>
  Array.from({ length: 32 }, () => ALPHABET[crypto.randomInt(32)]).join('');

export function totpCode(secret: string, step: number): string {
  const bits = [...secret].map((c) => ALPHABET.indexOf(c).toString(2).padStart(5, '0')).join('');
  const key = Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const mac = crypto.createHmac('sha1', key).update(counter).digest();
  const value = mac.readUInt32BE(mac[mac.length - 1] & 15) & 0x7fffffff;
  return String(value % 1_000_000).padStart(6, '0');
}

/** The time step the code belongs to, one step of clock drift allowed; a step already used is refused. */
export function matchTotp(secret: string, code: string, usedStep = 0, now = Date.now()): number | null {
  const current = Math.floor(now / 30_000);
  for (const step of [current - 1, current, current + 1])
    if (step > usedStep && safeTimingEqual(totpCode(secret, step), code)) return step;
  return null;
}
