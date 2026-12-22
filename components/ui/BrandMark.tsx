'use client';

import { ShieldCheck } from 'lucide-react';

interface BrandMarkProps {
  inverted?: boolean;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

export function BrandMark({
  inverted = false,
  size = 'md',
  onClick,
}: BrandMarkProps) {
  const iconBox =
    size === 'lg'
      ? 'h-12 w-12 rounded-2xl'
      : size === 'sm'
      ? 'h-8 w-8 rounded-xl'
      : 'h-9 w-9 rounded-xl';
  const iconSize = size === 'lg' ? 24 : size === 'sm' ? 16 : 18;
  const textSize =
    size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-base' : 'text-lg';

  const content = (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span
        className={`${iconBox} inline-flex items-center justify-center shrink-0 ${
          inverted
            ? 'bg-white/15 text-white ring-1 ring-white/20'
            : 'bg-gradient-to-br from-[#2B3656] via-[#343F5C] to-[#5B84BF] text-white shadow-sm'
        }`}
      >
        <ShieldCheck size={iconSize} strokeWidth={2} aria-hidden="true" />
      </span>
      <span
        className={`font-display font-extrabold tracking-tight ${textSize} ${
          inverted ? 'text-white' : 'text-[#2B3656]'
        }`}
      >
        MigrantGuard{' '}
        <span className={inverted ? 'text-[#E8BCC8]' : 'text-[#D98BA6]'}>
          AI
        </span>
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B84BF] rounded-xl"
      >
        {content}
      </button>
    );
  }

  return content;
}
