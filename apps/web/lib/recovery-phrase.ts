// The 12 words given at sign-up: the only way to reset a password.
import crypto from 'node:crypto';

const RECOVERY_WORDLIST = [
  'hoa',
  'song',
  'nui',
  'bien',
  'may',
  'gio',
  'trang',
  'sao',
  'cau',
  'nha',
  'duong',
  'cay',
  'la',
  'qua',
  'hat',
  'dat',
  'nuoc',
  'lua',
  'vang',
  'bac',
  'ngoc',
  'tre',
  'truc',
  'sen',
  'mai',
  'dao',
  'lan',
  'cuc',
  'chim',
  'ca',
  'buom',
  'ong',
];

export function generateRecoveryPhrase(): string {
  const words: string[] = [];
  for (let i = 0; i < 12; i += 1) {
    const idx = crypto.randomInt(0, RECOVERY_WORDLIST.length);
    words.push(RECOVERY_WORDLIST[idx]);
  }
  return words.join(' ');
}

export function normalizePhrase(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}
