'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Briefcase,
  Calculator,
  CalendarClock,
  CheckCircle2,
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
import { RatioSplitBar } from '@/components/ui/Charts';
import { Modal } from '@/components/ui/Modal';
import { StatusLabel } from '@/components/ui/StatusBadge';
import { AppShell, type NavGroupDef } from '@/components/workspace/AppShell';
import { WorkerEvidenceAndFinance } from '@/components/workspace/WorkerEvidenceAndFinance';
import { WorkerLegalAndAgent } from '@/components/workspace/WorkerLegalAndAgent';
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

const WORKER_NAV_GROUPS: NavGroupDef[] = [
  {
    id: 'journey',
    title: 'Hành trình & Lương',
    items: [
      { id: 'overview', label: 'Tổng quan', icon: Home },
      { id: 'contract', label: 'Hồ sơ hợp đồng', icon: FileSearch },
      { id: 'worklog', label: 'Nhật ký giờ làm', icon: Clock },
      { id: 'payguard', label: 'Kiểm tra lương', icon: Wallet },
      { id: 'contexts', label: 'Bối cảnh việc làm', icon: Briefcase },
    ],
  },
  {
    id: 'legal',
    title: 'Quyền lợi & Pháp lý',
    items: [
      { id: 'legal', label: 'La bàn pháp lý', icon: Scale },
      { id: 'agent', label: 'Trợ lý quyền lợi', icon: Bot },
      { id: 'err', label: 'Dựng lại quyền lợi', icon: Compass },
      { id: 'rcn', label: 'Hoa tiêu quyền lợi', icon: CalendarClock },
    ],
  },
  {
    id: 'finance',
    title: 'Tài chính',
    items: [
      { id: 'salary_twin', label: 'Mô phỏng thu nhập', icon: Calculator },
      { id: 'costs', label: 'Sổ chi phí', icon: Coins },
      { id: 'loans', label: 'Nợ và gia đình', icon: Users },
    ],
  },
  {
    id: 'evidence',
    title: 'Bằng chứng & Riêng tư',
    items: [
      { id: 'evidence', label: 'Kho bằng chứng', icon: FolderLock },
      { id: 'radar', label: 'Ra-đa lương', icon: Radio },
      { id: 'my_cases', label: 'Ca hỗ trợ của tôi', icon: MessageSquare },
      { id: 'channels', label: 'Kênh hỗ trợ', icon: HeartHandshake },
      { id: 'settings', label: 'Cài đặt & Bảo mật', icon: Settings },
    ],
  },
];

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
  const [activeScreen, setActiveScreen] = useState('overview');
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    INITIAL_NOTIFICATIONS.filter((n) => n.role === 'worker')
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
  const [newCtxRegion, setNewCtxRegion] = useState('Tân Bắc');
  const [newCtxIndustry, setNewCtxIndustry] = useState('Linh kiện điện tử');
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
      onNotify('Giờ vào/ra không đúng định dạng HH:mm.', 'warn');
      return;
    }
    const ev: WorkLogEvent = {
      id: `wl-${Date.now().toString(36)}`,
      period: '2026-11',
      date: newShiftDate,
      startTime: newShiftStart,
      endTime: newShiftEnd,
      breakMinutes: newShiftBreak,
      shiftType: newShiftType,
      locked: false,
      note: calc.overnight
        ? `Ca đêm xuyên nửa đêm (${(calc.totalMinutes / 60).toFixed(1)}h)`
        : `Ca làm (${(calc.totalMinutes / 60).toFixed(1)}h)`,
      corrections: [],
    };
    setWorkLogs((prev) => [...prev, ev]);
    setAddShiftOpen(false);
    onNotify(
      `Đã ghi ca ${newShiftStart}–${newShiftEnd} (${(calc.totalMinutes / 60).toFixed(1)} giờ) vào nhật ký cục bộ.`,
      'ok'
    );
  };

  const handleAppendCorrection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctionTarget || !correctionReason.trim()) {
      onNotify('Nhập lý do đính chính bổ sung sau khi đã khóa sổ.', 'warn');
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
    onNotify('Đã thêm bản ghi đính chính (giữ nguyên dữ liệu gốc đã khóa).', 'ok');
  };

  const handleAddContext = (e: React.FormEvent) => {
    e.preventDefault();
    const overlap = hasEmploymentContextOverlap(contexts, {
      countryCode: newCtxCountry,
      startDate: newCtxStart,
      endDate: null,
    });
    setCtxOverlapWarning(overlap);
    const nameMap: Record<string, string> = {
      TW: 'Đài Loan',
      KR: 'Hàn Quốc',
      MY: 'Malaysia',
      JP: 'Nhật Bản',
      SG: 'Singapore',
    };
    const nextCtx: EmploymentContext = {
      id: `ctx-${Date.now().toString(36)}`,
      countryCode: newCtxCountry,
      countryName: nameMap[newCtxCountry] ?? newCtxCountry,
      region: newCtxRegion.trim() || 'Chưa ghi rõ',
      industry: newCtxIndustry.trim() || 'Sản xuất',
      startDate: newCtxStart,
      endDate: null,
      status: overlap ? 'overlap_warning' : 'active',
    };
    setContexts((prev) => [nextCtx, ...prev]);
    onNotify(
      overlap
        ? 'Cảnh báo: Hai bối cảnh việc làm trùng thời gian ở cùng một quốc gia (DEC-03).'
        : 'Đã lưu bối cảnh việc làm mới.',
      overlap ? 'warn' : 'ok'
    );
  };

  return (
    <AppShell
      user={user}
      isLocalOnly={!authToken}
      lang={lang}
      onLangChange={onLangChange}
      navGroups={WORKER_NAV_GROUPS}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="rounded-3xl bg-gradient-to-br from-[#2B3656] via-[#343F5C] to-[#46567F] mg-guilloche text-white p-6 shadow-md space-y-2">
              <p className="text-xs text-[#99BEE0] font-semibold">Chênh lệch kỳ lương 11/2026</p>
              <p className="font-display text-3xl font-extrabold tabular-nums">
                {formatMoneyMinor(reconcileResult.shortfallMinor, reconcileResult.currency)}
              </p>
              <button
                type="button"
                onClick={() => setActiveScreen('payguard')}
                className="text-xs font-semibold text-[#E8BCC8] hover:underline"
              >
                Mở đối chiếu 4 nguồn →
              </button>
            </div>

            <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-2">
              <p className="text-xs text-[#6B7794] font-semibold">Phải trả dự tính (4 nguồn)</p>
              <p className="font-display text-2xl font-extrabold text-[#2B3656] tabular-nums">
                {formatMoneyMinor(reconcileResult.expectedTotalMinor, reconcileResult.currency)}
              </p>
              <p className="text-xs text-[#46567F]">
                Đã nhận: {formatMoneyMinor(reconcileResult.actualPaidMinor, reconcileResult.currency)}
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-2">
              <p className="text-xs text-[#6B7794] font-semibold">Kho bằng chứng cục bộ</p>
              <p className="font-display text-2xl font-extrabold text-[#2B3656] tabular-nums">
                {evidenceChain.length} mục
              </p>
              <button
                type="button"
                onClick={() => setActiveScreen('evidence')}
                className="text-xs font-semibold text-[#25775C] hover:underline"
              >
                Chuỗi SHA-256 hợp lệ →
              </button>
            </div>

            <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-2">
              <p className="text-xs text-[#6B7794] font-semibold">Quyền chia sẻ đang mở</p>
              <p className="font-display text-2xl font-extrabold text-[#2B3656] tabular-nums">
                {grants.filter((g) => g.status === 'active').length} quyền
              </p>
              <p className="text-xs text-[#6B7794]">Hạn mặc định 14 ngày · Thu hồi ngay</p>
            </div>
          </div>

          {/* Ratio bar & Quick next actions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold">
                  Cơ cấu đối chiếu lương tháng 11/2026
                </h2>
                <button
                  type="button"
                  onClick={() => setGuardProofOpen(true)}
                  className="text-xs font-semibold text-[#5B84BF] hover:underline inline-flex items-center gap-1"
                >
                  <HelpCircle size={14} />
                  <span>Vì sao lệch?</span>
                </button>
              </div>
              <RatioSplitBar
                segments={[
                  {
                    label: 'Thực nhận',
                    pct: 85,
                    color: '#5B84BF',
                    amountText: formatMoneyMinor(reconcileResult.actualPaidMinor, 'VND'),
                  },
                  {
                    label: 'Chênh lệch tăng ca',
                    pct: 11,
                    color: '#D98BA6',
                    amountText: '900.000 ₫',
                  },
                  {
                    label: 'Khấu trừ vượt trần',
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
                  className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold"
                >
                  Xem bảng đối chiếu chi tiết
                </button>
                <button
                  type="button"
                  onClick={() => setActiveScreen('contract')}
                  className="px-4 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656]"
                >
                  So sánh phụ lục hợp đồng
                </button>
                <button
                  type="button"
                  onClick={() => setActiveScreen('agent')}
                  className="px-4 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656]"
                >
                  Hỏi Trợ lý quyền lợi
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
              <h2 className="font-display text-lg font-bold">Việc cần kiểm tra trước</h2>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#2B3656]">2 điều khoản phụ lục cần hỏi lại</p>
                    <p className="text-xs text-[#6B7794]">Hệ số tăng ca &amp; khấu trừ ký túc xá</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveScreen('contract')}
                    className="text-xs font-semibold text-[#5B84BF] shrink-0"
                  >
                    Xem
                  </button>
                </li>
                <li className="flex items-start justify-between gap-3 pt-3 border-t border-[#E2E8F4]">
                  <div>
                    <p className="font-semibold text-[#2B3656]">Mốc báo trước chuyển chủ đang sớm 4 ngày</p>
                    <p className="text-xs text-[#6B7794]">Kiểm tra phản ví dụ trong Hoa tiêu quyền lợi</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveScreen('rcn')}
                    className="text-xs font-semibold text-[#5B84BF] shrink-0"
                  >
                    Kiểm tra
                  </button>
                </li>
                <li className="flex items-start justify-between gap-3 pt-3 border-t border-[#E2E8F4]">
                  <div>
                    <p className="font-semibold text-[#2B3656]">Gói luật đang áp dụng: Đài Loan 2026.11</p>
                    <p className="text-xs text-[#6B7794]">Hiệu lực từ 01/01/2026 · Đã duyệt 2 người</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveScreen('legal')}
                    className="text-xs font-semibold text-[#5B84BF] shrink-0"
                  >
                    Tra cứu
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
            <div>
              <p className="text-xs font-semibold text-[#5B84BF]">{contract.version}</p>
              <h2 className="font-display text-xl font-bold mt-0.5">{contract.title}</h2>
              <p className="text-xs text-[#6B7794] mt-1">
                Đơn vị: {contract.employerAlias} · Đơn giá giờ chuẩn:{' '}
                {formatMoneyMinor(contract.baseHourlyMinor, contract.currency)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddendumDiff((v) => !v)}
              className="px-4 py-2.5 rounded-2xl bg-[#EFF4FE] border border-[#5B84BF] text-xs font-semibold text-[#2B3656] shrink-0"
            >
              {showAddendumDiff ? 'Ẩn so sánh Phụ lục 1' : 'So sánh với Phụ lục 1 trước khi ký'}
            </button>
          </div>

          <div className="space-y-3">
            {contract.clauses.map((cl) => (
              <div
                key={cl.id}
                className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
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
                        ? 'Đã đối chiếu'
                        : cl.status === 'insufficient_data'
                        ? 'Chưa đủ dữ liệu'
                        : 'Cần hỏi lại'
                    }
                  />
                </div>
                <div
                  className={`grid grid-cols-1 ${
                    showAddendumDiff ? 'md:grid-cols-2' : ''
                  } gap-3 text-sm`}
                >
                  <div className="rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] p-3.5">
                    <p className="text-[11px] font-bold text-[#6B7794] mb-1">Bản gốc đã ký</p>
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
                        Phụ lục 1 đề xuất ·{' '}
                        {cl.changeLabel === 'unfavorable'
                          ? 'Thay đổi bất lợi'
                          : cl.changeLabel === 'favorable'
                          ? 'Có lợi hơn'
                          : cl.changeLabel === 'unchanged'
                          ? 'Không đổi'
                          : 'Cần làm rõ'}
                      </p>
                      <p className="text-[#2B3656]">{cl.addendumText}</p>
                    </div>
                  )}
                </div>
                {cl.note && <p className="text-xs font-medium text-[#9A6A12]">Gợi ý: {cl.note}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* === WORK LOG (OVERNIGHT SHIFTS + LOCK + APPEND-ONLY CORRECTIONS) === */}
      {activeScreen === 'worklog' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold">
                Nhật ký giờ làm kỳ 2026-11 (Hỗ trợ ca đêm xuyên nửa đêm)
              </h2>
              <p className="text-sm text-[#6B7794] mt-1">
                Tổng hợp:{' '}
                <strong className="tabular-nums text-[#2B3656]">
                  {(reconcileResult.hoursSummary.regularMinutes / 60).toFixed(1)}h
                </strong>{' '}
                tiêu chuẩn ·{' '}
                <strong className="tabular-nums text-[#2B3656]">
                  {(
                    (reconcileResult.hoursSummary.overtimeMinutes +
                      reconcileResult.hoursSummary.nightMinutes +
                      reconcileResult.hoursSummary.holidayMinutes) /
                    60
                  ).toFixed(1)}
                  h
                </strong>{' '}
                tăng ca / ca đêm.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAddShiftOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-semibold shrink-0"
            >
              <Plus size={15} />
              <span>Ghi thêm ca làm</span>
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
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#2B3656]">{ev.date}</span>
                      <span className="text-[#6B7794]">
                        {ev.startTime} → {ev.endTime} (nghỉ {ev.breakMinutes}p)
                      </span>
                      <StatusLabel
                        tone={ev.locked ? 'info' : 'ok'}
                        icon={ev.locked ? 'lock' : 'clock'}
                        label={ev.locked ? 'Đã khóa sổ' : 'Đang mở'}
                      />
                    </div>
                    <p className="text-sm font-semibold text-[#2B3656]">{ev.note}</p>
                    {ev.corrections.length > 0 && (
                      <p className="text-xs text-[#6B7794]">
                        Đính chính gần nhất: {ev.corrections[ev.corrections.length - 1].reason}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <strong className="font-display text-lg text-[#2B3656] tabular-nums">
                      {(effMins / 60).toFixed(1)} giờ
                    </strong>
                    {ev.locked ? (
                      <button
                        type="button"
                        onClick={() => {
                          setCorrectionTarget(ev);
                          setCorrectionHours((effMins / 60).toFixed(1));
                        }}
                        className="px-3 py-1.5 rounded-xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE]"
                      >
                        Đính chính (không ghi đè)
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setWorkLogs((prev) =>
                            prev.map((w) => (w.id === ev.id ? { ...w, locked: true } : w))
                          );
                          onNotify('Đã khóa ca làm việc trong sổ kỳ này.', 'ok');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#EFF4FE] text-xs font-semibold text-[#2B3656] inline-flex items-center gap-1"
                      >
                        <Lock size={12} />
                        <span>Khóa ca</span>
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
            title="Ghi ca làm mới"
            description="Nếu giờ kết thúc nhỏ hơn giờ bắt đầu (ví dụ 22:00 → 06:00), hệ thống tự tính ca đêm xuyên nửa đêm."
          >
            <form onSubmit={handleAddShift} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="sh-date" className="text-xs font-semibold">Ngày</label>
                  <input
                    id="sh-date"
                    type="date"
                    value={newShiftDate}
                    onChange={(e) => setNewShiftDate(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="sh-type" className="text-xs font-semibold">Loại ca</label>
                  <select
                    id="sh-type"
                    value={newShiftType}
                    onChange={(e) => setNewShiftType(e.target.value as WorkLogEvent['shiftType'])}
                    className="w-full h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                  >
                    <option value="regular">Giờ tiêu chuẩn</option>
                    <option value="overtime">Tăng ca ngày thường</option>
                    <option value="night">Ca đêm (1.50×)</option>
                    <option value="holiday">Ngày lễ (2.00×)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label htmlFor="sh-start" className="text-xs font-semibold">Giờ vào</label>
                  <input
                    id="sh-start"
                    type="text"
                    value={newShiftStart}
                    onChange={(e) => setNewShiftStart(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="sh-end" className="text-xs font-semibold">Giờ ra</label>
                  <input
                    id="sh-end"
                    type="text"
                    value={newShiftEnd}
                    onChange={(e) => setNewShiftEnd(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="sh-brk" className="text-xs font-semibold">Nghỉ (phút)</label>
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
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold"
                >
                  Lưu ca làm
                </button>
              </div>
            </form>
          </Modal>

          {/* Post-lock Append-only Correction Modal */}
          <Modal
            open={Boolean(correctionTarget)}
            onClose={() => setCorrectionTarget(null)}
            title="Thêm bản ghi đính chính (Sau khi khóa)"
            description="Bản ghi cũ được giữ nguyên để đảm bảo minh bạch bằng chứng; giá trị đính chính mới được nối thêm."
          >
            <form onSubmit={handleAppendCorrection} className="space-y-4">
              <div className="space-y-1">
                <label htmlFor="cor-hrs" className="text-xs font-semibold">
                  Tổng số giờ thực tế đã làm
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
                  Lý do đính chính
                </label>
                <textarea
                  id="cor-rsn"
                  rows={2}
                  value={correctionReason}
                  onChange={(e) => setCorrectionReason(e.target.value)}
                  placeholder="Ví dụ: Tổ trưởng bổ sung xác nhận thêm 2 giờ tăng ca dây chuyền A"
                  className="w-full p-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCorrectionTarget(null)}
                  className="px-4 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold"
                >
                  Lưu bản đính chính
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
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-xl font-bold">
                  Đối chiếu bảng lương 4 nguồn · Kỳ {reconcileResult.period}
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
                      ? 'Khớp số liệu'
                      : reconcileResult.status === 'discrepancy'
                      ? 'Phát hiện chênh lệch'
                      : 'Chưa đủ dữ liệu'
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
                className="px-3.5 py-2.5 rounded-2xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE]"
              >
                {payslip.actualPaidMinor === null
                  ? 'Khôi phục số thực nhận'
                  : 'Thử thiếu số thực nhận (Logic 3 giá trị)'}
              </button>
              <button
                type="button"
                onClick={() => setGuardProofOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-95"
              >
                <ShieldCheck size={15} />
                <span>Mở giải trình GuardProof &ldquo;Vì sao?&rdquo;</span>
              </button>
            </div>
          </div>

          {/* 4-Source Line Table */}
          <div className="bg-white rounded-3xl border border-[#E2E8F4] mg-card-shadow overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F4] text-xs text-[#6B7794]">
                  <th className="py-3.5 px-5 font-semibold">Khoản mục</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Dự tính (HĐ + Giờ)</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Phiếu lương</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Chênh lệch</th>
                  <th className="py-3.5 px-5 font-semibold">Trạng thái &amp; Nguồn</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F4] text-sm">
                {reconcileResult.lines.map((line) => (
                  <tr key={line.key} className="hover:bg-[#F8FAFE]">
                    <td className="py-4 px-5">
                      <p className="font-semibold text-[#2B3656]">{line.label}</p>
                      <p className="text-xs text-[#6B7794] mt-0.5">{line.explanation}</p>
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums text-[#2B3656]">
                      {formatMoneyMinor(line.expectedMinor, reconcileResult.currency)}
                    </td>
                    <td className="py-4 px-4 text-right font-mono tabular-nums text-[#46567F]">
                      {formatMoneyMinor(line.payslipMinor, reconcileResult.currency)}
                    </td>
                    <td
                      className={`py-4 px-4 text-right font-mono font-bold tabular-nums ${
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
                            ? 'Khớp'
                            : line.status === 'discrepancy'
                            ? 'Lệch'
                            : 'Chưa đủ dữ liệu'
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
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold">
                Mẫu hỏi bộ phận Nhân sự lịch sự (Song ngữ)
              </h3>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `${reconcileResult.guardProof.bilingualDraftVi}\n\n---\n\n${reconcileResult.guardProof.bilingualDraftTarget}`
                  );
                  onNotify('Đã sao chép mẫu hỏi Nhân sự song ngữ.', 'ok');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE]"
              >
                <Copy size={14} />
                <span>Sao chép cả 2 bản</span>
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
              <span>
                Phát hiện hai bối cảnh việc làm trùng thời gian ở cùng một quốc gia — hãy kiểm tra
                lại ngày kết thúc của công việc cũ để áp dụng đúng gói luật.
              </span>
            </div>
          )}

          <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
            <h2 className="font-display text-xl font-bold">Lịch sử bối cảnh việc làm</h2>
            <div className="divide-y divide-[#E2E8F4]">
              {contexts.map((ctx) => (
                <div
                  key={ctx.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-semibold text-sm text-[#2B3656]">
                      {ctx.countryName} · {ctx.region} ({ctx.industry})
                    </p>
                    <p className="text-xs text-[#6B7794] font-mono">
                      {ctx.startDate} → {ctx.endDate ?? 'Hiện tại'}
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
                        ? 'Đang áp dụng'
                        : ctx.status === 'overlap_warning'
                        ? 'Trùng ngày'
                        : 'Đã kết thúc'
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
            <h3 className="font-display text-base font-bold">Thêm bối cảnh việc làm mới</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <select
                aria-label="Quốc gia bối cảnh mới"
                value={newCtxCountry}
                onChange={(e) => setNewCtxCountry(e.target.value)}
                className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              >
                <option value="TW">Đài Loan</option>
                <option value="KR">Hàn Quốc</option>
                <option value="MY">Malaysia</option>
                <option value="JP">Nhật Bản</option>
              </select>
              <input
                type="text"
                aria-label="Khu vực / thành phố"
                value={newCtxRegion}
                onChange={(e) => setNewCtxRegion(e.target.value)}
                placeholder="Vùng / Thành phố"
                className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              />
              <input
                type="text"
                aria-label="Ngành nghề"
                value={newCtxIndustry}
                onChange={(e) => setNewCtxIndustry(e.target.value)}
                placeholder="Ngành nghề"
                className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              />
              <input
                type="date"
                aria-label="Ngày bắt đầu"
                value={newCtxStart}
                onChange={(e) => setNewCtxStart(e.target.value)}
                className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-semibold"
            >
              Lưu bối cảnh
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
          lawPacks={INITIAL_LAW_PACKS}
          reconcileResult={reconcileResult}
          activeTasks={activeTasks}
          onUpdateTaskStatus={(id, status) =>
            setActiveTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)))
          }
          rcnMilestones={rcnMilestones}
          onUpdateRcnDay={(id, dayOffset) =>
            setRcnMilestones((prev) =>
              prev.map((m) => (m.id === id ? { ...m, dayOffset } : m))
            )
          }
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

      {/* GuardProof "Vì sao?" Modal */}
      <Modal
        open={guardProofOpen}
        onClose={() => setGuardProofOpen(false)}
        maxWidthClass="max-w-2xl"
        title='Giải trình kiểm chứng GuardProof ("Vì sao?")'
        description={`Mã dấu vết: ${reconcileResult.guardProof.traceHash} · Gói luật ${reconcileResult.guardProof.lawPackVersion} (hiệu lực từ ${reconcileResult.guardProof.lawEffectiveFrom})`}
      >
        <div className="space-y-3">
          {reconcileResult.guardProof.checks.map((chk) => (
            <div
              key={chk.id}
              className="p-3.5 rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] flex items-start justify-between gap-3"
            >
              <div>
                <p className="text-sm font-bold text-[#2B3656]">{chk.name}</p>
                <p className="text-xs text-[#6B7794] mt-0.5">{chk.detail}</p>
              </div>
              <StatusLabel
                tone={chk.passed === true ? 'ok' : chk.passed === false ? 'danger' : 'warn'}
                label={
                  chk.passed === true
                    ? 'Đạt'
                    : chk.passed === false
                    ? 'Cần kiểm tra'
                    : 'Chưa đủ dữ liệu'
                }
              />
            </div>
          ))}
        </div>
      </Modal>
    </AppShell>
  );
}
