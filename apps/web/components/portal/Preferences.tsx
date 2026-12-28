'use client';

// Display language and currency, on every portal page.
import { useEffect } from 'react';
import { Banknote, Globe } from 'lucide-react';
import {
  CURRENCIES,
  currenciesOf,
  LANGUAGES,
  langOf,
  loadRates,
  ratesDate,
  setLang,
  tr,
} from '@migrantguard/app-core';
import { STORAGE_LANG_KEY } from '@migrantguard/i18n';
import { remote } from '@/lib/client/portal-remote';
import { usePortal } from './store';

const SELECT =
  'mg-select mg-field h-10 w-full rounded-xl border border-[#DDE4EF] pl-2.5 sm:pl-8 text-[12px] font-semibold text-[#33405E]';
const ICON = 'max-sm:hidden pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#5E6B8C]';

export function Preferences() {
  const { ctx, notify } = usePortal();
  const lang = langOf(ctx.db);
  const { record, display } = currenciesOf(ctx.db);
  const date = ratesDate(ctx.db);
  const save = (values: Record<string, string>) => ctx.db.update('settings', 'settings', values);

  useEffect(() => {
    if (record !== display) loadRates(ctx.db, remote.call).catch(() => notify('Chưa lấy được tỷ giá.'));
  }, [ctx.db, record, display, notify]);

  return (
    <>
      <div className="relative w-[108px] shrink-0 lg:w-[150px]">
        <Globe size={15} className={ICON} aria-hidden="true" />
        <select
          aria-label={tr(lang, 'Ngôn ngữ')}
          className={SELECT}
          value={lang}
          onChange={(e) => {
            const code = LANGUAGES.find((l) => l.code === e.target.value)!.code;
            setLang(ctx.db, code);
            // The landing page reads the same key.
            localStorage.setItem(STORAGE_LANG_KEY, code);
          }}
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>
      </div>
      <div className="relative w-[78px] sm:w-[96px] shrink-0">
        <Banknote size={15} className={ICON} aria-hidden="true" />
        <select
          aria-label={tr(lang, 'Tiền tệ')}
          title={record !== display && date ? `ExchangeRate-API · ${date}` : undefined}
          className={SELECT}
          value={display}
          onChange={(e) => save({ currency: e.target.value })}
        >
          {CURRENCIES.map((code) => (
            <option key={code}>{code}</option>
          ))}
        </select>
      </div>
    </>
  );
}
