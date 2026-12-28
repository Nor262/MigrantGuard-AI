import type { WorkLogEvent } from './types';
import { formatMoneyMinor } from '@migrantguard/domain';

export { formatMoneyMinor };

/**
 * Parse HH:mm into minutes from 00:00. Returns null if malformed.
 */
export function parseTimeToMinutes(hhmm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

/**
 * Compute worked minutes using half-open interval [start, end), handling overnight shifts
 * across midnight (e.g., 22:00 -> 06:00 = 480 minutes minus break).
 */
export function computeShiftMinutes(
  startTime: string,
  endTime: string,
  breakMinutes: number,
): { totalMinutes: number; overnight: boolean } | null {
  const start = parseTimeToMinutes(startTime);
  const end = parseTimeToMinutes(endTime);
  if (start === null || end === null) return null;
  if (!Number.isFinite(breakMinutes) || breakMinutes < 0) return null;

  let duration = end - start;
  let overnight = false;
  if (duration <= 0) {
    duration += 24 * 60;
    overnight = true;
  }
  const net = Math.max(0, duration - Math.round(breakMinutes));
  return { totalMinutes: net, overnight };
}

/**
 * Effective worked minutes for a WorkLogEvent, honoring append-only corrections (latest wins).
 */
export function getEffectiveEventMinutes(ev: WorkLogEvent): number {
  if (ev.corrections.length > 0) {
    return ev.corrections[ev.corrections.length - 1].newMinutes;
  }
  const calc = computeShiftMinutes(ev.startTime, ev.endTime, ev.breakMinutes);
  return calc ? calc.totalMinutes : 0;
}
