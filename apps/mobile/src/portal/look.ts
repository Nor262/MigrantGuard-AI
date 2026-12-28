import type { Tone } from '@migrantguard/app-core';
import type { IconName } from '../ui/Icon';

export const TONE: Record<Tone, { bg: string; ink: string }> = {
  blue: { bg: '#EAF1FC', ink: '#2F5A94' },
  teal: { bg: '#E3F5F0', ink: '#1F6F5C' },
  amber: { bg: '#FFF0D1', ink: '#8A5200' },
  rose: { bg: '#FBE3E8', ink: '#B03A55' },
  grey: { bg: '#EEF1F7', ink: '#5E6B8C' },
  violet: { bg: '#EFEAFB', ink: '#5B4A9E' },
};

/** Screen definitions name icons by meaning; these are the design's drawings for them. */
const ICONS: Record<string, IconName> = {
  alert: 'alert',
  bell: 'bell',
  chart: 'bars',
  chat: 'chat',
  check: 'check',
  clock: 'clock',
  compass: 'compass',
  doc: 'file',
  gear: 'gear',
  help: 'people',
  home: 'bars',
  key: 'lock',
  list: 'grid',
  lock: 'lock',
  radar: 'pulse',
  scale: 'flag',
  shield: 'shield',
  users: 'people',
  wallet: 'wallet',
};

export const iconOf = (name?: string): IconName => ICONS[name ?? ''] ?? 'layers';
