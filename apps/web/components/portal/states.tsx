'use client';

// Nothing yet, nothing matching, and failed to load: three different things, drawn differently.
import {
  AlertTriangle,
  Bell,
  FolderOpen,
  LifeBuoy,
  List,
  MessageCircle,
  SearchX,
  Table2,
  type LucideIcon,
} from 'lucide-react';
import { langOf, tr } from '@migrantguard/app-core';
import { usePortal } from './store';
import { BUTTON, BUTTON_BASE } from './ui';

const ICONS = {
  table: Table2,
  list: List,
  search: SearchX,
  chat: MessageCircle,
  files: FolderOpen,
  notices: Bell,
  cases: LifeBuoy,
  error: AlertTriangle,
} satisfies Record<string, LucideIcon>;

export type EmptyKind = keyof typeof ICONS;

/** The icon that fits a table or list, told from its block id. */
export function kindOf(id: string, fallback: 'table' | 'list'): EmptyKind {
  if (/evidence|vault|document|file|proof/i.test(id)) return 'files';
  if (/notif|notice/i.test(id)) return 'notices';
  if (/case|queue|ticket/i.test(id)) return 'cases';
  return fallback;
}

export function EmptyState({
  kind,
  title,
  hint,
  action,
}: {
  kind: EmptyKind;
  title: string;
  hint?: string;
  action?: { label: string; run: () => void };
}) {
  const lang = langOf(usePortal().ctx.db);
  const Glyph = ICONS[kind];
  const failed = kind === 'error';
  return (
    <div
      role={failed ? 'alert' : undefined}
      className="flex flex-col items-center gap-1 px-4 py-5 text-center"
    >
      <span
        className={`mb-1 grid size-10 place-items-center rounded-full ${failed ? 'bg-[#FBE3E8] text-[#B03A55]' : 'bg-[#EEF2FA] text-[#5E6B8C]'}`}
      >
        <Glyph size={18} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <p className="mg-text-label text-[#2B3656]">{tr(lang, title)}</p>
      {hint && <p className="mg-text-helper max-w-sm text-[#5E6B8C]">{tr(lang, hint)}</p>}
      {action && (
        <button
          type="button"
          onClick={action.run}
          className={`${BUTTON_BASE} ${BUTTON.secondary} mt-2 min-h-8 px-3 !text-xs`}
        >
          {tr(lang, action.label)}
        </button>
      )}
    </div>
  );
}
