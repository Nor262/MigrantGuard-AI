'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  BookOpenCheck,
  Cpu,
  ExternalLink,
  FlaskConical,
  Globe,
  Inbox,
  KeyRound,
  Layers,
  Lock,
  PhoneCall,
  Play,
  Plus,
  Radio,
  Scale,
  ScrollText,
  Settings,
  Shield,
  ShieldAlert,
  UserCheck,
  Users,
} from 'lucide-react';
import { useI18n } from '@/components/i18n/I18nProvider';
import {
  DualTrendAreaChart,
  SparklineChart,
  SystemStatusDonut,
} from '@/components/ui/Charts';
import { HeroSealWatermark } from '@/components/ui/Illustrations';
import { StatusLabel } from '@/components/ui/StatusBadge';
import { AppShell, type NavGroupDef } from '@/components/workspace/AppShell';
import { diffLawPacksSynthetic } from '@/lib/legal';
import type {
  AdminAnalytics,
  AdminSystemSettings,
  AppNotification,
  AuditLogEntry,
  AuthUser,
  KnowledgeSourceRecord,
  LawPack,
  OrgVerificationRequest,
  SecurityIncident,
  SupportedLang,
  VerifiedChannel,
} from '@/lib/types';

interface AdminDataPayload {
  overview: {
    approvedLawPacks: number;
    pendingLawPacks: number;
    pendingVerifications: number;
    openIncidents: number;
    activeGrantsCount: number;
    totalCasesMetadataOnly: number;
  };
  analytics: AdminAnalytics;
  notifications: AppNotification[];
  knowledgeSources: KnowledgeSourceRecord[];
  adminSettings: AdminSystemSettings;
  lawPacks: LawPack[];
  orgVerifications: OrgVerificationRequest[];
  incidents: SecurityIncident[];
  verifiedChannels: VerifiedChannel[];
  radarPolicy: { minK: number; maxEpsilon: number; modeBEnabled: boolean };
  consentPolicy: {
    defaultExpiryDays: number;
    maxExpiryDays: number;
    requireExplicitPreview: boolean;
    allowInstantRevoke: boolean;
  };
  tufKeys: {
    id: string;
    role: string;
    threshold: string;
    fingerprint: string;
    expiresAt: string;
    status: string;
  }[];
  auditLogs: AuditLogEntry[];
  aiObservability?: {
    promptVersion: string;
    telemetry: {
      totalRequests: number;
      avgLatencyMs: number;
      p95LatencyMs: number;
      cacheHitRatePct: number;
      multimodalRequests: number;
      totalInputTokens: number;
      totalOutputTokens: number;
      totalEstimatedCostUsd: number;
      guardrailEventsCount: number;
      statusCounts: Record<string, number>;
      routeTierCounts: Record<string, number>;
      toolUsageCounts: Record<string, number>;
      recentEvents: {
        id: string;
        timestamp: string;
        endpoint: string;
        role: string;
        lang: string;
        countryCode: string;
        routeTier: string;
        model: string;
        cacheHit: boolean;
        attachmentCount: number;
        latencyMs: number;
        status: string;
      }[];
    };
    cacheStats: {
      size: number;
      maxEntries: number;
      totalHits: number;
      totalMisses: number;
      hitRatePct: number;
    };
  };
}

interface AdminEvalReport {
  runAt: string;
  promptVersion: string;
  totalCases: number;
  passedCases: number;
  passRatePct: number;
  durationMs: number;
  results: {
    id: string;
    layer: string;
    name: string;
    passed: boolean;
    detail: string;
  }[];
}

interface AdminWorkspaceProps {
  user: AuthUser;
  authToken: string;
  lang: SupportedLang;
  onLangChange: (lang: SupportedLang) => void;
  onSwitchWorkspace: () => void;
  onLogout: () => void;
  onNotify: (text: string, tone?: 'ok' | 'warn' | 'danger' | 'info') => void;
}

