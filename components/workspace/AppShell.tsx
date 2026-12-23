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
import { useI18n } from '@/components/i18n/I18nProvider';
import { BrandMark } from '@/components/ui/BrandMark';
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
  pageTitle?: string;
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
  pageTitle,
  onSelectScreen,
  notifications,
  onMarkNotificationRead,
  onOpenMobilePreview,
  onSwitchWorkspace,
  onLogout,
  children,
}: AppShellProps) {
  const { t, languages } = useI18n();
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
    <div className="min-h-screen flex bg-[#F3F6FC] text-[#2B3656] overflow-x-hidden">
      {/* Desktop / Tablet Sidebar */}
      <aside
        className={`hidden md:flex flex-col shrink-0 mg-sidebar-surface text-white transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[258px]'
        }`}
      >
        <div className="min-h-[76px] py-3.5 px-4 flex items-center justify-between gap-2 border-b border-white/[0.08]">
          {!collapsed && <BrandMark inverted size="sm" subtitle={t('brandSidebarSub')} />}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? t('expandSidebar') : t('collapseSidebar')}
            className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 inline-flex items-center justify-center text-white/80 hover:text-white transition shrink-0"
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>

        <nav
          aria-label={t('navWorkspaceAria')}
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
                      className={`shrink-0 transition-transform ${isOpen ? '' : '-rotate-90'}`}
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
                              ? 'bg-white/15 text-white shadow-sm'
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
            <div className="px-2.5 py-2 rounded-2xl bg-white/[0.08] text-xs flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-full bg-[#5B84BF] text-white font-bold text-xs inline-flex items-center justify-center shrink-0">
                {user.displayName.trim().slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0 space-y-0.5">
                <p className="font-bold text-white truncate">{user.displayName}</p>
                <p className="text-[11px] text-[#99BEE0] truncate">
                  {isLocalOnly
                    ? t('localModeZ0')
                    : user.organizationName ?? user.contact}
                </p>
              </div>
            </div>
          )}
          <div className={`flex items-center gap-1.5 ${collapsed ? 'flex-col' : ''}`}>
            <button
              type="button"
              onClick={onSwitchWorkspace}
              title={t('switchPortalTitle')}
              className="flex-1 h-9 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition min-w-0"
            >
              <UserCheck size={14} className="shrink-0" aria-hidden="true" />
              {!collapsed && <span className="truncate">{t('switchPortal')}</span>}
            </button>
            <button
              type="button"
              onClick={onLogout}
              title={t('logout')}
              aria-label={t('logout')}
              className="h-9 px-2.5 rounded-xl bg-white/10 hover:bg-[#C2546E]/70 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition shrink-0"
            >
              <LogOut size={14} className="shrink-0" aria-hidden="true" />
              {!collapsed && <span className="truncate max-w-[78px]">{t('logout')}</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col mg-wave-canvas">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 min-h-[72px] py-3 bg-[#F3F6FC]/92 backdrop-blur-md border-b border-[#E2E8F4]/70 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
          <div className="min-w-0 flex items-center gap-2.5">
            <h1 className="font-display text-lg sm:text-2xl font-extrabold tracking-[-0.025em] text-[#26304D] truncate">
              {pageTitle ?? activeItem?.label ?? 'MigrantGuard AI'}
            </h1>
            {isLocalOnly && (
              <span className="hidden lg:inline-flex items-center gap-1 text-xs font-semibold text-[#25775C] whitespace-nowrap shrink-0">
                <HardDrive size={13} aria-hidden="true" />
                <span>{t('localOnlyBadge')}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Local quick search with ⌘K hint */}
            <div className="relative hidden md:block">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7794]"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label={t('searchPlaceholder')}
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => setTimeout(() => setSearchOpen(false), 160)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="h-10 w-52 lg:w-64 pl-9 pr-11 rounded-2xl bg-white border border-[#E2E8F4] text-[13px] text-[#26304D] placeholder:text-[#6B7794] shadow-[0_2px_8px_-4px_rgba(43,54,86,0.12)] focus:outline-none focus:border-[#5B84BF]"
              />
              <kbd
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-md bg-[#F3F6FC] text-[10px] font-mono font-semibold text-[#6B7794]"
              >
                ⌘K
              </kbd>
              {searchOpen && (
                <div className="absolute right-0 mt-1.5 w-64 rounded-2xl bg-white border border-[#E2E8F4] shadow-xl p-2 z-50">
                  {searchResults.length === 0 ? (
                    <p className="px-3 py-2 text-xs text-[#6B7794]">{t('searchEmpty')}</p>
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
                        <item.icon size={14} className="text-[#5B84BF] shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Language select (visible on Mobile + Desktop) */}
            <label className="inline-flex items-center gap-1.5 h-10 px-3 rounded-2xl border border-[#E2E8F4] bg-white shadow-[0_2px_8px_-4px_rgba(43,54,86,0.12)] text-[13px] font-semibold text-[#2B3656] max-w-[126px] sm:max-w-none hover:border-[#5B84BF] transition-colors">
              <Globe size={14} className="text-[#46567F] shrink-0" aria-hidden="true" />
              <span className="sr-only">{t('selectLanguage')}</span>
              <select
                data-testid="workspace-lang-select"
                aria-label={t('selectLanguage')}
                value={lang}
                onChange={(e) => onLangChange(e.target.value as SupportedLang)}
                className="bg-transparent focus:outline-none cursor-pointer truncate max-w-[84px] sm:max-w-none"
              >
                {languages.map((l) => (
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
              aria-label={t('openMobilePreview')}
              title={t('mobilePreviewTitle')}
              className="h-10 w-10 rounded-2xl border border-[#E2E8F4] bg-white shadow-[0_2px_8px_-4px_rgba(43,54,86,0.12)] hover:bg-[#EFF4FE] inline-flex items-center justify-center text-[#46567F] transition"
            >
              <Smartphone size={16} />
            </button>

            {/* Notification popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label={`${t('notifications')} (${t('unreadCount', { count: unreadCount })})`}
                className="relative h-10 w-10 rounded-2xl border border-[#E2E8F4] bg-white shadow-[0_2px_8px_-4px_rgba(43,54,86,0.12)] hover:bg-[#EFF4FE] inline-flex items-center justify-center text-[#2B3656] transition"
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#C2546E] ring-2 ring-white" />
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl bg-white border border-[#E2E8F4] shadow-2xl p-3 z-50 space-y-2">
                  <div className="flex items-center justify-between px-1 gap-2">
                    <span className="text-xs font-bold text-[#2B3656]">{t('notifications')}</span>
                    <span className="text-[11px] text-[#6B7794]">
                      {t('unreadCount', { count: unreadCount })}
                    </span>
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
                        <p className="text-xs font-bold text-[#2B3656] break-words">{n.title}</p>
                        <p className="text-[11px] text-[#6B7794] mt-0.5 break-words">
                          {n.description}
                        </p>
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
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 max-w-[1360px] w-full mx-auto min-w-0">
          {children}
        </main>

        {/* Mobile Bottom Tab Bar (<=760px) */}
        <nav
          aria-label={t('navMobileAria')}
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-white/95 backdrop-blur-md border-t border-[#E2E8F4] px-1.5 flex items-center justify-around"
        >
          {mobileTabs.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeScreen;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectScreen(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 px-1.5 py-1 rounded-xl text-[10px] font-semibold min-w-0 flex-1 ${
                  active ? 'text-[#2B3656] bg-[#EFF4FE]' : 'text-[#6B7794]'
                }`}
              >
                <Icon size={17} className="shrink-0" />
                <span className="truncate max-w-[68px]">{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={onLogout}
            className="flex flex-col items-center justify-center gap-0.5 px-1.5 py-1 rounded-xl text-[10px] font-semibold text-[#9B2C3F] min-w-[52px]"
          >
            <LogOut size={17} className="shrink-0" />
            <span className="truncate max-w-[52px]">{t('exitShort')}</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
