// Display language and currency, on every screen's header.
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
import { useEffect, useState } from 'react';
import { Pressable, Text } from 'react-native';
import { remote } from '../remote';
import { Sheet, styles as kit } from '../ui/kit';
import { FieldInput } from './fields';
import { SecondFactor } from './SecondFactor';
import { usePortal } from './store';

export function Preferences() {
  const { ctx, notify } = usePortal();
  const [open, setOpen] = useState(false);
  const lang = langOf(ctx.db);
  const { record, display } = currenciesOf(ctx.db);
  const date = ratesDate(ctx.db);
  const save = (values: Record<string, string>) => ctx.db.update('settings', 'settings', values);
  const title = `${tr(lang, 'Ngôn ngữ')} · ${tr(lang, 'Tiền tệ')}`;

  useEffect(() => {
    if (record !== display) loadRates(ctx.db, remote.call).catch(() => notify('Chưa lấy được tỷ giá.'));
  }, [ctx.db, record, display, notify]);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        hitSlop={10}
        onPress={() => setOpen(true)}
      >
        <Text style={kit.muted}>
          {LANGUAGES.find((l) => l.code === lang)!.shortLabel} · {display}
        </Text>
      </Pressable>
      <Sheet title={title} open={open} onClose={() => setOpen(false)}>
        <FieldInput
          field={{
            key: 'lang',
            label: tr(lang, 'Ngôn ngữ'),
            type: 'select',
            options: LANGUAGES.map((l) => l.label),
          }}
          value={LANGUAGES.find((l) => l.code === lang)!.label}
          onChange={(v) => setLang(ctx.db, LANGUAGES.find((l) => l.label === v)!.code)}
        />
        <FieldInput
          field={{ key: 'currency', label: tr(lang, 'Tiền tệ'), type: 'select', options: CURRENCIES }}
          value={display}
          onChange={(v) => save({ currency: String(v) })}
        />
        {record !== display && date !== '' && <Text style={kit.muted}>ExchangeRate-API · {date}</Text>}
        <SecondFactor />
      </Sheet>
    </>
  );
}
