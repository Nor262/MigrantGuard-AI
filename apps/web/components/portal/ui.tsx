'use client';

import {
  AlertTriangle,
  BarChart3,
  Bell,
  Briefcase,
  Check,
  Clock,
  Compass,
  FileText,
  Home,
  Key,
  List,
  LifeBuoy,
  Lock,
  MessageCircle,
  Radar,
  Scale,
  Settings,
  Shield,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { Tone } from '@migrantguard/app-core';

const ICONS: Record<string, LucideIcon> = {
  alert: AlertTriangle,
  bell: Bell,
  chart: BarChart3,
  chat: MessageCircle,
  check: Check,
  clock: Clock,
  compass: Compass,
  doc: FileText,
  gear: Settings,
  help: LifeBuoy,
  home: Home,
  key: Key,
  list: List,
  lock: Lock,
  radar: Radar,
  scale: Scale,
  shield: Shield,
  users: Users,
  wallet: Wallet,
};

export function Icon({ name, size = 18 }: { name?: string; size?: number }) {
  const Glyph = (name && ICONS[name]) || Briefcase;
  return <Glyph size={size} strokeWidth={1.8} aria-hidden="true" />;
}

export const TONE: Record<Tone, string> = {
  blue: 'bg-[#EAF1FC] text-[#2F5A94]',
  teal: 'bg-[#E3F5F0] text-[#1F6F5C]',
  amber: 'bg-[#FFF0D1] text-[#8A5200]',
  rose: 'bg-[#FBE3E8] text-[#B03A55]',
  grey: 'bg-[#EEF1F7] text-[#5E6B8C]',
  violet: 'bg-[#EFEAFB] text-[#5B4A9E]',
};

export const Chip = ({ tone = 'grey', children }: { tone?: Tone; children: React.ReactNode }) => (
  <span
    className={`mg-text-badge inline-flex items-center rounded-full px-2.5 py-1 whitespace-nowrap ${TONE[tone]}`}
  >
    {children}
  </span>
);

export const BUTTON = {
  primary: 'mg-btn hover:brightness-105',
  secondary: 'bg-white text-[#2B3656] border border-[#D5DDEC] hover:bg-[#F3F6FC]',
  danger: 'bg-[#FBE3E8] text-[#B03A55] hover:bg-[#F7D2DA]',
};

export const BUTTON_BASE =
  'mg-text-button inline-flex items-center justify-center gap-2 min-h-10 rounded-xl px-4 mg-press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B84BF] disabled:opacity-50';

export function Card({
  title,
  extra,
  children,
}: {
  title?: string;
  extra?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-col bg-white rounded-[20px] border border-[#E2E8F4] p-4 sm:p-5 mg-card-shadow mg-card">
      {(title || extra) && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 mb-3">
          {title && <h2 className="mg-text-card-title mr-auto">{title}</h2>}
          {extra}
        </div>
      )}
      {children}
    </section>
  );
}
