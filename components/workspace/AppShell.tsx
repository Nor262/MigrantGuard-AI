'use client';

import { useState } from 'react';
import {
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  HardDrive,
  LogOut,
  Search,
  Smartphone,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { LANGUAGES, UI_DICT } from '@/lib/seed-data';
import type { AppNotification, AuthUser, SupportedLang } from '@/lib/types';

export interface NavItemDef {
  id: string;
  label: string;
  icon: LucideIcon;
}

export interface NavGroupDef {
  id: string;
  title: string;
  items: NavItemDef[];
}

interface AppShellProps {
  user: AuthUser;
  isLocalOnly: boolean;
  lang: SupportedLang;
  onLangChange: (lang: SupportedLang) => void;
  navGroups: NavGroupDef[];
  activeScreen: string;
  onSelectScreen: (screenId: string) => void;
  notifications: AppNotification[];
  onMarkNotificationRead: (id: string) => void;
  onOpenMobilePreview: () => void;
  onSwitchWorkspace: () => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export function AppShell({
  user,
  isLocalOnly,
  lang,
  onLangChange,
  navGroups,
  activeScreen,
  onSelectScreen,
  notifications,
  onMarkNotificationRead,
  onOpenMobilePreview,
  onSwitchWorkspace,
  onLogout,
  children,
}: AppShellProps) {
  const t = UI_DICT[lang];
  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(navGroups.map((g) => [g.id, true]))
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const allItems = navGroups.flatMap((g) => g.items);
  const activeItem = allItems.find((i) => i.id === activeScreen) ?? allItems[0];
  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchResults = searchQuery.trim()
    ? allItems.filter((item) =>
        item.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : allItems.slice(0, 6);

  const mobileTabs = allItems.slice(0, 4);

  return (
    <div className="min-h-screen flex bg-[#F3F6FC] text-[#2B3656]">
      {/* Desktop / Tablet Sidebar */}
      <aside
        className={`hidden md:flex flex-col shrink-0 bg-gradient-to-b from-[#2B3656] via-[#343F5C] to-[#46567F] text-white transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[252px]'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
          {!collapsed && <BrandMark inverted size="sm" />}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Mở rộng menu cạnh' : 'Thu gọn menu cạnh'}
            className="h-9 w-9 rounded-xl hover:bg-white/10 inline-flex items-center justify-center text-white/80 hover:text-white transition"
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
        </div>

        <nav
          aria-label="Menu không gian làm việc"
          className="flex-1 overflow-y-auto px-3 py-4 space-y-4"
        >
          {navGroups.map((group) => {
            const isOpen = openGroups[group.id] !== false;
            return (
              <div key={group.id} className="space-y-1">
                {!collapsed && (
                  <button
                    type="button"
                    onClick={() =>
                      setOpenGroups((prev) => ({ ...prev, [group.id]: !isOpen }))
                    }
                    className="w-full px-2.5 py-1 flex items-center justify-between text-[11px] font-semibold text-[#99BEE0] hover:text-white transition"
                  >
                    <span className="truncate">{group.title}</span>
                    <ChevronDown
                      size={13}
                      className={`transition-transform ${isOpen ? '' : '-rotate-90'}`}
                    />
                  </button>
                )}
                {(collapsed || isOpen) && (
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = item.id === activeScreen;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          title={collapsed ? item.label : undefined}
                          onClick={() => onSelectScreen(item.id)}
                          className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                            isActive
                              ? 'bg-white/15 text-white'
                              : 'text-white/75 hover:bg-white/10 hover:text-white'
                          } ${collapsed ? 'justify-center px-0' : ''}`}
                        >
                          {isActive && (
                            <span
                              className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#E8BCC8]"
                              aria-hidden="true"
                            />
                          )}
                          <Icon size={17} className="shrink-0" aria-hidden="true" />
                          {!collapsed && <span className="truncate">{item.label}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Bottom Account Footer */}
        <div className="p-3 border-t border-white/10 space-y-2">
          {!collapsed && (
            <div className="px-2.5 py-2 rounded-xl bg-white/10 text-xs space-y-0.5">
              <p className="font-bold text-white truncate">{user.displayName}</p>
              <p className="text-[11px] text-[#99BEE0] truncate">
                {isLocalOnly
                  ? 'Chế độ lưu cục bộ (Z0)'
                  : user.organizationName ?? user.contact}
              </p>
            </div>
          )}
          <div className={`flex items-center gap-1.5 ${collapsed ? 'flex-col' : ''}`}>
            <button
              type="button"
              onClick={onSwitchWorkspace}
              title="Đổi tài khoản / Vai trò"
              className="flex-1 h-9 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
            >
              <UserCheck size={14} aria-hidden="true" />
              {!collapsed && <span className="truncate">Đổi cổng</span>}
            </button>
            <button
              type="button"
              onClick={onLogout}
              title={t.logout}
              aria-label={t.logout}
              className="h-9 px-2.5 rounded-xl bg-white/10 hover:bg-[#C2546E]/60 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
            >
              <LogOut size={14} aria-hidden="true" />
              {!collapsed && <span>{t.logout}</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-[#E2E8F4] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="min-w-0 flex items-center gap-3">
            <h1 className="font-display text-lg sm:text-xl font-extrabold text-[#2B3656] truncate">
              {activeItem?.label ?? 'MigrantGuard AI'}
            </h1>
            {isLocalOnly && (
              <span className="hidden lg:inline-flex items-center gap-1 text-xs font-semibold text-[#25775C] whitespace-nowrap shrink-0">
                <HardDrive size={13} aria-hidden="true" />
                <span>Chỉ lưu trên máy</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Local quick search */}
            <div className="relative hidden sm:block">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7794]"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Tìm nhanh màn hình"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => setTimeout(() => setSearchOpen(false), 160)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="h-10 w-44 lg:w-56 pl-9 pr-3 rounded-xl bg-[#F3F6FC] border border-[#E2E8F4] text-xs focus:outline-none focus:border-[#5B84BF]"
              />
              {searchOpen && (
                <div className="absolute right-0 mt-1.5 w-64 rounded-2xl bg-white border border-[#E2E8F4] shadow-xl p-2 z-50">
                  {searchResults.length === 0 ? (
                    <p className="px-3 py-2 text-xs text-[#6B7794]">Không thấy mục phù hợp.</p>
                  ) : (
                    searchResults.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onMouseDown={() => {
                          onSelectScreen(item.id);
                          setSearchQuery('');
                          setSearchOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE] flex items-center gap-2"
                      >
                        <item.icon size={14} className="text-[#5B84BF]" />
                        <span>{item.label}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Language select */}
            <label className="hidden sm:inline-flex items-center gap-1.5 h-10 px-2.5 rounded-xl border border-[#E2E8F4] bg-[#F8FAFE] text-xs font-semibold text-[#2B3656]">
              <Globe size={14} className="text-[#5B84BF]" aria-hidden="true" />
              <span className="sr-only">Chọn ngôn ngữ</span>
              <select
                aria-label="Đổi ngôn ngữ giao diện"
                value={lang}
                onChange={(e) => onLangChange(e.target.value as SupportedLang)}
                className="bg-transparent focus:outline-none cursor-pointer"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>

            {/* Mobile preview shortcut */}
            <button
              type="button"
              onClick={onOpenMobilePreview}
              aria-label="Mở bản xem trước di động"
              title="Xem bản di động 390×844"
              className="h-10 w-10 rounded-xl border border-[#E2E8F4] bg-white hover:bg-[#EFF4FE] inline-flex items-center justify-center text-[#46567F]"
            >
              <Smartphone size={17} />
            </button>

            {/* Notification popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label={`Thông báo (${unreadCount} chưa đọc)`}
                className="relative h-10 w-10 rounded-xl border border-[#E2E8F4] bg-white hover:bg-[#EFF4FE] inline-flex items-center justify-center text-[#2B3656]"
              >
                <Bell size={17} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-[#C2546E] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl bg-white border border-[#E2E8F4] shadow-2xl p-3 z-50 space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold text-[#2B3656]">Thông báo</span>
                    <span className="text-[11px] text-[#6B7794]">{unreadCount} chưa đọc</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#E2E8F4]">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          onMarkNotificationRead(n.id);
                          const mapped = allItems.find((i) => i.id === n.targetScreen);
                          if (mapped) onSelectScreen(mapped.id);
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left py-2.5 px-2 rounded-xl hover:bg-[#F3F6FC] transition ${
                          n.read ? 'opacity-70' : ''
                        }`}
                      >
                        <p className="text-xs font-bold text-[#2B3656]">{n.title}</p>
                        <p className="text-[11px] text-[#6B7794] mt-0.5">{n.description}</p>
                        <p className="text-[10px] text-[#5B84BF] mt-1">{n.createdAt}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 max-w-[1360px] w-full mx-auto">
          {children}
        </main>

        {/* Mobile Bottom Tab Bar (<=760px) */}
        <nav
          aria-label="Điều hướng di động"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-white border-t border-[#E2E8F4] px-2 flex items-center justify-around"
        >
          {mobileTabs.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeScreen;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectScreen(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-semibold min-w-[64px] ${
                  active ? 'text-[#2B3656] bg-[#EFF4FE]' : 'text-[#6B7794]'
                }`}
              >
                <Icon size={18} />
                <span className="truncate max-w-[72px]">{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={onLogout}
            className="flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-semibold text-[#9B2C3F]"
          >
            <LogOut size={18} />
            <span>Thoát</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
