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
