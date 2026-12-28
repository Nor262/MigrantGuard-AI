'use client';

import Image from 'next/image';

interface BrandMarkProps {
  inverted?: boolean;
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
  onClick?: () => void;
}

export function BrandMark({
  inverted = false,
  size = 'md',
  subtitle,
  onClick,
}: BrandMarkProps) {
  const imgDim = size === 'lg' ? 42 : size === 'sm' ? 34 : 38;
  const imgClass =
    size === 'lg'
      ? 'w-[42px] h-[42px]'
      : size === 'sm'
      ? 'w-[34px] h-[34px]'
      : 'w-8 h-8 sm:w-[38px] sm:h-[38px]';
  const textSize =
    size === 'lg'
      ? 'text-[22px]'
      : size === 'sm'
      ? 'text-[17px]'
      : 'text-[16.5px] sm:text-[20px]';

  const content = (
    <span className="inline-flex items-center gap-2.5 shrink-0 min-w-0">
      <Image
        src="/mg-logo.png"
        alt=""
        width={imgDim}
        height={imgDim}
        referrerPolicy="no-referrer"
        priority
        className={`shrink-0 block select-none object-contain aspect-square ${imgClass}`}
      />
      <span className="flex flex-col min-w-0">
        <span
          className={`font-display font-extrabold tracking-[-0.02em] leading-[1.12] whitespace-nowrap ${textSize} ${
            inverted ? 'text-white' : 'text-[#2B3656]'
          }`}
        >
          MigrantGuard{' '}
          <span className={inverted ? 'text-[#F3C6D3]' : 'text-[#D98BA6]'}>
            AI
          </span>
        </span>
        {subtitle && (
          <span className="text-[10.5px] font-medium text-[#8F9CC8] leading-tight mt-0.5 line-clamp-2">
            {subtitle}
          </span>
        )}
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
