// What the design draws on a figure card besides the figure: icon chip, corner wave and seal.
import { KPI_CHIPS, KPI_SEAL, screenIcon } from '@migrantguard/app-core';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Polyline } from 'react-native-svg';
import { Icon, type IconName } from '../ui/Icon';
import { styles as kit } from '../ui/kit';

const spark = (values: number[]) => {
  const low = Math.min(...values);
  const span = Math.max(...values) - low || 1;
  return values
    .map((v, i) => `${(i / (values.length - 1)) * 84 + 2},${30 - ((v - low) / span) * 26}`)
    .join(' ');
};

export function KpiArt(props: {
  hero: boolean;
  index: number;
  go?: string;
  label: string;
  ink: string;
  trend?: number[];
  children: ReactNode;
}) {
  const [from, to, chipInk] = KPI_CHIPS[(props.index + KPI_CHIPS.length - 1) % KPI_CHIPS.length]!;
  const icon = (screenIcon(props.go) ?? (props.hero ? 'flag' : 'file')) as IconName;
  return (
    <>
      {props.hero && (
        <Svg style={art.seal} width={132} height={132} viewBox="0 0 132 132" fill="none" opacity={0.14}>
          <Circle cx={66} cy={66} r={60} stroke="#fff" strokeWidth={2.5} />
          <Circle cx={66} cy={66} r={50} stroke="#fff" strokeDasharray="2 4" />
          <Path d={KPI_SEAL.shield} stroke="#fff" strokeWidth={3} />
          <Path d={KPI_SEAL.tick} stroke="#fff" strokeWidth={4} />
        </Svg>
      )}
      <View style={art.head}>
        <LinearGradient
          colors={props.hero ? ['rgba(255,255,255,.16)', 'rgba(255,255,255,.16)'] : [from, to]}
          style={art.chip}
        >
          <Icon name={icon} size={16} color={props.hero ? '#fff' : chipInk} />
        </LinearGradient>
        <Text style={[kit.muted, art.label, { color: props.ink }]}>{props.label}</Text>
      </View>
      {props.children}
      {!!props.trend && props.trend.length > 1 && (
        <Svg style={art.spark} width={72} height={26} viewBox="0 0 88 34" fill="none">
          <Polyline
            points={spark(props.trend)}
            stroke={props.hero ? '#F3C6D3' : '#D98BA6'}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      )}
    </>
  );
}

const art = StyleSheet.create({
  seal: { position: 'absolute', right: -18, top: -22, transform: [{ rotate: '-14deg' }] },
  head: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  chip: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1 },
  spark: { marginTop: 'auto', alignSelf: 'flex-end' },
});
