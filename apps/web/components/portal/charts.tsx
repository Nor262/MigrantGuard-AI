'use client';

import { axisMax, langOf, tr, type Block } from '@migrantguard/app-core';
import { usePortal } from './store';

type Chart = Extract<Block, { type: 'chart' }>;
export const COLORS = ['#5B84BF', '#D98BA6', '#9B8FD0', '#E8B04B', '#5BB89A', '#46598C'];
const fmt = (v: number) => v.toLocaleString('vi-VN', { maximumFractionDigits: 1 });

const Legend = ({ names }: { names: string[] }) => (
  <ul className="mg-text-helper flex flex-wrap gap-x-4 gap-y-1 mt-2">
    {names.map((name, i) => (
      <li key={name} className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
        {name}
      </li>
    ))}
  </ul>
);

function Donut({ block, empty, summary }: { block: Chart; empty: boolean; summary: string }) {
  const lang = langOf(usePortal().ctx.db);
  const data = block.series[0]!.values.map((v) => Math.max(0, v ?? 0));
  const total = data.reduce((a, b) => a + b, 0) || 1;
  return (
    <div className="flex flex-wrap items-center gap-5">
      <div className="relative shrink-0">
        <svg viewBox="0 0 42 42" className="mg-reveal size-32 -rotate-90" role="img" aria-label={summary}>
          <circle cx="21" cy="21" r="15.9" fill="none" strokeWidth="6" stroke="#E8EDF6" />
          {!empty &&
            data.map((v, i) => (
              <circle
                key={block.labels[i]}
                cx="21"
                cy="21"
                r="15.9"
                fill="none"
                strokeWidth="6"
                stroke={COLORS[i % COLORS.length]}
                // A hair of white between slices.
                strokeDasharray={`${Math.max(0, (v / total) * 100 - 0.8)} ${100 - Math.max(0, (v / total) * 100 - 0.8)}`}
                strokeDashoffset={-(data.slice(0, i).reduce((a, b) => a + b, 0) / total) * 100}
              />
            ))}
        </svg>
        {!empty && (
          <span className="absolute inset-0 grid place-content-center text-center">
            <b className="font-display text-lg leading-none">{fmt(total)}</b>
            {block.unit && <span className="mg-text-caption text-[#5E6B8C]">{block.unit}</span>}
          </span>
        )}
        {empty && (
          <span className="mg-text-caption absolute inset-0 grid place-items-center text-[#5E6B8C]">
            {tr(lang, 'Chưa có số')}
          </span>
        )}
      </div>
      <ul className="mg-text-helper space-y-1.5 flex-1 min-w-40">
        {block.labels.map((label, i) => (
          <li key={label} className="flex items-center gap-2 tabular-nums">
            <span className="size-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
            <span className="mr-auto">{label}</span>
            <b className="font-mono font-semibold">
              {empty ? '—' : `${Math.round((data[i]! / total) * 100)}%`}
            </b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Axis, gridlines, time ticks and legend are drawn even with nothing to plot: no figure is made up. */
export function ChartView({ block }: { block: Chart }) {
  const values = block.series.flatMap((s) => s.values).filter((v): v is number => v !== null);
  // A recorded zero is plotted; only the absence of figures is empty. A ring needs a total.
  const empty = block.chart === 'donut' ? !values.some((v) => v > 0) : values.length === 0;
  const lang = langOf(usePortal().ctx.db);
  const emptyText = tr(lang, block.empty ?? 'Chưa đủ dữ liệu để vẽ biểu đồ.');
  const summary = empty
    ? emptyText
    : block.series
        .map(
          (s) =>
            `${s.name}: ${block.labels.map((label, i) => `${label} ${s.values[i] === null ? 'chưa đủ dữ liệu' : fmt(s.values[i]!)}`).join(', ')}`,
        )
        .join('. ');

  if (block.chart === 'donut') return <Donut block={block} empty={empty} summary={summary} />;

  // With nothing to plot the axis keeps a plain scale (money or counts): it holds no figure.
  const max = empty ? (block.unit ? 1000 : 10) : axisMax(Math.max(...values));
  const min = empty ? 0 : -(Math.min(...values) < 0 ? axisMax(-Math.min(...values)) : 0);
  // Height of a value above the bottom of the plot, in percent.
  const up = (v: number) => ((v - min) / (max - min)) * 100;
  const x = (i: number) => ((i + 0.5) / block.labels.length) * 100;
  const ticks = [1, 0.75, 0.5, 0.25, 0];
  return (
    <div>
      <div className="flex gap-2">
        <div
          className="mg-text-caption relative w-12 h-36 shrink-0 text-right font-mono tabular-nums text-[#5E6B8C]"
          aria-hidden="true"
        >
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 translate-y-1/2" style={{ bottom: `${t * 100}%` }}>
              {fmt(min + (max - min) * t)}
            </span>
          ))}
        </div>
        <div className="relative flex-1 h-36" role="img" aria-label={summary}>
          {ticks.map((t) => (
            <span
              key={t}
              className={`absolute inset-x-0 border-t ${t === 0 ? 'border-[#C9D2E6]' : 'border-[#E8EDF6]'}`}
              style={{ bottom: `${t * 100}%` }}
            />
          ))}
          {empty ? (
            <p className="mg-text-helper absolute inset-0 grid place-items-center px-3 text-center text-[#5E6B8C]">
              {emptyText}
            </p>
          ) : block.chart === 'line' ? (
            <>
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="mg-reveal absolute inset-0 size-full overflow-visible"
              >
                {block.series.map((s, i) => (
                  <polyline
                    key={s.name}
                    fill="none"
                    stroke={COLORS[i % COLORS.length]}
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                    points={s.values.map((v, j) => (v === null ? '' : `${x(j)},${100 - up(v)}`)).join(' ')}
                  />
                ))}
              </svg>
              {block.series.map((s, i) =>
                s.values.map((v, j) =>
                  v === null ? null : (
                    <span
                      key={`${s.name}-${block.labels[j]}`}
                      title={`${s.name} · ${block.labels[j]}: ${fmt(v)}`}
                      className="absolute size-2 -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-white"
                      style={{ left: `${x(j)}%`, bottom: `${up(v)}%`, background: COLORS[i % COLORS.length] }}
                    >
                      {/* With one series the figure is written by its point. */}
                      {block.series.length === 1 && (
                        <b className="mg-text-caption absolute bottom-full left-1/2 -translate-x-1/2 pb-0.5 font-mono tabular-nums">
                          {fmt(v)}
                        </b>
                      )}
                    </span>
                  ),
                ),
              )}
            </>
          ) : (
            <div className="absolute inset-0 flex">
              {block.labels.map((label, i) => (
                <div key={label} className="relative flex-1 flex justify-center gap-1">
                  {block.series.map((s, j) => {
                    const v = s.values[i] ?? null;
                    return (
                      <div key={s.name} className="relative w-full max-w-6">
                        {v !== null && (
                          <span
                            title={`${s.name}: ${fmt(v)}`}
                            className={`mg-grow absolute inset-x-0 hover:brightness-110 rounded-md`}
                            style={{
                              bottom: `${up(Math.min(v, 0))}%`,
                              height: `${up(Math.max(v, 0)) - up(Math.min(v, 0))}%`,
                              background: COLORS[j % COLORS.length],
                            }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="mg-text-caption flex pl-14 mt-1.5 text-[#5E6B8C]">
        {block.labels.map((label) => (
          <span key={label} className="flex-1 min-w-0 text-center truncate">
            {label.replace(/\/\d{4}$/, '')}
            <span className="max-sm:hidden">{label.match(/\/\d{4}$/)?.[0]}</span>
          </span>
        ))}
      </div>
      <Legend names={block.series.map((s) => s.name)} />
    </div>
  );
}
