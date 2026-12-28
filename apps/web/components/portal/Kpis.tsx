// The row of figure cards, drawn as in the design.
import Link from 'next/link';
import { KPI_CHIPS, KPI_SEAL, screenIcon, type Block } from '@migrantguard/app-core';
import { Icon } from './ui';

const Seal = () => (
  <svg
    className="absolute -right-[18px] -top-[22px] -rotate-[14deg] text-white/[.14]"
    width="132"
    height="132"
    viewBox="0 0 132 132"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="66" cy="66" r="60" strokeWidth="2.5" />
    <circle cx="66" cy="66" r="50" strokeDasharray="2 4" />
    <path d={KPI_SEAL.shield} strokeWidth="3" />
    <path d={KPI_SEAL.tick} strokeWidth="4" />
  </svg>
);

/** Fits the figures into the 88×34 box, highest at the top. */
function spark(values: number[]) {
  const low = Math.min(...values);
  const range = Math.max(...values) - low || 1;
  return values
    .map((v, i) => `${2 + (i * 84) / (values.length - 1)},${30 - ((v - low) / range) * 26}`)
    .join(' ');
}

export function Kpis({ block, base }: { block: Extract<Block, { type: 'kpis' }>; base: string }) {
  return (
    <div className="flex flex-wrap gap-3">
      {block.items.map((item, i) => {
        const hero = i === 0;
        const [from, to, ink] = KPI_CHIPS[(i + KPI_CHIPS.length - 1) % KPI_CHIPS.length]!;
        const inner = (
          <>
            {hero && <Seal />}
            <span className="flex items-center gap-[9px]">
              <span
                className={`grid size-[34px] shrink-0 place-items-center rounded-xl ${hero ? 'bg-white/[.16]' : ''}`}
                style={hero ? undefined : { background: `linear-gradient(145deg,${from},${to})`, color: ink }}
              >
                <Icon name={screenIcon(item.go) ?? (hero ? 'flag' : 'file')} size={16} />
              </span>
              <span className="mg-text-kpi-label opacity-75">{item.label}</span>
            </span>
            <span
              className={`mg-text-kpi-value mt-1.5 block break-words ${/\d/.test(item.value) ? 'text-2xl sm:text-[1.875rem]' : 'text-xl sm:text-2xl'}`}
            >
              {item.value}
            </span>
            {item.hint && <span className="mg-text-helper block opacity-75">{item.hint}</span>}
            {item.trend && (
              <svg
                className={`mt-auto self-end h-[26px] w-[72px] opacity-90 ${hero ? 'text-[#F3C6D3]' : 'text-[#D98BA6]'}`}
                viewBox="0 0 88 34"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points={spark(item.trend)} />
              </svg>
            )}
          </>
        );
        const style = `relative flex flex-col flex-1 basis-[calc(50%-6px)] xl:basis-[calc(25%-9px)] rounded-[22px] p-[18px] min-h-[126px] min-w-0 ${hero ? 'mg-kpi-hero mg-guilloche text-white bg-gradient-to-br from-[#2B3656] via-[#46598C] to-[#8FB4DF] shadow-[0_24px_50px_-24px_rgba(27,42,140,.7)]' : `overflow-hidden mg-card-shadow border border-[#0F1A33]/6 bg-white`}`;
        return item.go ? (
          <Link
            key={item.label}
            href={`${base}/${item.go}`}
            className={`${style} mg-press hover:brightness-95`}
          >
            {inner}
          </Link>
        ) : (
          <div key={item.label} className={style}>
            {inner}
          </div>
        );
      })}
    </div>
  );
}
