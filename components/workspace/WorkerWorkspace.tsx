'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Briefcase,
  Calculator,
  CalendarClock,
  Clock,
  Coins,
  Compass,
  Copy,
  FilePlus2,
  FileSearch,
  FolderLock,
  HeartHandshake,
  HelpCircle,
  Home,
  Lock,
  MessageSquare,
  Plus,
  Radio,
  Scale,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { useI18n } from '@/components/i18n/I18nProvider';
import {
  PayGuardComparisonChart,
  RatioSplitBar,
  SparklineChart,
} from '@/components/ui/Charts';
import { HeroSealWatermark } from '@/components/ui/Illustrations';
import { Modal } from '@/components/ui/Modal';
import { StatusLabel } from '@/components/ui/StatusBadge';
import { AppShell, type NavGroupDef } from '@/components/workspace/AppShell';
import { WorkerEvidenceAndFinance } from '@/components/workspace/WorkerEvidenceAndFinance';
import { WorkerLegalAndAgent } from '@/components/workspace/WorkerLegalAndAgent';
import { evaluateRcnTimeline } from '@/lib/legal';
import {
  computeShiftMinutes,
  formatMoneyMinor,
  getEffectiveEventMinutes,
  reconcilePayroll,
} from '@/lib/reconcile';
import type {
  AppNotification,
  AuthUser,
  ConsentGrant,
  LawPack,
  SupportCase,
  SupportedLang,
  VerifiedChannel,
  WorkLogEvent,
  WorkerWorkspaceState,
} from '@/lib/types';

interface WorkerApiPayload {
  ownerId: string;
  isLocal: boolean;
  workspace: WorkerWorkspaceState;
  lawPacks: LawPack[];
  verifiedChannels: VerifiedChannel[];
  grants: ConsentGrant[];
  supportCases: SupportCase[];
  notifications: AppNotification[];
  overlapWarning?: boolean;
}

interface WorkerWorkspaceProps {
  user: AuthUser;
  authToken: string | null;
  lang: SupportedLang;
  onLangChange: (lang: SupportedLang) => void;
  onSwitchWorkspace: () => void;
  onLogout: () => void;
  onNotify: (text: string, tone?: 'ok' | 'warn' | 'danger' | 'info') => void;
}

const EMPTY_WORKSPACE: WorkerWorkspaceState = {
  ownerId: '',
  contract: null,
  workLogs: [],
  payslip: null,
  contexts: [],
  evidenceChain: [],
  activeTasks: [],
  rcnMilestones: [],
  costLedger: [],
  loans: [],
  salaryOffers: [],
};

