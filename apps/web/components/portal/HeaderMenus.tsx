'use client';

// The two header dropdowns: notifications and the account.
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { Bell, Camera, LogOut, Repeat, Settings, ShieldCheck, Trash2 } from 'lucide-react';
import { AvatarImage } from './Avatar';
import type { useAvatar } from './useAvatar';

type Picture = ReturnType<typeof useAvatar>;

const PANEL =
  'mg-pop absolute right-0 top-full z-30 mt-2 rounded-xl bg-white border border-[#E2E8F4] p-1 shadow-[0_12px_32px_-12px_rgba(15,26,51,.28)]';
const ITEM =
  'mg-text-body flex w-full items-center gap-2.5 rounded-lg h-9 px-2.5 text-left text-[#2B3656] hover:bg-[#F3F6FC] focus-within:bg-[#F3F6FC] cursor-pointer';
const LINE = 'my-1 border-t border-[#E8EDF6]';

/** Closes on a press outside or Escape, so a dropdown never has to be toggled shut. */
function useDismiss(open: boolean, close: () => void) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) close();
    };
    const escape = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', escape);
    };
  }, [open, close]);
  return box;
}

interface Toggle {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export function NotificationMenu({
  open,
  onToggle,
  onClose,
  notices,
  onPick,
  allHref,
}: Toggle & {
  notices: { id: string; title: string; at: string; read: boolean }[];
  onPick: (id: string) => void;
  allHref: string;
}) {
  const box = useDismiss(open, onClose);
  const unread = notices.filter((n) => !n.read).length;
  return (
    <div ref={box} className="relative ml-auto sm:ml-0">
      <button
        type="button"
        aria-label={`Thông báo, ${unread} chưa đọc`}
        aria-expanded={open}
        onClick={onToggle}
        className="mg-press relative grid place-items-center size-10 rounded-xl border border-[#DDE4EF] bg-white hover:bg-[#F3F6FC]"
      >
        <Bell size={17} />
        {unread > 0 && <span className="absolute top-2 right-2 size-2 rounded-full bg-[#F5B13D]" />}
      </button>
      {open && (
        <div className={`${PANEL} w-80 max-w-[85vw]`}>
          <p className="mg-text-label flex items-center px-2.5 py-2">
            <span className="mr-auto">Thông báo</span>
            {unread > 0 && <span className="mg-text-caption text-[#5E6B8C]">{unread} chưa đọc</span>}
          </p>
          <div className={LINE} />
          {notices.slice(0, 5).map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => onPick(n.id)}
              className="flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left hover:bg-[#F3F6FC]"
            >
              <span className={`mt-1.5 size-1.5 shrink-0 rounded-full ${n.read ? '' : 'bg-[#5B84BF]'}`} />
              <span className="min-w-0">
                <span
                  className={`mg-text-body block leading-snug ${n.read ? 'text-[#5E6B8C]' : 'font-semibold'}`}
                >
                  {n.title}
                </span>
                <span className="mg-text-caption block text-[#5E6B8C]">{n.at}</span>
              </span>
            </button>
          ))}
          {!notices.length && (
            <p className="mg-text-body py-5 text-center text-[#5E6B8C]">Chưa có thông báo.</p>
          )}
          <div className={LINE} />
          <Link href={allHref} onClick={onClose} className={`${ITEM} justify-center font-semibold`}>
            Xem tất cả
          </Link>
        </div>
      )}
    </div>
  );
}

export function AccountMenu({
  open,
  onToggle,
  onClose,
  picture,
  initials,
  name,
  email,
  roleLabel,
  settingsHref,
  onSecurity,
  onSignOut,
}: Toggle & {
  picture: Picture;
  initials?: string;
  name: string;
  email: string;
  roleLabel: string;
  settingsHref?: string;
  onSecurity?: () => void;
  onSignOut: () => void;
}) {
  const box = useDismiss(open, onClose);
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-label="Tài khoản"
        aria-expanded={open}
        onClick={onToggle}
        className="mg-press grid place-items-center rounded-full hover:brightness-105"
      >
        <AvatarImage picture={picture} initials={initials} />
      </button>
      {open && (
        <div className={`${PANEL} w-64`}>
          <div className="flex items-center gap-2.5 px-2.5 py-2">
            <AvatarImage picture={picture} initials={initials} />
            <div className="min-w-0">
              <p className="mg-text-label truncate">{name}</p>
              <p className="mg-text-helper truncate text-[#5E6B8C]">{email}</p>
              <p className="mg-text-caption text-[#46598C]">{roleLabel}</p>
            </div>
          </div>
          <div className={LINE} />
          {picture.enabled && (
            <label className={ITEM}>
              <Camera size={15} aria-hidden="true" />
              Đổi ảnh đại diện
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  onClose();
                  if (file) void picture.upload(file);
                }}
              />
            </label>
          )}
          {picture.enabled && picture.url && (
            <button
              type="button"
              className={ITEM}
              onClick={() => {
                onClose();
                void picture.remove();
              }}
            >
              <Trash2 size={15} aria-hidden="true" />
              Xóa ảnh đại diện
            </button>
          )}
          {settingsHref && (
            <Link href={settingsHref} onClick={onClose} className={ITEM}>
              <Settings size={15} aria-hidden="true" />
              Cài đặt
            </Link>
          )}
          {onSecurity && (
            <button type="button" className={ITEM} onClick={onSecurity}>
              <ShieldCheck size={15} aria-hidden="true" />
              Xác thực hai lớp
            </button>
          )}
          <Link href="/portal/dang-nhap" onClick={onSignOut} className={ITEM}>
            <Repeat size={15} aria-hidden="true" />
            Đổi tài khoản
          </Link>
          <div className={LINE} />
          <button type="button" onClick={onSignOut} className={`${ITEM} !text-[#B03A55] hover:!bg-[#FBE3E8]`}>
            <LogOut size={15} aria-hidden="true" />
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
}
