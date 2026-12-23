'use client';

import { useId, useState } from 'react';
import type { TrendPoint } from '@/lib/types';

interface BarDatum {
  label: string;
  value: number;
  displayValue: string;
  color: string;
}

export function HorizontalComparisonChart({
  items,
  maxValue,
}: {
  items: BarDatum[];
  maxValue?: number;
}) {
  const max = maxValue ?? Math.max(...items.map((i) => Math.abs(i.value)), 1);

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const pct = Math.max(4, Math.min(100, Math.round((Math.abs(item.value) / max) * 100)));
        return (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-[#343F5C] truncate">{item.label}</span>
              <span className="font-mono font-semibold text-[#2B3656] tabular-nums whitespace-nowrap shrink-0">
                {item.displayValue}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#EFF4FE] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: item.color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function RatioSplitBar({
  segments,
}: {
  segments: { label: string; pct: number; color: string; amountText: string }[];
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const totalPct = segments.reduce((s, seg) => s + Math.max(0, seg.pct), 0);

  return (
    <div className="space-y-3">
      <div className="flex h-3.5 w-full rounded-full overflow-hidden bg-[#EFF4FE] gap-0.5">
        {segments.map((seg, idx) => {
          const widthPct = totalPct > 0 ? Math.max(seg.pct > 0 ? 3 : 0, (seg.pct / totalPct) * 100) : 0;
          if (widthPct <= 0) return null;
          return (
            <button
              key={seg.label}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              aria-label={`${seg.label}: ${seg.amountText} (${seg.pct}%)`}
              className="h-full transition-opacity focus-visible:outline-2 focus-visible:outline-[#2B3656]"
              style={{
                width: `${widthPct}%`,
                backgroundColor: seg.color,
                opacity: hoveredIdx === null || hoveredIdx === idx ? 1 : 0.45,
              }}
              title={`${seg.label}: ${seg.amountText} (${seg.pct}%)`}
            />
          );
        })}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {segments.map((seg, idx) => (
          <div
            key={seg.label}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            className={`flex items-center justify-between sm:justify-start gap-2 text-xs rounded-xl px-2 py-1 transition-colors ${
              hoveredIdx === idx ? 'bg-[#EFF4FE]' : ''
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-[#5A6784] min-w-0">
              <span
                className="h-2.5 w-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: seg.color }}
                aria-hidden="true"
              />
              <span className="truncate">{seg.label}</span>
            </span>
            <span className="font-mono font-semibold text-[#2B3656] tabular-nums whitespace-nowrap shrink-0">
              {seg.amountText}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SparklineChart({
  data,
  stroke = '#D98BA6',
  className = 'w-[88px] h-[34px]',
  ariaLabel,
}: {
  data: number[];
  stroke?: string;
  className?: string;
  ariaLabel?: string;
}) {
  const safeData = data.length >= 2 ? data : data.length === 1 ? [data[0], data[0]] : [0, 0];
  const minVal = Math.min(...safeData);
  const maxVal = Math.max(...safeData);
  const span = maxVal - minVal;

  const padX = 3;
  const padY = 5;
  const w = 88 - padX * 2;
  const h = 34 - padY * 2;

  const coords = safeData.map((val, i) => {
    const x = padX + (i / (safeData.length - 1)) * w;
    const norm = span === 0 ? 0.5 : (val - minVal) / span;
    const y = padY + (1 - norm) * h;
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  });

  const pointsAttr = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const last = coords[coords.length - 1];

  return (
    <svg
      width={88}
      height={34}
      viewBox="0 0 88 34"
      preserveAspectRatio="xMidYMid meet"
      className={`block shrink-0 ${className}`}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    >
      <polyline
        points={pointsAttr}
        fill="none"
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last.x} cy={last.y} r="2.6" fill={stroke} />
    </svg>
  );
}

export function DualTrendAreaChart({
  points,
  primaryLabel,
  secondaryLabel,
  primaryColor = '#5B84BF',
  secondaryColor = '#D98BA6',
  ariaLabel = 'Multi-series trend chart',
}: {
  points: TrendPoint[];
  primaryLabel: string;
  secondaryLabel: string;
  primaryColor?: string;
  secondaryColor?: string;
  ariaLabel?: string;
}) {
  const gradId = useId();
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className="h-[190px] rounded-2xl bg-[#F8FAFE] border border-dashed border-[#D5DDEE] flex items-center justify-center text-xs text-[#6B7794]">
        —
      </div>
    );
  }

  const maxRaw = Math.max(
    ...points.flatMap((p) => [p.primary, p.secondary]),
    4
  );
  // Round ceiling up to a clean multiple of 4
  const yMax = Math.ceil(maxRaw / 4) * 4;
  const yTicks = [yMax, Math.round(yMax * 0.75), Math.round(yMax * 0.5), Math.round(yMax * 0.25), 0];

  const left = 40;
  const right = 548;
  const top = 12;
  const bottom = 164;
  const plotW = right - left;
  const plotH = bottom - top;

  const mapX = (idx: number) =>
    points.length === 1 ? left + plotW / 2 : left + (idx / (points.length - 1)) * plotW;
  const mapY = (v: number) => bottom - (Math.max(0, v) / yMax) * plotH;

  const primaryCoords = points.map((p, i) => ({ x: mapX(i), y: mapY(p.primary) }));
  const secondaryCoords = points.map((p, i) => ({ x: mapX(i), y: mapY(p.secondary) }));

  const primaryLinePath = primaryCoords
    .map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${primaryLinePath} L${primaryCoords[primaryCoords.length - 1].x.toFixed(1)},${bottom} L${primaryCoords[0].x.toFixed(1)},${bottom} Z`;
  const secondaryLinePath = secondaryCoords
    .map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(' ');

  const stepLabel = points.length > 8 ? 2 : 1;
  const hovered = activeIdx !== null ? points[activeIdx] : null;
  const hoveredX = activeIdx !== null ? primaryCoords[activeIdx].x : 0;

  return (
    <div className="relative" onMouseLeave={() => setActiveIdx(null)}>
      <svg
        viewBox="0 0 560 192"
        width={560}
        height={192}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block select-none"
        role="img"
        aria-label={ariaLabel}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.30" />
            <stop offset="100%" stopColor={primaryColor} stopOpacity="0" />
          </linearGradient>
        </defs>

        {yTicks.map((tick) => {
          const y = mapY(tick);
          return (
            <g key={tick}>
              <line x1={left} x2={554} y1={y} y2={y} stroke="#E6ECF5" strokeWidth="1" />
              <text x={left - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#7A87A8">
                {tick}
              </text>
            </g>
          );
        })}

        {points.map((p, i) => {
          const showLabel = i === 0 || i === points.length - 1 || i % stepLabel === 0;
          if (!showLabel) return null;
          return (
            <text
              key={`${p.label}-${i}`}
              x={mapX(i)}
              y={184}
              textAnchor="middle"
              fontSize="11"
              fill="#7A87A8"
            >
              {p.label}
            </text>
          );
        })}

        <path d={areaPath} fill={`url(#${gradId})`} />
        <path
          d={primaryLinePath}
          fill="none"
          stroke={primaryColor}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={secondaryLinePath}
          fill="none"
          stroke={secondaryColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="6 5"
        />

        {activeIdx !== null && (
          <line
            x1={hoveredX}
            x2={hoveredX}
            y1={top}
            y2={bottom}
            stroke="#99BEE0"
            strokeWidth="1.2"
            strokeDasharray="3 3"
          />
        )}

        {points.map((p, i) => {
          const pc = primaryCoords[i];
          const sc = secondaryCoords[i];
          const isCurrent = activeIdx === i;
          const isLast = i === points.length - 1 && activeIdx === null;
          return (
            <g
              key={`pt-${p.label}-${i}`}
              data-testid={`trend-point-${i}`}
              tabIndex={0}
              role="button"
              aria-label={`${p.label}: ${primaryLabel} ${p.primary}, ${secondaryLabel} ${p.secondary}`}
              onMouseEnter={() => setActiveIdx(i)}
              onFocus={() => setActiveIdx(i)}
              onBlur={() => setActiveIdx(null)}
              className="cursor-pointer focus:outline-none"
            >
              <rect
                x={pc.x - plotW / (points.length * 2)}
                y={top}
                width={Math.max(18, plotW / points.length)}
                height={plotH}
                fill="transparent"
              />
              {(isCurrent || isLast) && (
                <>
                  <circle
                    cx={pc.x}
                    cy={pc.y}
                    r={isCurrent ? 5.2 : 4.2}
                    fill="#FFFFFF"
                    stroke={primaryColor}
                    strokeWidth="2.5"
                  />
                  <circle
                    cx={sc.x}
                    cy={sc.y}
                    r={isCurrent ? 5.2 : 4.2}
                    fill="#FFFFFF"
                    stroke={secondaryColor}
                    strokeWidth="2.5"
                  />
                </>
              )}
            </g>
          );
        })}
      </svg>

      {hovered && activeIdx !== null && (
        <div
          role="status"
          aria-live="polite"
          data-testid="chart-tooltip"
          className="pointer-events-none absolute top-2 z-20 rounded-xl bg-[#26304D] text-white px-3 py-2 text-[11px] shadow-lg border border-white/10 tabular-nums transition-all"
          style={{
            insetInlineStart: `${Math.min(72, Math.max(6, (hoveredX / 560) * 100))}%`,
          }}
        >
          <p className="font-bold text-[#C7D0EE] mb-1">#{hovered.label}</p>
          <p className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: primaryColor }} />
              <span>{primaryLabel}</span>
            </span>
            <strong className="font-mono">{hovered.primary}</strong>
          </p>
          <p className="flex items-center justify-between gap-3 mt-0.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: secondaryColor }} />
              <span>{secondaryLabel}</span>
            </span>
            <strong className="font-mono">{hovered.secondary}</strong>
          </p>
        </div>
      )}
    </div>
  );
}

export function SystemStatusDonut({
  uptimePct,
  segments,
  subText = 'uptime',
  ariaLabel,
  className = 'w-[156px] h-[156px]',
}: {
  uptimePct: number;
  segments: { label: string; pct: number; color: string }[];
  subText?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const r = 62;
  const circumference = 2 * Math.PI * r;
  const total = Math.max(
    1,
    segments.reduce((s, seg) => s + Math.max(0, seg.pct), 0)
  );

  const computedArcs = segments.reduce<
    { label: string; pct: number; color: string; dash: number; offset: number }[]
  >((acc, seg) => {
    const prevSum = acc.reduce((sum, item) => sum + item.pct, 0);
    const ratio = Math.max(0, seg.pct) / total;
    const rawLen = ratio * circumference;
    const gap = seg.pct > 0 && segments.filter((x) => x.pct > 0).length > 1 ? 3 : 0;
    const dash = Math.max(0, rawLen - gap);
    const offset = -((prevSum / total) * circumference);
    acc.push({ ...seg, dash, offset });
    return acc;
  }, []);

  const activeSeg = hoveredIdx !== null ? computedArcs[hoveredIdx] : null;
  const centerValue = activeSeg
    ? `${activeSeg.pct}%`
    : `${uptimePct.toFixed(1).replace('.', ',')}%`;
  const centerSub = activeSeg ? activeSeg.label : subText;

  return (
    <svg
      width={156}
      height={156}
      viewBox="0 0 160 160"
      preserveAspectRatio="xMidYMid meet"
      className={`block shrink-0 aspect-square select-none ${className}`}
      role="img"
      aria-label={ariaLabel ?? `${centerValue} ${centerSub}`}
      onMouseLeave={() => setHoveredIdx(null)}
    >
      <circle cx="80" cy="80" r={r} fill="none" stroke="#EFF4FE" strokeWidth="20" />
      {computedArcs.map((arc, idx) =>
        arc.dash > 0 ? (
          <circle
            key={arc.label}
            cx="80"
            cy="80"
            r={r}
            fill="none"
            stroke={arc.color}
            strokeWidth={hoveredIdx === idx ? 22 : 20}
            strokeDasharray={`${arc.dash.toFixed(1)} ${(circumference - arc.dash).toFixed(1)}`}
            strokeDashoffset={arc.offset.toFixed(1)}
            transform="rotate(-90 80 80)"
            strokeLinecap="butt"
            tabIndex={0}
            role="button"
            aria-label={`${arc.label}: ${arc.pct}%`}
            onMouseEnter={() => setHoveredIdx(idx)}
            onFocus={() => setHoveredIdx(idx)}
            onBlur={() => setHoveredIdx(null)}
            className="cursor-pointer transition-all focus:outline-none"
          />
        ) : null
      )}
      <text
        x="80"
        y="78"
        textAnchor="middle"
        fontSize="21"
        fontWeight="800"
        fill="#26304D"
        className="font-display tabular-nums"
      >
        {centerValue}
      </text>
      <text x="80" y="96" textAnchor="middle" fontSize="10.5" fill="#7A87A8">
        {centerSub.length > 16 ? `${centerSub.slice(0, 15)}…` : centerSub}
      </text>
    </svg>
  );
}

export function PayGuardComparisonChart({
  items,
  expectedLabel,
  payslipLabel,
}: {
  items: {
    key: string;
    label: string;
    expectedMinor: number;
    payslipMinor: number;
    expectedText: string;
    payslipText: string;
  }[];
  expectedLabel: string;
  payslipLabel: string;
}) {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const maxVal = Math.max(
    ...items.flatMap((i) => [Math.abs(i.expectedMinor), Math.abs(i.payslipMinor)]),
    1
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#5A6784] font-medium">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#5B84BF]" />
          <span>{expectedLabel}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#D98BA6]" />
          <span>{payslipLabel}</span>
        </span>
      </div>

      <div className="space-y-3">
        {items.map((row) => {
          const expPct = Math.max(3, Math.round((Math.abs(row.expectedMinor) / maxVal) * 100));
          const payPct = Math.max(3, Math.round((Math.abs(row.payslipMinor) / maxVal) * 100));
          const isHovered = activeKey === row.key;
          return (
            <div
              key={row.key}
              onMouseEnter={() => setActiveKey(row.key)}
              onMouseLeave={() => setActiveKey(null)}
              className={`rounded-2xl p-3 border transition-colors ${
                isHovered ? 'bg-[#F8FAFE] border-[#99BEE0]' : 'bg-white border-[#EFF3FA]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                <span className="font-semibold text-[#26304D]">{row.label}</span>
                <span className="font-mono text-[11px] text-[#5A6784] tabular-nums">
                  {row.expectedText} vs {row.payslipText}
                </span>
              </div>
              <div className="space-y-1.5">
                <div className="h-2.5 w-full rounded-full bg-[#EFF4FE] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#5B84BF] transition-all duration-300"
                    style={{ width: `${expPct}%` }}
                  />
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#FDECEF]/70 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#D98BA6] transition-all duration-300"
                    style={{ width: `${payPct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function WageRadarDistributionChart({
  items,
  medianLabel,
  shortfallLabel,
  suppressedLabel,
}: {
  items: {
    id: string;
    label: string;
    medianMinor: number | null;
    medianText: string;
    shortfallPct: number | null;
    sampleCount: number;
    suppressed: boolean;
  }[];
  medianLabel: string;
  shortfallLabel: string;
  suppressedLabel: string;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const maxMedian = Math.max(
    ...items.map((i) => (i.suppressed || i.medianMinor === null ? 0 : i.medianMinor)),
    1
  );

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const pct =
          item.suppressed || item.medianMinor === null
            ? 0
            : Math.max(8, Math.round((item.medianMinor / maxMedian) * 100));
        const active = activeId === item.id;
        return (
          <div
            key={item.id}
            onMouseEnter={() => setActiveId(item.id)}
            onMouseLeave={() => setActiveId(null)}
            className={`rounded-2xl p-3.5 border transition-colors ${
              active ? 'bg-[#F8FAFE] border-[#99BEE0]' : 'bg-white border-[#EFF3FA]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
              <span className="font-bold text-[#26304D]">{item.label}</span>
              <span className="font-mono text-[#5A6784] tabular-nums">
                {item.suppressed
                  ? suppressedLabel
                  : `${medianLabel}: ${item.medianText} · ${shortfallLabel}: ${item.shortfallPct ?? 0}% (n=${item.sampleCount})`}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-[#EFF4FE] overflow-hidden">
              {item.suppressed ? (
                <div className="h-full w-full bg-[repeating-linear-gradient(45deg,#E2E8F4,#E2E8F4_6px,#F8FAFE_6px,#F8FAFE_12px)]" />
              ) : (
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#5B84BF] to-[#5DBB9C] transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
