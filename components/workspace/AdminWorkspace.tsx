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
