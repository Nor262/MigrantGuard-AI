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