export function AdminWorkspace({
  user,
  authToken,
  lang,
  onLangChange,
  onSwitchWorkspace,
  onLogout,
  onNotify,
}: AdminWorkspaceProps) {
  const { t, countryLabel } = useI18n();
  const [activeScreen, setActiveScreen] = useState('overview');
  const [data, setData] = useState<AdminDataPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [readNotifIds, setReadNotifIds] = useState<Set<string>>(() => new Set());

  // Exact 17 sidebar items across 3 groups matching design reference
  const navGroups: NavGroupDef[] = useMemo(
    () => [
      {
        id: 'sys',
        title: t('aGroupSys'),
        items: [
          { id: 'overview', label: t('aNavOverview'), icon: Activity },
          { id: 'zones', label: t('aNavZones'), icon: Globe },
          { id: 'audit', label: t('aNavAudit'), icon: ScrollText },
          { id: 'ops_queue', label: t('aNavOpsQueue'), icon: Inbox },
          { id: 'incidents', label: t('aNavIncidents'), icon: ShieldAlert },
        ],
      },
      {
        id: 'knowledge',
        title: t('aGroupKnowledge'),
        items: [
          { id: 'knowledge_hub', label: t('aNavKnowledgeHub'), icon: BookOpen },
          { id: 'law_sources', label: t('aNavLawSources'), icon: Scale },
          { id: 'law_packs', label: t('aNavLawPacks'), icon: BookOpenCheck },
          { id: 'impact_lab', label: t('aNavImpactLab'), icon: FlaskConical },
          { id: 'ai_obs', label: t('aNavAiObs'), icon: Cpu },
          { id: 'radar_policy', label: t('aNavRadarPolicy'), icon: Radio },
        ],
      },
      {
        id: 'governance',
        title: t('aGroupGov'),
        items: [
          { id: 'orgs', label: t('aNavOrgs'), icon: Users },
          { id: 'directory', label: t('aNavDirectory'), icon: PhoneCall },
          { id: 'roles', label: t('aNavRoles'), icon: UserCheck },
          { id: 'consent_policy', label: t('aNavConsentPolicy'), icon: Shield },
          { id: 'tuf_keys', label: t('aNavTufKeys'), icon: KeyRound },
          { id: 'settings', label: t('aNavSettings'), icon: Settings },
        ],
      },
    ],
    [t]
  );

  // Policy inputs
  const [minKInput, setMinKInput] = useState('20');
  const [maxEpsInput, setMaxEpsInput] = useState('4.0');

  // New law pack draft form
  const [draftCode, setDraftCode] = useState('DE');
  const [draftName, setDraftName] = useState('Germany');
  const [draftVersion, setDraftVersion] = useState('2027.01-draft');

  // New official law source form
  const [srcTitle, setSrcTitle] = useState('');
  const [srcAuthority, setSrcAuthority] = useState('');
  const [srcCountry, setSrcCountry] = useState('TW');
  const [srcUrl, setSrcUrl] = useState('https://law.moj.gov.tw');

  // New verified channel form
  const [chName, setChName] = useState('');
  const [chPhone, setChPhone] = useState('');
  const [chCountry, setChCountry] = useState('TW');

  // Admin system settings form
  const [retentionInput, setRetentionInput] = useState('365');
  const [sessionMinsInput, setSessionMinsInput] = useState('240');
  const [strictSodInput, setStrictSodInput] = useState(true);
  const [autoPurgeInput, setAutoPurgeInput] = useState(true);
  const [maintenanceInput, setMaintenanceInput] = useState(false);

  // Layer 8 AI Eval Runner state
  const [evalBusy, setEvalBusy] = useState(false);
  const [evalReport, setEvalReport] = useState<AdminEvalReport | null>(null);

  const syncFormStateFromPayload = (payload: AdminDataPayload) => {
    setMinKInput(String(payload.radarPolicy.minK));
    setMaxEpsInput(String(payload.radarPolicy.maxEpsilon));
    if (payload.adminSettings) {
      setRetentionInput(String(payload.adminSettings.auditRetentionDays));
      setSessionMinsInput(String(payload.adminSettings.defaultSessionMinutes));
      setStrictSodInput(payload.adminSettings.strictSodEnabled);
      setAutoPurgeInput(payload.adminSettings.autoCachePurgeOnPublish);
      setMaintenanceInput(payload.adminSettings.maintenanceMode);
    }
  };

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify(json.error ?? t('errServerOffline'), 'danger');
        return;
      }
      const payload = json as AdminDataPayload;
      setData(payload);
      syncFormStateFromPayload(payload);
    } catch {
      onNotify(t('errServerOffline'), 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch('/api/admin', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then(async (res) => ({ ok: res.ok, json: await res.json() }))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok) {
          onNotify(json.error ?? t('errServerOffline'), 'danger');
          return;
        }
        const payload = json as AdminDataPayload;
        setData(payload);
        syncFormStateFromPayload(payload);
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

  const mutateAdmin = async (payload: Record<string, unknown>, okMessage: string) => {
    const res = await fetch('/api/admin', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotify(json.error ?? t('statusDenied'), 'danger');
      await fetchAdminData();
      return false;
    }
    onNotify(okMessage, 'ok');
    await fetchAdminData();
    return true;
  };

  const runAiEvals = async () => {
    setEvalBusy(true);
    try {
      const res = await fetch('/api/eval', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify(json.error ?? t('errServerOffline'), 'danger');
        return;
      }
      setEvalReport(json.report as AdminEvalReport);
      onNotify(
        t('aAiEvalSummary', {
          passed: json.report.passedCases,
          total: json.report.totalCases,
          pct: json.report.passRatePct,
          ms: json.report.durationMs,
        }),
        'ok'
      );
      await fetchAdminData();
    } catch {
      onNotify(t('errServerOffline'), 'danger');
    } finally {
      setEvalBusy(false);
    }
  };

  const impactRows = useMemo(() => {
    if (!data) return [];
    const oldPack = data.lawPacks.find((p) => p.id === 'lp-tw-2026-11');
    const newPack = data.lawPacks.find((p) => p.id === 'lp-tw-2026-12-rc1');
    if (!oldPack || !newPack) return [];
    return diffLawPacksSynthetic(oldPack, newPack);
  }, [data]);

  const triggerBlindness403Test = async () => {
    const res = await fetch('/api/cases', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const j = await res.json();
    onNotify(
      `HTTP ${res.status} — ${j.error ?? t('statusDenied')}`,
      res.status === 403 ? 'ok' : 'danger'
    );
    fetchAdminData();
  };

  const notifications = useMemo(() => {
    if (!data?.notifications) return [];
    return data.notifications.map((n) => ({
      ...n,
      read: n.read || readNotifIds.has(n.id),
    }));
  }, [data, readNotifIds]);

  const healthLabelForKey = (key: 'sync' | 'knowledge' | 'notifications' | 'ai_gateway') => {
    if (key === 'sync') return t('aHealthSync');
    if (key === 'knowledge') return t('aHealthKnowledge');
    if (key === 'notifications') return t('aHealthNotif');
    return t('aHealthAi');
  };

  const pendingWorkCount = data ? data.analytics.pendingWorkCount : 0;
  const totalRulesCount = useMemo(
    () =>
      (data?.lawPacks ?? []).reduce((sum, pack) => sum + pack.rules.length, 0),
    [data?.lawPacks]
  );

  const openIncidents = useMemo(
    () => (data?.incidents ?? []).filter((inc) => inc.status !== 'resolved'),
    [data?.incidents]
  );
  const pendingLawPacks = useMemo(
    () => (data?.lawPacks ?? []).filter((lp) => lp.status === 'pending_review'),
    [data?.lawPacks]
  );
  const pendingOrgs = useMemo(
    () => (data?.orgVerifications ?? []).filter((o) => o.status === 'pending'),
    [data?.orgVerifications]
  );

  return (
    <AppShell
      user={user}
      isLocalOnly={false}
      lang={lang}
      onLangChange={onLangChange}
      navGroups={navGroups}
      activeScreen={activeScreen}
      pageTitle={activeScreen === 'overview' ? t('aNavOverview') : undefined}
      onSelectScreen={setActiveScreen}
      notifications={notifications}
      onMarkNotificationRead={(id) =>
        setReadNotifIds((prev) => new Set(prev).add(id))
      }
      onSwitchWorkspace={onSwitchWorkspace}
      onLogout={onLogout}
    >
      {/* Mandatory Admin Blindness Banner on sub-screens */}
      {activeScreen !== 'overview' && (
        <div className="mb-6 rounded-2xl bg-[#EFF4FE] border border-[#99BEE0] px-5 py-3.5 text-xs text-[#2B3656] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="flex items-start sm:items-center gap-2 font-medium">
            <Lock size={15} className="text-[#5B84BF] shrink-0 mt-0.5 sm:mt-0" />
            <span>{t('aBlindnessBanner')}</span>
          </span>
          <button
            type="button"
            data-testid="admin-test-403-btn"
            onClick={triggerBlindness403Test}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#D5DDEE] text-[11px] font-semibold text-[#2B3656] whitespace-nowrap shrink-0 hover:bg-[#F3F6FC] transition"
          >
            {t('aTest403Btn')}
          </button>
        </div>
      )}

      {loading || !data ? (
        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-8 text-sm text-[#6B7794]">
          {t('aLoading')}
        </div>
      ) : (
        <>
          {/* === OVERVIEW (100% Backend-Driven Analytics & Interactive Charts) === */}
          {activeScreen === 'overview' && (
            <div className="space-y-5">
              {/* Compact Action Strip: Z0 Blindness Live 403 Test */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#EFF4FE]/85 border border-[#D5DDEE] px-4 py-2.5">
                <span className="flex items-center gap-2 text-xs font-medium text-[#343F5C]">
                  <Lock size={14} className="text-[#5B84BF] shrink-0" aria-hidden="true" />
                  <span>{t('aBlindnessBanner')}</span>
                </span>
                <button
                  type="button"
                  data-testid="admin-test-403-btn"
                  onClick={triggerBlindness403Test}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-[#D5DDEE] text-xs font-semibold text-[#2B3656] hover:border-[#5B84BF] shadow-xs transition shrink-0"
                >
                  <Lock size={12} className="text-[#5B84BF] shrink-0" aria-hidden="true" />
                  <span>{t('aTest403Btn')}</span>
                </button>
              </div>

              {/* 4 KPI Cards with Real Backend Metrics & Live Sparklines */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[1.38fr_1fr_1fr_1fr] gap-4">
                {/* KPI 0: Dark Hero Card */}
                <div className="relative overflow-hidden rounded-[26px] mg-kpi-hero mg-guilloche text-white p-5 sm:p-6 shadow-[0_18px_36px_-22px_rgba(43,54,86,0.65)] flex flex-col justify-between min-h-[156px]">
                  <HeroSealWatermark className="pointer-events-none absolute -right-[16px] -top-[20px] w-[132px] h-[132px] text-white/[0.15] -rotate-12" />
                  <div className="relative z-10 flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-white/[0.14] text-white inline-flex items-center justify-center shrink-0">
                      <Users size={15} aria-hidden="true" />
                    </span>
                    <span className="text-[13px] font-semibold text-white/90">
                      {t('aKpiActiveUsers')}
                    </span>
                  </div>
                  <p className="relative z-10 font-display text-[32px] sm:text-[34px] font-extrabold tracking-[-0.03em] leading-none tabular-nums mt-3">
                    {data.analytics.activeUsersCount.toLocaleString('vi-VN')}
                  </p>
                  <div className="relative z-10 flex items-end justify-between gap-2 mt-2">
                    <span className="text-xs text-[#C7D0EE] font-medium">
                      {t('aKpiActiveUsersSub')}
                    </span>
                    <SparklineChart
                      data={data.analytics.sparklines.activeUsers}
                      stroke="#F3C6D3"
                    />
                  </div>
                </div>

                {/* KPI 1: Pending Work */}
                <button
                  type="button"
                  onClick={() => setActiveScreen('ops_queue')}
                  className="bg-white rounded-[26px] border border-[#E2E8F4] p-5 mg-card-shadow flex flex-col justify-between min-h-[156px] text-left hover:-translate-y-0.5 transition-transform"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-[#FEF3D8] text-[#C98A1A] inline-flex items-center justify-center shrink-0">
                      <Inbox size={16} aria-hidden="true" />
                    </span>
                    <span className="text-[13px] font-semibold text-[#5A6784] leading-snug">
                      {t('aKpiPendingWork')}
                    </span>
                  </div>
                  <p className="font-display text-[30px] font-extrabold tracking-[-0.03em] leading-none text-[#26304D] tabular-nums mt-3">
                    {data.analytics.pendingWorkCount}
                  </p>
                  <div className="flex items-end justify-between gap-2 mt-2">
                    <span className="text-xs text-[#6B7794]">
                      {data.analytics.overdueWorkCount > 0
                        ? t('aKpiOverdueSub', { count: data.analytics.overdueWorkCount })
                        : t('aKpiPendingWorkSub', { count: data.overview.pendingLawPacks })}
                    </span>
                    <SparklineChart
                      data={data.analytics.sparklines.pendingWork}
                      stroke="#D98BA6"
                    />
                  </div>
                </button>

                {/* KPI 2: Security Alerts */}
                <button
                  type="button"
                  onClick={() => setActiveScreen('incidents')}
                  className="bg-white rounded-[26px] border border-[#E2E8F4] p-5 mg-card-shadow flex flex-col justify-between min-h-[156px] text-left hover:-translate-y-0.5 transition-transform"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-[#FDECEF] text-[#C2546E] inline-flex items-center justify-center shrink-0">
                      <AlertTriangle size={16} aria-hidden="true" />
                    </span>
                    <span className="text-[13px] font-semibold text-[#5A6784] leading-snug">
                      {t('aKpiSecAlerts')}
                    </span>
                  </div>
                  <p className="font-display text-[30px] font-extrabold tracking-[-0.03em] leading-none text-[#26304D] tabular-nums mt-3">
                    {data.analytics.openIncidentsCount}
                  </p>
                  <div className="flex items-end justify-between gap-2 mt-2">
                    <span className="text-xs text-[#6B7794]">{t('aKpiSecAlertsSub')}</span>
                    <SparklineChart
                      data={data.analytics.sparklines.secAlerts}
                      stroke="#D98BA6"
                    />
                  </div>
                </button>

                {/* KPI 3: Active Law Packs */}
                <button
                  type="button"
                  onClick={() => setActiveScreen('law_packs')}
                  className="bg-white rounded-[26px] border border-[#E2E8F4] p-5 mg-card-shadow flex flex-col justify-between min-h-[156px] text-left hover:-translate-y-0.5 transition-transform"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-[#E3F5EE] text-[#2F8A6D] inline-flex items-center justify-center shrink-0">
                      <Layers size={16} aria-hidden="true" />
                    </span>
                    <span className="text-[13px] font-semibold text-[#5A6784] leading-snug">
                      {t('aKpiActiveLawPacks')}
                    </span>
                  </div>
                  <p className="font-display text-[28px] font-extrabold tracking-[-0.03em] leading-none text-[#26304D] tabular-nums mt-3">
                    {t('aKpiCountriesUnit', { count: data.analytics.approvedLawPacksCount })}
                  </p>
                  <div className="flex items-end justify-between gap-2 mt-2">
                    <span className="text-xs text-[#6B7794] font-mono">
                      {data.analytics.latestLawPackVersion}
                    </span>
                    <SparklineChart
                      data={data.analytics.sparklines.lawPacks}
                      stroke="#5DBB9C"
                    />
                  </div>
                </button>
              </div>

              {/* Middle Row: 14-Day Interactive Dual Line Chart + Dynamic System Status Donut */}
              <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4">
                <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-[17px] font-extrabold text-[#26304D]">
                      {t('aChart14dTitle')}
                    </h2>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E3EEFB] text-[#2F5A94] text-xs font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#3F6AAE]" />
                      <span>{t('aChart14dUnitReal')}</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#5A6784] font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#5B84BF]" />
                      <span>{t('aChartVisits')}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#D98BA6]" />
                      <span>{t('aChartCompleted')}</span>
                    </span>
                  </div>
                  <DualTrendAreaChart
                    points={data.analytics.usage14d}
                    primaryLabel={t('aChartVisits')}
                    secondaryLabel={t('aChartCompleted')}
                    ariaLabel={t('aChart14dTitle')}
                  />
                </div>

                <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col justify-between gap-4">
                  <h2 className="font-display text-[17px] font-extrabold text-[#26304D]">
                    {t('aDonutTitle')}
                  </h2>
                  <div className="flex flex-col sm:flex-row items-center gap-6 my-auto py-2">
                    <SystemStatusDonut
                      uptimePct={data.analytics.systemStatus.uptimePct}
                      segments={[
                        {
                          label: t('aDonutGood'),
                          pct: data.analytics.systemStatus.goodPct,
                          color: '#5DBB9C',
                        },
                        {
                          label: t('aDonutWatch'),
                          pct: data.analytics.systemStatus.watchPct,
                          color: '#E7B24C',
                        },
                        {
                          label: t('aDonutIssue'),
                          pct: data.analytics.systemStatus.issuePct,
                          color: '#D98BA6',
                        },
                      ]}
                      ariaLabel={t('aDonutTitle')}
                      className="w-[156px] h-[156px] shrink-0"
                    />
                    <div className="flex-1 w-full space-y-3 text-[13px]">
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 text-[#46567F] font-medium">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#5DBB9C] shrink-0" />
                          <span>{t('aDonutGood')}</span>
                        </span>
                        <b className="font-display font-bold text-[#26304D] tabular-nums">
                          {data.analytics.systemStatus.goodPct}%
                        </b>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 text-[#46567F] font-medium">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#E7B24C] shrink-0" />
                          <span>{t('aDonutWatch')}</span>
                        </span>
                        <b className="font-display font-bold text-[#26304D] tabular-nums">
                          {data.analytics.systemStatus.watchPct}%
                        </b>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-2 text-[#46567F] font-medium">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#D98BA6] shrink-0" />
                          <span>{t('aDonutIssue')}</span>
                        </span>
                        <b className="font-display font-bold text-[#26304D] tabular-nums">
                          {data.analytics.systemStatus.issuePct}%
                        </b>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Row: Dynamic Service Health Table + Live Needs Action List */}
              <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4">
                <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow">
                  <h2 className="font-display text-[17px] font-extrabold text-[#26304D] mb-4">
                    {t('aHealthTitle')}
                  </h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[13px] border-collapse">
                      <thead>
                        <tr className="border-b border-[#E8EDF6] text-[#6B7794] text-xs">
                          <th className="pb-3 font-semibold">{t('aHealthColComp')}</th>
                          <th className="pb-3 font-semibold">{t('aHealthColStatus')}</th>
                          <th className="pb-3 font-semibold text-right">{t('aHealthColLatency')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFF3FA]">
                        {data.analytics.serviceHealth.map((row) => (
                          <tr key={row.id}>
                            <td className="py-3.5 font-bold text-[#26304D]">
                              {healthLabelForKey(row.key)}
                            </td>
                            <td className="py-3.5">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                                  row.ok
                                    ? 'bg-[#DDF3EA] text-[#25775C]'
                                    : 'bg-[#FCEBCF] text-[#9A6A12]'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    row.ok ? 'bg-[#25775C]' : 'bg-[#C98A1A]'
                                  }`}
                                />
                                <span>{row.ok ? t('aHealthGood') : t('aHealthSlow')}</span>
                              </span>
                            </td>
                            <td className="py-3.5 text-right font-mono text-[#46567F] tabular-nums">
                              {row.latencyLabel}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow">
                  <h2 className="font-display text-[17px] font-extrabold text-[#26304D] mb-4">
                    {t('aNeedsActionTitle')}
                  </h2>
                  <div className="space-y-3">
                    {openIncidents.slice(0, 2).map((inc) => (
                      <button
                        key={inc.id}
                        type="button"
                        onClick={() => setActiveScreen('incidents')}
                        className="w-full p-3.5 rounded-2xl bg-[#F8FAFE] hover:bg-[#EFF4FE] border border-[#E8EDF6] flex items-center gap-3 text-left transition"
                      >
                        <span className="w-10 h-10 rounded-xl bg-[#FDECEF] text-[#C2546E] inline-flex items-center justify-center shrink-0">
                          <AlertTriangle size={17} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-bold text-[#26304D] truncate">
                            {inc.title}
                          </p>
                          <p className="text-xs text-[#6B7794] truncate">
                            {inc.id} · {t('aKpiSecAlertsSub')}
                          </p>
                        </div>
                      </button>
                    ))}

                    {pendingLawPacks.slice(0, 2).map((lp) => (
                      <button
                        key={lp.id}
                        type="button"
                        onClick={() => setActiveScreen('law_packs')}
                        className="w-full p-3.5 rounded-2xl bg-[#F8FAFE] hover:bg-[#EFF4FE] border border-[#E8EDF6] flex items-center gap-3 text-left transition"
                      >
                        <span className="w-10 h-10 rounded-xl bg-[#FEF3D8] text-[#C98A1A] inline-flex items-center justify-center shrink-0">
                          <Layers size={17} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-bold text-[#26304D] truncate">
                            {countryLabel(lp.countryCode)} · {lp.version}
                          </p>
                          <p className="text-xs text-[#6B7794] truncate">{t('statusPending')}</p>
                        </div>
                      </button>
                    ))}

                    {pendingOrgs.slice(0, 1).map((org) => (
                      <button
                        key={org.id}
                        type="button"
                        onClick={() => setActiveScreen('orgs')}
                        className="w-full p-3.5 rounded-2xl bg-[#F8FAFE] hover:bg-[#EFF4FE] border border-[#E8EDF6] flex items-center gap-3 text-left transition"
                      >
                        <span className="w-10 h-10 rounded-xl bg-[#E3EEFB] text-[#3F6AAE] inline-flex items-center justify-center shrink-0">
                          <UserCheck size={17} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-bold text-[#26304D] truncate">
                            {org.orgName}
                          </p>
                          <p className="text-xs text-[#6B7794] truncate">{t('statusPending')}</p>
                        </div>
                      </button>
                    ))}

                    {openIncidents.length === 0 &&
                      pendingLawPacks.length === 0 &&
                      pendingOrgs.length === 0 && (
                        <div className="p-5 rounded-2xl bg-[#F8FAFE] border border-dashed border-[#D5DDEE] text-xs text-[#6B7794] text-center">
                          {t('aNeedsActionEmpty')}
                        </div>
                      )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* === DATA ZONES (Z0–Z3) === */}
          {activeScreen === 'zones' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { code: 'Z0', title: t('zone0Title'), sub: t('zone0Sub'), desc: t('zone0Desc') },
                {
                  code: 'Z1',
                  title: t('zone1Title'),
                  sub: `${data.consentPolicy.defaultExpiryDays}d · ${data.overview.activeGrantsCount}`,
                  desc: t('zone1Desc'),
                },
                {
                  code: 'Z2',
                  title: t('zone2Title'),
                  sub: `${data.overview.totalCasesMetadataOnly} · ${t('zone2Sub')}`,
                  desc: t('zone2Desc'),
                },
                {
                  code: 'Z3',
                  title: t('zone3Title'),
                  sub: `${data.overview.approvedLawPacks} · TUF 2/3`,
                  desc: t('zone3Desc'),
                },
              ].map((z) => (
                <div
                  key={z.code}
                  className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#EFF4FE] text-[#2F5A94] font-mono text-xs font-bold">
                      {z.code}
                    </span>
                    <StatusLabel tone="ok" label={t('statusStable')} />
                  </div>
                  <h2 className="font-display text-lg font-extrabold text-[#26304D]">{z.title}</h2>
                  <p className="text-xs font-semibold text-[#5B84BF]">{z.sub}</p>
                  <p className="text-xs text-[#6B7794] leading-relaxed">{z.desc}</p>
                </div>
              ))}
            </div>
          )}

          {/* === OPS QUEUE === */}
          {activeScreen === 'ops_queue' && (
            <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-extrabold text-[#26304D]">
                  {t('aNavOpsQueue')}
                </h2>
                <span className="text-xs font-bold text-[#5B84BF] tabular-nums">
                  {pendingWorkCount} · {t('aKpiPendingWork')}
                </span>
              </div>
              {pendingLawPacks.length === 0 && pendingOrgs.length === 0 ? (
                <div className="p-6 rounded-2xl bg-[#F8FAFE] border border-dashed border-[#D5DDEE] text-xs text-[#6B7794] text-center">
                  {t('aNeedsActionEmpty')}
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingLawPacks.map((lp) => (
                    <div
                      key={lp.id}
                      className="p-4 rounded-2xl bg-[#F8FAFE] border border-[#E8EDF6] flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#26304D]">
                          {countryLabel(lp.countryCode)} · {lp.version}
                        </p>
                        <p className="text-xs text-[#6B7794]">{t('statusPending')}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            mutateAdmin(
                              { action: 'approve-law-pack', packId: lp.id },
                              `${t('aApprovePack')} · ${lp.countryCode} ${lp.version}`
                            )
                          }
                          className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-bold hover:opacity-95 transition"
                        >
                          {t('aApprovePack')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveScreen('law_packs')}
                          className="px-3.5 py-2 rounded-xl border border-[#D5DDEE] bg-white text-[#2B3656] text-xs font-semibold hover:bg-[#EFF4FE] transition"
                        >
                          {t('aNavLawPacks')}
                        </button>
                      </div>
                    </div>
                  ))}
                  {pendingOrgs.map((org) => (
                    <div
                      key={org.id}
                      className="p-4 rounded-2xl bg-[#F8FAFE] border border-[#E8EDF6] flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#26304D]">
                          {org.applicantName} · {org.orgName}
                        </p>
                        <p className="text-xs text-[#6B7794]">{t('statusPending')}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            mutateAdmin(
                              { action: 'verify-org', orgId: org.id, decision: 'approved' },
                              `${t('statusVerifiedOrg')} · ${org.applicantName}`
                            )
                          }
                          className="px-4 py-2 rounded-xl bg-[#25775C] text-white text-xs font-bold hover:opacity-95 transition"
                        >
                          {t('aApproveOrgBtn')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveScreen('orgs')}
                          className="px-3.5 py-2 rounded-xl border border-[#D5DDEE] bg-white text-[#2B3656] text-xs font-semibold hover:bg-[#EFF4FE] transition"
                        >
                          {t('aNavOrgs')}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* === KNOWLEDGE HUB (Quản trị tri thức) === */}
          {activeScreen === 'knowledge_hub' && (
            <div className="space-y-5">
              <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-2">
                <h2 className="font-display text-xl font-extrabold text-[#26304D]">
                  {t('aKnowledgeTitle')}
                </h2>
                <p className="text-sm text-[#6B7794]">{t('aKnowledgeDesc')}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
                <button
                  type="button"
                  onClick={() => setActiveScreen('law_packs')}
                  className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow text-left hover:border-[#5B84BF] transition"
                >
                  <p className="text-xs text-[#6B7794]">{t('aKpiActiveLawPacks')}</p>
                  <p className="font-display text-3xl font-extrabold text-[#26304D] mt-1">
                    {data.overview.approvedLawPacks}
                  </p>
                  <p className="text-xs font-mono text-[#5B84BF] mt-1">
                    {data.analytics.latestLawPackVersion}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveScreen('law_sources')}
                  className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow text-left hover:border-[#5B84BF] transition"
                >
                  <p className="text-xs text-[#6B7794]">{t('aKnowledgeSourcesCount')}</p>
                  <p className="font-display text-3xl font-extrabold text-[#26304D] mt-1">
                    {data.knowledgeSources.length}
                  </p>
                  <p className="text-xs text-[#25775C] font-semibold mt-1">
                    {t('statusVerified')}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveScreen('ai_obs')}
                  className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow text-left hover:border-[#5B84BF] transition"
                >
                  <p className="text-xs text-[#6B7794]">{t('aKnowledgeRulesCount')}</p>
                  <p className="font-display text-3xl font-extrabold text-[#26304D] mt-1">
                    {totalRulesCount}
                  </p>
                  <p className="text-xs font-mono text-[#6B7794] mt-1">
                    {data.aiObservability?.promptVersion ?? 'mg-rights-agent@2.1.0'}
                  </p>
                </button>
              </div>

              <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[#26304D]">
                    {t('aNavLawPacks')}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveScreen('law_packs')}
                    className="text-xs font-semibold text-[#5B84BF] hover:underline"
                  >
                    {t('view')} →
                  </button>
                </div>
                <div className="divide-y divide-[#E8EDF6]">
                  {data.lawPacks.map((pack) => (
                    <div
                      key={pack.id}
                      className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                    >
                      <div>
                        <p className="font-bold text-[#26304D]">
                          {countryLabel(pack.countryCode)} ({pack.countryCode}) · {pack.version}
                        </p>
                        <p className="text-xs text-[#6B7794]">
                          {pack.rules.length} {t('aKnowledgeRulesCount').toLowerCase()} ·{' '}
                          {pack.effectiveFrom}
                        </p>
                      </div>
                      <StatusLabel
                        tone={
                          pack.status === 'approved'
                            ? 'ok'
                            : pack.status === 'pending_review'
                            ? 'warn'
                            : 'neutral'
                        }
                        label={
                          pack.status === 'approved'
                            ? t('statusPublished2of2')
                            : pack.status === 'pending_review'
                            ? t('statusPendingReview')
                            : t('statusUnsupported')
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* === LAW SOURCES (Nguồn luật) === */}
          {activeScreen === 'law_sources' && (
            <div className="space-y-5">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await mutateAdmin(
                    {
                      action: 'add-law-source',
                      title: srcTitle,
                      authority: srcAuthority,
                      countryCode: srcCountry,
                      url: srcUrl,
                    },
                    `${t('aSourcesAddBtn')} · ${srcCountry}`
                  );
                  if (ok) {
                    setSrcTitle('');
                    setSrcAuthority('');
                  }
                }}
                className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-4"
              >
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[#26304D]">
                    {t('aSourcesAddTitle')}
                  </h2>
                  <p className="text-xs text-[#6B7794] mt-0.5">{t('aSourcesDesc')}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(180px,2fr)_minmax(160px,1.5fr)_minmax(110px,0.7fr)_minmax(180px,1.5fr)_auto] gap-3 items-center">
                  <input
                    type="text"
                    aria-label={t('aSourcesTitlePh')}
                    value={srcTitle}
                    onChange={(e) => setSrcTitle(e.target.value)}
                    placeholder={t('aSourcesTitlePh')}
                    className="h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm min-w-0"
                  />
                  <input
                    type="text"
                    aria-label={t('aSourcesAuthorityPh')}
                    value={srcAuthority}
                    onChange={(e) => setSrcAuthority(e.target.value)}
                    placeholder={t('aSourcesAuthorityPh')}
                    className="h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm min-w-0"
                  />
                  <select
                    aria-label={t('authCountryLabel')}
                    value={srcCountry}
                    onChange={(e) => setSrcCountry(e.target.value)}
                    className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                  >
                    <option value="TW">TW</option>
                    <option value="KR">KR</option>
                    <option value="JP">JP</option>
                    <option value="MY">MY</option>
                  </select>
                  <input
                    type="url"
                    aria-label={t('aSourcesUrlPh')}
                    value={srcUrl}
                    onChange={(e) => setSrcUrl(e.target.value)}
                    placeholder={t('aSourcesUrlPh')}
                    className="h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono min-w-0"
                  />
                  <button
                    type="submit"
                    className="h-11 px-5 rounded-xl bg-[#2B3656] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap hover:opacity-95 transition"
                  >
                    <Plus size={14} />
                    <span>{t('aSourcesAddBtn')}</span>
                  </button>
                </div>
              </form>

              <div className="bg-white rounded-[28px] border border-[#E2E8F4] divide-y divide-[#E8EDF6] mg-card-shadow">
                <div className="p-5">
                  <h3 className="font-display text-base font-bold text-[#26304D]">
                    {t('aSourcesTitle')}
                  </h3>
                </div>
                {data.knowledgeSources.map((src) => (
                  <div
                    key={src.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-[#EFF4FE] text-[#2F5A94] font-mono text-[11px] font-bold">
                          {src.countryCode}
                        </span>
                        <span className="font-bold text-sm text-[#26304D]">{src.title}</span>
                        <StatusLabel
                          tone={src.status === 'verified' ? 'ok' : 'warn'}
                          label={
                            src.status === 'verified'
                              ? t('statusVerified')
                              : t('statusPendingReview')
                          }
                        />
                      </div>
                      <p className="text-xs text-[#6B7794]">
                        {src.authority} · {src.lastSyncedAt} · {src.rulesIndexed}{' '}
                        {t('aKnowledgeRulesCount').toLowerCase()}
                      </p>
                    </div>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE] shrink-0 transition"
                    >
                      <ExternalLink size={13} />
                      <span className="truncate max-w-[180px] font-mono">
                        {src.url.replace(/^https?:\/\//, '')}
                      </span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === ROLES & RBAC MATRIX === */}
          {activeScreen === 'roles' && (
            <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow overflow-x-auto space-y-4">
              <h2 className="font-display text-lg font-extrabold text-[#26304D]">
                {t('aNavRoles')}
              </h2>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F4] text-[#6B7794]">
                    <th className="py-2.5 pr-4">{t('aAuditColTarget')}</th>
                    <th className="py-2.5 px-4">{t('authTabWorker')}</th>
                    <th className="py-2.5 px-4">{t('authRoleSpec')}</th>
                    <th className="py-2.5 px-4">{t('authRoleAdmin')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F4]">
                  {[
                    [
                      'Z0 · Local Vault',
                      t('statusAllowed'),
                      t('statusDenied'),
                      `${t('statusDenied')} (Z0)`,
                    ],
                    [
                      'Z1→Z2 · Consent Cases (14d)',
                      t('statusAllowed'),
                      t('statusActive'),
                      `${t('statusDenied')} (403)`,
                    ],
                    [
                      'Z3 · Law Packs (2-person)',
                      t('statusRead'),
                      t('statusRead'),
                      t('aApprovePack'),
                    ],
                    [
                      'Audit Log (Append-only)',
                      t('wVaultLogTitle'),
                      t('sNavActiveCase'),
                      t('statusRead'),
                    ],
                  ].map(([resName, w, s, a]) => (
                    <tr key={resName}>
                      <td className="py-3 pr-4 font-semibold text-[#2B3656]">{resName}</td>
                      <td className="py-3 px-4 text-[#25775C]">{w}</td>
                      <td className="py-3 px-4 text-[#46567F]">{s}</td>
                      <td className="py-3 px-4 text-[#9B2C3F]">{a}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* === CONSENT POLICY === */}
          {activeScreen === 'consent_policy' && (
            <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
              <h2 className="font-display text-lg font-extrabold text-[#26304D]">
                {t('aNavConsentPolicy')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-[#F8FAFE] border border-[#E8EDF6]">
                  <p className="text-xs text-[#6B7794]">{t('zone1Title')}</p>
                  <p className="font-display text-2xl font-extrabold text-[#26304D] mt-1 tabular-nums">
                    {data.consentPolicy.defaultExpiryDays}d
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-[#F8FAFE] border border-[#E8EDF6]">
                  <p className="text-xs text-[#6B7794]">{t('zone1Sub')}</p>
                  <p className="font-display text-2xl font-extrabold text-[#26304D] mt-1 tabular-nums">
                    {data.consentPolicy.maxExpiryDays}d
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-[#DDF3EA] text-[#25775C]">
                  <p className="text-xs font-semibold">{t('privBullet2')}</p>
                  <p className="font-display text-xl font-extrabold mt-1">
                    {data.consentPolicy.requireExplicitPreview ? 'ON' : 'OFF'}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-[#E3EEFB] text-[#2F5A94]">
                  <p className="text-xs font-semibold">{t('privBullet3')}</p>
                  <p className="font-display text-xl font-extrabold mt-1">
                    {data.consentPolicy.allowInstantRevoke ? 'ON' : 'OFF'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* === LAW PACKS 2-PERSON GOVERNANCE === */}
          {activeScreen === 'law_packs' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  mutateAdmin(
                    {
                      action: 'create-law-pack-draft',
                      countryCode: draftCode,
                      countryName: draftName,
                      version: draftVersion,
                    },
                    `${t('aDraftBtn')} · ${draftCode} ${draftVersion}`
                  );
                }}
                className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-3"
              >
                <h2 className="font-display text-lg font-bold">{t('aDraftTitle')}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(100px,0.7fr)_minmax(160px,1.5fr)_minmax(150px,1.2fr)_auto] gap-3 items-center">
                  <input
                    type="text"
                    aria-label={t('aCountryCodeAria')}
                    value={draftCode}
                    onChange={(e) => setDraftCode(e.target.value)}
                    placeholder="DE, JP..."
                    className="h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono min-w-0"
                  />
                  <input
                    type="text"
                    aria-label={t('authCountryLabel')}
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder={t('authCountryLabel')}
                    className="h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm min-w-0"
                  />
                  <input
                    type="text"
                    aria-label={t('covVersionPrefix')}
                    value={draftVersion}
                    onChange={(e) => setDraftVersion(e.target.value)}
                    placeholder="2027.01-draft"
                    className="h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono min-w-0"
                  />
                  <button
                    type="submit"
                    className="h-11 px-5 rounded-xl bg-[#2B3656] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap hover:opacity-95 transition"
                  >
                    <Plus size={14} />
                    <span>{t('aDraftBtn')}</span>
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                {data.lawPacks.map((pack) => (
                  <div
                    key={pack.id}
                    className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-bold text-[#2B3656]">
                          {countryLabel(pack.countryCode)} ({pack.countryCode}) · {pack.version}
                        </h3>
                        <StatusLabel
                          tone={
                            pack.status === 'approved'
                              ? 'ok'
                              : pack.status === 'pending_review'
                              ? 'warn'
                              : 'neutral'
                          }
                          label={
                            pack.status === 'approved'
                              ? t('statusPublished2of2')
                              : pack.status === 'pending_review'
                              ? t('statusPendingReview')
                              : t('statusUnsupported')
                          }
                        />
                      </div>
                      <p className="text-xs text-[#6B7794]">
                        {pack.authorName} · R1: {pack.reviewer1Name ?? '—'} · R2:{' '}
                        {pack.reviewer2Name ?? '—'} ·{' '}
                        {pack.regressionPassed ? t('statusPassed') : t('statusPendingReview')}
                      </p>
                      <p className="text-[11px] font-mono text-[#5B84BF] break-all">
                        TUF: {pack.tufSignature}
                      </p>
                    </div>

                    {pack.status !== 'approved' && pack.status !== 'unsupported' && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {!pack.regressionPassed && (
                          <button
                            type="button"
                            onClick={() =>
                              mutateAdmin(
                                { action: 'run-regression', packId: pack.id },
                                `${t('statusPassed')} · ${pack.countryCode} ${pack.version}`
                              )
                            }
                            className="px-3.5 py-2 rounded-xl border border-[#5B84BF] text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE] transition"
                          >
                            {t('aRunRegression')}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            mutateAdmin(
                              { action: 'approve-law-pack', packId: pack.id },
                              `${t('aApprovePack')} · ${pack.countryCode} ${pack.version}`
                            )
                          }
                          className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-95 transition"
                        >
                          {t('aApprovePack')}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === LEGAL IMPACT LAB === */}
          {activeScreen === 'impact_lab' && (
            <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold">{t('aImpactTitle')}</h2>
                <p className="text-sm text-[#6B7794] mt-1">{t('aImpactDesc')}</p>
              </div>
              <div className="divide-y divide-[#E2E8F4]">
                {impactRows.map((row) => (
                  <div key={row.topic} className="py-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-sm text-[#2B3656]">{row.title}</span>
                      <StatusLabel
                        tone={
                          row.impact === 'favorable'
                            ? 'ok'
                            : row.impact === 'attention'
                            ? 'warn'
                            : 'neutral'
                        }
                        label={
                          row.impact === 'favorable'
                            ? t('wChangeFavorable')
                            : row.impact === 'attention'
                            ? t('statusNeedsCheck')
                            : t('wChangeUnchanged')
                        }
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                      <div className="p-3 rounded-xl bg-[#F8FAFE] border border-[#E2E8F4]">
                        {t('aImpactBefore')} {row.beforeValue}
                      </div>
                      <div className="p-3 rounded-xl bg-[#EFF4FE] border border-[#99BEE0]">
                        {t('aImpactAfter')} {row.afterValue}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === LAYER 8 AI ARCHITECTURE OBSERVABILITY & EVALS (Z3 ANONYMIZED ONLY) === */}
          {activeScreen === 'ai_obs' && (
            <div className="space-y-6">
              <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="font-display text-xl font-bold flex items-center gap-2">
                    <Cpu size={20} className="text-[#5B84BF] shrink-0" />
                    <span>{t('aNavAiObs')}</span>
                  </h2>
                  <p className="text-xs text-[#6B7794] mt-1">
                    {t('aAiQualityDesc')} · {t('aAiPromptLabel')}:{' '}
                    <span className="font-mono font-semibold text-[#2B3656]">
                      {data.aiObservability?.promptVersion ?? 'mg-rights-agent@2.1.0'}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  data-testid="admin-run-ai-eval-btn"
                  disabled={evalBusy}
                  onClick={runAiEvals}
                  className="px-4 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-semibold inline-flex items-center gap-2 hover:opacity-95 disabled:opacity-50 transition shrink-0"
                >
                  <Play size={14} />
                  <span>{evalBusy ? t('aAiEvalRunning') : t('aAiRunEvalBtn')}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 tabular-nums">
                <div className="bg-white rounded-3xl border border-[#E2E8F4] p-4 mg-card-shadow">
                  <p className="text-xs text-[#6B7794]">{t('aAiKpiCalls')}</p>
                  <p className="font-display text-2xl font-extrabold text-[#2B3656] mt-1">
                    {data.aiObservability?.telemetry.totalRequests ?? 0}
                  </p>
                </div>
                <div className="bg-white rounded-3xl border border-[#E2E8F4] p-4 mg-card-shadow">
                  <p className="text-xs text-[#6B7794]">{t('aAiKpiLatency')}</p>
                  <p className="font-display text-2xl font-extrabold text-[#5B84BF] mt-1">
                    {data.aiObservability?.telemetry.avgLatencyMs ?? 0}ms
                  </p>
                  <p className="text-[11px] font-mono text-[#6B7794]">
                    P95: {data.aiObservability?.telemetry.p95LatencyMs ?? 0}ms
                  </p>
                </div>
                <div className="bg-white rounded-3xl border border-[#E2E8F4] p-4 mg-card-shadow">
                  <p className="text-xs text-[#6B7794]">{t('aAiKpiCache')}</p>
                  <p className="font-display text-2xl font-extrabold text-[#25775C] mt-1">
                    {data.aiObservability?.cacheStats.hitRatePct ?? 0}%
                  </p>
                  <p className="text-[11px] font-mono text-[#6B7794]">
                    {t('aAiKpiCacheEntries', {
                      used: data.aiObservability?.cacheStats.size ?? 0,
                      max: data.aiObservability?.cacheStats.maxEntries ?? 160,
                    })}
                  </p>
                </div>
                <div className="bg-white rounded-3xl border border-[#E2E8F4] p-4 mg-card-shadow">
                  <p className="text-xs text-[#6B7794]">{t('aAiKpiOcrGuard')}</p>
                  <p className="font-display text-2xl font-extrabold text-[#9A6A12] mt-1">
                    {data.aiObservability?.telemetry.multimodalRequests ?? 0} /{' '}
                    {data.aiObservability?.telemetry.guardrailEventsCount ?? 0}
                  </p>
                </div>
                <div className="bg-white rounded-3xl border border-[#E2E8F4] p-4 mg-card-shadow">
                  <p className="text-xs text-[#6B7794]">{t('aAiKpiCost')}</p>
                  <p className="font-display text-2xl font-extrabold text-[#2B3656] mt-1">
                    ${(data.aiObservability?.telemetry.totalEstimatedCostUsd ?? 0).toFixed(4)}
                  </p>
                  <p className="text-[11px] font-mono text-[#6B7794]">
                    {t('aAiKpiTokens', {
                      inTokens: data.aiObservability?.telemetry.totalInputTokens ?? 0,
                      outTokens: data.aiObservability?.telemetry.totalOutputTokens ?? 0,
                    })}
                  </p>
                </div>
              </div>

              {evalReport && (
                <div
                  data-testid="admin-eval-report"
                  className="bg-white rounded-3xl border border-[#5DBB9C] p-6 mg-card-shadow space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#2B3656]">
                      {t('aAiEvalSummary', {
                        passed: evalReport.passedCases,
                        total: evalReport.totalCases,
                        pct: evalReport.passRatePct,
                        ms: evalReport.durationMs,
                      })}
                    </h3>
                    <StatusLabel
                      tone={evalReport.passedCases === evalReport.totalCases ? 'ok' : 'warn'}
                      label={`${evalReport.passedCases}/${evalReport.totalCases}`}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {evalReport.results.map((r) => (
                      <div
                        key={r.id}
                        className="p-3.5 rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-[11px] font-mono font-bold text-[#5B84BF]">
                            {r.layer}
                          </p>
                          <p className="text-xs font-bold text-[#2B3656]">{r.name}</p>
                          <p className="text-[11px] text-[#6B7794]">{r.detail}</p>
                        </div>
                        <StatusLabel
                          tone={r.passed ? 'ok' : 'danger'}
                          label={r.passed ? t('statusPassed') : t('statusDenied')}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {data.aiObservability &&
                data.aiObservability.telemetry.recentEvents.length > 0 && (
                  <div className="bg-white rounded-3xl border border-[#E2E8F4] mg-card-shadow overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[#E2E8F4] text-[#6B7794]">
                          <th className="py-3 px-4">{t('aAiColEndpoint')}</th>
                          <th className="py-3 px-4">{t('aAiColContext')}</th>
                          <th className="py-3 px-4">{t('aAiColRoute')}</th>
                          <th className="py-3 px-4">{t('aAiColOcr')}</th>
                          <th className="py-3 px-4">{t('aAiColLatency')}</th>
                          <th className="py-3 px-4">{t('aAiColStatus')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F4]">
                        {data.aiObservability.telemetry.recentEvents.map((ev) => (
                          <tr key={ev.id} className="hover:bg-[#F8FAFE]">
                            <td className="py-2.5 px-4 font-mono text-[#2B3656]">
                              {ev.endpoint}
                            </td>
                            <td className="py-2.5 px-4 text-[#46567F]">
                              {ev.role} · {ev.lang} · {ev.countryCode}
                            </td>
                            <td className="py-2.5 px-4 font-mono text-[#5B84BF]">
                              {ev.routeTier} ({ev.model})
                            </td>
                            <td className="py-2.5 px-4 font-mono">{ev.attachmentCount}</td>
                            <td className="py-2.5 px-4 font-mono">{ev.latencyMs}ms</td>
                            <td className="py-2.5 px-4">
                              <StatusLabel
                                tone={
                                  ev.status === 'ok' || ev.status === 'cached'
                                    ? 'ok'
                                    : ev.status === 'error'
                                    ? 'danger'
                                    : 'warn'
                                }
                                label={ev.status}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
            </div>
          )}

          {/* === RADAR & CONSENT POLICIES === */}
          {activeScreen === 'radar_policy' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  mutateAdmin(
                    {
                      action: 'update-radar-policy',
                      minK: Number(minKInput),
                      maxEpsilon: Number(maxEpsInput),
                    },
                    t('aRadarSaveBtn')
                  );
                }}
                className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-4"
              >
                <h2 className="font-display text-lg font-bold">{t('aRadarPolicyTitle')}</h2>
                <div className="space-y-1">
                  <label htmlFor="pol-k" className="text-xs font-semibold text-[#343F5C]">
                    {t('aRadarMinKLabel')}
                  </label>
                  <input
                    id="pol-k"
                    type="number"
                    value={minKInput}
                    onChange={(e) => setMinKInput(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="pol-eps" className="text-xs font-semibold text-[#343F5C]">
                    {t('aRadarMaxEpsLabel')}
                  </label>
                  <input
                    id="pol-eps"
                    type="number"
                    step="0.1"
                    value={maxEpsInput}
                    onChange={(e) => setMaxEpsInput(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                  />
                </div>
                <p className="text-xs text-[#6B7794]">{t('wRadarModeB')}</p>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-95 transition"
                >
                  {t('aRadarSaveBtn')}
                </button>
              </form>

              <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-3">
                <h2 className="font-display text-lg font-bold">{t('aConsentPolicyTitle')}</h2>
                <ul className="text-sm text-[#343F5C] space-y-2">
                  <li>
                    · {t('wConsentDays')}: <strong>{data.consentPolicy.defaultExpiryDays}d</strong>
                  </li>
                  <li>
                    · Max: <strong>{data.consentPolicy.maxExpiryDays}d</strong>
                  </li>
                  <li>
                    · {t('wConsentPreviewTitle')}: <strong>{t('statusActive')}</strong>
                  </li>
                  <li>
                    · {t('wVaultRevokeNow')}: <strong>{t('statusActive')}</strong>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* === ORG & SPECIALIST VERIFICATION === */}
          {activeScreen === 'orgs' && (
            <div className="bg-white rounded-[28px] border border-[#E2E8F4] divide-y divide-[#E2E8F4] mg-card-shadow">
              {data.orgVerifications.map((ov) => (
                <div
                  key={ov.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-[#2B3656]">
                        {ov.applicantName} · {ov.orgName}
                      </span>
                      <StatusLabel
                        tone={
                          ov.status === 'approved'
                            ? 'ok'
                            : ov.status === 'rejected'
                            ? 'danger'
                            : 'warn'
                        }
                        label={
                          ov.status === 'approved'
                            ? t('statusVerifiedOrg')
                            : ov.status === 'rejected'
                            ? t('statusRejected')
                            : t('statusPendingReview')
                        }
                      />
                    </div>
                    <p className="text-xs text-[#6B7794]">
                      {countryLabel(ov.countryCode)} · {ov.submittedAt} ·{' '}
                      {ov.documentsComplete ? t('statusPassed') : t('statusInsufficient')}
                    </p>
                  </div>
                  {ov.status === 'pending' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          mutateAdmin(
                            { action: 'verify-org', orgId: ov.id, decision: 'approved' },
                            `${t('statusVerifiedOrg')} · ${ov.applicantName}`
                          )
                        }
                        className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-95 transition"
                      >
                        {t('aApproveOrgBtn')}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          mutateAdmin(
                            { action: 'verify-org', orgId: ov.id, decision: 'rejected' },
                            `${t('statusRejected')} · ${ov.applicantName}`
                          )
                        }
                        className="px-3.5 py-2 rounded-xl bg-[#FDECEF] text-[#9B2C3F] text-xs font-semibold hover:opacity-90 transition"
                      >
                        {t('aRejectOrgBtn')}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* === SECURITY INCIDENTS === */}
          {activeScreen === 'incidents' && (
            <div className="space-y-4">
              {data.incidents.map((inc) => (
                <div
                  key={inc.id}
                  className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#9B2C3F]">{inc.id}</span>
                      <span>·</span>
                      <span className="text-[#6B7794]">
                        {inc.service} · {inc.detectedAt}
                      </span>
                      <StatusLabel
                        tone={
                          inc.status === 'resolved'
                            ? 'ok'
                            : inc.severity === 'high'
                            ? 'danger'
                            : 'warn'
                        }
                        label={
                          inc.status === 'resolved'
                            ? t('statusResolved')
                            : inc.status === 'investigating'
                            ? t('statusInvestigating')
                            : t('statusOpen')
                        }
                      />
                    </div>
                    <h3 className="font-display text-base font-bold">{inc.title}</h3>
                    <p className="text-xs text-[#46567F]">{inc.summary}</p>
                  </div>
                  {inc.status !== 'resolved' && (
                    <button
                      type="button"
                      onClick={() =>
                        mutateAdmin(
                          { action: 'update-incident', incidentId: inc.id, status: 'resolved' },
                          `${t('statusResolved')} · ${inc.id}`
                        )
                      }
                      className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold shrink-0 hover:opacity-95 transition"
                    >
                      {t('aResolveIncidentBtn')}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* === VERIFIED SUPPORT DIRECTORY === */}
          {activeScreen === 'directory' && (
            <div className="space-y-5">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await mutateAdmin(
                    {
                      action: 'add-channel',
                      name: chName,
                      phone: chPhone,
                      countryCode: chCountry,
                      countryName: countryLabel(chCountry),
                    },
                    t('aAddChannelBtn')
                  );
                  if (ok) {
                    setChName('');
                    setChPhone('');
                  }
                }}
                className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow grid grid-cols-1 md:grid-cols-[minmax(200px,2fr)_minmax(160px,1fr)_minmax(130px,0.8fr)_auto] gap-3 items-center"
              >
                <input
                  type="text"
                  aria-label={t('aNavDirectory')}
                  value={chName}
                  onChange={(e) => setChName(e.target.value)}
                  placeholder={t('aNavDirectory')}
                  className="h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm min-w-0"
                />
                <input
                  type="text"
                  aria-label={t('aPhoneAria')}
                  value={chPhone}
                  onChange={(e) => setChPhone(e.target.value)}
                  placeholder="1955 / +886..."
                  className="h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono min-w-0"
                />
                <select
                  aria-label={t('authCountryLabel')}
                  value={chCountry}
                  onChange={(e) => setChCountry(e.target.value)}
                  className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                >
                  <option value="TW">{countryLabel('TW')}</option>
                  <option value="KR">{countryLabel('KR')}</option>
                </select>
                <button
                  type="submit"
                  className="h-11 px-5 rounded-xl bg-[#2B3656] text-white text-xs font-semibold whitespace-nowrap hover:opacity-95 transition"
                >
                  {t('aAddChannelBtn')}
                </button>
              </form>

              <div className="bg-white rounded-[28px] border border-[#E2E8F4] divide-y divide-[#E2E8F4] mg-card-shadow">
                {data.verifiedChannels.map((ch) => (
                  <div key={ch.id} className="p-4 flex items-center justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-bold text-[#2B3656]">{ch.name}</p>
                      <p className="text-xs text-[#6B7794]">
                        {countryLabel(ch.countryCode)} · {ch.hours} ·{' '}
                        {t('wChannelsVerified', { date: ch.verifiedAt })}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-[#5B84BF] shrink-0">{ch.phone}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === TUF KEYS === */}
          {activeScreen === 'tuf_keys' && (
            <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-3">
              <h2 className="font-display text-lg font-bold">{t('aTufTitle')}</h2>
              {data.tufKeys.map((k) => (
                <div
                  key={k.id}
                  className="p-4 rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-sm text-[#2B3656] uppercase">{k.role}</p>
                    <p className="text-[#6B7794]">
                      {k.threshold} · {t('wFamilyExpires', { date: k.expiresAt })}
                    </p>
                  </div>
                  <span className="font-mono text-[#5B84BF] break-all">{k.fingerprint}</span>
                </div>
              ))}
            </div>
          )}

          {/* === ADMIN SYSTEM SETTINGS (Cài đặt) === */}
          {activeScreen === 'settings' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                mutateAdmin(
                  {
                    action: 'update-settings',
                    auditRetentionDays: Number(retentionInput),
                    defaultSessionMinutes: Number(sessionMinsInput),
                    strictSodEnabled: strictSodInput,
                    autoCachePurgeOnPublish: autoPurgeInput,
                    maintenanceMode: maintenanceInput,
                  },
                  t('aSettingsSaved')
                );
              }}
              className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-5 max-w-2xl"
            >
              <div>
                <h2 className="font-display text-xl font-extrabold text-[#26304D]">
                  {t('aSettingsTitle')}
                </h2>
                <p className="text-xs text-[#6B7794] mt-1">{t('aSettingsDesc')}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="adm-retention" className="text-xs font-semibold text-[#343F5C]">
                    {t('aSettingsRetention')}
                  </label>
                  <input
                    id="adm-retention"
                    type="number"
                    min={30}
                    max={3650}
                    value={retentionInput}
                    onChange={(e) => setRetentionInput(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="adm-session" className="text-xs font-semibold text-[#343F5C]">
                    {t('aSettingsSession')}
                  </label>
                  <input
                    id="adm-session"
                    type="number"
                    min={15}
                    max={1440}
                    value={sessionMinsInput}
                    onChange={(e) => setSessionMinsInput(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={strictSodInput}
                    onChange={(e) => setStrictSodInput(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <span className="font-medium text-[#26304D]">{t('aSettingsStrictSod')}</span>
                </label>
                <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoPurgeInput}
                    onChange={(e) => setAutoPurgeInput(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <span className="font-medium text-[#26304D]">{t('aSettingsAutoPurge')}</span>
                </label>
                <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={maintenanceInput}
                    onChange={(e) => setMaintenanceInput(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <span className="font-medium text-[#26304D]">{t('aSettingsMaintenance')}</span>
                </label>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-95 transition"
              >
                {t('aSettingsSaveBtn')}
              </button>
            </form>
          )}

          {/* === IMMUTABLE AUDIT LOG === */}
          {activeScreen === 'audit' && (
            <div className="bg-white rounded-[28px] border border-[#E2E8F4] mg-card-shadow overflow-x-auto">
              <div className="p-5 border-b border-[#E2E8F4]">
                <h2 className="font-display text-lg font-bold">{t('aAuditTitle')}</h2>
                <p className="text-xs text-[#6B7794] mt-0.5">{t('aAuditDesc')}</p>
              </div>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F4] text-[#6B7794]">
                    <th className="py-3 px-5">{t('aAuditColTime')}</th>
                    <th className="py-3 px-4">{t('aAuditColAction')}</th>
                    <th className="py-3 px-4">{t('aAuditColTarget')}</th>
                    <th className="py-3 px-4">{t('aAuditColOutcome')}</th>
                    <th className="py-3 px-5">{t('aAuditColDetail')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F4]">
                  {data.auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#F8FAFE]">
                      <td className="py-3 px-5 font-mono text-[#6B7794] whitespace-nowrap">
                        {log.timestamp}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#2B3656]">{log.action}</td>
                      <td className="py-3 px-4 font-mono text-[#5B84BF]">{log.target}</td>
                      <td className="py-3 px-4">
                        <StatusLabel
                          tone={
                            log.outcome === 'allowed'
                              ? 'ok'
                              : log.outcome === 'denied'
                              ? 'danger'
                              : 'info'
                          }
                          label={
                            log.outcome === 'allowed'
                              ? t('statusAllowed')
                              : log.outcome === 'denied'
                              ? t('statusDenied')
                              : t('statusRecorded')
                          }
                        />
                      </td>
                      <td className="py-3 px-5 text-[#46567F]">{log.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </AppShell>
  );
}
