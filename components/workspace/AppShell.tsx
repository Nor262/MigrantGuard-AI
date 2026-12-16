'use client';

import { useEffect, useId, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  HardDrive,
  LogOut,
  Menu,
  Search,
  UserCheck,
  X,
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
  onSwitchWorkspace,
  onLogout,
  children,
}: AppShellProps) {
  const { t, languages } = useI18n();
  const drawerId = useId();
  const drawerRef = useRef<HTMLDialogElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const notifContainerRef = useRef<HTMLDivElement | null>(null);

  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [manualGroup, setManualGroup] = useState<{ screen: string; groupId: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const allItems = navGroups.flatMap((g) => g.items);
  const activeItem = allItems.find((i) => i.id === activeScreen) ?? allItems[0];
  const activeGroupId =
    navGroups.find((g) => g.items.some((i) => i.id === activeScreen))?.id ??
    navGroups[0]?.id ??
    '';
  const useAccordion = navGroups.length > 1 && allItems.length > 8;
  const expandedGroupId =
    manualGroup && manualGroup.screen === activeScreen ? manualGroup.groupId : activeGroupId;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchResults = searchQuery.trim()
    ? allItems.filter((item) =>
        item.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : allItems.slice(0, 7);

  const mobileTabs = allItems.slice(0, 4);

  // Sync native top-layer <dialog> navigation drawer state
  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    if (drawerOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [drawerOpen]);

  // Global ⌘K / Ctrl+K shortcut to focus workspace search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Close notifications popover on outside click or Escape
  useEffect(() => {
    if (!notifOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (notifContainerRef.current && !notifContainerRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [notifOpen]);

  const renderNavGroups = (isCompact: boolean, onItemPicked?: () => void) => {
    if (isCompact && useAccordion) {
      const activeGroup =
        navGroups.find((g) => g.id === expandedGroupId) ?? navGroups[0];
      const otherGroups = navGroups.filter((g) => g.id !== activeGroup?.id);

      return (
        <div className="flex flex-col items-center gap-2">
          <div className="w-full space-y-1">
            {activeGroup?.items.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeScreen;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    onSelectScreen(item.id);
                    onItemPicked?.();
                  }}
                  className={`relative w-full h-9 flex items-center justify-center rounded-xl transition-colors ${
                    isActive
                      ? 'bg-white/[0.16] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]'
                      : 'text-white/75 hover:bg-white/[0.09] hover:text-white'
                  }`}
                >
                  {isActive && (
                    <span
                      className="absolute inset-y-2 start-0 w-1 rounded-e-full bg-[#E8BCC8]"
                      aria-hidden="true"
                    />
                  )}
                  <Icon size={17} aria-hidden="true" />
                </button>
              );
            })}
          </div>
          {otherGroups.length > 0 && (
            <>
              <div className="w-8 h-px bg-white/12 my-1" aria-hidden="true" />
              <div className="w-full space-y-1">
                {otherGroups.map((group) => {
                  const LeadIcon = group.items[0]?.icon;
                  if (!LeadIcon) return null;
                  const containsActive = group.id === activeGroupId;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      title={`${group.title} (${group.items.length})`}
                      aria-label={group.title}
                      onClick={() => {
                        setManualGroup({ screen: activeScreen, groupId: group.id });
                      }}
                      className={`relative w-full h-9 flex items-center justify-center rounded-xl border border-white/[0.08] transition-colors ${
                        containsActive
                          ? 'bg-white/[0.12] text-[#E8BCC8]'
                          : 'bg-white/[0.04] text-white/65 hover:bg-white/[0.11] hover:text-white'
                      }`}
                    >
                      <LeadIcon size={16} aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      );
    }

    return (
      <div className={useAccordion ? 'space-y-2' : 'space-y-4'}>
        {navGroups.map((group) => {
          const isOpen = useAccordion ? group.id === expandedGroupId : true;
          const containsActive = group.id === activeGroupId;

          return (
            <div
              key={group.id}
              className={
                useAccordion
                  ? `rounded-2xl transition-colors ${
                      isOpen
                        ? 'bg-white/[0.04] p-1.5 border border-white/[0.07]'
                        : 'bg-white/[0.025] hover:bg-white/[0.06] border border-white/[0.05]'
                    }`
                  : 'space-y-1'
              }
            >
              {!isCompact && (
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => {
                    if (useAccordion) {
                      setManualGroup({ screen: activeScreen, groupId: group.id });
                    }
                  }}
                  className={`w-full px-2.5 flex items-center justify-between gap-2 text-[11px] font-semibold tracking-[0.01em] rounded-xl transition-colors ${
                    useAccordion ? 'py-2' : 'py-1.5 cursor-default'
                  } ${
                    isOpen
                      ? 'text-[#CFE2F7]'
                      : containsActive
                        ? 'text-white'
                        : 'text-[#99BEE0] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {!isOpen && containsActive && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#E8BCC8] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{group.title}</span>
                  </span>
                  {useAccordion && (
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
                          isOpen
                            ? 'bg-white/[0.12] text-white'
                            : 'bg-white/[0.08] text-[#B9D3EE]'
                        }`}
                      >
                        {group.items.length}
                      </span>
                      <ChevronDown
                        size={13}
                        className={`shrink-0 transition-transform duration-150 ${
                          isOpen ? '' : '-rotate-90'
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                  )}
                </button>
              )}
              {(isCompact || isOpen) && (
                <div className={useAccordion ? 'space-y-0.5 pt-1' : 'space-y-0.5'}>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.id === activeScreen;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        title={isCompact ? item.label : undefined}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => {
                          onSelectScreen(item.id);
                          setManualGroup(null);
                          onItemPicked?.();
                        }}
                        className={`relative w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors min-w-0 ${
                          isActive
                            ? 'bg-white/[0.16] text-white font-semibold shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]'
                            : 'text-white/78 hover:bg-white/[0.09] hover:text-white'
                        } ${isCompact ? 'justify-center px-0' : ''}`}
                      >
                        {isActive && (
                          <span
                            className="absolute inset-y-1.5 start-0 w-1 rounded-e-full bg-[#E8BCC8]"
                            aria-hidden="true"
                          />
                        )}
                        <Icon size={16} className="shrink-0" aria-hidden="true" />
                        {!isCompact && <span className="truncate text-start">{item.label}</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderAccountFooter = (isCompact: boolean, onActionDone?: () => void) => (
    <div className="p-3 border-t border-white/10 space-y-2.5">
      {!isCompact && (
        <div className="px-3 py-2.5 rounded-2xl bg-white/[0.08] text-xs flex items-center gap-2.5 min-w-0">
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
      <div className={`flex items-center gap-2 ${isCompact ? 'flex-col' : ''}`}>
        <button
          type="button"
          onClick={() => {
            onActionDone?.();
            onSwitchWorkspace();
          }}
          title={t('switchPortalTitle')}
          className={`flex-1 h-9 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition min-w-0 ${
            isCompact ? 'w-10 px-0' : ''
          }`}
        >
          <UserCheck size={14} className="shrink-0" aria-hidden="true" />
          {!isCompact && <span className="truncate">{t('switchPortal')}</span>}
        </button>
        <button
          type="button"
          onClick={() => {
            onActionDone?.();
            onLogout();
          }}
          title={t('logout')}
          aria-label={t('logout')}
          className={`h-9 px-2.5 rounded-xl bg-white/10 hover:bg-[#C2546E]/80 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition shrink-0 ${
            isCompact ? 'w-10 px-0' : ''
          }`}
        >
          <LogOut size={14} className="shrink-0" aria-hidden="true" />
          {!isCompact && <span className="truncate max-w-[82px]">{t('logout')}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh md:h-dvh md:overflow-hidden flex bg-[#F3F6FC] text-[#2B3656] overflow-x-clip">
      {/* Desktop / Tablet Sidebar — full viewport height, scrollbar-free accordion navigation */}
      <aside
        data-testid="desktop-sidebar"
        className={`hidden md:flex flex-col shrink-0 h-full overflow-hidden mg-sidebar-surface text-white transition-[width] duration-200 ${
          collapsed ? 'w-[74px]' : 'w-[264px]'
        }`}
      >
        <div
          className={`min-h-[72px] py-3 px-4 flex items-center gap-2 border-b border-white/[0.08] ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          {!collapsed && (
            <div className="min-w-0">
              <BrandMark inverted size="sm" subtitle={t('brandSidebarSub')} />
            </div>
          )}
          <button
            type="button"
            data-testid="sidebar-collapse-btn"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? t('expandSidebar') : t('collapseSidebar')}
            aria-expanded={!collapsed}
            className="h-8 w-8 rounded-full bg-white/12 hover:bg-white/22 inline-flex items-center justify-center text-white/85 hover:text-white transition shrink-0"
          >
            {collapsed ? (
              <ChevronRight size={15} aria-hidden="true" />
            ) : (
              <ChevronLeft size={15} aria-hidden="true" />
            )}
          </button>
        </div>

        <nav
          data-testid="desktop-sidebar-nav"
          aria-label={t('navWorkspaceAria')}
          className="flex-1 overflow-hidden px-3 py-3"
        >
          {renderNavGroups(collapsed)}
        </nav>

        {renderAccountFooter(collapsed)}
      </aside>

      {/* Mobile Top-Layer <dialog> Navigation Drawer (Modern Web Guidance) */}
      <dialog
        ref={drawerRef}
        id={drawerId}
        aria-label={t('navWorkspaceAria')}
        onCancel={(e) => {
          e.preventDefault();
          setDrawerOpen(false);
        }}
        onClick={(e) => {
          if (e.target === drawerRef.current) {
            setDrawerOpen(false);
          }
        }}
        className="mg-drawer-dialog md:hidden"
      >
        <div className="h-dvh w-full mg-sidebar-surface text-white flex flex-col shadow-2xl">
          <div className="min-h-[72px] py-3 px-4 flex items-center justify-between gap-2 border-b border-white/[0.08]">
            <BrandMark inverted size="sm" subtitle={t('brandSidebarSub')} />
            <button
              type="button"
              data-testid="mobile-drawer-close"
              onClick={() => setDrawerOpen(false)}
              aria-label={t('close')}
              className="h-9 w-9 rounded-xl bg-white/12 hover:bg-white/22 inline-flex items-center justify-center text-white shrink-0"
            >
              <X size={17} aria-hidden="true" />
            </button>
          </div>
          <nav
            aria-label={t('navWorkspaceAria')}
            className="flex-1 overflow-y-auto mg-no-scrollbar px-3 py-3"
          >
            {renderNavGroups(false, () => setDrawerOpen(false))}
          </nav>
          {renderAccountFooter(false, () => setDrawerOpen(false))}
        </div>
      </dialog>

      {/* Main Content Column — independently scrollable inside desktop viewport */}
      <div className="flex-1 min-w-0 flex flex-col md:h-full md:overflow-hidden mg-wave-canvas">
        {/* Top Header Toolbar */}
        <header className="sticky md:static top-0 z-30 shrink-0 min-h-[72px] py-3 bg-[#F3F6FC]/92 backdrop-blur-md border-b border-[#E2E8F4]/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="min-w-0 flex items-center gap-2.5">
            <button
              type="button"
              data-testid="mobile-drawer-open"
              aria-label={t('navWorkspaceAria')}
              aria-expanded={drawerOpen}
              aria-controls={drawerId}
              onClick={() => setDrawerOpen(true)}
              className="md:hidden h-10 w-10 rounded-xl bg-white border border-[#E2E8F4] shadow-[0_2px_8px_-4px_rgba(43,54,86,0.12)] inline-flex items-center justify-center text-[#2B3656] shrink-0"
            >
              <Menu size={18} aria-hidden="true" />
            </button>
            <h1 className="font-display text-lg sm:text-2xl font-extrabold tracking-[-0.025em] text-[#26304D] truncate">
              {pageTitle ?? activeItem?.label ?? 'MigrantGuard AI'}
            </h1>
            {isLocalOnly && (
              <span className="hidden xl:inline-flex items-center gap-1 text-xs font-semibold text-[#25775C] whitespace-nowrap shrink-0">
                <HardDrive size={13} aria-hidden="true" />
                <span>{t('localOnlyBadge')}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Semantic <search> quick navigation with ⌘K */}
            <search className="relative hidden md:block">
              <Search
                size={15}
                className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-[#6B7794]"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                aria-label={t('searchPlaceholder')}
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => setTimeout(() => setSearchOpen(false), 160)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                className="h-10 w-[250px] lg:w-[290px] ps-9 pe-12 rounded-2xl bg-white border border-[#E2E8F4] text-[13px] text-[#26304D] placeholder:text-[#6B7794] shadow-[0_2px_8px_-4px_rgba(43,54,86,0.12)] focus:border-[#5B84BF] transition-colors"
              />
              <kbd
                aria-hidden="true"
                className="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-md bg-[#F3F6FC] border border-[#E2E8F4] text-[10px] font-mono font-semibold text-[#6B7794]"
              >
                ⌘K
              </kbd>
              {searchOpen && (
                <div className="absolute end-0 mt-1.5 w-72 rounded-2xl bg-white border border-[#E2E8F4] shadow-xl p-2 z-50">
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
                        className="w-full text-start px-3 py-2 rounded-xl text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE] flex items-center gap-2.5"
                      >
                        <item.icon size={14} className="text-[#5B84BF] shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </search>

            {/* Language Selector */}
            <label className="inline-flex items-center gap-2 h-10 px-3.5 rounded-2xl border border-[#E2E8F4] bg-white shadow-[0_2px_8px_-4px_rgba(43,54,86,0.12)] text-[13px] font-semibold text-[#2B3656] hover:border-[#5B84BF] transition-colors">
              <Globe size={14} className="text-[#46567F] shrink-0" aria-hidden="true" />
              <span className="sr-only">{t('selectLanguage')}</span>
              <select
                data-testid="workspace-lang-select"
                aria-label={t('selectLanguage')}
                value={lang}
                onChange={(e) => onLangChange(e.target.value as SupportedLang)}
                className="bg-transparent focus:outline-none cursor-pointer max-w-[92px] sm:max-w-none"
              >
                {languages.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>

            {/* Notifications Popover */}
            <div ref={notifContainerRef} className="relative">
              <button
                type="button"
                aria-expanded={notifOpen}
                onClick={() => setNotifOpen((o) => !o)}
                aria-label={`${t('notifications')} (${t('unreadCount', { count: unreadCount })})`}
                className="relative h-10 w-10 rounded-2xl border border-[#E2E8F4] bg-white shadow-[0_2px_8px_-4px_rgba(43,54,86,0.12)] hover:bg-[#EFF4FE] inline-flex items-center justify-center text-[#2B3656] transition"
              >
                <Bell size={16} aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 end-2 h-2 w-2 rounded-full bg-[#C2546E] ring-2 ring-white" />
                )}
              </button>
              {notifOpen && (
                <div className="absolute end-0 mt-2 w-80 max-w-[90dvw] rounded-2xl bg-white border border-[#E2E8F4] shadow-2xl p-3 z-50 space-y-2">
                  <div className="flex items-center justify-between px-1 gap-2">
                    <span className="text-xs font-bold text-[#2B3656]">{t('notifications')}</span>
                    <span className="text-[11px] text-[#6B7794]">
                      {t('unreadCount', { count: unreadCount })}
                    </span>
                  </div>
                  <div className="max-h-72 overflow-y-auto mg-scroll-region divide-y divide-[#E2E8F4]">
                    {notifications.length === 0 ? (
                      <p className="py-6 px-3 text-center text-xs text-[#6B7794]">
                        {t('searchEmpty')}
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            onMarkNotificationRead(n.id);
                            const mapped = allItems.find((i) => i.id === n.targetScreen);
                            if (mapped) onSelectScreen(mapped.id);
                            setNotifOpen(false);
                          }}
                          className={`w-full text-start py-2.5 px-2 rounded-xl hover:bg-[#F3F6FC] transition ${
                            n.read ? 'opacity-70' : ''
                          }`}
                        >
                          <p className="text-xs font-bold text-[#2B3656] break-words">{n.title}</p>
                          <p className="text-[11px] text-[#6B7794] mt-0.5 break-words">
                            {n.description}
                          </p>
                          <p className="text-[10px] text-[#5B84BF] mt-1 font-mono">{n.createdAt}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main
          data-testid="workspace-main-scroll"
          className="flex-1 md:overflow-y-auto mg-scroll-region w-full min-w-0"
        >
          <div className="p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 max-w-[1380px] w-full mx-auto min-w-0">
            {children}
          </div>
        </main>

        {/* Mobile Bottom Quick Tab Bar (< 768px) */}
        <nav
          aria-label={t('navMobileAria')}
          className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white/95 backdrop-blur-md border-t border-[#E2E8F4] px-1.5 flex items-center justify-around"
        >
          {mobileTabs.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeScreen;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onSelectScreen(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 px-1.5 py-1.5 rounded-xl text-[10px] font-semibold min-w-0 flex-1 ${
                  active ? 'text-[#2B3656] bg-[#EFF4FE]' : 'text-[#6B7794]'
                }`}
              >
                <Icon size={17} className="shrink-0" aria-hidden="true" />
                <span className="truncate max-w-[68px]">{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 px-1.5 py-1.5 rounded-xl text-[10px] font-semibold text-[#46567F] min-w-[54px]"
          >
            <Menu size={17} className="shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[54px]">{t('navWorkspaceAria').split(' ')[0]}</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
