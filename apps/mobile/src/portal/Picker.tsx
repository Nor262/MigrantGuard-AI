import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import {
  calendarNames,
  dateText,
  HOURS,
  MINUTES,
  monthGrid,
  monthText,
  PERIOD_PREFIX,
  PICKER_PLACEHOLDER,
  readPicked,
  renderLang,
  shiftMonth,
  timeText,
  type PickerKind,
} from '@migrantguard/app-core';
import { color } from '@migrantguard/ui-tokens';
import { Button, styles as kit } from '../ui/kit';

function Cell({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={{
        minHeight: 40,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: selected ? color.navy : 'transparent',
      }}
      onPress={onPress}
    >
      <Text style={[kit.text, selected && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

/** A text field that can be typed into, with a calendar or clock that opens under it. */
export function PickerInput({
  kind,
  label,
  value,
  onChange,
}: {
  kind: PickerKind;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <View style={kit.row}>
        <TextInput
          accessibilityLabel={label}
          style={[kit.input, { flex: 1 }]}
          value={value}
          onChangeText={onChange}
          keyboardType="numbers-and-punctuation"
          placeholder={PICKER_PLACEHOLDER[kind]}
          placeholderTextColor={color.muted}
        />
        <Button
          small
          kind="plain"
          label={kind === 'time' ? 'Chọn giờ' : 'Mở lịch'}
          onPress={() => setOpen(!open)}
        />
      </View>
      {open &&
        (kind === 'time' ? (
          <TimeColumns value={value} onChange={onChange} close={() => setOpen(false)} />
        ) : (
          <Calendar
            kind={kind}
            value={value}
            onPick={(text) => {
              onChange(text);
              setOpen(false);
            }}
          />
        ))}
      {open && <Button small label="Xong" onPress={() => setOpen(false)} />}
    </View>
  );
}

function Calendar({
  kind,
  value,
  onPick,
}: {
  kind: PickerKind;
  value: string;
  onPick: (text: string) => void;
}) {
  const names = calendarNames(renderLang());
  const picked = readPicked(value, new Date());
  const [view, setView] = useState({ year: picked.year, month: picked.month });
  const byDay = kind === 'date';
  const move = (by: number) => setView(shiftMonth(view.year, view.month, byDay ? by : by * 12));
  const monthValue = (month: number) =>
    (kind === 'period' ? PERIOD_PREFIX : '') + monthText(view.year, month);
  const width = byDay ? '14.28%' : '25%';

  return (
    <View style={{ gap: 6 }}>
      <View style={kit.row}>
        <Button small kind="plain" label="‹" onPress={() => move(-1)} />
        <Text style={[kit.text, { flex: 1, textAlign: 'center' }]}>
          {byDay ? names.title(view.year, view.month) : view.year}
        </Text>
        <Button small kind="plain" label="›" onPress={() => move(1)} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {byDay
          ? [
              ...names.weekdays.map((day) => (
                <Text key={day} style={[kit.muted, { width, textAlign: 'center' }]}>
                  {day}
                </Text>
              )),
              ...monthGrid(view.year, view.month).map((day, i) => (
                <View key={day ?? `pad-${i}`} style={{ width }}>
                  {day !== null && (
                    <Cell
                      label={String(day)}
                      selected={value === dateText(view.year, view.month, day)}
                      onPress={() => onPick(dateText(view.year, view.month, day))}
                    />
                  )}
                </View>
              )),
            ]
          : names.months.map((name, i) => (
              <View key={name} style={{ width }}>
                <Cell
                  label={name}
                  selected={value === monthValue(i + 1)}
                  onPress={() => onPick(monthValue(i + 1))}
                />
              </View>
            ))}
      </View>
    </View>
  );
}

function TimeColumns({
  value,
  onChange,
  close,
}: {
  value: string;
  onChange: (value: string) => void;
  close: () => void;
}) {
  const { hour, minute } = readPicked(value, new Date());
  const column = (label: string, list: number[], current: number | null, pick: (n: number) => void) => (
    <View>
      <Text style={[kit.muted, { textAlign: 'center' }]}>{label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {list.map((n) => (
          <View key={n} style={{ width: '16.66%' }}>
            <Cell label={String(n).padStart(2, '0')} selected={current === n} onPress={() => pick(n)} />
          </View>
        ))}
      </View>
    </View>
  );
  return (
    <View style={{ gap: 6 }}>
      {column('Giờ', HOURS, hour, (h) => onChange(timeText(h, minute ?? 0)))}
      {column('Phút', MINUTES, minute, (m) => {
        onChange(timeText(hour ?? 8, m));
        close();
      })}
    </View>
  );
}
