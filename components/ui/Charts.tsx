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
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        {segments.map((seg, idx) => (
          <div
            key={seg.label}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            className={`inline-flex items-center gap-2 text-xs rounded-xl px-2 py-1 transition-colors ${
              hoveredIdx === idx ? 'bg-[#EFF4FE]' : ''
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-[#5A6784]">
              <span
                className="h-2.5 w-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: seg.color }}
                aria-hidden="true"
              />
              <span>{seg.label}</span>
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