export function WorkerWorkspace({
  user,
  authToken,
  lang,
  onLangChange,
  onSwitchWorkspace,
  onLogout,
  onNotify,
}: WorkerWorkspaceProps) {
  const { t, countryLabel } = useI18n();
  const [activeScreen, setActiveScreen] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [workspace, setWorkspace] = useState<WorkerWorkspaceState>(EMPTY_WORKSPACE);
  const [lawPacks, setLawPacks] = useState<LawPack[]>([]);
  const [verifiedChannels, setVerifiedChannels] = useState<VerifiedChannel[]>([]);
  const [grants, setGrants] = useState<ConsentGrant[]>([]);
  const [supportCases, setSupportCases] = useState<SupportCase[]>([]);
  const [serverNotifications, setServerNotifications] = useState<AppNotification[]>([]);
  const [readNotifIds, setReadNotifIds] = useState<Set<string>>(() => new Set());
  const [showAddendumDiff, setShowAddendumDiff] = useState(true);

  const navGroups: NavGroupDef[] = useMemo(
    () => [
      {
        id: 'journey',
        title: t('wGroupJourney'),
        items: [
          { id: 'overview', label: t('wNavOverview'), icon: Home },
          { id: 'contract', label: t('wNavContract'), icon: FileSearch },
          { id: 'worklog', label: t('wNavWorklog'), icon: Clock },
          { id: 'payguard', label: t('wNavPayguard'), icon: Wallet },
          { id: 'contexts', label: t('wNavContexts'), icon: Briefcase },
        ],
      },
      {
        id: 'legal',
        title: t('wGroupLegal'),
        items: [
          { id: 'legal', label: t('wNavLegal'), icon: Scale },
          { id: 'agent', label: t('wNavAgent'), icon: Bot },
          { id: 'err', label: t('wNavErr'), icon: Compass },
          { id: 'rcn', label: t('wNavRcn'), icon: CalendarClock },
        ],
      },
      {
        id: 'finance',
        title: t('wGroupFinance'),
        items: [
          { id: 'salary_twin', label: t('wNavSalaryTwin'), icon: Calculator },
          { id: 'costs', label: t('wNavCosts'), icon: Coins },
          { id: 'loans', label: t('wNavLoans'), icon: Users },
        ],
      },
      {
        id: 'evidence',
        title: t('wGroupEvidence'),
        items: [
          { id: 'evidence', label: t('wNavEvidence'), icon: FolderLock },
          { id: 'radar', label: t('wNavRadar'), icon: Radio },
          { id: 'my_cases', label: t('wNavMyCases'), icon: MessageSquare },
          { id: 'channels', label: t('wNavChannels'), icon: HeartHandshake },
          { id: 'settings', label: t('wNavSettings'), icon: Settings },
        ],
      },
    ],
    [t]
  );

  const applyWorkerPayload = (data: WorkerApiPayload) => {
    setWorkspace(data.workspace);
    setLawPacks(data.lawPacks ?? []);
    setVerifiedChannels(data.verifiedChannels ?? []);
    setGrants(data.grants ?? []);
    setSupportCases(data.supportCases ?? []);
    setServerNotifications(data.notifications ?? []);
  };

  useEffect(() => {
    let active = true;
    const headers: Record<string, string> = {};
    if (authToken) headers.Authorization = `Bearer ${authToken}`;
    fetch('/api/worker', { headers })
      .then(async (res) => ({ ok: res.ok, json: await res.json() }))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok) {
          onNotify(json.error ?? t('errServerOffline'), 'danger');
          return;
        }
        applyWorkerPayload(json as WorkerApiPayload);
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

  const mutateWorker = async (
    payload: Record<string, unknown>,
    okMessage?: string
  ): Promise<WorkerApiPayload | null> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) headers.Authorization = `Bearer ${authToken}`;
    try {
      const res = await fetch('/api/worker', {
        method: 'PATCH',
        headers,
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify(json.error ?? t('errServerOffline'), 'danger');
        return null;
      }
      const typed = json as WorkerApiPayload;
      applyWorkerPayload(typed);
      if (okMessage) onNotify(okMessage, 'ok');
      return typed;
    } catch {
      onNotify(t('errServerOffline'), 'danger');
      return null;
    }
  };

  // Modals & inline forms
  const [guardProofOpen, setGuardProofOpen] = useState(false);
  const [createContractOpen, setCreateContractOpen] = useState(false);
  const [ctrTitle, setCtrTitle] = useState('');
  const [ctrEmployer, setCtrEmployer] = useState('');
  const [ctrCountry, setCtrCountry] = useState(user.countryCode || 'TW');
  const [ctrHourly, setCtrHourly] = useState('100000');

  const [addShiftOpen, setAddShiftOpen] = useState(false);
  const [newShiftDate, setNewShiftDate] = useState('2026-11-28');
  const [newShiftStart, setNewShiftStart] = useState('22:00');
  const [newShiftEnd, setNewShiftEnd] = useState('06:00');
  const [newShiftBreak, setNewShiftBreak] = useState(30);
  const [newShiftType, setNewShiftType] = useState<WorkLogEvent['shiftType']>('night');

  const [correctionTarget, setCorrectionTarget] = useState<WorkLogEvent | null>(null);
  const [correctionHours, setCorrectionHours] = useState('8');
  const [correctionReason, setCorrectionReason] = useState('');

  const [newCtxCountry, setNewCtxCountry] = useState(user.countryCode || 'TW');
  const [newCtxRegion, setNewCtxRegion] = useState('');
  const [newCtxIndustry, setNewCtxIndustry] = useState('');
  const [newCtxStart, setNewCtxStart] = useState('2026-06-01');
  const [ctxOverlapWarning, setCtxOverlapWarning] = useState(false);

  const notifications = useMemo(
    () =>
      serverNotifications.map((n) => ({
        ...n,
        read: n.read || readNotifIds.has(n.id),
      })),
    [serverNotifications, readNotifIds]
  );

  const activeLawPack = useMemo(() => {
    const code = workspace.contract?.countryCode ?? user.countryCode ?? 'TW';
    return lawPacks.find((p) => p.countryCode === code && p.status === 'approved') ?? null;
  }, [lawPacks, workspace.contract?.countryCode, user.countryCode]);

  const rcnEval = useMemo(
    () => evaluateRcnTimeline(workspace.rcnMilestones),
    [workspace.rcnMilestones]
  );

  const reconcileResult = useMemo(() => {
    if (!workspace.contract || !workspace.payslip) return null;
    return reconcilePayroll({
      period: workspace.payslip.period,
      contract: workspace.contract,
      workLogs: workspace.workLogs,
      payslip: workspace.payslip,
      lawPack: activeLawPack,
    });
  }, [workspace.contract, workspace.payslip, workspace.workLogs, activeLawPack]);

  // Dynamic sparkline series derived purely from real worker records
  const sparklines = useMemo(() => {
    const shiftHrs = workspace.workLogs.map((w) => Number((getEffectiveEventMinutes(w) / 60).toFixed(1)));
    const expectedSeries =
      shiftHrs.length >= 2
        ? shiftHrs
        : reconcileResult
        ? [0, Math.round((reconcileResult.expectedTotalMinor ?? 0) / 1000000)]
        : [0, 0];
    const shortfallSeries = reconcileResult
      ? [
          0,
          ...reconcileResult.lines.map((l) => Math.abs(Math.round((l.deltaMinor ?? 0) / 100000))),
        ]
      : [0, 0];
    const vaultSeries =
      workspace.evidenceChain.length > 0
        ? workspace.evidenceChain.map((_, idx) => idx + 1)
        : [0, 0];
    const activeGrantCount = grants.filter((g) => g.status === 'active').length;
    const grantSeries = [0, grants.length, activeGrantCount];
    return { expectedSeries, shortfallSeries, vaultSeries, grantSeries };
  }, [workspace.workLogs, workspace.evidenceChain, grants, reconcileResult]);

  // Dynamic RatioSplitBar segments computed from reconcileResult.lines (ZERO hardcoded numbers)
  const ratioSegments = useMemo(() => {
    if (!reconcileResult) return [];
    const paid = Math.max(0, reconcileResult.actualPaidMinor ?? 0);
    const otLine = reconcileResult.lines.find((l) => l.key === 'overtime_pay');
    const dedLine = reconcileResult.lines.find((l) => l.key === 'deductions');
    const otDiff = Math.max(0, -(otLine?.deltaMinor ?? 0));
    const housingDiff = Math.max(0, -(dedLine?.deltaMinor ?? 0));
    const total = Math.max(1, paid + otDiff + housingDiff);
    return [
      {
        label: t('wSegReceived'),
        pct: Math.round((paid / total) * 100),
        color: '#5B84BF',
        amountText: formatMoneyMinor(paid, reconcileResult.currency),
      },
      {
        label: t('wSegOtDiff'),
        pct: Math.round((otDiff / total) * 100),
        color: '#D98BA6',
        amountText: formatMoneyMinor(otDiff, reconcileResult.currency),
      },
      {
        label: t('wSegHousingOver'),
        pct: Math.round((housingDiff / total) * 100),
        color: '#E7B24C',
        amountText: formatMoneyMinor(housingDiff, reconcileResult.currency),
      },
    ];
  }, [reconcileResult, t]);

  const handleCreateContract = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await mutateWorker(
      {
        action: 'create-contract',
        title: ctrTitle,
        employerAlias: ctrEmployer,
        countryCode: ctrCountry,
        baseHourlyMinor: Number(ctrHourly),
      },
      t('wEmptyCreateContract')
    );
    if (res) {
      setCreateContractOpen(false);
      setCtrTitle('');
      setCtrEmployer('');
    }
  };

  const handleAddShift = async (e: React.FormEvent) => {
    e.preventDefault();
    const calc = computeShiftMinutes(newShiftStart, newShiftEnd, newShiftBreak);
    if (!calc) {
      onNotify(t('wShiftModalDesc'), 'warn');
      return;
    }
    const hrsLabel = (calc.totalMinutes / 60).toFixed(1);
    const res = await mutateWorker(
      {
        action: 'add-shift',
        date: newShiftDate,
        startTime: newShiftStart,
        endTime: newShiftEnd,
        breakMinutes: newShiftBreak,
        shiftType: newShiftType,
        note: `${calc.overnight ? t('wShiftTypeNight') : t('wShiftTypeReg')} (${hrsLabel}h)`,
      },
      `${newShiftStart}–${newShiftEnd} (${t('wWorklogHoursUnit', { hours: hrsLabel })})`
    );
    if (res) setAddShiftOpen(false);
  };

  const handleAppendCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctionTarget || !correctionReason.trim()) {
      onNotify(t('wCorrReasonLabel'), 'warn');
      return;
    }
    const res = await mutateWorker(
      {
        action: 'append-correction',
        shiftId: correctionTarget.id,
        newHours: Number(correctionHours),
        reason: correctionReason.trim(),
      },
      t('wCorrSaveBtn')
    );
    if (res) {
      setCorrectionTarget(null);
      setCorrectionReason('');
    }
  };

  const handleAddContext = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await mutateWorker({
      action: 'add-context',
      countryCode: newCtxCountry,
      countryName: countryLabel(newCtxCountry),
      region: newCtxRegion.trim() || '—',
      industry: newCtxIndustry.trim() || '—',
      startDate: newCtxStart,
    });
    if (res) {
      const overlap = Boolean(res.overlapWarning);
      setCtxOverlapWarning(overlap);
      onNotify(overlap ? t('wCtxOverlapWarn') : t('wCtxSaveBtn'), overlap ? 'warn' : 'ok');
      setNewCtxRegion('');
      setNewCtxIndustry('');
    }
  };

  const regHours = reconcileResult
    ? (reconcileResult.hoursSummary.regularMinutes / 60).toFixed(1)
    : '0.0';
  const otHours = reconcileResult
    ? (
        (reconcileResult.hoursSummary.overtimeMinutes +
          reconcileResult.hoursSummary.nightMinutes +
          reconcileResult.hoursSummary.holidayMinutes) /
        60
      ).toFixed(1)
    : '0.0';

  const renderEmptyProfileCard = () => (
    <div
      data-testid="worker-empty-state"
      className="bg-white rounded-[28px] border border-dashed border-[#99BEE0] p-8 mg-card-shadow text-center space-y-4"
    >
      <div className="w-12 h-12 rounded-2xl bg-[#EFF4FE] text-[#5B84BF] inline-flex items-center justify-center mx-auto">
        <FilePlus2 size={22} />
      </div>
      <div className="max-w-lg mx-auto space-y-1.5">
        <h2 className="font-display text-xl font-extrabold text-[#26304D]">{t('wEmptyTitle')}</h2>
        <p className="text-sm text-[#6B7794] leading-relaxed">{t('wEmptyDesc')}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <button
          type="button"
          data-testid="worker-create-contract-btn"
          onClick={() => setCreateContractOpen(true)}
          className="px-5 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-bold inline-flex items-center gap-2 hover:opacity-95 transition"
        >
          <Plus size={15} />
          <span>{t('wEmptyCreateContract')}</span>
        </button>
        <button
          type="button"
          data-testid="worker-load-starter-btn"
          onClick={() =>
            mutateWorker({ action: 'init-starter-profile' }, t('wEmptyLoadStarter'))
          }
          className="px-5 py-2.5 rounded-2xl border border-[#5B84BF] bg-[#EFF4FE] text-[#2B3656] text-xs font-bold inline-flex items-center gap-2 hover:bg-[#D9EBFB] transition"
        >
          <Sparkles size={14} />
          <span>{t('wEmptyLoadStarter')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <AppShell
      user={user}
      isLocalOnly={!authToken}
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
      {loading ? (
        <div
          aria-busy="true"
          aria-label={t('wNavOverview')}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[1.35fr_1fr_1fr_1fr] gap-4">
            <div className="h-[154px] rounded-[26px] bg-[#DCE7F7]/70 animate-pulse" />
            <div className="h-[154px] rounded-[26px] bg-white border border-[#E2E8F4] animate-pulse" />
            <div className="h-[154px] rounded-[26px] bg-white border border-[#E2E8F4] animate-pulse" />
            <div className="h-[154px] rounded-[26px] bg-white border border-[#E2E8F4] animate-pulse" />
          </div>
          <div className="h-[240px] rounded-[26px] bg-white border border-[#E2E8F4] animate-pulse" />
        </div>
      ) : (
        <>
          {/* === OVERVIEW === */}
          {activeScreen === 'overview' && (
            <div className="space-y-6">
              {!workspace.contract && renderEmptyProfileCard()}

              {/* KPI Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[1.35fr_1fr_1fr_1fr] gap-4">
                <div className="relative overflow-hidden rounded-[26px] mg-kpi-hero mg-guilloche text-white p-5 sm:p-6 shadow-[0_18px_36px_-22px_rgba(43,54,86,0.65)] flex flex-col justify-between min-h-[154px] min-w-0">
                  <HeroSealWatermark className="pointer-events-none absolute -right-[16px] -top-[20px] w-[132px] h-[132px] text-white/[0.15] -rotate-12" />
                  <div className="relative z-10 flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-white/[0.14] text-white inline-flex items-center justify-center shrink-0">
                      <Wallet size={15} aria-hidden="true" />
                    </span>
                    <p className="text-[13px] text-white/90 font-semibold truncate">
                      {t('wKpiShortfall')}
                    </p>
                  </div>
                  <p className="relative z-10 font-display text-[28px] sm:text-[30px] font-extrabold tabular-nums break-words mt-3 leading-none">
                    {reconcileResult
                      ? formatMoneyMinor(reconcileResult.shortfallMinor, reconcileResult.currency)
                      : '0 ₫'}
                  </p>
                  <div className="relative z-10 flex items-end justify-between gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => setActiveScreen('payguard')}
                      className="text-xs font-semibold text-[#F3C6D3] hover:underline text-left"
                    >
                      {t('wKpiOpenPayguard')}
                    </button>
                    <SparklineChart data={sparklines.shortfallSeries} stroke="#F3C6D3" />
                  </div>
                </div>

                <div className="bg-white rounded-[26px] border border-[#E2E8F4] p-5 mg-card-shadow flex flex-col justify-between min-h-[154px] min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-[#E3EEFB] text-[#3F6AAE] inline-flex items-center justify-center shrink-0">
                      <Calculator size={16} aria-hidden="true" />
                    </span>
                    <p className="text-[13px] text-[#5A6784] font-semibold leading-snug">
                      {t('wKpiExpected')}
                    </p>
                  </div>
                  <p className="font-display text-2xl font-extrabold text-[#26304D] tabular-nums break-words mt-3 leading-none">
                    {reconcileResult
                      ? formatMoneyMinor(
                          reconcileResult.expectedTotalMinor,
                          reconcileResult.currency
                        )
                      : '0 ₫'}
                  </p>
                  <div className="flex items-end justify-between gap-2 mt-2">
                    <p className="text-xs text-[#6B7794] truncate">
                      {t('wKpiReceived', {
                        amount: reconcileResult
                          ? formatMoneyMinor(
                              reconcileResult.actualPaidMinor,
                              reconcileResult.currency
                            )
                          : '0 ₫',
                      })}
                    </p>
                    <SparklineChart data={sparklines.expectedSeries} stroke="#5B84BF" />
                  </div>
                </div>

                <div className="bg-white rounded-[26px] border border-[#E2E8F4] p-5 mg-card-shadow flex flex-col justify-between min-h-[154px] min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-[#E3F5EE] text-[#2F8A6D] inline-flex items-center justify-center shrink-0">
                      <FolderLock size={16} aria-hidden="true" />
                    </span>
                    <p className="text-[13px] text-[#5A6784] font-semibold leading-snug">
                      {t('wKpiVault')}
                    </p>
                  </div>
                  <p className="font-display text-2xl font-extrabold text-[#26304D] tabular-nums mt-3 leading-none">
                    {t('wKpiVaultItems', { count: workspace.evidenceChain.length })}
                  </p>
                  <div className="flex items-end justify-between gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => setActiveScreen('evidence')}
                      className="text-xs font-semibold text-[#25775C] hover:underline text-left"
                    >
                      {t('wKpiChainValid')}
                    </button>
                    <SparklineChart data={sparklines.vaultSeries} stroke="#5DBB9C" />
                  </div>
                </div>

                <div className="bg-white rounded-[26px] border border-[#E2E8F4] p-5 mg-card-shadow flex flex-col justify-between min-h-[154px] min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-[#FDECEF] text-[#C2546E] inline-flex items-center justify-center shrink-0">
                      <ShieldCheck size={16} aria-hidden="true" />
                    </span>
                    <p className="text-[13px] text-[#5A6784] font-semibold leading-snug">
                      {t('wKpiGrants')}
                    </p>
                  </div>
                  <p className="font-display text-2xl font-extrabold text-[#26304D] tabular-nums mt-3 leading-none">
                    {t('wKpiGrantCount', {
                      count: grants.filter((g) => g.status === 'active').length,
                    })}
                  </p>
                  <div className="flex items-end justify-between gap-2 mt-2">
                    <p className="text-xs text-[#6B7794] truncate">{t('wKpiGrantHint')}</p>
                    <SparklineChart data={sparklines.grantSeries} stroke="#D98BA6" />
                  </div>
                </div>
              </div>

              {/* Dynamic Ratio Bar & Quick Next Actions */}
              {reconcileResult && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-7 bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-display text-lg font-bold">{t('wStructureTitle')}</h2>
                      <button
                        type="button"
                        onClick={() => setGuardProofOpen(true)}
                        className="text-xs font-semibold text-[#5B84BF] hover:underline inline-flex items-center gap-1"
                      >
                        <HelpCircle size={14} />
                        <span>{t('wWhyDiff')}</span>
                      </button>
                    </div>
                    <RatioSplitBar segments={ratioSegments} />
                    <div className="pt-2 border-t border-[#E2E8F4] flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => setActiveScreen('payguard')}
                        className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-95 transition"
                      >
                        {t('wBtnDetailReconcile')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveScreen('contract')}
                        className="px-4 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE] transition"
                      >
                        {t('wBtnCompareAddendum')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveScreen('agent')}
                        className="px-4 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE] transition"
                      >
                        {t('wBtnAskAgent')}
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
                    <h2 className="font-display text-lg font-bold">{t('wTodoTitle')}</h2>
                    <ul className="space-y-3 text-sm">
                      <li className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-[#2B3656]">
                            {workspace.contract
                              ? `${workspace.contract.clauses.filter((c) => c.status !== 'verified').length} / ${workspace.contract.clauses.length} · ${workspace.contract.title}`
                              : t('wNavContract')}
                          </p>
                          <p className="text-xs text-[#6B7794]">
                            {workspace.contract
                              ? workspace.contract.clauses
                                  .filter((c) => c.status !== 'verified')
                                  .map((c) => c.title)
                                  .slice(0, 2)
                                  .join(' · ') || workspace.contract.version
                              : t('wEmptyDesc')}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveScreen('contract')}
                          className="text-xs font-semibold text-[#5B84BF] hover:underline shrink-0"
                        >
                          {t('view')}
                        </button>
                      </li>
                      <li className="flex items-start justify-between gap-3 pt-3 border-t border-[#E2E8F4]">
                        <div className="min-w-0">
                          <p className="font-semibold text-[#2B3656]">
                            {rcnEval.violations.length > 0
                              ? t('wRcnConflicts', { count: rcnEval.violations.length })
                              : t('wRcnFeasible')}
                          </p>
                          <p className="text-xs text-[#6B7794]">
                            {rcnEval.violations[0]?.counterexample ?? t('wRcnFeasible')}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveScreen('rcn')}
                          className="text-xs font-semibold text-[#5B84BF] hover:underline shrink-0"
                        >
                          {t('check')}
                        </button>
                      </li>
                      <li className="flex items-start justify-between gap-3 pt-3 border-t border-[#E2E8F4]">
                        <div className="min-w-0">
                          <p className="font-semibold text-[#2B3656]">
                            {activeLawPack
                              ? `${countryLabel(activeLawPack.countryCode)} ${activeLawPack.version}`
                              : t('wNavLegal')}
                          </p>
                          <p className="text-xs text-[#6B7794]">
                            {activeLawPack
                              ? `${t('wLegalEffectiveFrom', { date: activeLawPack.effectiveFrom })} · ${t('statusApproved')}`
                              : t('statusUnsupported')}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveScreen('legal')}
                          className="text-xs font-semibold text-[#5B84BF] hover:underline shrink-0"
                        >
                          {t('lookup')}
                        </button>
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* === CONTRACT DNA & ADDENDUM DIFF === */}
          {activeScreen === 'contract' && (
            <div className="space-y-6">
              {!workspace.contract ? (
                renderEmptyProfileCard()
              ) : (
                <>
                  <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#5B84BF]">
                        {workspace.contract.version}
                      </p>
                      <h2 className="font-display text-xl font-bold mt-0.5">
                        {workspace.contract.title}
                      </h2>
                      <p className="text-xs text-[#6B7794] mt-1">
                        {t('wContractEmployer', {
                          employer: workspace.contract.employerAlias,
                          rate: formatMoneyMinor(
                            workspace.contract.baseHourlyMinor,
                            workspace.contract.currency
                          ),
                        })}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setActiveScreen('agent')}
                        className="px-4 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-95 transition"
                      >
                        {t('wAgentContractScanCta')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddendumDiff((v) => !v)}
                        className="px-4 py-2.5 rounded-2xl bg-[#EFF4FE] border border-[#5B84BF] text-xs font-semibold text-[#2B3656] hover:bg-[#D9EBFB] transition"
                      >
                        {showAddendumDiff ? t('wContractHideDiff') : t('wContractShowDiff')}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {workspace.contract.clauses.map((cl) => (
                      <div
                        key={cl.id}
                        className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-display text-base font-bold text-[#2B3656]">
                              {cl.title}
                            </h3>
                            <p className="text-xs text-[#6B7794]">{cl.sourceRef}</p>
                          </div>
                          <StatusLabel
                            tone={
                              cl.status === 'verified'
                                ? 'ok'
                                : cl.status === 'insufficient_data'
                                ? 'neutral'
                                : 'warn'
                            }
                            label={
                              cl.status === 'verified'
                                ? t('statusVerified')
                                : cl.status === 'insufficient_data'
                                ? t('statusInsufficient')
                                : t('statusNeedsQuestion')
                            }
                          />
                        </div>
                        <div
                          className={`grid grid-cols-1 ${
                            showAddendumDiff && cl.addendumText ? 'md:grid-cols-2' : ''
                          } gap-3 text-sm`}
                        >
                          <div className="rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] p-3.5">
                            <p className="text-[11px] font-bold text-[#6B7794] mb-1">
                              {t('wContractOriginal')}
                            </p>
                            <p className="text-[#2B3656]">{cl.extractedText}</p>
                          </div>
                          {showAddendumDiff && cl.addendumText && (
                            <div
                              className={`rounded-2xl border p-3.5 ${
                                cl.changeLabel === 'unfavorable'
                                  ? 'bg-[#FDECEF]/70 border-[#E8BCC8]'
                                  : cl.changeLabel === 'favorable'
                                  ? 'bg-[#DDF3EA]/60 border-[#5DBB9C]'
                                  : 'bg-[#F8FAFE] border-[#E2E8F4]'
                              }`}
                            >
                              <p className="text-[11px] font-bold text-[#46567F] mb-1">
                                {t('wContractAddendum')} ·{' '}
                                {cl.changeLabel === 'unfavorable'
                                  ? t('wChangeUnfavorable')
                                  : cl.changeLabel === 'favorable'
                                  ? t('wChangeFavorable')
                                  : cl.changeLabel === 'unchanged'
                                  ? t('wChangeUnchanged')
                                  : t('wChangeNeedsClarify')}
                              </p>
                              <p className="text-[#2B3656]">{cl.addendumText}</p>
                            </div>
                          )}
                        </div>
                        {cl.note && (
                          <p className="text-xs font-medium text-[#9A6A12]">
                            {t('wSuggestionPrefix')} {cl.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* === WORK LOG (OVERNIGHT SHIFTS + LOCK + APPEND-ONLY CORRECTIONS) === */}
          {activeScreen === 'worklog' && (
            <div className="space-y-6">
              <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="font-display text-xl font-bold">{t('wWorklogTitle')}</h2>
                  <p className="text-sm text-[#6B7794] mt-1 tabular-nums">
                    {t('wWorklogSummary', { reg: regHours, ot: otHours })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAddShiftOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-semibold shrink-0 hover:opacity-95 transition"
                >
                  <Plus size={15} />
                  <span>{t('wWorklogAddBtn')}</span>
                </button>
              </div>

              {workspace.workLogs.length === 0 ? (
                <div className="bg-white rounded-[28px] border border-dashed border-[#D5DDEE] p-8 text-center text-sm text-[#6B7794]">
                  {t('wEmptyWorklog')}
                </div>
              ) : (
                <div className="bg-white rounded-[28px] border border-[#E2E8F4] divide-y divide-[#E2E8F4] mg-card-shadow">
                  {workspace.workLogs.map((ev) => {
                    const effMins = getEffectiveEventMinutes(ev);
                    return (
                      <div
                        key={ev.id}
                        className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono font-bold text-[#2B3656]">{ev.date}</span>
                            <span className="text-[#6B7794]">
                              {ev.startTime} → {ev.endTime} (
                              {t('wWorklogBreak', { mins: ev.breakMinutes })})
                            </span>
                            <StatusLabel
                              tone={ev.locked ? 'info' : 'ok'}
                              icon={ev.locked ? 'lock' : 'clock'}
                              label={ev.locked ? t('statusLocked') : t('statusOpen')}
                            />
                          </div>
                          <p className="text-sm font-semibold text-[#2B3656]">{ev.note}</p>
                          {ev.corrections.length > 0 && (
                            <p className="text-xs text-[#6B7794]">
                              {t('wWorklogLatestCorr', {
                                reason: ev.corrections[ev.corrections.length - 1].reason,
                              })}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                          <strong className="font-display text-lg text-[#2B3656] tabular-nums">
                            {t('wWorklogHoursUnit', { hours: (effMins / 60).toFixed(1) })}
                          </strong>
                          {ev.locked ? (
                            <button
                              type="button"
                              onClick={() => {
                                setCorrectionTarget(ev);
                                setCorrectionHours((effMins / 60).toFixed(1));
                              }}
                              className="px-3 py-1.5 rounded-xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE] transition"
                            >
                              {t('wWorklogCorrectBtn')}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                mutateWorker(
                                  { action: 'lock-shift', shiftId: ev.id },
                                  t('statusLocked')
                                )
                              }
                              className="px-3 py-1.5 rounded-xl bg-[#EFF4FE] text-xs font-semibold text-[#2B3656] inline-flex items-center gap-1 hover:bg-[#D9EBFB] transition"
                            >
                              <Lock size={12} />
                              <span>{t('wWorklogLockBtn')}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Add shift modal */}
              <Modal
                open={addShiftOpen}
                onClose={() => setAddShiftOpen(false)}
                title={t('wShiftModalTitle')}
                description={t('wShiftModalDesc')}
              >
                <form onSubmit={handleAddShift} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label htmlFor="sh-date" className="text-xs font-semibold">
                        {t('wShiftDate')}
                      </label>
                      <input
                        id="sh-date"
                        type="date"
                        value={newShiftDate}
                        onChange={(e) => setNewShiftDate(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="sh-type" className="text-xs font-semibold">
                        {t('wShiftType')}
                      </label>
                      <select
                        id="sh-type"
                        value={newShiftType}
                        onChange={(e) =>
                          setNewShiftType(e.target.value as WorkLogEvent['shiftType'])
                        }
                        className="w-full h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                      >
                        <option value="regular">{t('wShiftTypeReg')}</option>
                        <option value="overtime">{t('wShiftTypeOt')}</option>
                        <option value="night">{t('wShiftTypeNight')}</option>
                        <option value="holiday">{t('wShiftTypeHoliday')}</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label htmlFor="sh-start" className="text-xs font-semibold">
                        {t('wShiftStart')}
                      </label>
                      <input
                        id="sh-start"
                        type="text"
                        value={newShiftStart}
                        onChange={(e) => setNewShiftStart(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="sh-end" className="text-xs font-semibold">
                        {t('wShiftEnd')}
                      </label>
                      <input
                        id="sh-end"
                        type="text"
                        value={newShiftEnd}
                        onChange={(e) => setNewShiftEnd(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="sh-brk" className="text-xs font-semibold">
                        {t('wShiftBreak')}
                      </label>
                      <input
                        id="sh-brk"
                        type="number"
                        min={0}
                        value={newShiftBreak}
                        onChange={(e) => setNewShiftBreak(Number(e.target.value) || 0)}
                        className="w-full h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setAddShiftOpen(false)}
                      className="px-4 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold"
                    >
                      {t('cancel')}
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold"
                    >
                      {t('wShiftSave')}
                    </button>
                  </div>
                </form>
              </Modal>

              {/* Post-lock Append-only Correction Modal */}
              <Modal
                open={Boolean(correctionTarget)}
                onClose={() => setCorrectionTarget(null)}
                title={t('wCorrModalTitle')}
                description={t('wCorrModalDesc')}
              >
                <form onSubmit={handleAppendCorrection} className="space-y-4">
                  <div className="space-y-1">
                    <label htmlFor="cor-hrs" className="text-xs font-semibold">
                      {t('wCorrHoursLabel')}
                    </label>
                    <input
                      id="cor-hrs"
                      type="number"
                      step="0.5"
                      value={correctionHours}
                      onChange={(e) => setCorrectionHours(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="cor-rsn" className="text-xs font-semibold">
                      {t('wCorrReasonLabel')}
                    </label>
                    <textarea
                      id="cor-rsn"
                      rows={2}
                      value={correctionReason}
                      onChange={(e) => setCorrectionReason(e.target.value)}
                      placeholder={t('wCorrReasonPh')}
                      className="w-full p-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setCorrectionTarget(null)}
                      className="px-4 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold"
                    >
                      {t('cancel')}
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold"
                    >
                      {t('wCorrSaveBtn')}
                    </button>
                  </div>
                </form>
              </Modal>
            </div>
          )}

          {/* === PAYGUARD AI (4-SOURCE RECONCILE + COMPARISON CHART + GUARDPROOF) === */}
          {activeScreen === 'payguard' && (
            <div className="space-y-6">
              {!reconcileResult || !workspace.payslip ? (
                renderEmptyProfileCard()
              ) : (
                <>
                  <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="font-display text-xl font-bold">
                          {t('wPayguardTitle', { period: reconcileResult.period })}
                        </h2>
                        <StatusLabel
                          tone={
                            reconcileResult.status === 'match'
                              ? 'ok'
                              : reconcileResult.status === 'discrepancy'
                              ? 'danger'
                              : 'warn'
                          }
                          label={
                            reconcileResult.status === 'match'
                              ? t('statusMatch')
                              : reconcileResult.status === 'discrepancy'
                              ? t('statusDiscrepancy')
                              : t('statusInsufficient')
                          }
                        />
                      </div>
                      <p className="text-sm text-[#6B7794]">{reconcileResult.guardProof.summary}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          mutateWorker({
                            action: 'update-payslip',
                            actualPaidMinor:
                              workspace.payslip?.actualPaidMinor === null ? 7180000 : null,
                          })
                        }
                        className="px-3.5 py-2.5 rounded-2xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE] transition"
                      >
                        {workspace.payslip.actualPaidMinor === null
                          ? t('wPayguardRestorePaid')
                          : t('wPayguardTestMissing')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setGuardProofOpen(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-95 transition"
                      >
                        <ShieldCheck size={15} />
                        <span>{t('wPayguardOpenProof')}</span>
                      </button>
                    </div>
                  </div>

                  {/* Dynamic Expected vs Payslip Comparison Chart */}
                  <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
                    <h3 className="font-display text-base font-bold text-[#26304D]">
                      {t('wPayChartTitle')}
                    </h3>
                    <PayGuardComparisonChart
                      expectedLabel={t('wPayColExpected')}
                      payslipLabel={t('wPayColPayslip')}
                      items={reconcileResult.lines.map((line) => ({
                        key: line.key,
                        label: line.label,
                        expectedMinor: line.expectedMinor ?? 0,
                        payslipMinor: line.payslipMinor ?? 0,
                        expectedText: formatMoneyMinor(line.expectedMinor, reconcileResult.currency),
                        payslipText: formatMoneyMinor(line.payslipMinor, reconcileResult.currency),
                      }))}
                    />
                  </div>

                  {/* 4-Source Line Table */}
                  <div className="bg-white rounded-[28px] border border-[#E2E8F4] mg-card-shadow overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#E2E8F4] text-xs text-[#6B7794]">
                          <th className="py-3.5 px-5 font-semibold">{t('wPayColItem')}</th>
                          <th className="py-3.5 px-4 font-semibold text-right">
                            {t('wPayColExpected')}
                          </th>
                          <th className="py-3.5 px-4 font-semibold text-right">
                            {t('wPayColPayslip')}
                          </th>
                          <th className="py-3.5 px-4 font-semibold text-right">
                            {t('wPayColDelta')}
                          </th>
                          <th className="py-3.5 px-5 font-semibold">{t('wPayColStatus')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F4] text-sm">
                        {reconcileResult.lines.map((line) => (
                          <tr key={line.key} className="hover:bg-[#F8FAFE]">
                            <td className="py-4 px-5">
                              <p className="font-semibold text-[#2B3656]">{line.label}</p>
                              <p className="text-xs text-[#6B7794] mt-0.5">{line.explanation}</p>
                            </td>
                            <td className="py-4 px-4 text-right font-mono tabular-nums whitespace-nowrap text-[#2B3656]">
                              {formatMoneyMinor(line.expectedMinor, reconcileResult.currency)}
                            </td>
                            <td className="py-4 px-4 text-right font-mono tabular-nums whitespace-nowrap text-[#46567F]">
                              {formatMoneyMinor(line.payslipMinor, reconcileResult.currency)}
                            </td>
                            <td
                              className={`py-4 px-4 text-right font-mono font-bold tabular-nums whitespace-nowrap ${
                                line.status === 'discrepancy'
                                  ? 'text-[#9B2C3F]'
                                  : line.status === 'insufficient_data'
                                  ? 'text-[#9A6A12]'
                                  : 'text-[#25775C]'
                              }`}
                            >
                              {formatMoneyMinor(line.deltaMinor, reconcileResult.currency)}
                            </td>
                            <td className="py-4 px-5">
                              <StatusLabel
                                tone={
                                  line.status === 'match'
                                    ? 'ok'
                                    : line.status === 'discrepancy'
                                    ? 'danger'
                                    : 'warn'
                                }
                                label={
                                  line.status === 'match'
                                    ? t('statusMatchShort')
                                    : line.status === 'discrepancy'
                                    ? t('statusDiscrepancyShort')
                                    : t('statusInsufficient')
                                }
                              />
                              {line.ruleCitation && (
                                <p className="text-[11px] text-[#6B7794] mt-1">
                                  {line.ruleCitation}
                                </p>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Bilingual HR Inquiry Draft Card */}
                  <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold">{t('wHrDraftTitle')}</h3>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(
                            `${reconcileResult.guardProof.bilingualDraftVi}\n\n---\n\n${reconcileResult.guardProof.bilingualDraftTarget}`
                          );
                          onNotify(t('wHrDraftCopied'), 'ok');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE] transition"
                      >
                        <Copy size={14} />
                        <span>{t('wHrDraftCopy')}</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] p-4 whitespace-pre-line text-[#2B3656] leading-relaxed">
                        <p className="text-xs font-bold text-[#5B84BF] mb-2">Tiếng Việt</p>
                        {reconcileResult.guardProof.bilingualDraftVi}
                      </div>
                      <div className="rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] p-4 whitespace-pre-line text-[#2B3656] leading-relaxed">
                        <p className="text-xs font-bold text-[#5B84BF] mb-2">
                          {reconcileResult.guardProof.targetLangLabel}
                        </p>
                        {reconcileResult.guardProof.bilingualDraftTarget}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* === EMPLOYMENT CONTEXTS (DEC-03 OVERLAP) === */}
          {activeScreen === 'contexts' && (
            <div className="space-y-6">
              {ctxOverlapWarning && (
                <div className="rounded-2xl bg-[#FCEBCF] border border-[#E7B24C] px-5 py-4 text-xs text-[#9A6A12] flex items-center gap-2.5">
                  <AlertTriangle size={17} className="shrink-0" />
                  <span>{t('wCtxOverlapWarn')}</span>
                </div>
              )}

              <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
                <h2 className="font-display text-xl font-bold">{t('wCtxHistoryTitle')}</h2>
                {workspace.contexts.length === 0 ? (
                  <p className="text-sm text-[#6B7794]">{t('wEmptyDesc')}</p>
                ) : (
                  <div className="divide-y divide-[#E2E8F4]">
                    {workspace.contexts.map((ctx) => (
                      <div
                        key={ctx.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <p className="font-semibold text-sm text-[#2B3656]">
                            {countryLabel(ctx.countryCode)} · {ctx.region} ({ctx.industry})
                          </p>
                          <p className="text-xs text-[#6B7794] font-mono">
                            {ctx.startDate} → {ctx.endDate ?? t('wCtxPresent')}
                          </p>
                        </div>
                        <StatusLabel
                          tone={
                            ctx.status === 'active'
                              ? 'ok'
                              : ctx.status === 'overlap_warning'
                              ? 'warn'
                              : 'neutral'
                          }
                          label={
                            ctx.status === 'active'
                              ? t('statusActiveApplying')
                              : ctx.status === 'overlap_warning'
                              ? t('statusOverlapWarning')
                              : t('statusEnded')
                          }
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form
                onSubmit={handleAddContext}
                className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-4"
              >
                <h3 className="font-display text-base font-bold">{t('wCtxAddTitle')}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(130px,0.9fr)_minmax(160px,1.2fr)_minmax(160px,1.2fr)_minmax(150px,1fr)_auto] gap-3 items-center">
                  <select
                    aria-label={t('authCountryLabel')}
                    value={newCtxCountry}
                    onChange={(e) => setNewCtxCountry(e.target.value)}
                    className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm min-w-0"
                  >
                    <option value="TW">{countryLabel('TW')}</option>
                    <option value="KR">{countryLabel('KR')}</option>
                    <option value="MY">{countryLabel('MY')}</option>
                    <option value="JP">{countryLabel('JP')}</option>
                  </select>
                  <input
                    type="text"
                    aria-label={t('wCtxRegionPh')}
                    value={newCtxRegion}
                    onChange={(e) => setNewCtxRegion(e.target.value)}
                    placeholder={t('wCtxRegionPh')}
                    className="h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm min-w-0"
                  />
                  <input
                    type="text"
                    aria-label={t('wCtxIndustryPh')}
                    value={newCtxIndustry}
                    onChange={(e) => setNewCtxIndustry(e.target.value)}
                    placeholder={t('wCtxIndustryPh')}
                    className="h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm min-w-0"
                  />
                  <input
                    type="date"
                    aria-label={t('wShiftDate')}
                    value={newCtxStart}
                    onChange={(e) => setNewCtxStart(e.target.value)}
                    className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono min-w-0"
                  />
                  <button
                    type="submit"
                    className="h-11 px-5 rounded-xl bg-[#2B3656] text-white text-xs font-semibold whitespace-nowrap hover:opacity-95 transition"
                  >
                    {t('wCtxSaveBtn')}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Delegated Legal & Agent Views */}
          {(activeScreen === 'legal' ||
            activeScreen === 'agent' ||
            activeScreen === 'err' ||
            activeScreen === 'rcn') && (
            <WorkerLegalAndAgent
              activeScreen={activeScreen}
              authToken={authToken ?? undefined}
              lawPacks={lawPacks}
              reconcileResult={reconcileResult}
              activeTasks={workspace.activeTasks}
              onUpdateTaskStatus={(id, status) =>
                mutateWorker({ action: 'update-task', taskId: id, status })
              }
              rcnMilestones={workspace.rcnMilestones}
              onUpdateRcnDay={(id, dayOffset) =>
                mutateWorker({ action: 'update-rcn-day', milestoneId: id, dayOffset })
              }
              onSealDocumentToVault={(doc) => {
                mutateWorker(
                  {
                    action: 'seal-evidence',
                    title: doc.name,
                    category: 'contract',
                    summary: `${doc.mimeType} · ${doc.sha256.slice(0, 26)}…`,
                    payload: `ephemeral_ocr_seal|${doc.mimeType}|${doc.sha256}`,
                  },
                  t('wAgentSealDocDone')
                );
              }}
              onNotify={onNotify}
            />
          )}

          {/* Delegated Evidence, Finance, Radar, Support & Settings Views */}
          {(activeScreen === 'evidence' ||
            activeScreen === 'salary_twin' ||
            activeScreen === 'costs' ||
            activeScreen === 'loans' ||
            activeScreen === 'radar' ||
            activeScreen === 'my_cases' ||
            activeScreen === 'channels' ||
            activeScreen === 'settings') && (
            <WorkerEvidenceAndFinance
              activeScreen={activeScreen}
              user={user}
              authToken={authToken}
              evidenceChain={workspace.evidenceChain}
              onSealEvidence={(input) =>
                mutateWorker(
                  { action: 'seal-evidence', ...input },
                  `${t('statusSealed')} · SHA-256`
                )
              }
              onTombstoneEvidence={(evidenceId) =>
                mutateWorker(
                  { action: 'tombstone-evidence', evidenceId },
                  t('statusTombstoned')
                )
              }
              grants={grants}
              onGrantsChanged={setGrants}
              supportCases={supportCases}
              onCasesChanged={setSupportCases}
              offers={workspace.salaryOffers}
              costLedger={workspace.costLedger}
              onAddCostItem={(input) =>
                mutateWorker({ action: 'add-cost', ...input }, t('wCostAddBtn'))
              }
              loans={workspace.loans}
              channels={verifiedChannels}
              reconcileResult={reconcileResult}
              onNotify={onNotify}
            />
          )}

          {/* Create First Contract Modal (for newly registered empty-state worker) */}
          <Modal
            open={createContractOpen}
            onClose={() => setCreateContractOpen(false)}
            title={t('wCreateContractTitle')}
            description={t('wEmptyDesc')}
          >
            <form onSubmit={handleCreateContract} className="space-y-4">
              <div className="space-y-1">
                <label htmlFor="ctr-title" className="text-xs font-semibold text-[#343F5C]">
                  {t('wContractTitleLabel')}
                </label>
                <input
                  id="ctr-title"
                  type="text"
                  required
                  value={ctrTitle}
                  onChange={(e) => setCtrTitle(e.target.value)}
                  placeholder="Hợp đồng lao động lắp ráp điện tử"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="ctr-emp" className="text-xs font-semibold text-[#343F5C]">
                    {t('wContractEmployerLabel')}
                  </label>
                  <input
                    id="ctr-emp"
                    type="text"
                    required
                    value={ctrEmployer}
                    onChange={(e) => setCtrEmployer(e.target.value)}
                    placeholder="Xưởng A (Đài Bắc)"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="ctr-country" className="text-xs font-semibold text-[#343F5C]">
                    {t('authCountryLabel')}
                  </label>
                  <select
                    id="ctr-country"
                    value={ctrCountry}
                    onChange={(e) => setCtrCountry(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                  >
                    <option value="TW">{countryLabel('TW')}</option>
                    <option value="KR">{countryLabel('KR')}</option>
                    <option value="JP">{countryLabel('JP')}</option>
                    <option value="MY">{countryLabel('MY')}</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label htmlFor="ctr-rate" className="text-xs font-semibold text-[#343F5C]">
                  {t('wContractHourlyLabel')}
                </label>
                <input
                  id="ctr-rate"
                  type="number"
                  required
                  min={1000}
                  value={ctrHourly}
                  onChange={(e) => setCtrHourly(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateContractOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#D5DDEE] text-xs font-semibold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2B3656] text-white text-xs font-semibold"
                >
                  {t('wEmptyCreateContract')}
                </button>
              </div>
            </form>
          </Modal>

          {/* GuardProof "Why?" Modal */}
          {reconcileResult && (
            <Modal
              open={guardProofOpen}
              onClose={() => setGuardProofOpen(false)}
              maxWidthClass="max-w-2xl"
              title={t('wGuardProofTitle')}
              description={t('wGuardProofDesc', {
                hash: reconcileResult.guardProof.traceHash,
                ver: reconcileResult.guardProof.lawPackVersion,
                date: reconcileResult.guardProof.lawEffectiveFrom,
              })}
            >
              <div className="space-y-3">
                {reconcileResult.guardProof.checks.map((chk) => (
                  <div
                    key={chk.id}
                    className="p-3.5 rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#2B3656]">{chk.name}</p>
                      <p className="text-xs text-[#6B7794] mt-0.5">{chk.detail}</p>
                    </div>
                    <StatusLabel
                      tone={
                        chk.passed === true
                          ? 'ok'
                          : chk.passed === false
                          ? 'danger'
                          : 'warn'
                      }
                      label={
                        chk.passed === true
                          ? t('statusPassed')
                          : chk.passed === false
                          ? t('statusNeedsCheck')
                          : t('statusInsufficient')
                      }
                    />
                  </div>
                ))}
              </div>
            </Modal>
          )}
        </>
      )}
    </AppShell>
  );
}
