'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CalendarClock,
  ClipboardCheck,
  Clock,
  FileCheck2,
  Inbox,
  Lock,
  MessageSquare,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useI18n } from '@/components/i18n/I18nProvider';
import { DualTrendAreaChart, SparklineChart } from '@/components/ui/Charts';
import { HeroSealWatermark } from '@/components/ui/Illustrations';
import { Modal } from '@/components/ui/Modal';
import { StatusLabel } from '@/components/ui/StatusBadge';
import { AppShell, type NavGroupDef } from '@/components/workspace/AppShell';
import { evaluateRcnTimeline } from '@/lib/legal';
import { isSpecialistChecklistComplete } from '@/lib/security';
import type {
  AppNotification,
  AuthUser,
  RcnMilestone,
  SpecialistAnalytics,
  SpecialistChecklist,
  SupportCase,
  SupportedLang,
} from '@/lib/types';

const VERIFIED_TEMPLATES = [
  {
    id: 'tpl-1',
    titleKey: 'feat1Title' as const,
    bodyKey: 'feat1Desc' as const,
  },
  {
    id: 'tpl-2',
    titleKey: 'feat7Title' as const,
    bodyKey: 'feat7Desc' as const,
  },
  {
    id: 'tpl-3',
    titleKey: 'emergencyTitle' as const,
    bodyKey: 'emergencyDesc' as const,
  },
];

interface SpecialistWorkspaceProps {
  user: AuthUser;
  authToken: string;
  lang: SupportedLang;
  onLangChange: (lang: SupportedLang) => void;
  onSwitchWorkspace: () => void;
  onLogout: () => void;
  onNotify: (text: string, tone?: 'ok' | 'warn' | 'danger' | 'info') => void;
}

export function SpecialistWorkspace({
  user,
  authToken,
  lang,
  onLangChange,
  onSwitchWorkspace,
  onLogout,
  onNotify,
}: SpecialistWorkspaceProps) {
  const { t } = useI18n();
  const [activeScreen, setActiveScreen] = useState('queue');
  const [cases, setCases] = useState<SupportCase[]>([]);
  const [revokedCount, setRevokedCount] = useState(0);
  const [analytics, setAnalytics] = useState<SpecialistAnalytics | null>(null);
  const [rcnMilestones, setRcnMilestones] = useState<RcnMilestone[]>([]);
  const [serverNotifications, setServerNotifications] = useState<AppNotification[]>([]);
  const [readNotifIds, setReadNotifIds] = useState<Set<string>>(() => new Set());
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const navGroups: NavGroupDef[] = useMemo(
    () => [
      {
        id: 'work',
        title: t('sGroupWork'),
        items: [
          { id: 'queue', label: t('sNavQueue'), icon: Inbox },
          { id: 'active_case', label: t('sNavActiveCase'), icon: MessageSquare },
          { id: 'rcn_review', label: t('sNavRcnReview'), icon: CalendarClock },
          { id: 'templates', label: t('sNavTemplates'), icon: ClipboardCheck },
          { id: 'closed', label: t('sNavClosed'), icon: Archive },
        ],
      },
    ],
    [t]
  );

  // FR-SUP-07 6-point safety & non-legal-advice checklist
  const [checklist, setChecklist] = useState<SpecialistChecklist>({
    noLegalConclusion: false,
    sourcesCited: false,
    safetyChecked: false,
    noPiiLeak: false,
    plainLanguage: false,
    nextStepClear: false,
  });
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);

  // Escalation modal
  const [escalateOpen, setEscalateOpen] = useState(false);
  const [escalateNote, setEscalateNote] = useState('');

  const applyCasesPayload = (data: {
    cases?: SupportCase[];
    revokedOrExpiredCount?: number;
    analytics?: SpecialistAnalytics;
    notifications?: AppNotification[];
    rcnMilestones?: RcnMilestone[];
  }) => {
    const nextCases = Array.isArray(data.cases) ? data.cases : [];
    setCases(nextCases);
    setRevokedCount(data.revokedOrExpiredCount ?? 0);
    if (data.analytics) setAnalytics(data.analytics);
    if (Array.isArray(data.notifications)) setServerNotifications(data.notifications);
    if (Array.isArray(data.rcnMilestones)) setRcnMilestones(data.rcnMilestones);
    setSelectedCaseId((prev) => prev || (nextCases[0]?.id ?? null));
  };

  const loadCases = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/cases', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.cases)) {
        applyCasesPayload(data);
      } else {
        onNotify(data.error ?? t('errServerOffline'), 'danger');
      }
    } catch {
      onNotify(t('errServerOffline'), 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch('/api/cases', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then(async (res) => ({ ok: res.ok, data: await res.json() }))
      .then(({ ok, data }) => {
        if (!active) return;
        if (ok && Array.isArray(data.cases)) {
          applyCasesPayload(data);
        } else {
          onNotify(data.error ?? t('errServerOffline'), 'danger');
        }
      })
      .catch(() => {
        if (active) onNotify(t('errServerOffline'), 'danger');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authToken]);

  const notifications = useMemo(
    () =>
      serverNotifications.map((n) => ({
        ...n,
        read: n.read || readNotifIds.has(n.id),
      })),
    [serverNotifications, readNotifIds]
  );

  const activeCase = cases.find((c) => c.id === selectedCaseId) ?? cases[0] ?? null;
  const checklistReady = isSpecialistChecklistComplete(checklist);
  const rcnReview = useMemo(
    () => (rcnMilestones.length > 0 ? evaluateRcnTimeline(rcnMilestones) : null),
    [rcnMilestones]
  );

  const mutateCase = async (payload: Record<string, unknown>, okMessage: string) => {
    const res = await fetch('/api/cases', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error ?? t('errServerOffline'), 'danger');
      return false;
    }
    setCases((prev) =>
      prev.map((c) => (c.id === data.supportCase.id ? data.supportCase : c))
    );
    onNotify(okMessage, 'ok');
    await loadCases();
    return true;
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase) return;
    if (!checklistReady) {
      onNotify(t('sNeedAll6'), 'warn');
      return;
    }
    if (!replyText.trim()) {
      onNotify(t('sReplyPh'), 'warn');
      return;
    }
    setSending(true);
    try {
      const ok = await mutateCase(
        {
          caseId: activeCase.id,
          action: 'reply',
          text: replyText.trim(),
          checklist,
        },
        t('sSendSafeReply')
      );
      if (ok) {
        setReplyText('');
        setChecklist({
          noLegalConclusion: false,
          sourcesCited: false,
          safetyChecked: false,
          noPiiLeak: false,
          plainLanguage: false,
          nextStepClear: false,
        });
      }
    } finally {
      setSending(false);
    }
  };

  const openCases = cases.filter((c) => c.status !== 'closed');
  const closedCases = cases.filter((c) => c.status === 'closed');

  return (
    <AppShell
      user={user}
      isLocalOnly={false}
      lang={lang}
      onLangChange={onLangChange}
      navGroups={navGroups}
      activeScreen={activeScreen}
      onSelectScreen={setActiveScreen}
      notifications={notifications}
      onMarkNotificationRead={(id) =>
        setReadNotifIds((prev) => new Set(prev).add(id))
      }
      onSwitchWorkspace={onSwitchWorkspace}
      onLogout={onLogout}
    >
      {/* === CASE QUEUE === */}
      {activeScreen === 'queue' && (
        <div className="space-y-6">
