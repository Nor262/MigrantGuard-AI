import React from 'react';

interface IllustrationProps {
  className?: string;
}

const SVG_BASE = 'block shrink-0 aspect-[6/5]';

/** #0 — Hero Shield & Contract Document */
export function HeroShieldIllustration({ className = 'w-full h-auto' }: IllustrationProps) {
  return (
    <svg
      width={240}
      height={200}
      viewBox="0 0 240 200"
      preserveAspectRatio="xMidYMid meet"
      className={`${SVG_BASE} ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M40 110C32 62 82 22 132 30C186 38 218 78 206 126C194 172 138 190 92 178C62 170 46 146 40 110Z" fill="#D9EBFB" />
      <g transform="rotate(-8 90 100)">
        <rect x="46" y="52" width="88" height="112" rx="12" fill="#FFFFFF" />
        <rect x="58" y="68" width="44" height="7" rx="3.5" fill="#DBD4E6" />
        <rect x="58" y="84" width="64" height="5" rx="2.5" fill="#D9EBFB" />
        <rect x="58" y="96" width="58" height="5" rx="2.5" fill="#D9EBFB" />
        <rect x="58" y="108" width="62" height="5" rx="2.5" fill="#D9EBFB" />
        <rect x="58" y="124" width="38" height="14" rx="7" fill="#E8BCC8" />
      </g>
      <path d="M156 58L196 72V108C196 134 180 150 156 160C132 150 116 134 116 108V72Z" fill="#2B3656" />
      <path d="M156 70L186 81V108C186 128 174 140 156 148C138 140 126 128 126 108V81Z" fill="#5B84BF" />
      <path d="M142 108L152 118L172 94" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="70" cy="176" r="12" fill="#F2D4A0" />
      <circle cx="70" cy="176" r="6" fill="#E7B24C" />
      <path d="M28 35L30.52 41.48L37 44L30.52 46.52L28 53L25.48 46.52L19 44L25.48 41.48Z" fill="#D98BA6" />
      <path d="M206 33L207.96 38.04L213 40L207.96 41.96L206 47L204.04 41.96L199 40L204.04 38.04Z" fill="#5B84BF" />
      <path d="M200 162L201.68 166.32L206 168L201.68 169.68L200 174L198.32 169.68L194 168L198.32 166.32Z" fill="#99BEE0" />
    </svg>
  );
}

/** #1 — Payroll Wallet, Slip & Magnifying Glass */
export function PayrollCheckIllustration({ className = 'w-full h-auto' }: IllustrationProps) {
  return (
    <svg
      width={240}
      height={200}
      viewBox="0 0 240 200"
      preserveAspectRatio="xMidYMid meet"
      className={`${SVG_BASE} ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M40 110C32 62 82 22 132 30C186 38 218 78 206 126C194 172 138 190 92 178C62 170 46 146 40 110Z" fill="#DBD4E6" />
      <rect x="38" y="70" width="124" height="86" rx="14" fill="#2B3656" />
      <rect x="38" y="70" width="124" height="22" rx="14" fill="#5B84BF" />
      <rect x="50" y="104" width="70" height="7" rx="3.5" fill="#99BEE0" />
      <rect x="50" y="120" width="46" height="7" rx="3.5" fill="#99BEE0" />
      <g transform="rotate(8 150 70)">
        <rect x="104" y="34" width="86" height="106" rx="10" fill="#FFFFFF" />
        <rect x="116" y="48" width="36" height="6" rx="3" fill="#DBD4E6" />
        <rect x="116" y="64" width="62" height="5" rx="2.5" fill="#D9EBFB" />
        <rect x="112" y="78" width="70" height="14" rx="5" fill="#E8BCC8" />
        <rect x="116" y="82" width="40" height="6" rx="3" fill="#D98BA6" />
        <rect x="116" y="102" width="62" height="5" rx="2.5" fill="#D9EBFB" />
        <rect x="116" y="114" width="50" height="5" rx="2.5" fill="#D9EBFB" />
      </g>
      <circle cx="178" cy="150" r="26" fill="#FFFFFF" stroke="#2B3656" strokeWidth="7" />
      <path d="M198 170L216 188" stroke="#2B3656" strokeWidth="9" strokeLinecap="round" />
      <circle cx="64" cy="152" r="14" fill="#F2D4A0" />
      <circle cx="64" cy="152" r="7" fill="#E7B24C" />
      <path d="M30 42L32.24 47.76L38 50L32.24 52.24L30 58L27.76 52.24L22 50L27.76 47.76Z" fill="#D98BA6" />
      <path d="M214 63L215.96 68.04L221 70L215.96 71.96L214 77L212.04 71.96L207 70L212.04 68.04Z" fill="#5B84BF" />
    </svg>
  );
}

/** #2 — Scales of Justice & Law Books by Jurisdiction */
export function JurisdictionLawIllustration({ className = 'w-full h-auto' }: IllustrationProps) {
  return (
    <svg
      width={240}
      height={200}
      viewBox="0 0 240 200"
      preserveAspectRatio="xMidYMid meet"
      className={`${SVG_BASE} ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M40 110C32 62 82 22 132 30C186 38 218 78 206 126C194 172 138 190 92 178C62 170 46 146 40 110Z" fill="#D9EBFB" />
      <rect x="114" y="52" width="12" height="104" rx="6" fill="#2B3656" />
      <rect x="88" y="152" width="64" height="12" rx="6" fill="#2B3656" />
      <rect x="52" y="56" width="136" height="9" rx="4.5" fill="#5B84BF" />
      <circle cx="120" cy="52" r="10" fill="#E8BCC8" />
      <path d="M58 62L38 116H78Z" fill="#99BEE0" />
      <path d="M38 116C38 132 78 132 78 116Z" fill="#2B3656" />
      <path d="M182 62L162 116H202Z" fill="#99BEE0" />
      <path d="M162 116C162 132 202 132 202 116Z" fill="#2B3656" />
      <rect x="150" y="150" width="58" height="12" rx="3" fill="#E8BCC8" />
      <rect x="144" y="162" width="64" height="12" rx="3" fill="#DBD4E6" />
      <rect x="32" y="156" width="50" height="14" rx="3" fill="#F2D4A0" />
      <path d="M34 32L36.24 37.76L42 40L36.24 42.24L34 48L31.76 42.24L26 40L31.76 37.76Z" fill="#D98BA6" />
      <path d="M210 37L211.96 42.04L217 44L211.96 45.96L210 51L208.04 45.96L203 44L208.04 42.04Z" fill="#5B84BF" />
    </svg>
  );
}

/** #3 — Verified Support Specialist with Headset & Chat */
export function SpecialistSupportIllustration({ className = 'w-full h-auto' }: IllustrationProps) {
  return (
    <svg
      width={240}
      height={200}
      viewBox="0 0 240 200"
      preserveAspectRatio="xMidYMid meet"
      className={`${SVG_BASE} ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M40 110C32 62 82 22 132 30C186 38 218 78 206 126C194 172 138 190 92 178C62 170 46 146 40 110Z" fill="#E8BCC8" />
      <path d="M62 176C62 144 84 130 120 130C156 130 178 144 178 176Z" fill="#2B3656" />
      <circle cx="120" cy="96" r="34" fill="#F3D1C0" />
      <path d="M84 90C84 62 156 62 156 90" fill="none" stroke="#5B84BF" strokeWidth="8" strokeLinecap="round" />
      <rect x="74" y="86" width="14" height="26" rx="7" fill="#5B84BF" />
      <rect x="152" y="86" width="14" height="26" rx="7" fill="#5B84BF" />
      <path d="M160 108Q150 124 132 122" stroke="#5B84BF" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="130" cy="122" r="5" fill="#2B3656" />
      <path d="M104 94Q108 98 112 94M130 94Q134 98 138 94" stroke="#2B3656" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M110 108Q120 116 130 108" stroke="#2B3656" strokeWidth="3" fill="none" strokeLinecap="round" />
      <g>
        <rect x="164" y="28" width="58" height="36" rx="14" fill="#FFFFFF" />
        <path d="M178 64L176 76L190 64Z" fill="#FFFFFF" />
        <circle cx="182" cy="46" r="4" fill="#99BEE0" />
        <circle cx="194" cy="46" r="4" fill="#5B84BF" />
        <circle cx="206" cy="46" r="4" fill="#2B3656" />
      </g>
      <path d="M34 51L36.52 57.48L43 60L36.52 62.52L34 69L31.48 62.52L25 60L31.48 57.48Z" fill="#5B84BF" />
      <path d="M40 144L41.68 148.32L46 150L41.68 151.68L40 156L38.32 151.68L34 150L38.32 148.32Z" fill="#FFFFFF" />
    </svg>
  );
}

/** #4 — Privacy Padlock, PIN Dots & Shield */
export function PrivacyLockIllustration({ className = 'w-full h-auto' }: IllustrationProps) {
  return (
    <svg
      width={240}
      height={200}
      viewBox="0 0 240 200"
      preserveAspectRatio="xMidYMid meet"
      className={`${SVG_BASE} ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M40 110C32 62 82 22 132 30C186 38 218 78 206 126C194 172 138 190 92 178C62 170 46 146 40 110Z" fill="#D9EBFB" />
      <path d="M92 92V76C92 56 148 56 148 76V92" fill="none" stroke="#2B3656" strokeWidth="12" strokeLinecap="round" />
      <rect x="72" y="88" width="96" height="76" rx="16" fill="#5B84BF" />
      <circle cx="120" cy="120" r="10" fill="#FFFFFF" />
      <rect x="116" y="124" width="8" height="18" rx="4" fill="#FFFFFF" />
      <rect x="40" y="172" width="64" height="12" rx="6" fill="#FFFFFF" />
      <circle cx="52" cy="178" r="3" fill="#2B3656" />
      <circle cx="64" cy="178" r="3" fill="#2B3656" />
      <circle cx="76" cy="178" r="3" fill="#2B3656" />
      <circle cx="88" cy="178" r="3" fill="#2B3656" />
      <path d="M180 60L206 70V92C206 108 196 118 180 124C164 118 154 108 154 92V70Z" fill="#E8BCC8" />
      <path d="M170 92L178 100L192 82" stroke="#D98BA6" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M40 40L42.24 45.76L48 48L42.24 50.24L40 56L37.76 50.24L32 48L37.76 45.76Z" fill="#D98BA6" />
      <path d="M212 143L213.96 148.04L219 150L213.96 151.96L212 157L210.04 151.96L205 150L210.04 148.04Z" fill="#5B84BF" />
    </svg>
  );
}

/** #5 — Mobile App Charts & Verification Cards */
export function MobileAppIllustration({ className = 'w-full h-auto' }: IllustrationProps) {
  return (
    <svg
      width={240}
      height={200}
      viewBox="0 0 240 200"
      preserveAspectRatio="xMidYMid meet"
      className={`${SVG_BASE} ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M40 110C32 62 82 22 132 30C186 38 218 78 206 126C194 172 138 190 92 178C62 170 46 146 40 110Z" fill="#DBD4E6" />
      <rect x="78" y="22" width="86" height="164" rx="18" fill="#2B3656" />
      <rect x="85" y="34" width="72" height="140" rx="11" fill="#FFFFFF" />
      <rect x="95" y="46" width="30" height="6" rx="3" fill="#DBD4E6" />
      <rect x="95" y="60" width="52" height="36" rx="8" fill="#D9EBFB" />
      <rect x="101" y="78" width="7" height="12" rx="2" fill="#5B84BF" />
      <rect x="113" y="70" width="7" height="20" rx="2" fill="#D98BA6" />
      <rect x="125" y="74" width="7" height="16" rx="2" fill="#5B84BF" />
      <rect x="95" y="106" width="52" height="8" rx="4" fill="#D9EBFB" />
      <rect x="95" y="120" width="40" height="8" rx="4" fill="#D9EBFB" />
      <rect x="95" y="140" width="52" height="22" rx="11" fill="#5B84BF" />
      <g>
        <rect x="24" y="62" width="62" height="38" rx="12" fill="#FFFFFF" />
        <circle cx="42" cy="81" r="8" fill="#5DBB9C" />
        <path d="M38 81L41 84L46 77" stroke="#FFFFFF" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <rect x="54" y="76" width="26" height="5" rx="2.5" fill="#DBD4E6" />
        <rect x="54" y="86" width="18" height="5" rx="2.5" fill="#D9EBFB" />
      </g>
      <g>
        <rect x="156" y="112" width="64" height="38" rx="12" fill="#FFFFFF" />
        <circle cx="174" cy="131" r="8" fill="#E8BCC8" />
        <rect x="188" y="125" width="24" height="5" rx="2.5" fill="#DBD4E6" />
        <rect x="188" y="135" width="16" height="5" rx="2.5" fill="#D9EBFB" />
      </g>
      <path d="M200 32L202.24 37.76L208 40L202.24 42.24L200 48L197.76 42.24L192 40L197.76 37.76Z" fill="#5B84BF" />
      <path d="M36 143L37.96 148.04L43 150L37.96 151.96L36 157L34.04 151.96L29 150L34.04 148.04Z" fill="#D98BA6" />
    </svg>
  );
}

/** #6 — Globe with Country Pins & Corridor Arc */
export function CorridorGlobeIllustration({ className = 'w-full h-auto' }: IllustrationProps) {
  return (
    <svg
      width={240}
      height={200}
      viewBox="0 0 240 200"
      preserveAspectRatio="xMidYMid meet"
      className={`${SVG_BASE} ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M40 110C32 62 82 22 132 30C186 38 218 78 206 126C194 172 138 190 92 178C62 170 46 146 40 110Z" fill="#D9EBFB" />
      <circle cx="120" cy="104" r="64" fill="#99BEE0" />
      <ellipse cx="120" cy="104" rx="28" ry="64" fill="none" stroke="#FFFFFF" strokeWidth="3" />
      <ellipse cx="120" cy="104" rx="64" ry="22" fill="none" stroke="#FFFFFF" strokeWidth="3" />
      <path d="M120 40V168" stroke="#FFFFFF" strokeWidth="3" />
      <path d="M84 84C96 70 108 78 112 90C104 98 92 98 84 84Z" fill="#5B84BF" />
      <path d="M130 112C146 104 158 116 150 130C140 134 128 126 130 112Z" fill="#5B84BF" />
      <path d="M58 60C94 18 176 26 198 76" fill="none" stroke="#2B3656" strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" />
      <g transform="translate(150 54)">
        <circle r="13" fill="#D98BA6" />
        <circle r="5" fill="#FFFFFF" />
      </g>
      <g transform="translate(78 128)">
        <circle r="11" fill="#2B3656" />
        <circle r="4" fill="#FFFFFF" />
      </g>
      <g transform="translate(196 124)">
        <circle r="10" fill="#F2D4A0" />
        <circle r="4" fill="#FFFFFF" />
      </g>
      <path d="M40 31L42.52 37.48L49 40L42.52 42.52L40 49L37.48 42.52L31 40L37.48 37.48Z" fill="#5B84BF" />
      <path d="M204 169L205.96 174.04L211 176L205.96 177.96L204 183L202.04 177.96L197 176L202.04 174.04Z" fill="#D98BA6" />
    </svg>
  );
}

/** #7 — Account Verification Key & Profile Circle */
export function AccountVerifyIllustration({ className = 'w-full h-auto' }: IllustrationProps) {
  return (
    <svg
      width={240}
      height={200}
      viewBox="0 0 240 200"
      preserveAspectRatio="xMidYMid meet"
      className={`${SVG_BASE} ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M40 110C32 62 82 22 132 30C186 38 218 78 206 126C194 172 138 190 92 178C62 170 46 146 40 110Z" fill="#E8BCC8" />
      <circle cx="98" cy="96" r="38" fill="#FFFFFF" />
      <circle cx="98" cy="96" r="26" fill="#D9EBFB" />
      <circle cx="98" cy="84" r="10" fill="#5B84BF" />
      <path d="M80 112C84 100 112 100 116 112" fill="#5B84BF" />
      <path d="M134 96H208" stroke="#2B3656" strokeWidth="12" strokeLinecap="round" />
      <path d="M184 96V116M200 96V112" stroke="#2B3656" strokeWidth="10" strokeLinecap="round" />
      <path d="M40 160L42.24 165.76L48 168L42.24 170.24L40 176L37.76 170.24L32 168L37.76 165.76Z" fill="#5B84BF" />
      <path d="M206 36L208.24 41.76L214 44L208.24 46.24L206 52L203.76 46.24L198 44L203.76 41.76Z" fill="#D98BA6" />
      <path d="M150 154L151.68 158.32L156 160L151.68 161.68L150 166L148.32 161.68L144 160L148.32 158.32Z" fill="#FFFFFF" />
    </svg>
  );
}

/** #8 — Green Checkmark Celebration (Account Ready) */
export function AccountReadyIllustration({ className = 'w-full h-auto' }: IllustrationProps) {
  return (
    <svg
      width={240}
      height={200}
      viewBox="0 0 240 200"
      preserveAspectRatio="xMidYMid meet"
      className={`${SVG_BASE} ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M40 110C32 62 82 22 132 30C186 38 218 78 206 126C194 172 138 190 92 178C62 170 46 146 40 110Z" fill="#D9EBFB" />
      <circle cx="120" cy="104" r="54" fill="#5DBB9C" />
      <path d="M94 106L113 125L148 84" stroke="#FFFFFF" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M52 46L54.8 53.2L62 56L54.8 58.8L52 66L49.2 58.8L42 56L49.2 53.2Z" fill="#D98BA6" />
      <path d="M194 42L196.24 47.76L202 50L196.24 52.24L194 58L191.76 52.24L186 50L191.76 47.76Z" fill="#5B84BF" />
      <path d="M204 151L206.52 157.48L213 160L206.52 162.52L204 169L201.48 162.52L195 160L201.48 157.48Z" fill="#F2D4A0" />
      <path d="M48 154L49.68 158.32L54 160L49.68 161.68L48 166L46.32 161.68L42 160L46.32 158.32Z" fill="#E8BCC8" />
    </svg>
  );
}

/** #9 — Watermarked Hero KPI Shield Seal (.kp0 .seal) */
export function HeroSealWatermark({ className = 'w-[132px] h-[132px]' }: IllustrationProps) {
  return (
    <svg
      width={132}
      height={132}
      viewBox="0 0 132 132"
      preserveAspectRatio="xMidYMid meet"
      className={`block shrink-0 aspect-square ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="66" cy="66" r="60" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="66" cy="66" r="50" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 4" />
      <path d="M66 30l24 9v19c0 14-10 24-24 28-14-4-24-14-24-28V39z" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M55 58l8 8 15-16" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

