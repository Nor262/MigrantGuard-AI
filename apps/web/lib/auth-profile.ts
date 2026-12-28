// The choices sign-up asks for after the code: where the worker works and how they use the app.
import { isSupportedLang } from '@migrantguard/i18n';
import { sanitizePlainText } from '@/lib/security';
import type { StoredAccount } from '@/lib/server-store';
import type { DataMode, JourneyStage } from '@/lib/types';

export const VALID_STAGES = new Set<JourneyStage>([
  'pre_departure',
  'contract_signing',
  'working',
  'wage_and_rights',
  'returning',
]);
export const VALID_DATA_MODES = new Set<DataMode>(['local_only', 'with_specialist', 'multi_device']);

/** Takes only the values it knows; anything else leaves the account as it was. */
export function saveProfile(account: StoredAccount, body: Record<string, unknown>): void {
  if (isSupportedLang(body.language)) account.language = body.language;
  if (VALID_STAGES.has(body.stage as JourneyStage)) account.stage = body.stage as JourneyStage;
  if (VALID_DATA_MODES.has(body.dataMode as DataMode)) account.dataMode = body.dataMode as DataMode;
  if (typeof body.countryCode === 'string')
    account.countryCode = sanitizePlainText(body.countryCode, 8).toUpperCase();
  if (typeof body.currency === 'string') account.currency = sanitizePlainText(body.currency, 8).toUpperCase();
}
