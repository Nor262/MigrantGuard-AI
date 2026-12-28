import { createInstance } from 'i18next';
import ICU from 'i18next-icu';
import type { SupportedLang } from './lang.js';
import { VI_DICT, type TranslationDict, type TranslationKey } from './vi.js';
import { EN_DICT } from './en.js';
import { ID_DICT } from './id.js';
import { TH_DICT } from './th.js';
import { TL_DICT } from './tl.js';
import { MY_DICT } from './my.js';
import { KM_DICT } from './km.js';
import { NE_DICT } from './ne.js';
import { APP_VI } from './app-vi.js';

export type { TranslationDict, TranslationKey };
export type AppTranslationKey = keyof typeof APP_VI;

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

// Its own instance: never touches a host application's i18next configuration.
const i18n = createInstance();
void i18n.use(ICU).init({
  lng: 'vi',
  fallbackLng: 'vi',
  initAsync: false,
  keySeparator: false,
  nsSeparator: false,
  interpolation: { escapeValue: false },
  resources: Object.fromEntries(
    Object.entries(TRANSLATIONS).map(([lang, translation]) => [
      lang,
      // App strings are not part of TRANSLATIONS, which promises the same keys in all 8 languages.
      { translation: lang === 'vi' ? { ...translation, ...APP_VI } : translation },
    ]),
  ),
});

export function translate(
  lang: SupportedLang,
  key: TranslationKey | AppTranslationKey,
  vars?: Record<string, string | number>
): string {
  // Strings are passed to ICU as text so numbers are not regrouped per locale behind the caller's back.
  const values = vars && Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, String(v)]));
  return i18n.t(key, { ...values, lng: lang });
}

export const formatDate = (iso: string, lang: SupportedLang): string => new Date(iso).toLocaleDateString(lang);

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

export type { SupportedLang };
