import { CURRENCIES } from '@migrantguard/app-core';

export interface Rates {
  date: string;
  rates: Record<string, number>;
}

const SOURCE = 'https://open.er-api.com/v6/latest/USD';
const HOURS_12 = 12 * 60 * 60 * 1000;
let cached: { at: number; value: Rates } | undefined;

/** The last good answer is kept, with its own date, when the source is unreachable. */
export async function getRates(): Promise<Rates | null> {
  if (cached && Date.now() - cached.at < HOURS_12) return cached.value;
  try {
    const res = await fetch(SOURCE, { signal: AbortSignal.timeout(8000) });
    const data = (await res.json()) as {
      result?: string;
      time_last_update_utc?: string;
      rates?: Record<string, unknown>;
    };
    if (!res.ok || data.result !== 'success' || !data.rates) throw new Error('bad answer');
    const rates = Object.fromEntries(
      CURRENCIES.map((code) => [code, Number(data.rates![code])] as const).filter(([, rate]) => rate > 0),
    );
    cached = { at: Date.now(), value: { date: String(data.time_last_update_utc ?? '').slice(5, 16), rates } };
  } catch {
    // Fall through to what is already there.
  }
  return cached?.value ?? null;
}
