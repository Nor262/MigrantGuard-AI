import { renderLang } from '@migrantguard/app-core';
import { translate, type AppTranslationKey, type TranslationKey } from '@migrantguard/i18n';

export type Key = AppTranslationKey | TranslationKey;

export const t = (key: Key, vars?: Record<string, string | number>): string =>
  translate(renderLang(), key, vars);
