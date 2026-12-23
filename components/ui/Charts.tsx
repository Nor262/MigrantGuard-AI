'use client';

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
          <div key={item.label} className="space-y-1">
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
  return (
    <div className="space-y-3">
      <div className="flex h-3 w-full rounded-full overflow-hidden bg-[#EFF4FE]">
        {segments.map((seg) => (
          <div
            key={seg.label}
            style={{ width: `${Math.max(2, seg.pct)}%`, backgroundColor: seg.color }}
            title={`${seg.label}: ${seg.amountText}`}
          />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center justify-between sm:justify-start gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#6B7794] min-w-0">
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
