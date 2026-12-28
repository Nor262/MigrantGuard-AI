'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  getCountryLabel,
  isSupportedLang,
  LANGUAGES,
  STORAGE_LANG_KEY,
  translate,
  type TranslationKey,
} from '@migrantguard/i18n';
import type { SupportedLang } from '@/lib/types';

interface I18nContextValue {
  lang: SupportedLang;
  setLang: (next: SupportedLang) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  countryLabel: (code: string) => string;
  languages: typeof LANGUAGES;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  initialLang = 'vi',
  children,
}: {
  initialLang?: SupportedLang;
  children: ReactNode;
}) {
  const [lang, setLangState] = useState<SupportedLang>(initialLang);

  // Hydrate persisted language from localStorage cleanly after hydration completes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const timer = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(STORAGE_LANG_KEY);
        if (isSupportedLang(stored) && stored !== initialLang) {
          setLangState(stored);
        }
      } catch {
        // Ignore storage restrictions
      }
    }, 0);
    return () => {
      window.clearTimeout(timer);
    };
  }, [initialLang]);

  // Keep <html lang="..."> synchronized for proper multi-script font shaping & accessibility
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const setLang = useCallback((next: SupportedLang) => {
    if (!isSupportedLang(next)) return;
    setLangState(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_LANG_KEY, next);
      } catch {
        // Ignore storage quota / private mode failures
      }
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) =>
      translate(lang, key, vars),
    [lang]
  );

  const countryLabel = useCallback(
    (code: string) => getCountryLabel(code, lang),
    [lang]
  );

  const value = useMemo<I18nContextValue>(
    () => ({ lang, setLang, t, countryLabel, languages: LANGUAGES }),
    [lang, setLang, t, countryLabel]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    // Graceful fallback if rendered outside provider in isolated tests
    return {
      lang: 'vi',
      setLang: () => {},
      t: (key, vars) => translate('vi', key, vars),
      countryLabel: (code) => getCountryLabel(code, 'vi'),
      languages: LANGUAGES,
    };
  }
  return ctx;
}
