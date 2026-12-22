'use client';

import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lock,
  ShieldAlert,
} from 'lucide-react';

export type StatusTone = 'ok' | 'warn' | 'danger' | 'neutral' | 'info';

interface StatusLabelProps {
  tone: StatusTone;
  label: string;
  icon?: 'check' | 'warn' | 'danger' | 'clock' | 'lock' | 'help';
}

const TONE_CLASSES: Record<StatusTone, string> = {
  ok: 'text-[#25775C]',
  warn: 'text-[#9A6A12]',
  danger: 'text-[#9B2C3F]',
  info: 'text-[#3B66A4]',
  neutral: 'text-[#6B7794]',
};

/**
 * Accessible status indicator: always pairs explicit text + icon (never color-only, never noisy pill clouds).
 */
export function StatusLabel({ tone, label, icon }: StatusLabelProps) {
  const IconComp =
    icon === 'check' || (!icon && tone === 'ok')
      ? CheckCircle2
      : icon === 'danger' || (!icon && tone === 'danger')
      ? ShieldAlert
      : icon === 'warn' || (!icon && tone === 'warn')
      ? AlertTriangle
      : icon === 'lock'
      ? Lock
      : icon === 'clock'
      ? Clock
      : HelpCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${TONE_CLASSES[tone]}`}
    >
      <IconComp size={14} strokeWidth={2} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
