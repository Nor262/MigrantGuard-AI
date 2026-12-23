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
  Users,
  Wallet,
} from 'lucide-react';
import { useI18n } from '@/components/i18n/I18nProvider';
import { RatioSplitBar, SparklineChart } from '@/components/ui/Charts';
import { HeroSealWatermark } from '@/components/ui/Illustrations';
import { Modal } from '@/components/ui/Modal';
import { StatusLabel } from '@/components/ui/StatusBadge';
import { AppShell, type NavGroupDef } from '@/components/workspace/AppShell';
import { WorkerEvidenceAndFinance } from '@/components/workspace/WorkerEvidenceAndFinance';
import { WorkerLegalAndAgent } from '@/components/workspace/WorkerLegalAndAgent';
import { appendEvidenceItem } from '@/lib/evidence';
import {
  computeShiftMinutes,
  formatMoneyMinor,
  getEffectiveEventMinutes,
  reconcilePayroll,
} from '@/lib/reconcile';
import { hasEmploymentContextOverlap } from '@/lib/security';
import {
  createInitialEvidenceChain,
  INITIAL_ACTIVE_EVIDENCE_TASKS,
  INITIAL_CONTRACT,
  INITIAL_COST_LEDGER,
  INITIAL_EMPLOYMENT_CONTEXTS,
  INITIAL_GRANTS,
  INITIAL_LAW_PACKS,
  INITIAL_LOANS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYSLIP,
  INITIAL_RCN_MILESTONES,
  INITIAL_SALARY_OFFERS,
  INITIAL_SUPPORT_CASES,
  INITIAL_VERIFIED_CHANNELS,
  INITIAL_WORK_LOGS,
} from '@/lib/seed-data';
import type {
  ActiveEvidenceTask,
  AppNotification,
  AuthUser,
  ConsentGrant,
  CostLedgerItem,
  EmploymentContext,
  EvidenceItem,
  PayslipRecord,
  RcnMilestone,
  SupportCase,
  SupportedLang,
  WorkLogEvent,
} from '@/lib/types';

interface WorkerWorkspaceProps {
  user: AuthUser;
  authToken: string | null;
  lang: SupportedLang;
  onLangChange: (lang: SupportedLang) => void;
  onOpenMobilePreview: () => void;
  onSwitchWorkspace: () => void;
  onLogout: () => void;
  onNotify: (text: string, tone?: 'ok' | 'warn' | 'danger' | 'info') => void;
}

