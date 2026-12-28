import { ActionButton } from './actions';
import { styles as kit } from '../ui/kit';
import { StyleSheet, Text, View } from 'react-native';
import { TONE } from './look';
import { color } from '@migrantguard/ui-tokens';
import { font } from '../ui/theme';
import { type Action, type Outcome, type Role, type Tone } from '@migrantguard/app-core';
import { type ReactNode } from 'react';

export interface Props {
  role: Role;
  onOutcome: (outcome: Outcome) => void;
}

export function Chip({ tone = 'grey', children }: { tone?: Tone; children: string }) {
  return (
    <View style={[styles.chip, { backgroundColor: TONE[tone].bg }]}>
      <Text style={[styles.chipText, { color: TONE[tone].ink }]}>{children}</Text>
    </View>
  );
}

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View style={kit.card}>
      {!!title && (
        <Text style={kit.cardTitle} accessibilityRole="header">
          {title}
        </Text>
      )}
      {children}
    </View>
  );
}

export function Actions({ actions, onOutcome }: { actions?: Action[]; onOutcome: Props['onOutcome'] }) {
  if (!actions?.length) return null;
  return (
    <View style={kit.wrap}>
      {actions.map((a) => (
        <ActionButton key={a.id} action={a} onOutcome={onOutcome} small />
      ))}
    </View>
  );
}

export const styles = StyleSheet.create({
  chip: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  chipText: { fontFamily: font.semibold, fontSize: 11.5 },
  filter: {
    borderRadius: 999,
    backgroundColor: '#EEF1F7',
    paddingHorizontal: 13,
    minHeight: 36,
    justifyContent: 'center',
  },
  line: { borderTopWidth: 1, borderTopColor: '#E2E8F4', paddingTop: 10, gap: 8 },
  pair: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 14 },
  value: { flexShrink: 1, textAlign: 'right' },
  iconBox: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  bubble: { maxWidth: '85%', borderRadius: 16, padding: 11, gap: 4 },
  mine: { alignSelf: 'flex-end', backgroundColor: color.navy },
  theirs: { alignSelf: 'flex-start', backgroundColor: color.canvas },
  kpi: {
    width: '100%',
    minHeight: 122,
    overflow: 'hidden',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F4',
    backgroundColor: color.surface,
    padding: 14,
    gap: 3,
  },
  kpiValue: { fontFamily: font.display, fontSize: 25, lineHeight: 31, marginTop: 6 },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#EEF1F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
