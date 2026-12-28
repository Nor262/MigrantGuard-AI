import { axisMax, type Block } from '@migrantguard/app-core';
import { chart as SERIES } from '@migrantguard/ui-tokens';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';
import { styles as kit } from '../ui/kit';
import { font } from '../ui/theme';

type Chart = Extract<Block, { type: 'chart' }>;
const fmt = (v: number) => v.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
const colorAt = (i: number) => SERIES[i % SERIES.length]!;
const PLOT = 130;

function Legend({ names }: { names: string[] }) {
  return (
    <View style={[kit.wrap, { gap: 14 }]}>
      {names.map((name, i) => (
        <View key={name} style={[kit.row, { gap: 6 }]}>
          <View style={[styles.swatch, { backgroundColor: colorAt(i) }]} />
          <Text style={kit.muted}>{name}</Text>
        </View>
      ))}
    </View>
  );
}

/** A ring with the total in its middle and the shares beside it. No figures: an empty ring and dashes. */
function Donut({ block, summary }: { block: Chart; summary: string }) {
  const data = block.series[0]!.values.map((v) => Math.max(0, v ?? 0));
  const total = data.reduce((a, b) => a + b, 0);
  const share = (v: number) => (total ? (v / total) * 100 : 0);
  return (
    <View style={[kit.row, { gap: 16 }]} accessible accessibilityLabel={summary}>
      <View style={styles.ring}>
        <Svg width={126} height={126} viewBox="0 0 42 42" rotation={-90}>
          <Circle cx="21" cy="21" r="15.9" fill="none" strokeWidth="5.5" stroke="#E8EDF6" />
          {data.map((v, i) =>
            v ? (
              <Circle
                key={block.labels[i]}
                cx="21"
                cy="21"
                r="15.9"
                fill="none"
                strokeWidth="5.5"
                stroke={colorAt(i)}
                strokeDasharray={`${share(v) - 0.8} ${100 - share(v) + 0.8}`}
                strokeDashoffset={-share(data.slice(0, i).reduce((a, b) => a + b, 0))}
              />
            ) : null,
          )}
        </Svg>
        <View style={styles.centre}>
          <Text style={total ? styles.total : kit.muted}>{total ? fmt(total) : 'Chưa có số'}</Text>
          {!!total && !!block.unit && <Text style={styles.unit}>{block.unit}</Text>}
        </View>
      </View>
      <View style={{ flex: 1, gap: 7 }}>
        {block.labels.map((label, i) => (
          <View key={label} style={[kit.row, { gap: 7 }]}>
            <View style={[styles.swatch, { backgroundColor: colorAt(i) }]} />
            <Text style={[kit.muted, { flex: 1 }]} numberOfLines={1}>
              {label}
            </Text>
            <Text style={styles.share}>{total ? `${Math.round(share(data[i]!))}%` : '–'}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export function ChartView({ block }: { block: Chart }) {
  const values = block.series.flatMap((s) => s.values).filter((v): v is number => v !== null);
  const empty = !values.some((v) => v !== 0);
  const summary = block.series
    .map(
      (s) =>
        `${s.name}: ${block.labels.map((l, i) => `${l} ${s.values[i] === null ? 'chưa đủ dữ liệu' : fmt(s.values[i]!)}`).join(', ')}`,
    )
    .join('. ');

  if (block.chart === 'donut') return <Donut block={block} summary={summary} />;

  // With nothing to plot the axis keeps a plain scale: it holds no figure.
  const max = empty ? (block.unit ? 1000 : 10) : axisMax(Math.max(...values));
  const min = Math.min(0, ...values);
  const y = (v: number) => PLOT - ((v - min) / (max - min)) * PLOT;
  const x = (i: number) => ((i + 0.5) / block.labels.length) * 100;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => min + (max - min) * t);
  return (
    <View style={{ gap: 6 }} accessible accessibilityLabel={summary}>
      <Legend names={block.series.map((s) => s.name)} />
      <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
        <View style={styles.yAxis}>
          {ticks.map((t) => (
            <Text key={t} style={[styles.tick, { position: 'absolute', right: 0, top: y(t) - 6 }]}>
              {fmt(t)}
            </Text>
          ))}
        </View>
        <View style={{ flex: 1, height: PLOT }}>
          <Svg width="100%" height={PLOT} viewBox={`0 0 100 ${PLOT}`} preserveAspectRatio="none">
            {ticks.map((t) => (
              <Line key={t} x1="0" x2="100" y1={y(t)} y2={y(t)} stroke="#E8EDF6" strokeWidth="1" />
            ))}
            {block.chart === 'line' &&
              block.series.map((s, i) => (
                <Polyline
                  key={s.name}
                  fill="none"
                  stroke={colorAt(i)}
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                  points={s.values
                    .map((v, j) => (v === null ? '' : `${x(j)},${y(v)}`))
                    .filter(Boolean)
                    .join(' ')}
                />
              ))}
          </Svg>
          {block.chart !== 'line' && (
            <View style={[StyleSheet.absoluteFill, { flexDirection: 'row' }]}>
              {block.labels.map((label, i) => (
                <View key={label} style={styles.group}>
                  {block.series.map((s, j) => (
                    <View
                      key={s.name}
                      style={[
                        styles.bar,
                        {
                          backgroundColor: colorAt(j),
                          height: ((s.values[i] ?? 0) / (max - min)) * PLOT,
                          marginBottom: -y(0) + PLOT,
                        },
                      ]}
                    />
                  ))}
                </View>
              ))}
            </View>
          )}
          {empty && (
            <View style={[StyleSheet.absoluteFill, styles.note]}>
              <Text style={[kit.muted, styles.noteText]}>
                {block.empty ?? 'Chưa đủ dữ liệu để vẽ biểu đồ.'}
              </Text>
            </View>
          )}
        </View>
      </View>
      <View style={styles.xAxis}>
        {block.labels.map((label) => (
          <Text key={label} style={[styles.tick, { flex: 1, textAlign: 'center' }]} numberOfLines={1}>
            {label.replace(/\/\d{4}$/, '')}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  swatch: { width: 9, height: 9, borderRadius: 5 },
  ring: { width: 126, height: 126 },
  centre: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  total: { fontFamily: font.display, fontSize: 19, color: '#2B3656' },
  unit: { fontFamily: font.regular, fontSize: 10.5, color: '#5E6B8C' },
  share: { fontFamily: font.bold, fontSize: 12.5, color: '#2B3656' },
  yAxis: { width: 40, height: PLOT },
  xAxis: { flexDirection: 'row', marginLeft: 46 },
  tick: { fontFamily: font.regular, fontSize: 9.5, color: '#6B7794' },
  group: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 3 },
  bar: { flex: 1, maxWidth: 14, borderRadius: 4 },
  note: { alignItems: 'center', justifyContent: 'center' },
  noteText: { backgroundColor: '#FFFFFF', paddingHorizontal: 8, textAlign: 'center' },
});