export function WorkerWorkspace({
  user,
  authToken,
  lang,
  onLangChange,
  onOpenMobilePreview,
  onSwitchWorkspace,
  onLogout,
  onNotify,
}: WorkerWorkspaceProps) {
  const { t, countryLabel } = useI18n();
  const [activeScreen, setActiveScreen] = useState('overview');
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    INITIAL_NOTIFICATIONS.filter((n) => n.role === 'worker')
  );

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

  // Z0 Local-First Data State (stored locally on device, never silently uploaded)
  const [contract] = useState(INITIAL_CONTRACT);
  const [showAddendumDiff, setShowAddendumDiff] = useState(true);
  const [workLogs, setWorkLogs] = useState<WorkLogEvent[]>(INITIAL_WORK_LOGS);
  const [payslip, setPayslip] = useState<PayslipRecord>(INITIAL_PAYSLIP);
  const [contexts, setContexts] = useState<EmploymentContext[]>(INITIAL_EMPLOYMENT_CONTEXTS);
  const [evidenceChain, setEvidenceChain] = useState<EvidenceItem[]>(() =>
    createInitialEvidenceChain()
  );
  const [activeTasks, setActiveTasks] = useState<ActiveEvidenceTask[]>(
    INITIAL_ACTIVE_EVIDENCE_TASKS
  );
  const [rcnMilestones, setRcnMilestones] = useState<RcnMilestone[]>(INITIAL_RCN_MILESTONES);
  const [costLedger, setCostLedger] = useState<CostLedgerItem[]>(INITIAL_COST_LEDGER);
  const [grants, setGrants] = useState<ConsentGrant[]>(INITIAL_GRANTS);
  const [supportCases, setSupportCases] = useState<SupportCase[]>(INITIAL_SUPPORT_CASES);

  // Hydrate Z0 evidence chain from localStorage safely after mount
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem('mg_z0_evidence_v1');
        if (saved) {
          const parsed = JSON.parse(saved) as EvidenceItem[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setEvidenceChain(parsed);
          }
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const persistEvidenceChain = (next: EvidenceItem[]) => {
    setEvidenceChain(next);
    try {
      window.localStorage.setItem('mg_z0_evidence_v1', JSON.stringify(next));
    } catch {
      // Ignore quota issues
    }
  };

  // Sync grants & support cases when signed in with Bearer token
  useEffect(() => {
    if (!authToken) return;
    fetch('/api/grants', { headers: { Authorization: `Bearer ${authToken}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.grants) setGrants(data.grants);
      })
      .catch(() => {});

    fetch('/api/cases', { headers: { Authorization: `Bearer ${authToken}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.cases) setSupportCases(data.cases);
      })
      .catch(() => {});
  }, [authToken]);

  // Modals & inline forms
  const [guardProofOpen, setGuardProofOpen] = useState(false);
  const [addShiftOpen, setAddShiftOpen] = useState(false);
  const [newShiftDate, setNewShiftDate] = useState('2026-11-28');
  const [newShiftStart, setNewShiftStart] = useState('22:00');
  const [newShiftEnd, setNewShiftEnd] = useState('06:00');
  const [newShiftBreak, setNewShiftBreak] = useState(30);
  const [newShiftType, setNewShiftType] = useState<WorkLogEvent['shiftType']>('night');

  const [correctionTarget, setCorrectionTarget] = useState<WorkLogEvent | null>(null);
  const [correctionHours, setCorrectionHours] = useState('8');
  const [correctionReason, setCorrectionReason] = useState('');

  const [newCtxCountry, setNewCtxCountry] = useState('TW');
  const [newCtxRegion, setNewCtxRegion] = useState('New Taipei');
  const [newCtxIndustry, setNewCtxIndustry] = useState('Electronics');
  const [newCtxStart, setNewCtxStart] = useState('2026-06-01');
  const [ctxOverlapWarning, setCtxOverlapWarning] = useState(false);

  const activeLawPack = useMemo(
    () =>
      INITIAL_LAW_PACKS.find(
        (p) => p.countryCode === contract.countryCode && p.status === 'approved'
      ) ?? null,
    [contract.countryCode]
  );

  const reconcileResult = useMemo(
    () =>
      reconcilePayroll({
        period: '2026-11',
        contract,
        workLogs,
        payslip,
        lawPack: activeLawPack,
      }),
    [contract, workLogs, payslip, activeLawPack]
  );

  const handleAddShift = (e: React.FormEvent) => {
    e.preventDefault();
    const calc = computeShiftMinutes(newShiftStart, newShiftEnd, newShiftBreak);
    if (!calc) {
      onNotify(t('wShiftModalDesc'), 'warn');
      return;
    }
    const hrsLabel = (calc.totalMinutes / 60).toFixed(1);
    const ev: WorkLogEvent = {
      id: `wl-${Date.now().toString(36)}`,
      period: '2026-11',
      date: newShiftDate,
      startTime: newShiftStart,
      endTime: newShiftEnd,
      breakMinutes: newShiftBreak,
      shiftType: newShiftType,
      locked: false,
      note: `${calc.overnight ? t('wShiftTypeNight') : t('wShiftTypeReg')} (${hrsLabel}h)`,
      corrections: [],
    };
    setWorkLogs((prev) => [...prev, ev]);
    setAddShiftOpen(false);
    onNotify(`${newShiftStart}–${newShiftEnd} (${t('wWorklogHoursUnit', { hours: hrsLabel })})`, 'ok');
  };

  const handleAppendCorrection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctionTarget || !correctionReason.trim()) {
      onNotify(t('wCorrReasonLabel'), 'warn');
      return;
    }
    const hrs = Number(correctionHours);
    if (!Number.isFinite(hrs) || hrs < 0) return;
    const prevMins = getEffectiveEventMinutes(correctionTarget);
    const newMins = Math.round(hrs * 60);
    setWorkLogs((prev) =>
      prev.map((w) =>
        w.id === correctionTarget.id
          ? {
              ...w,
              corrections: [
                ...w.corrections,
                {
                  id: `wlc-${Date.now().toString(36)}`,
                  createdAt: new Date().toISOString(),
                  previousMinutes: prevMins,
                  newMinutes: newMins,
                  reason: correctionReason.trim(),
                },
              ],
            }
          : w
      )
    );
    setCorrectionTarget(null);
    setCorrectionReason('');
    onNotify(t('wCorrSaveBtn'), 'ok');
  };

  const handleAddContext = (e: React.FormEvent) => {
    e.preventDefault();
    const overlap = hasEmploymentContextOverlap(contexts, {
      countryCode: newCtxCountry,
      startDate: newCtxStart,
      endDate: null,
    });
    setCtxOverlapWarning(overlap);
    const nextCtx: EmploymentContext = {
      id: `ctx-${Date.now().toString(36)}`,
      countryCode: newCtxCountry,
      countryName: countryLabel(newCtxCountry),
      region: newCtxRegion.trim() || '—',
      industry: newCtxIndustry.trim() || '—',
      startDate: newCtxStart,
      endDate: null,
      status: overlap ? 'overlap_warning' : 'active',
    };
    setContexts((prev) => [nextCtx, ...prev]);
    onNotify(overlap ? t('wCtxOverlapWarn') : t('wCtxSaveBtn'), overlap ? 'warn' : 'ok');
  };

  const regHours = (reconcileResult.hoursSummary.regularMinutes / 60).toFixed(1);
  const otHours = (
    (reconcileResult.hoursSummary.overtimeMinutes +
      reconcileResult.hoursSummary.nightMinutes +
      reconcileResult.hoursSummary.holidayMinutes) /
    60
  ).toFixed(1);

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
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
      }
      onOpenMobilePreview={onOpenMobilePreview}
      onSwitchWorkspace={onSwitchWorkspace}
      onLogout={onLogout}
    >
      {/* === OVERVIEW === */}
      {activeScreen === 'overview' && (
        <div className="space-y-6">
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
                {formatMoneyMinor(reconcileResult.shortfallMinor, reconcileResult.currency)}
              </p>
              <div className="relative z-10 flex items-end justify-between gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setActiveScreen('payguard')}
                  className="text-xs font-semibold text-[#F3C6D3] hover:underline text-left"
                >
                  {t('wKpiOpenPayguard')}
                </button>
                <SparklineChart variant={0} stroke="#F3C6D3" />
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
                {formatMoneyMinor(reconcileResult.expectedTotalMinor, reconcileResult.currency)}
              </p>
              <div className="flex items-end justify-between gap-2 mt-2">
                <p className="text-xs text-[#6B7794] truncate">
                  {t('wKpiReceived', {
                    amount: formatMoneyMinor(reconcileResult.actualPaidMinor, reconcileResult.currency),
                  })}
                </p>
                <SparklineChart variant={1} stroke="#5B84BF" />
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
                {t('wKpiVaultItems', { count: evidenceChain.length })}
              </p>
              <div className="flex items-end justify-between gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setActiveScreen('evidence')}
                  className="text-xs font-semibold text-[#25775C] hover:underline text-left"
                >
                  {t('wKpiChainValid')}
                </button>
                <SparklineChart variant={3} stroke="#5DBB9C" />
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
                <SparklineChart variant={2} stroke="#D98BA6" />
              </div>
            </div>
          </div>

          {/* Ratio bar & Quick next actions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-5">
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
              <RatioSplitBar
                segments={[
                  {
                    label: t('wSegReceived'),
                    pct: 85,
                    color: '#5B84BF',
                    amountText: formatMoneyMinor(reconcileResult.actualPaidMinor, 'VND'),
                  },
                  {
                    label: t('wSegOtDiff'),
                    pct: 11,
                    color: '#D98BA6',
                    amountText: '900.000 ₫',
                  },
                  {
                    label: t('wSegHousingOver'),
                    pct: 4,
                    color: '#E7B24C',
                    amountText: '340.000 ₫',
                  },
                ]}
              />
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

            <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
              <h2 className="font-display text-lg font-bold">{t('wTodoTitle')}</h2>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#2B3656]">{t('wTodo1Title')}</p>
                    <p className="text-xs text-[#6B7794]">{t('wTodo1Sub')}</p>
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
                    <p className="font-semibold text-[#2B3656]">{t('wTodo2Title')}</p>
                    <p className="text-xs text-[#6B7794]">{t('wTodo2Sub')}</p>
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
                    <p className="font-semibold text-[#2B3656]">{t('wTodo3Title')}</p>
                    <p className="text-xs text-[#6B7794]">{t('wTodo3Sub')}</p>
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
        </div>
      )}

      {/* === CONTRACT DNA & ADDENDUM DIFF === */}
      {activeScreen === 'contract' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#5B84BF]">{contract.version}</p>
              <h2 className="font-display text-xl font-bold mt-0.5">{contract.title}</h2>
              <p className="text-xs text-[#6B7794] mt-1">
                {t('wContractEmployer', {
                  employer: contract.employerAlias,
                  rate: formatMoneyMinor(contract.baseHourlyMinor, contract.currency),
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
            {contract.clauses.map((cl) => (
              <div
                key={cl.id}
                className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-[#2B3656]">{cl.title}</h3>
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
                    showAddendumDiff ? 'md:grid-cols-2' : ''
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
        </div>
      )}

      {/* === WORK LOG (OVERNIGHT SHIFTS + LOCK + APPEND-ONLY CORRECTIONS) === */}
      {activeScreen === 'worklog' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

          <div className="bg-white rounded-3xl border border-[#E2E8F4] divide-y divide-[#E2E8F4] mg-card-shadow">
            {workLogs.map((ev) => {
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
                        {ev.startTime} → {ev.endTime} ({t('wWorklogBreak', { mins: ev.breakMinutes })})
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
                        onClick={() => {
                          setWorkLogs((prev) =>
                            prev.map((w) => (w.id === ev.id ? { ...w, locked: true } : w))
                          );
                          onNotify(t('statusLocked'), 'ok');
                        }}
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
                    onChange={(e) => setNewShiftType(e.target.value as WorkLogEvent['shiftType'])}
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

      {/* === PAYGUARD AI (4-SOURCE RECONCILE + GUARDPROOF) === */}
      {activeScreen === 'payguard' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
                  setPayslip((prev) => ({
                    ...prev,
                    actualPaidMinor: prev.actualPaidMinor === null ? 7180000 : null,
                  }))
                }
                className="px-3.5 py-2.5 rounded-2xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE] transition"
              >
                {payslip.actualPaidMinor === null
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

          {/* 4-Source Line Table */}
          <div className="bg-white rounded-3xl border border-[#E2E8F4] mg-card-shadow overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F4] text-xs text-[#6B7794]">
                  <th className="py-3.5 px-5 font-semibold">{t('wPayColItem')}</th>
                  <th className="py-3.5 px-4 font-semibold text-right">{t('wPayColExpected')}</th>
                  <th className="py-3.5 px-4 font-semibold text-right">{t('wPayColPayslip')}</th>
                  <th className="py-3.5 px-4 font-semibold text-right">{t('wPayColDelta')}</th>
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
                        <p className="text-[11px] text-[#6B7794] mt-1">{line.ruleCitation}</p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Bilingual HR Inquiry Draft Card */}
          <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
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

          <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
            <h2 className="font-display text-xl font-bold">{t('wCtxHistoryTitle')}</h2>
            <div className="divide-y divide-[#E2E8F4]">
              {contexts.map((ctx) => (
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
          </div>

          <form
            onSubmit={handleAddContext}
            className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4"
          >
            <h3 className="font-display text-base font-bold">{t('wCtxAddTitle')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <select
                aria-label={t('authCountryLabel')}
                value={newCtxCountry}
                onChange={(e) => setNewCtxCountry(e.target.value)}
                className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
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
                className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              />
              <input
                type="text"
                aria-label={t('wCtxIndustryPh')}
                value={newCtxIndustry}
                onChange={(e) => setNewCtxIndustry(e.target.value)}
                placeholder={t('wCtxIndustryPh')}
                className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              />
              <input
                type="date"
                aria-label={t('wShiftDate')}
                value={newCtxStart}
                onChange={(e) => setNewCtxStart(e.target.value)}
                className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-95 transition"
            >
              {t('wCtxSaveBtn')}
            </button>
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
          lawPacks={INITIAL_LAW_PACKS}
          reconcileResult={reconcileResult}
          activeTasks={activeTasks}
          onUpdateTaskStatus={(id, status) =>
            setActiveTasks((prev) => prev.map((tk) => (tk.id === id ? { ...tk, status } : tk)))
          }
          rcnMilestones={rcnMilestones}
          onUpdateRcnDay={(id, dayOffset) =>
            setRcnMilestones((prev) =>
              prev.map((m) => (m.id === id ? { ...m, dayOffset } : m))
            )
          }
          onSealDocumentToVault={(doc) => {
            const updated = appendEvidenceItem(evidenceChain, {
              id: `ev-doc-${Date.now()}`,
              title: doc.name,
              category: 'contract',
              capturedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
              summary: `${doc.mimeType} · ${doc.sha256.slice(0, 26)}…`,
              payload: `ephemeral_ocr_seal|${doc.mimeType}|${doc.sha256}`,
            });
            persistEvidenceChain(updated);
            onNotify(t('wAgentSealDocDone'), 'ok');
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
          evidenceChain={evidenceChain}
          onChangeEvidenceChain={persistEvidenceChain}
          grants={grants}
          onGrantsChanged={setGrants}
          supportCases={supportCases}
          onCasesChanged={setSupportCases}
          offers={INITIAL_SALARY_OFFERS}
          costLedger={costLedger}
          onAddCostItem={(item) => setCostLedger((prev) => [item, ...prev])}
          loans={INITIAL_LOANS}
          channels={INITIAL_VERIFIED_CHANNELS}
          reconcileResult={reconcileResult}
          onNotify={onNotify}
        />
      )}

      {/* GuardProof "Why?" Modal */}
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
                tone={chk.passed === true ? 'ok' : chk.passed === false ? 'danger' : 'warn'}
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
    </AppShell>
  );
}
