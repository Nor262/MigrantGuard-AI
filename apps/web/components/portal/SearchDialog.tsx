'use client';

// Ctrl K: find a screen or a process by name.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown, ArrowUp, CornerDownLeft, Search, SearchX, X } from 'lucide-react';
import { fold, FLOWS, langOf, SCREENS, slugify, type Role, tr } from '@migrantguard/app-core';
import { ROLE_PATH, usePortal } from './store';
import { Icon } from './ui';

export function SearchDialog({ role, open, onClose }: { role: Role; open: boolean; onClose: () => void }) {
  const [text, setText] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const router = useRouter();
  const lang = langOf(usePortal().ctx.db);
  const base = `/portal/${ROLE_PATH[role]}`;
  const listRef = useRef<HTMLDivElement>(null);
  // Drawn under <body>, like Modal: avoids a form nested in a form, or being boxed in by an animated card.
  const inBrowser = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const all = useMemo(
    () => [
      ...SCREENS[role].map((s) => ({
        label: tr(lang, s.title),
        description: s.subtitle ? tr(lang, s.subtitle) : undefined,
        group: tr(lang, s.group ?? 'Màn hình'),
        icon: s.icon,
        href: `${base}/${s.slug}`,
      })),
      ...FLOWS[role].map((f) => ({
        label: tr(lang, f.title),
        description: undefined as string | undefined,
        group: 'Quy trình',
        icon: 'compass',
        href: `${base}/quy-trinh/${slugify(f.code)}`,
      })),
    ],
    [role, base, lang],
  );
  const query = text.trim();
  const found = (query ? all.filter((item) => fold(item.label).includes(fold(query))) : all).slice(
    0,
    query ? 20 : 6,
  );
  const groups = useMemo(() => {
    const map = new Map<string, typeof found>();
    for (const item of found) map.set(item.group, [...(map.get(item.group) ?? []), item]);
    return [...map];
  }, [found]);

  // Reset the search fresh on each open, and re-aim the highlight when the results change:
  // adjusted during render, per https://react.dev/learn/you-might-not-need-an-effect.
  const [wasOpen, setWasOpen] = useState(open);
  const [seenQuery, setSeenQuery] = useState(query);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setText('');
      setActiveIndex(0);
    }
  }
  if (query !== seenQuery) {
    setSeenQuery(query);
    setActiveIndex(0);
  }
  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${activeIndex}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  if (!inBrowser) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-center items-start pt-[12vh] px-4 overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-label="Tìm kiếm"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#2B3656]/45 backdrop-blur-[3px]"
          />
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex w-full max-w-[620px] max-h-[72vh] flex-col overflow-hidden rounded-2xl border border-[#E2E8F4] bg-white shadow-[0_30px_70px_-18px_rgba(43,54,86,0.5)]"
          >
            <div className="flex items-center gap-3 border-b border-[#E2E8F4] px-4 py-3.5">
              <Search size={18} className="shrink-0 text-[#7885A6]" aria-hidden="true" />
              <input
                autoFocus
                aria-label="Tìm màn hình hoặc quy trình"
                placeholder="Tìm màn hình hoặc quy trình…"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    onClose();
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveIndex((i) => Math.min(i + 1, found.length - 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setActiveIndex((i) => Math.max(i - 1, 0));
                  } else if (e.key === 'Enter') {
                    e.preventDefault();
                    if (found[activeIndex]) go(found[activeIndex].href);
                  }
                }}
                className="mg-text-body min-w-0 flex-1 bg-transparent text-[#2B3656] placeholder:text-[#9AA5C3] outline-none"
              />
              {text && (
                <button
                  type="button"
                  onClick={() => setText('')}
                  aria-label="Xoá từ khoá"
                  className="shrink-0 rounded-lg p-1 text-[#9AA5C3] hover:bg-[#F3F6FC] hover:text-[#2B3656]"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng tìm kiếm"
                className="mg-text-caption hidden sm:inline-flex shrink-0 items-center rounded-md border border-[#DDE4EF] bg-[#F8FAFE] px-1.5 py-0.5 text-[#6A7694] hover:bg-[#F3F6FC]"
              >
                Esc
              </button>
            </div>

            <div
              ref={listRef}
              role="listbox"
              aria-label="Kết quả tìm kiếm"
              className="flex-1 overflow-y-auto overscroll-contain mg-no-scrollbar px-2 py-2"
            >
              {!query && (
                <p className="mg-text-caption px-2.5 pb-1.5 pt-1 uppercase tracking-wide text-[#7C89B4]">
                  Gợi ý
                </p>
              )}
              {groups.map(([group, items]) => (
                <div key={group}>
                  {query && (
                    <p className="mg-text-caption px-2.5 pb-1.5 pt-3 first:pt-1 uppercase tracking-wide text-[#7C89B4]">
                      {group}
                    </p>
                  )}
                  {items.map((item) => {
                    const idx = found.indexOf(item);
                    const selected = idx === activeIndex;
                    return (
                      <button
                        key={item.href}
                        type="button"
                        data-idx={idx}
                        role="option"
                        aria-selected={selected}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => go(item.href)}
                        className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors ${
                          selected ? 'bg-[#EAF1FC]' : 'hover:bg-[#F3F6FC]'
                        }`}
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF1F7] text-[#5E6B8C]">
                          <Icon name={item.icon} size={16} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="mg-text-body block truncate font-semibold text-[#2B3656]">
                            {item.label}
                          </span>
                          {item.description && (
                            <span className="mg-text-helper block truncate text-[#6B7794]">
                              {item.description}
                            </span>
                          )}
                        </span>
                        {selected && (
                          <CornerDownLeft size={14} className="shrink-0 text-[#7885A6]" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
              {query && !found.length && (
                <div className="flex flex-col items-center gap-2 px-4 py-14 text-center">
                  <SearchX size={28} className="text-[#B7C0DC]" aria-hidden="true" />
                  <p className="mg-text-body font-semibold text-[#2B3656]">
                    Không tìm thấy &quot;{query}&quot;
                  </p>
                  <p className="mg-text-helper text-[#6B7794]">
                    Thử từ khoá khác hoặc kiểm tra lại chính tả.
                  </p>
                </div>
              )}
            </div>

            <div className="mg-text-caption flex items-center justify-between gap-3 border-t border-[#E2E8F4] bg-[#F8FAFE] px-4 py-2.5 text-[#7885A6]">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="inline-flex items-center rounded-md border border-[#DDE4EF] bg-white px-1.5 py-0.5">
                    <ArrowUp size={11} aria-hidden="true" />
                  </kbd>
                  <kbd className="inline-flex items-center rounded-md border border-[#DDE4EF] bg-white px-1.5 py-0.5">
                    <ArrowDown size={11} aria-hidden="true" />
                  </kbd>
                  di chuyển
                </span>
                <span className="hidden sm:inline-flex items-center gap-1">
                  <kbd className="inline-flex items-center rounded-md border border-[#DDE4EF] bg-white px-1.5 py-0.5">
                    <CornerDownLeft size={11} aria-hidden="true" />
                  </kbd>
                  mở
                </span>
                <span className="hidden sm:inline-flex items-center gap-1">
                  <kbd className="rounded-md border border-[#DDE4EF] bg-white px-1.5 py-0.5 font-semibold">
                    Esc
                  </kbd>
                  đóng
                </span>
              </div>
              {query && <span>{found.length} kết quả</span>}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
