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

const SPARKLINE_SERIES = [
  '0,4.8 11,16.6 22,7.6 33,9.0 44,11.2 55,12.6 66,4.4 77,10.6 88,4.8',
  '0,15.4 11,11.2 22,4.6 33,2.8 44,19.4 55,2.4 66,11.0 77,16.4 88,20.2',
  '0,12.0 11,17.4 22,19.6 33,5.8 44,18.4 55,3.0 66,14.8 77,5.0 88,20.0',
  '0,2.4 11,21.4 22,10.0 33,17.0 44,17.6 55,11.8 66,6.8 77,10.6 88,8.8',
] as const;

export function SparklineChart({
  variant = 0,
  stroke,
  className = 'w-[88px] h-[34px] text-[#D98BA6]',
}: {
  variant?: 0 | 1 | 2 | 3;
  stroke?: string;
  className?: string;
}) {
  return (
    <svg
      width={88}
      height={34}
      viewBox="0 0 88 34"
      preserveAspectRatio="xMidYMid meet"
      className={`block shrink-0 ${className}`}
      aria-hidden="true"
    >
      <polyline
        points={SPARKLINE_SERIES[variant]}
        fill="none"
        stroke={stroke ?? 'currentColor'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DualTrendAreaChart({
  ariaLabel = '14-day usage trend',
}: {
  ariaLabel?: string;
}) {
  return (
    <svg
      viewBox="0 0 560 190"
      width={560}
      height={190}
      preserveAspectRatio="xMidYMid meet"
      className="w-full h-auto block"
      role="img"
      aria-label={ariaLabel}
    >
      <line x1="38" x2="560" y1="8" y2="8" stroke="#E6ECF5" strokeWidth="1" />
      <text x="30" y="12" textAnchor="end" fontSize="11" fill="#7A87A8">8</text>
      <line x1="38" x2="560" y1="47.5" y2="47.5" stroke="#E6ECF5" strokeWidth="1" />
      <text x="30" y="51.5" textAnchor="end" fontSize="11" fill="#7A87A8">6</text>
      <line x1="38" x2="560" y1="87" y2="87" stroke="#E6ECF5" strokeWidth="1" />
      <text x="30" y="91" textAnchor="end" fontSize="11" fill="#7A87A8">4</text>
      <line x1="38" x2="560" y1="126.5" y2="126.5" stroke="#E6ECF5" strokeWidth="1" />
      <text x="30" y="130.5" textAnchor="end" fontSize="11" fill="#7A87A8">2</text>
      <line x1="38" x2="560" y1="166" y2="166" stroke="#E6ECF5" strokeWidth="1" />
      <text x="30" y="170" textAnchor="end" fontSize="11" fill="#7A87A8">0</text>
      <text x="38" y="184" textAnchor="middle" fontSize="11" fill="#7A87A8">1</text>
      <text x="123.3" y="184" textAnchor="middle" fontSize="11" fill="#7A87A8">3</text>
      <text x="208.7" y="184" textAnchor="middle" fontSize="11" fill="#7A87A8">5</text>
      <text x="294" y="184" textAnchor="middle" fontSize="11" fill="#7A87A8">7</text>
      <text x="379.3" y="184" textAnchor="middle" fontSize="11" fill="#7A87A8">9</text>
      <text x="464.7" y="184" textAnchor="middle" fontSize="11" fill="#7A87A8">11</text>
      <text x="550" y="184" textAnchor="middle" fontSize="11" fill="#7A87A8">14</text>
      <defs>
        <linearGradient id="mgTrendFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5B84BF" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#5B84BF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M38.0,83.0 L123.3,71.2 L208.7,65.3 L294.0,69.2 L379.3,51.5 L464.7,43.5 L550.0,35.7 L550.0,166 L38.0,166Z"
        fill="url(#mgTrendFill)"
      />
      <path
        d="M38.0,83.0 L123.3,71.2 L208.7,65.3 L294.0,69.2 L379.3,51.5 L464.7,43.5 L550.0,35.7"
        fill="none"
        stroke="#5B84BF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="550" cy="35.7" r="4.5" fill="#FFFFFF" stroke="#5B84BF" strokeWidth="2.5" />
      <path
        d="M38.0,108.7 L123.3,98.8 L208.7,91.0 L294.0,92.9 L379.3,77.1 L464.7,69.2 L550.0,61.3"
        fill="none"
        stroke="#D98BA6"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="6 5"
      />
      <circle cx="550" cy="61.3" r="4.5" fill="#FFFFFF" stroke="#D98BA6" strokeWidth="2.5" />
    </svg>
  );
}

export function SystemStatusDonut({
  valueText = '99,9%',
  subText = 'uptime',
  ariaLabel = 'System status 99.9% uptime',
  className = 'w-[150px] h-[150px]',
}: {
  valueText?: string;
  subText?: string;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <svg
      width={150}
      height={150}
      viewBox="0 0 160 160"
      preserveAspectRatio="xMidYMid meet"
      className={`block shrink-0 aspect-square ${className}`}
      role="img"
      aria-label={ariaLabel}
    >
      <circle
        cx="80"
        cy="80"
        r="62"
        fill="none"
        stroke="#5DBB9C"
        strokeWidth="20"
        strokeDasharray="316.4 73.1"
        strokeDashoffset="0"
        transform="rotate(-90 80 80)"
        strokeLinecap="butt"
      />
      <circle
        cx="80"
        cy="80"
        r="62"
        fill="none"
        stroke="#E7B24C"
        strokeWidth="20"
        strokeDasharray="47.6 341.9"
        strokeDashoffset="-319.4"
        transform="rotate(-90 80 80)"
        strokeLinecap="butt"
      />
      <circle
        cx="80"
        cy="80"
        r="62"
        fill="none"
        stroke="#D98BA6"
        strokeWidth="20"
        strokeDasharray="16.5 373.1"
        strokeDashoffset="-370.1"
        transform="rotate(-90 80 80)"
        strokeLinecap="butt"
      />
      <text
        x="80"
        y="78"
        textAnchor="middle"
        fontSize="22"
        fontWeight="800"
        fill="#26304D"
        className="font-display"
      >
        {valueText}
      </text>
      <text x="80" y="96" textAnchor="middle" fontSize="11" fill="#7A87A8">
        {subText}
      </text>
    </svg>
  );
}
