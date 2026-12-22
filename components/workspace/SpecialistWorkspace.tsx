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
          {/* 4 Live KPI Cards with Sparklines */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="relative overflow-hidden rounded-[26px] mg-kpi-hero mg-guilloche text-white p-5 shadow-md flex flex-col justify-between min-h-[148px]">
              <HeroSealWatermark className="pointer-events-none absolute -right-4 -top-5 w-28 h-28 text-white/[0.15] -rotate-12" />
              <div className="relative z-10 flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-white/[0.14] inline-flex items-center justify-center shrink-0">
                  <Inbox size={15} />
                </span>
                <p className="text-xs font-semibold text-white/90">{t('sKpiActive')}</p>
              </div>
              <p className="relative z-10 font-display text-3xl font-extrabold tabular-nums mt-2">
                {analytics?.activeCasesCount ?? openCases.length}
              </p>
              <div className="relative z-10 flex items-end justify-between gap-2 mt-1">
                <span className="text-[11px] text-[#C7D0EE]">{t('sKpiChecklistVal')}</span>
                <SparklineChart
                  data={analytics?.sparklines.active ?? [0, openCases.length]}
                  stroke="#F3C6D3"
                />
              </div>
            </div>

            <div className="bg-white rounded-[26px] border border-[#E2E8F4] p-5 mg-card-shadow flex flex-col justify-between min-h-[148px]">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[#FDECEF] text-[#C2546E] inline-flex items-center justify-center shrink-0">
                  <AlertTriangle size={15} />
                </span>
                <p className="text-xs font-semibold text-[#5A6784]">{t('sKpiHighPriority')}</p>
              </div>
              <p className="font-display text-3xl font-extrabold text-[#26304D] tabular-nums mt-2">
                {analytics?.highPriorityCount ??
                  openCases.filter((c) => c.priority === 'high').length}
              </p>
              <div className="flex items-end justify-between gap-2 mt-1">
                <span className="text-[11px] text-[#6B7794]">{t('statusHighPriority')}</span>
                <SparklineChart
                  data={analytics?.sparklines.highPriority ?? [0, 0]}
                  stroke="#D98BA6"
                />
              </div>
            </div>

            <div className="bg-white rounded-[26px] border border-[#E2E8F4] p-5 mg-card-shadow flex flex-col justify-between min-h-[148px]">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[#FEF3D8] text-[#C98A1A] inline-flex items-center justify-center shrink-0">
                  <Lock size={15} />
                </span>
                <p className="text-xs font-semibold text-[#5A6784]">{t('sKpiRevoked')}</p>
              </div>
              <p className="font-display text-3xl font-extrabold text-[#26304D] tabular-nums mt-2">
                {analytics?.revokedOrExpiredCount ?? revokedCount}
              </p>
              <div className="flex items-end justify-between gap-2 mt-1">
                <span className="text-[11px] text-[#6B7794] truncate">{t('sKpiRevokedSub')}</span>
                <SparklineChart
                  data={analytics?.sparklines.revoked ?? [0, revokedCount]}
                  stroke="#E7B24C"
                />
              </div>
            </div>

            <div className="bg-white rounded-[26px] border border-[#E2E8F4] p-5 mg-card-shadow flex flex-col justify-between min-h-[148px]">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[#E3F5EE] text-[#2F8A6D] inline-flex items-center justify-center shrink-0">
                  <Clock size={15} />
                </span>
                <p className="text-xs font-semibold text-[#5A6784]">{t('sKpiAvgSla')}</p>
              </div>
              <p className="font-display text-3xl font-extrabold text-[#25775C] tabular-nums mt-2">
                {analytics ? `${analytics.avgSlaRemainingHours}h` : '—'}
              </p>
              <div className="flex items-end justify-between gap-2 mt-1">
                <span className="text-[11px] text-[#6B7794] truncate">{t('sKpiChecklistSub')}</span>
                <SparklineChart
                  data={analytics?.sparklines.sla ?? [0, 0]}
                  stroke="#5DBB9C"
                />
              </div>
            </div>
          </div>

          {/* Live 7-Day Workload Trend Chart */}
          {analytics && (
            <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-[17px] font-extrabold text-[#26304D]">
                  {t('sTrendTitle')}
                </h2>
                <div className="flex flex-wrap items-center gap-4 text-xs text-[#5A6784] font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#5B84BF]" />
                    <span>{t('sTrendOpened')}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#5DBB9C]" />
                    <span>{t('sTrendResolved')}</span>
                  </span>
                </div>
              </div>
              <DualTrendAreaChart
                points={analytics.workloadTrend}
                primaryLabel={t('sTrendOpened')}
                secondaryLabel={t('sTrendResolved')}
                secondaryColor="#5DBB9C"
                ariaLabel={t('sTrendTitle')}
              />
            </div>
          )}

          {/* Authorized Case Queue */}
          <div className="bg-white rounded-[28px] border border-[#E2E8F4] divide-y divide-[#E2E8F4] mg-card-shadow">
            <div className="p-5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold">{t('sQueueTitle')}</h2>
              <button
                type="button"
                onClick={loadCases}
                className="text-xs font-semibold text-[#5B84BF] hover:underline"
              >
                {t('sQueueRefresh')}
              </button>
            </div>
            {loading ? (
              <div className="p-6 text-sm text-[#6B7794]">{t('sQueueLoading')}</div>
            ) : openCases.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#6B7794]">{t('sQueueEmpty')}</div>
            ) : (
              openCases.map((c) => (
                <div
                  key={c.id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#F8FAFE]"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#5B84BF]">{c.code}</span>
                      <span>·</span>
                      <span className="font-semibold text-[#2B3656]">{c.workerAlias}</span>
                      <StatusLabel
                        tone={c.priority === 'high' ? 'danger' : 'warn'}
                        label={
                          c.priority === 'high'
                            ? t('statusHighPriority')
                            : t('statusMediumPriority')
                        }
                      />
                    </div>
                    <h3 className="font-display text-base font-bold text-[#2B3656]">{c.topic}</h3>
                    <p className="text-xs text-[#6B7794]">{c.sharedSummary}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!c.assignedSpecialistId && (
                      <button
                        type="button"
                        onClick={() =>
                          mutateCase(
                            { caseId: c.id, action: 'assign' },
                            `${t('sBtnClaim')} · ${c.code}`
                          )
                        }
                        className="px-3.5 py-2 rounded-xl border border-[#5B84BF] text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE] transition"
                      >
                        {t('sBtnClaim')}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCaseId(c.id);
                        setActiveScreen('active_case');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-95 transition"
                    >
                      {t('sBtnOpenDesk')}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* === ACTIVE CASE DESK === */}
      {activeScreen === 'active_case' && (
        <div className="space-y-6">
          {!activeCase ? (
            <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-8 text-center text-sm text-[#6B7794]">
              {t('sNoCaseSelected')}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Verifiable Evidence Commitments + Conversation */}
              <div className="lg:col-span-7 space-y-5">
                <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-[#5B84BF] font-bold break-all">
                        {activeCase.code} · {activeCase.workerAlias} · {activeCase.casePackHash}
                      </p>
                      <h2 className="font-display text-xl font-bold mt-1">{activeCase.topic}</h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEscalateOpen(true)}
                        className="px-3 py-1.5 rounded-xl border border-[#E7B24C] bg-[#FCEBCF] text-[#9A6A12] text-xs font-semibold"
                      >
                        {t('sBtnEscalate')}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          mutateCase(
                            {
                              caseId: activeCase.id,
                              action: activeCase.status === 'closed' ? 'reopen' : 'close',
                            },
                            activeCase.status === 'closed'
                              ? t('sBtnReopenCase')
                              : t('sBtnCloseCase')
                          )
                        }
                        className="px-3 py-1.5 rounded-xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656]"
                      >
                        {activeCase.status === 'closed' ? t('sBtnReopenCase') : t('sBtnCloseCase')}
                      </button>
                    </div>
                  </div>

                  {/* Verified Commitments */}
                  <div className="rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-[#2B3656] inline-flex items-center gap-1.5">
                        <FileCheck2 size={15} className="text-[#25775C] shrink-0" />
                        <span>{t('sCommitmentsTitle')}</span>
                      </span>
                      <StatusLabel tone="ok" label={t('sCommitmentsMatch')} />
                    </div>
                    {activeCase.sharedFields.map((f) => (
                      <div
                        key={f.label}
                        className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-[#E2E8F4]"
                      >
                        <span className="text-[#6B7794]">{f.label}</span>
                        <span className="font-semibold text-[#2B3656]">{f.value}</span>
                        <span className="font-mono text-[11px] text-[#5B84BF]">
                          commit:{f.commitmentHash}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Messages */}
                  <div className="space-y-3">
                    {activeCase.messages.map((m) => (
                      <div
                        key={m.id}
                        className={`p-4 rounded-2xl text-sm ${
                          m.senderRole === 'specialist'
                            ? 'bg-[#EFF4FE] text-[#2B3656] ml-4 sm:ml-6'
                            : 'bg-[#F8FAFE] border border-[#E2E8F4] text-[#343F5C] mr-4 sm:mr-6'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7794] mb-1">
                          <strong>{m.senderName}</strong>
                          {m.checklistVerified && (
                            <span className="text-[#25775C] font-semibold">
                              {t('wMyCasesVerified6')}
                            </span>
                          )}
                        </div>
                        <p className="leading-relaxed">{m.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Mandatory 6-Point Safety Checklist + Reply Composer */}
              <div className="lg:col-span-5">
                <form
                  onSubmit={handleSendReply}
                  className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-4 lg:sticky lg:top-20"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold flex items-center gap-2">
                      <ShieldCheck size={18} className="text-[#5B84BF] shrink-0" />
                      <span>{t('sChecklistTitle')}</span>
                    </h3>
                    <span className="text-xs font-mono font-bold text-[#5B84BF] tabular-nums shrink-0">
                      {Object.values(checklist).filter(Boolean).length}/6
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    {(
                      [
                        ['noLegalConclusion', t('sChk1')],
                        ['sourcesCited', t('sChk2')],
                        ['safetyChecked', t('sChk3')],
                        ['noPiiLeak', t('sChk4')],
                        ['plainLanguage', t('sChk5')],
                        ['nextStepClear', t('sChk6')],
                      ] as const
                    ).map(([key, label]) => (
                      <label
                        key={key}
                        className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#F8FAFE] border border-[#E2E8F4] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checklist[key]}
                          onChange={(e) =>
                            setChecklist((prev) => ({ ...prev, [key]: e.target.checked }))
                          }
                          className="mt-0.5 h-4 w-4"
                        />
                        <span className="text-[#2B3656]">{label}</span>
                      </label>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="spec-reply" className="text-xs font-semibold text-[#343F5C]">
                        {t('sReplyLabel')}
                      </label>
                      <button
                        type="button"
                        onClick={() => setReplyText(t(VERIFIED_TEMPLATES[0].bodyKey))}
                        className="text-[11px] font-semibold text-[#5B84BF] hover:underline"
                      >
                        {t('sInsertTemplate')}
                      </button>
                    </div>
                    <textarea
                      id="spec-reply"
                      rows={4}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={t('sReplyPh')}
                      className="w-full p-3.5 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm focus:outline-none focus:border-[#5B84BF]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={sending || !checklistReady}
                    className="w-full h-12 rounded-2xl bg-[#2B3656] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-45 hover:opacity-95 transition"
                  >
                    <Send size={15} />
                    <span>
                      {checklistReady
                        ? sending
                          ? t('sSending')
                          : t('sSendSafeReply')
                        : t('sNeedAll6')}
                    </span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* === RCN REVIEW (Backend-driven from active authorized case) === */}
      {activeScreen === 'rcn_review' && (
        <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
          <h2 className="font-display text-xl font-bold">{t('sRcnTitle')}</h2>
          <p className="text-sm text-[#6B7794]">{t('sRcnDesc')}</p>
          {!rcnReview ? (
            <div className="p-6 rounded-2xl bg-[#F8FAFE] border border-dashed border-[#D5DDEE] text-xs text-[#6B7794] text-center">
              {t('sRcnEmpty')}
            </div>
          ) : rcnReview.violations.length === 0 ? (
            <div className="rounded-2xl bg-[#DDF3EA] border border-[#5DBB9C] p-4 text-sm text-[#25775C] font-semibold">
              {t('statusPassed')}
            </div>
          ) : (
            rcnReview.violations.map((v) => (
              <div
                key={v.milestoneId}
                className="rounded-2xl bg-[#FDECEF] border border-[#E8BCC8] p-4 space-y-1 text-sm text-[#9B2C3F]"
              >
                <p className="font-bold flex items-center gap-2">
                  <AlertTriangle size={16} className="shrink-0" /> {v.label}
                </p>
                <p>{v.counterexample}</p>
                <p className="text-xs opacity-80">{v.ruleCitation}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* === TEMPLATES === */}
      {activeScreen === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {VERIFIED_TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#2B3656]">
                  {t(tpl.titleKey)}
                </h3>
                <p className="text-xs text-[#46567F] leading-relaxed">{t(tpl.bodyKey)}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setReplyText(t(tpl.bodyKey));
                  setActiveScreen('active_case');
                  onNotify(t('sInsertTemplate'), 'info');
                }}
                className="px-4 py-2 rounded-xl bg-[#EFF4FE] text-[#2B3656] text-xs font-semibold hover:bg-[#D9EBFB] transition"
              >
                {t('sUseTemplateBtn')}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* === CLOSED CASES === */}
      {activeScreen === 'closed' && (
        <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
          <h2 className="font-display text-lg font-bold">
            {t('sClosedTitle', { count: closedCases.length })}
          </h2>
          {closedCases.length === 0 ? (
            <p className="text-sm text-[#6B7794]">{t('sClosedEmpty')}</p>
          ) : (
            closedCases.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm">
                    {c.code} · {c.topic}
                  </p>
                  <p className="text-xs text-[#6B7794]">{c.workerAlias}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    mutateCase(
                      { caseId: c.id, action: 'reopen' },
                      `${t('sBtnReopenCase')} · ${c.code}`
                    )
                  }
                  className="px-3 py-1.5 rounded-xl border border-[#D5DDEE] text-xs font-semibold shrink-0"
                >
                  {t('sBtnReopenCase')}
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Escalation Modal */}
      <Modal
        open={escalateOpen}
        onClose={() => setEscalateOpen(false)}
        title={t('sEscalateTitle')}
        description={t('sEscalateDesc')}
        footer={
          <>
            <button
              type="button"
              onClick={() => setEscalateOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold"
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              onClick={async () => {
                if (!activeCase) return;
                const ok = await mutateCase(
                  { caseId: activeCase.id, action: 'escalate', note: escalateNote },
                  t('sEscalateConfirm')
                );
                if (ok) {
                  setEscalateOpen(false);
                  setEscalateNote('');
                }
              }}
              className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold"
            >
              {t('sEscalateConfirm')}
            </button>
          </>
        }
      >
        <textarea
          rows={3}
          value={escalateNote}
          onChange={(e) => setEscalateNote(e.target.value)}
          placeholder={t('sEscalatePh')}
          className="w-full p-3.5 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
        />
      </Modal>
    </AppShell>
  );
}
