import type { SupportedLang } from '../types';
import { VI_DICT, type TranslationDict, type TranslationKey } from './vi';
import { EN_DICT } from './en';
import { ID_DICT } from './id';
import { TH_DICT } from './th';
import { TL_DICT } from './tl';
import { MY_DICT } from './my';
import { KM_DICT } from './km';
import { NE_DICT } from './ne';

export type { TranslationDict, TranslationKey };

export const STORAGE_LANG_KEY = 'mg_lang_v1';

export const LANGUAGES: { code: SupportedLang; label: string; shortLabel: string }[] = [
  { code: 'vi', label: 'Tiếng Việt', shortLabel: 'VI' },
  { code: 'en', label: 'English', shortLabel: 'EN' },
  { code: 'id', label: 'Bahasa Indonesia', shortLabel: 'ID' },
  { code: 'th', label: 'ภาษาไทย', shortLabel: 'TH' },
  { code: 'tl', label: 'Filipino', shortLabel: 'TL' },
  { code: 'my', label: 'မြန်မာ', shortLabel: 'MY' },
  { code: 'km', label: 'ខ្មែរ', shortLabel: 'KM' },
  { code: 'ne', label: 'नेपाली', shortLabel: 'NE' },
];

export const TRANSLATIONS: Record<SupportedLang, TranslationDict> = {
  vi: VI_DICT,
  en: EN_DICT,
  id: ID_DICT,
  th: TH_DICT,
  tl: TL_DICT,
  my: MY_DICT,
  km: KM_DICT,
  ne: NE_DICT,
};

const SUPPORTED_SET = new Set<string>(LANGUAGES.map((l) => l.code));

export function isSupportedLang(value: unknown): value is SupportedLang {
  return typeof value === 'string' && SUPPORTED_SET.has(value);
}

export function translate(
  lang: SupportedLang,
  key: TranslationKey,
  vars?: Record<string, string | number>
): string {
  const dict = TRANSLATIONS[lang] ?? VI_DICT;
  let template: string = dict[key] ?? VI_DICT[key] ?? String(key);
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      template = template.replaceAll(`{${k}}`, String(v));
    }
  }
  return template;
}

const COUNTRY_KEY_MAP: Record<string, TranslationKey> = {
  TW: 'country_TW',
  KR: 'country_KR',
  MY: 'country_MY',
  JP: 'country_JP',
  SG: 'country_SG',
  SA: 'country_SA',
  DE: 'country_DE',
  AU: 'country_AU',
  VN: 'country_VN',
  ID: 'country_ID',
  TH: 'country_TH',
  PH: 'country_PH',
};

export function getCountryLabel(countryCode: string, lang: SupportedLang): string {
  const k = COUNTRY_KEY_MAP[countryCode.toUpperCase()];
  return k ? translate(lang, k) : countryCode;
}
