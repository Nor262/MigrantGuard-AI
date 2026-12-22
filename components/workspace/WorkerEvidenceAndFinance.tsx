'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  Copy,
  FileCheck2,
  FolderLock,
  HeartHandshake,
  Lock,
  MessageSquare,
  PhoneCall,
  Plus,
  Radio,
  Send,
  Settings,
  Share2,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { HorizontalComparisonChart } from '@/components/ui/Charts';
import { Modal } from '@/components/ui/Modal';
import { StatusLabel } from '@/components/ui/StatusBadge';
import {
  appendEvidenceItem,
  buildSelectiveDisclosurePack,
  tombstoneEvidenceItem,
  verifyEvidenceChain,
} from '@/lib/evidence';
import { applyLocalDpNoise } from '@/lib/radar';
import { formatMoneyMinor } from '@/lib/reconcile';
import type {
  AuthUser,
  ConsentGrant,
  CostLedgerItem,
  EvidenceItem,
  LoanItem,
  RadarCell,
  ReconcileResult,
  SalaryOffer,
  SupportCase,
  VerifiedChannel,
} from '@/lib/types';

interface WorkerEvidenceAndFinanceProps {
  activeScreen:
    | 'evidence'
    | 'salary_twin'
    | 'costs'
    | 'loans'
    | 'radar'
    | 'my_cases'
    | 'channels'
    | 'settings';
  user: AuthUser;
  authToken: string | null;
  evidenceChain: EvidenceItem[];
  onChangeEvidenceChain: (next: EvidenceItem[]) => void;
  grants: ConsentGrant[];
  onGrantsChanged: (next: ConsentGrant[]) => void;
  supportCases: SupportCase[];
  onCasesChanged: (next: SupportCase[]) => void;
  offers: SalaryOffer[];
  costLedger: CostLedgerItem[];
  onAddCostItem: (item: CostLedgerItem) => void;
  loans: LoanItem[];
  channels: VerifiedChannel[];
  reconcileResult: ReconcileResult;
  onNotify: (text: string, tone?: 'ok' | 'warn' | 'danger' | 'info') => void;
}

export function WorkerEvidenceAndFinance({
  activeScreen,
  user,
  authToken,
  evidenceChain,
  onChangeEvidenceChain,
  grants,
  onGrantsChanged,
  supportCases,
  onCasesChanged,
  offers,
  costLedger,
  onAddCostItem,
  loans,
  channels,
  reconcileResult,
  onNotify,
}: WorkerEvidenceAndFinanceProps) {
  // Evidence modal states
  const [addEvOpen, setAddEvOpen] = useState(false);
  const [evTitle, setEvTitle] = useState('');
  const [evCategory, setEvCategory] = useState<EvidenceItem['category']>('payslip');
  const [evSummary, setEvSummary] = useState('');
  const [evPayload, setEvPayload] = useState('');
  const [tombstoneTarget, setTombstoneTarget] = useState<EvidenceItem | null>(null);

  // Z1 Consent Gateway Modal
  const [consentOpen, setConsentOpen] = useState(false);
  const [consentRecipientType, setConsentRecipientType] = useState<'specialist' | 'family'>('specialist');
  const [consentPurpose, setConsentPurpose] = useState(
    'Nhờ chuyên viên rà soát khoản lệch tăng ca và khấu trừ chỗ ở kỳ 11/2026'
  );
  const [consentDays, setConsentDays] = useState(14);
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [redactIdentity, setRedactIdentity] = useState(true);
  const [redactEmployer, setRedactEmployer] = useState(true);
  const [includePayrollDiff, setIncludePayrollDiff] = useState(true);
  const [includeEvidenceHashes, setIncludeEvidenceHashes] = useState(true);
  const [consentBusy, setConsentBusy] = useState(false);

  // Cost ledger add form
  const [costLabel, setCostLabel] = useState('');
  const [costAmount, setCostAmount] = useState('');
  const [costReceipt, setCostReceipt] = useState(true);

  // Wage Radar state
  const [radarCells, setRadarCells] = useState<RadarCell[]>([]);
  const [radarEpsilon, setRadarEpsilon] = useState(1.0);
  const [radarMaxEps, setRadarMaxEps] = useState(4.0);
  const [radarTargetCell, setRadarTargetCell] = useState('rc-tw-elec');
  const [radarMonthlyInput, setRadarMonthlyInput] = useState('24000000');
  const [radarShortfall, setRadarShortfall] = useState(true);
  const [radarBusy, setRadarBusy] = useState(false);

  // Worker case reply
  const [replyText, setReplyText] = useState('');

  const chainCheck = useMemo(() => verifyEvidenceChain(evidenceChain), [evidenceChain]);

  const selectivePack = useMemo(
    () =>
      buildSelectiveDisclosurePack([
        {
          key: 'identity',
          label: 'Họ tên & số hộ chiếu',
          value: `${user.displayName} · P-8812094`,
          redactedValue: '[Đã che — chỉ hiển thị biệt danh]',
          included: true,
          redacted: redactIdentity,
        },
        {
          key: 'employer',
          label: 'Tên nhà máy / chủ sử dụng',
          value: 'Công ty Linh kiện H.T (Đào Viên)',
          redactedValue: '[Đã che — chỉ ghi ngành điện tử · Đài Loan]',
          included: true,
          redacted: redactEmployer,
        },
        {
          key: 'payroll_diff',
          label: 'Kết quả đối chiếu lương 4 nguồn',
          value: `Phải trả ${formatMoneyMinor(reconcileResult.expectedTotalMinor, 'VND')} / Thực nhận ${formatMoneyMinor(reconcileResult.actualPaidMinor, 'VND')}`,
          redactedValue: '[Ẩn]',
          included: includePayrollDiff,
          redacted: false,
        },
        {
          key: 'evidence_hashes',
          label: 'Mã cam kết chuỗi bằng chứng SHA-256',
          value: `${evidenceChain.length} mục đã niêm phong (${chainCheck.valid ? 'Chuỗi hợp lệ' : 'Cảnh báo chuỗi'})`,
          redactedValue: '[Ẩn]',
          included: includeEvidenceHashes,
          redacted: false,
        },
      ]),
    [
      user.displayName,
      redactIdentity,
      redactEmployer,
      includePayrollDiff,
      includeEvidenceHashes,
      reconcileResult,
      evidenceChain.length,
      chainCheck.valid,
    ]
  );

  useEffect(() => {
    if (activeScreen !== 'radar') return;
    fetch('/api/radar', {
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
    })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.cells)) setRadarCells(data.cells);
        if (typeof data.userEpsilonUsed === 'number') setRadarEpsilon(data.userEpsilonUsed);
        if (typeof data.policy?.maxEpsilon === 'number') setRadarMaxEps(data.policy.maxEpsilon);
      })
      .catch(() => {});
  }, [activeScreen, authToken]);

  const handleSealEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim() || !evSummary.trim()) {
      onNotify('Nhập tên và mô tả nội dung bằng chứng cần niêm phong.', 'warn');
      return;
    }
    const next = appendEvidenceItem(evidenceChain, {
      id: `ev-${String(evidenceChain.length + 1).padStart(2, '0')}`,
      title: evTitle.trim(),
      category: evCategory,
      capturedAt: new Date().toISOString(),
      period: '2026-11',
      summary: evSummary.trim(),
      payload: evPayload.trim() || evSummary.trim(),
    });
    onChangeEvidenceChain(next);
    setEvTitle('');
    setEvSummary('');
    setEvPayload('');
    setAddEvOpen(false);
    onNotify('Đã niêm phong bằng chứng mới vào chuỗi SHA-256 trên thiết bị.', 'ok');
  };

  const handleConfirmTombstone = () => {
    if (!tombstoneTarget) return;
    const next = tombstoneEvidenceItem(evidenceChain, tombstoneTarget.id);
    onChangeEvidenceChain(next);
    setTombstoneTarget(null);
    onNotify('Đã xóa an toàn nội dung nhạy cảm (kiểu bia mộ) — chuỗi SHA-256 vẫn toàn vẹn.', 'ok');
  };

  const handleCreateConsentGrant = async () => {
    if (!consentConfirmed) {
      onNotify('Hãy đánh dấu xác nhận bạn đã xem trước các trường chia sẻ.', 'warn');
      return;
    }
    const scopeFields = selectivePack.fields
      .filter((f) => f.included && !f.redacted)
      .map((f) => f.label);
    const redactedFields = selectivePack.fields
      .filter((f) => f.included && f.redacted)
      .map((f) => f.label);

    const localFallbackGrant: ConsentGrant = {
      id: `gr-local-${Date.now().toString(36)}`,
      ownerId: user.id,
      ownerAlias: user.displayName,
      recipientType: consentRecipientType,
      recipientId: consentRecipientType === 'specialist' ? 'u-spec-khoa' : 'fam-hung',
      recipientName:
        consentRecipientType === 'specialist'
          ? 'Trần Minh Khoa · Tổ chức hỗ trợ lao động A'
          : 'Anh Hùng (Người thân · chỉ xem tài chính)',
      recipientFingerprint: 'fp:ed25519:4b8e:91f2:cc04:a71d',
      purpose: consentPurpose,
      scopeFields,
      redactedFields,
      casePackHash: selectivePack.casePackHash,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + consentDays * 86400000).toISOString(),
      status: 'active',
    };

    if (!authToken) {
      onGrantsChanged([localFallbackGrant, ...grants]);
      setConsentOpen(false);
      setConsentConfirmed(false);
      onNotify(`Đã lưu bản ghi quyền chia sẻ (${consentDays} ngày) trong kho cục bộ.`, 'ok');
      return;
    }

    setConsentBusy(true);
    try {
      const res = await fetch('/api/grants', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          explicitConsentConfirmed: true,
          recipientType: consentRecipientType,
          recipientId: localFallbackGrant.recipientId,
          recipientName: localFallbackGrant.recipientName,
          purpose: consentPurpose,
          expiryDays: consentDays,
          scopeFields,
          redactedFields,
          casePackHash: selectivePack.casePackHash,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error ?? 'Không tạo được quyền chia sẻ.', 'danger');
        return;
      }
      const createdGrant = data.grant as ConsentGrant;
      onGrantsChanged([createdGrant, ...grants]);

      // If sharing with specialist, also open a support case automatically
      if (consentRecipientType === 'specialist') {
        const cRes = await fetch('/api/cases', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            grantId: createdGrant.id,
            countryCode: user.countryCode,
            topic: consentPurpose.slice(0, 120),
            priority: 'high',
            sharedSummary: `${consentPurpose} · Mã gói kiểm chứng: ${selectivePack.casePackHash}`,
            sharedFields: selectivePack.fields
              .filter((f) => f.included)
              .map((f) => ({
                label: f.label,
                value: f.redacted ? f.redactedValue : f.value,
                commitmentHash: f.commitmentHash,
              })),
          }),
        });
        if (cRes.ok) {
          const cData = await cRes.json();
          onCasesChanged([cData.supportCase, ...supportCases]);
        }
      }

      setConsentOpen(false);
      setConsentConfirmed(false);
      onNotify(`Đã cấp quyền chia sẻ có hạn ${consentDays} ngày qua Cổng đồng ý.`, 'ok');
    } finally {
      setConsentBusy(false);
    }
  };

  const handleRevokeGrant = async (grantId: string) => {
    if (!authToken) {
      onGrantsChanged(
        grants.map((g) => (g.id === grantId ? { ...g, status: 'revoked' } : g))
      );
      onNotify('Đã thu hồi quyền chia sẻ ngay lập tức.', 'ok');
      return;
    }
    const res = await fetch('/api/grants', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ grantId, action: 'revoke' }),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error ?? 'Không thu hồi được quyền chia sẻ.', 'danger');
      return;
    }
    onGrantsChanged(grants.map((g) => (g.id === grantId ? data.grant : g)));
    onNotify('Đã thu hồi quyền chia sẻ — chuyên viên/người nhận mất quyền truy cập ngay lập tức.', 'ok');
  };

  const handleSubmitRadar = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = Number(radarMonthlyInput);
    if (!Number.isFinite(raw) || raw < 1000000) {
      onNotify('Nhập mức lương tháng hợp lệ trước khi thêm nhiễu cục bộ.', 'warn');
      return;
    }
    setRadarBusy(true);
    try {
      // Mode A Local Differential Privacy happens strictly ON-DEVICE before POST!
      const { noisyMonthlyMinor } = applyLocalDpNoise({
        trueMonthlyMinor: raw,
        epsilon: 0.5,
        sensitivityMinor: 1500000,
      });

      const res = await fetch('/api/radar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          mode: 'A',
          cellId: radarTargetCell,
          noisyMonthlyMinor,
          hadShortfall: radarShortfall,
          epsilonCost: 0.5,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error ?? 'Không gửi được báo cáo Ra-đa lương.', 'danger');
        return;
      }
      setRadarCells(data.cells);
      setRadarEpsilon(data.userEpsilonUsed);
      onNotify(
        `Đã thêm nhiễu cục bộ (Mode A) và gửi ẩn danh (${formatMoneyMinor(noisyMonthlyMinor, 'VND')}).`,
        'ok'
      );
    } finally {
      setRadarBusy(false);
    }
  };

  // === EVIDENCE VAULT & Z1 CONSENT GATEWAY ===
  if (activeScreen === 'evidence') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h2 className="font-display text-xl font-bold">
                Kho bằng chứng niêm phong SHA-256
              </h2>
              <StatusLabel
                tone={chainCheck.valid ? 'ok' : 'danger'}
                label={chainCheck.valid ? 'Chuỗi hợp lệ' : 'Phát hiện sai lệch'}
              />
            </div>
            <p className="text-sm text-[#6B7794]">{chainCheck.message}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setAddEvOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-95"
            >
              <Plus size={15} />
              <span>Niêm phong bằng chứng mới</span>
            </button>
            <button
              type="button"
              onClick={() => setConsentOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border border-[#5B84BF] bg-[#EFF4FE] text-[#2B3656] text-xs font-semibold hover:bg-[#D9EBFB]"
            >
              <Share2 size={15} />
              <span>Chia sẻ qua Cổng đồng ý (14 ngày)</span>
            </button>
          </div>
        </div>

        {/* Hash Chain List */}
        <div className="space-y-3">
          {evidenceChain.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7794]">
                  <span className="font-mono font-bold text-[#5B84BF]">
                    #{item.index + 1} · {item.id}
                  </span>
                  <span>·</span>
                  <span>{item.capturedAt.slice(0, 10)}</span>
                  <span>·</span>
                  <StatusLabel
                    tone={item.status === 'sealed' ? 'ok' : 'neutral'}
                    icon={item.status === 'sealed' ? 'lock' : 'check'}
                    label={item.status === 'sealed' ? 'Đã niêm phong' : 'Bia mộ (đã xóa nội dung)'}
                  />
                </div>
                <h3 className="font-display text-base font-bold text-[#2B3656]">{item.title}</h3>
                <p className="text-sm text-[#46567F]">{item.summary}</p>
                <p className="font-mono text-[11px] text-[#6B7794] truncate">
                  SHA-256: {item.hash.slice(0, 28)}… · Prev: {item.prevHash.slice(0, 12)}…
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(item.hash);
                    onNotify('Đã sao chép mã băm SHA-256.', 'info');
                  }}
                  className="px-3 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE] inline-flex items-center gap-1"
                >
                  <Copy size={13} />
                  <span>Mã băm</span>
                </button>
                {item.status === 'sealed' && (
                  <button
                    type="button"
                    onClick={() => setTombstoneTarget(item)}
                    className="px-3 py-2 rounded-xl border border-[#E8BCC8] bg-[#FDECEF] text-xs font-semibold text-[#9B2C3F] hover:opacity-90 inline-flex items-center gap-1"
                  >
                    <Trash2 size={13} />
                    <span>Xóa kiểu bia mộ</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Outbound Share Log (Active & Revoked Grants) */}
        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
          <div>
            <h3 className="font-display text-lg font-bold">
              Nhật ký chia sẻ ra ngoài (Cổng đồng ý)
            </h3>
            <p className="text-xs text-[#6B7794] mt-0.5">
              Theo dõi mọi quyền đang mở, hạn mặc định 14 ngày và thu hồi ngay lập tức khi xong việc.
            </p>
          </div>
          <div className="divide-y divide-[#E2E8F4]">
            {grants.map((g) => (
              <div
                key={g.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-[#2B3656]">{g.recipientName}</span>
                    <StatusLabel
                      tone={g.status === 'active' ? 'ok' : 'danger'}
                      label={g.status === 'active' ? 'Đang hiệu lực' : 'Đã thu hồi'}
                    />
                  </div>
                  <p className="text-xs text-[#46567F]">{g.purpose}</p>
                  <p className="text-[11px] font-mono text-[#6B7794]">
                    Dấu vân tay nhận: {g.recipientFingerprint} · Hết hạn: {g.expiresAt.slice(0, 10)} · Đã che:{' '}
                    {g.redactedFields.join(', ')}
                  </p>
                </div>
                {g.status === 'active' && (
                  <button
                    type="button"
                    onClick={() => handleRevokeGrant(g.id)}
                    className="px-4 py-2 rounded-xl bg-[#FDECEF] border border-[#E8BCC8] text-[#9B2C3F] text-xs font-semibold hover:opacity-90 whitespace-nowrap shrink-0"
                  >
                    Thu hồi quyền ngay
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Add Evidence Modal */}
        <Modal
          open={addEvOpen}
          onClose={() => setAddEvOpen(false)}
          title="Niêm phong bằng chứng mới (SHA-256)"
          description="Bằng chứng được gắn mã băm nối tiếp vào chuỗi trên thiết bị của bạn và chưa rời khỏi máy."
        >
          <form id="seal-ev-form" onSubmit={handleSealEvidence} className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="ev-title" className="text-xs font-semibold text-[#343F5C]">
                Tên tài liệu / bằng chứng
              </label>
              <input
                id="ev-title"
                type="text"
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                placeholder="Ví dụ: Ảnh bảng chấm công tháng 11 có dấu quản đốc"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="ev-cat" className="text-xs font-semibold text-[#343F5C]">
                Phân loại
              </label>
              <select
                id="ev-cat"
                value={evCategory}
                onChange={(e) => setEvCategory(e.target.value as EvidenceItem['category'])}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              >
                <option value="payslip">Phiếu lương</option>
                <option value="timesheet">Bảng chấm công</option>
                <option value="contract">Hợp đồng / Phụ lục</option>
                <option value="transfer">Sao kê chuyển khoản</option>
                <option value="message">Tin nhắn giao việc / tăng ca</option>
                <option value="correction">Đính chính bổ sung</option>
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="ev-sum" className="text-xs font-semibold text-[#343F5C]">
                Tóm tắt nội dung chính
              </label>
              <textarea
                id="ev-sum"
                rows={2}
                value={evSummary}
                onChange={(e) => setEvSummary(e.target.value)}
                placeholder="Ghi rõ số tiền, số giờ hoặc nội dung cần bảo toàn..."
                className="w-full p-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="ev-pay" className="text-xs font-semibold text-[#343F5C]">
                Ghi chú dữ liệu gốc (tùy chọn)
              </label>
              <input
                id="ev-pay"
                type="text"
                value={evPayload}
                onChange={(e) => setEvPayload(e.target.value)}
                placeholder="Ví dụ: shift_18_11=8h;signed_by=supervisor"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddEvOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-[#D5DDEE] text-xs font-semibold"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#2B3656] text-white text-xs font-semibold"
              >
                Niêm phong ngay
              </button>
            </div>
          </form>
        </Modal>

        {/* Tombstone Confirm Modal */}
        <Modal
          open={Boolean(tombstoneTarget)}
          onClose={() => setTombstoneTarget(null)}
          tone="danger"
          title="Xóa nội dung bằng chứng kiểu bia mộ?"
          description="Nội dung gốc sẽ bị xóa sạch trên máy để bảo vệ an toàn cho bạn, nhưng dấu niêm phong SHA-256 vẫn giữ nguyên để không làm hỏng chuỗi các bằng chứng sau đó."
          footer={
            <>
              <button
                type="button"
                onClick={() => setTombstoneTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmTombstone}
                className="px-4 py-2 rounded-xl bg-[#9B2C3F] text-white text-xs font-semibold"
              >
                Xóa nội dung &amp; giữ chuỗi
              </button>
            </>
          }
        >
          <p className="text-sm text-[#343F5C]">
            Mục đang chọn: <strong>{tombstoneTarget?.title}</strong>
          </p>
        </Modal>

        {/* Z1 Consent Gateway Modal */}
        <Modal
          open={consentOpen}
          onClose={() => setConsentOpen(false)}
          maxWidthClass="max-w-2xl"
          title="Cổng đồng ý chia sẻ có chọn lọc"
          description="Kiểm tra kỹ mục nào được che và mục nào được gửi trước khi tạo gói bằng chứng có hạn."
          footer={
            <>
              <button
                type="button"
                onClick={() => setConsentOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-[#D5DDEE] text-xs font-semibold"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={consentBusy}
                onClick={handleCreateConsentGrant}
                className="px-5 py-2.5 rounded-xl bg-[#2B3656] text-white text-xs font-semibold disabled:opacity-50"
              >
                {consentBusy ? 'Đang tạo quyền...' : `Xác nhận chia sẻ (${consentDays} ngày)`}
              </button>
            </>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="cg-rec" className="text-xs font-semibold text-[#343F5C]">
                Người nhận
              </label>
              <select
                id="cg-rec"
                value={consentRecipientType}
                onChange={(e) =>
                  setConsentRecipientType(e.target.value as 'specialist' | 'family')
                }
                className="w-full h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-xs font-semibold"
              >
                <option value="specialist">Trần Minh Khoa · Chuyên viên Tổ chức A</option>
                <option value="family">Anh Hùng · Người thân (chỉ xem tài chính)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="cg-days" className="text-xs font-semibold text-[#343F5C]">
                Thời hạn chia sẻ (mặc định 14 ngày)
              </label>
              <input
                id="cg-days"
                type="number"
                min={1}
                max={30}
                value={consentDays}
                onChange={(e) => setConsentDays(Math.max(1, Math.min(30, Number(e.target.value) || 14)))}
                className="w-full h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="cg-purpose" className="text-xs font-semibold text-[#343F5C]">
              Mục đích chia sẻ
            </label>
            <input
              id="cg-purpose"
              type="text"
              value={consentPurpose}
              onChange={(e) => setConsentPurpose(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-bold text-[#2B3656]">Chọn mức che thông tin:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8FAFE] border border-[#E2E8F4]">
                <input
                  type="checkbox"
                  checked={redactIdentity}
                  onChange={(e) => setRedactIdentity(e.target.checked)}
                />
                <span>Che họ tên thật &amp; số hộ chiếu</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8FAFE] border border-[#E2E8F4]">
                <input
                  type="checkbox"
                  checked={redactEmployer}
                  onChange={(e) => setRedactEmployer(e.target.checked)}
                />
                <span>Che tên nhà máy / chủ sử dụng</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8FAFE] border border-[#E2E8F4]">
                <input
                  type="checkbox"
                  checked={includePayrollDiff}
                  onChange={(e) => setIncludePayrollDiff(e.target.checked)}
                />
                <span>Kèm bảng đối chiếu 4 nguồn</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8FAFE] border border-[#E2E8F4]">
                <input
                  type="checkbox"
                  checked={includeEvidenceHashes}
                  onChange={(e) => setIncludeEvidenceHashes(e.target.checked)}
                />
                <span>Kèm mã cam kết SHA-256</span>
              </label>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#2B3656]">Xem trước gói dữ liệu sẽ rời máy</span>
              <span className="font-mono text-[#5B84BF]">Hash: {selectivePack.casePackHash}</span>
            </div>
            {selectivePack.fields
              .filter((f) => f.included)
              .map((f) => (
                <div key={f.key} className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#6B7794]">{f.label}</span>
                  <span className="font-semibold text-[#2B3656] text-right">
                    {f.redacted ? f.redactedValue : f.value}
                  </span>
                </div>
              ))}
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#2B3656] cursor-pointer">
            <input
              type="checkbox"
              checked={consentConfirmed}
              onChange={(e) => setConsentConfirmed(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#2B3656]"
            />
            <span>
              Tôi đã xem trước gói dữ liệu, hiểu quyền này tự hết hạn sau {consentDays} ngày và tôi
              có thể thu hồi bất kỳ lúc nào.
            </span>
          </label>
        </Modal>
      </div>
    );
  }

  // === SALARY TWIN ===
  if (activeScreen === 'salary_twin') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-2">
          <h2 className="font-display text-xl font-bold">
            Mô phỏng thu nhập thực tế (Salary Twin)
          </h2>
          <p className="text-sm text-[#6B7794]">
            So sánh thực nhận sau khấu trừ, sinh hoạt phí và số tháng cần để hoàn chi phí xuất cảnh.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {offers.map((offer) => {
            const netSavings =
              offer.monthlyGrossMinor - offer.estimatedDeductionsMinor - offer.livingCostMinor;
            const paybackMonths =
              netSavings > 0 ? Math.ceil(offer.recruitmentCostMinor / netSavings) : null;
            return (
              <div
                key={offer.id}
                className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#5B84BF]">{offer.countryName}</span>
                  <StatusLabel
                    tone={offer.lawPackStatus === 'approved' ? 'ok' : 'warn'}
                    label={offer.lawPackStatus === 'approved' ? 'Luật đã duyệt' : 'Thiếu duyệt'}
                  />
                </div>
                <h3 className="font-display text-lg font-bold text-[#2B3656]">{offer.name}</h3>
                <div className="space-y-2 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#6B7794]">Tổng lương dự kiến</span>
                    <strong className="text-[#2B3656]">{formatMoneyMinor(offer.monthlyGrossMinor, offer.currency)}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6B7794]">Khấu trừ + sinh hoạt</span>
                    <span className="text-[#9B2C3F]">
                      −{formatMoneyMinor(offer.estimatedDeductionsMinor + offer.livingCostMinor, offer.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#E2E8F4] text-sm">
                    <span className="font-semibold text-[#2B3656]">Dư dự kiến/tháng</span>
                    <strong className="font-display text-[#25775C]">
                      {formatMoneyMinor(netSavings, offer.currency)}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6B7794]">Chi phí đi ban đầu</span>
                    <span>{formatMoneyMinor(offer.recruitmentCostMinor, offer.currency)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6B7794]">Hoàn vốn dự kiến</span>
                    <strong className="text-[#2B3656]">
                      {paybackMonths ? `${paybackMonths} tháng` : 'Chưa đủ dữ liệu'}
                    </strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow">
          <h3 className="font-display text-base font-bold mb-4">So sánh khoản dư hàng tháng</h3>
          <HorizontalComparisonChart
            items={offers.map((o, i) => {
              const net = o.monthlyGrossMinor - o.estimatedDeductionsMinor - o.livingCostMinor;
              return {
                label: o.name,
                value: net,
                displayValue: formatMoneyMinor(net, o.currency),
                color: ['#5B84BF', '#5DBB9C', '#D98BA6'][i % 3],
              };
            })}
          />
        </div>
      </div>
    );
  }

  // === COST LEDGER ===
  if (activeScreen === 'costs') {
    const totalCost = costLedger.reduce((s, i) => s + i.amountMinor, 0);
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-[#FCEBCF] border border-[#E7B24C] px-5 py-3.5 text-xs text-[#9A6A12] flex items-center gap-2.5">
          <AlertTriangle size={16} className="shrink-0" />
          <span>
            Thông tin đối chiếu trần phí hành lang chỉ mang tính tham khảo, không thay thế tư vấn
            pháp lý hay kết luận vi phạm chính thức.
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#6B7794]">Tổng chi phí trước khi đi đã ghi nhận</p>
            <p className="font-display text-3xl font-extrabold text-[#2B3656] mt-1 tabular-nums">
              {formatMoneyMinor(totalCost, 'VND')}
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const amt = Number(costAmount);
              if (!costLabel.trim() || !Number.isFinite(amt) || amt <= 0) {
                onNotify('Nhập tên khoản chi và số tiền hợp lệ.', 'warn');
                return;
              }
              onAddCostItem({
                id: `cost-${Date.now()}`,
                category: 'other',
                label: costLabel.trim(),
                amountMinor: Math.round(amt),
                currency: 'VND',
                date: new Date().toISOString().slice(0, 10),
                hasReceipt: costReceipt,
                corridorCapMinor: null,
              });
              setCostLabel('');
              setCostAmount('');
              onNotify('Đã thêm khoản chi vào sổ chi phí cục bộ.', 'ok');
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <input
              type="text"
              aria-label="Tên khoản chi"
              value={costLabel}
              onChange={(e) => setCostLabel(e.target.value)}
              placeholder="Tên khoản chi..."
              className="h-10 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-xs"
            />
            <input
              type="number"
              aria-label="Số tiền VND"
              value={costAmount}
              onChange={(e) => setCostAmount(e.target.value)}
              placeholder="Số tiền (VND)"
              className="w-36 h-10 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-xs font-mono"
            />
            <label className="inline-flex items-center gap-1.5 text-xs text-[#46567F]">
              <input
                type="checkbox"
                checked={costReceipt}
                onChange={(e) => setCostReceipt(e.target.checked)}
              />
              <span>Có biên lai</span>
            </label>
            <button
              type="submit"
              className="h-10 px-4 rounded-xl bg-[#2B3656] text-white text-xs font-semibold"
            >
              Thêm khoản
            </button>
          </form>
        </div>

        <div className="bg-white rounded-3xl border border-[#E2E8F4] divide-y divide-[#E2E8F4] mg-card-shadow">
          {costLedger.map((item) => {
            const overCap =
              item.corridorCapMinor !== null && item.amountMinor > item.corridorCapMinor;
            return (
              <div
                key={item.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-[#2B3656]">{item.label}</span>
                    {overCap && <StatusLabel tone="warn" label="Vượt ngưỡng tham chiếu" />}
                    {!item.hasReceipt && <StatusLabel tone="danger" label="Thiếu biên lai" />}
                  </div>
                  <p className="text-xs text-[#6B7794]">
                    Ngày {item.date}
                    {item.corridorCapMinor !== null
                      ? ` · Ngưỡng tham chiếu: ${formatMoneyMinor(item.corridorCapMinor, item.currency)}`
                      : ''}
                  </p>
                  {item.note && <p className="text-xs text-[#46567F]">{item.note}</p>}
                </div>
                <strong className="font-display text-lg text-[#2B3656] tabular-nums shrink-0">
                  {formatMoneyMinor(item.amountMinor, item.currency)}
                </strong>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // === LOANS & FAMILY SHARING ===
  if (activeScreen === 'loans') {
    const familyGrants = grants.filter((g) => g.recipientType === 'family');
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Coins size={18} className="text-[#5B84BF]" />
              <span>Khoản vay hộ gia đình</span>
            </h2>
            {loans.map((loan) => {
              const paidPct = Math.round(
                ((loan.principalMinor - loan.remainingMinor) / loan.principalMinor) * 100
              );
              return (
                <div key={loan.id} className="space-y-3">
                  <p className="font-semibold text-sm text-[#2B3656]">{loan.lender}</p>
                  <div className="flex justify-between text-xs tabular-nums">
                    <span className="text-[#6B7794]">Còn lại</span>
                    <strong className="text-[#2B3656]">
                      {formatMoneyMinor(loan.remainingMinor, loan.currency)} /{' '}
                      {formatMoneyMinor(loan.principalMinor, loan.currency)}
                    </strong>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#EFF4FE] overflow-hidden">
                    <div className="h-full bg-[#5DBB9C]" style={{ width: `${paidPct}%` }} />
                  </div>
                  <p className="text-xs text-[#6B7794]">
                    Trả hàng tháng: {formatMoneyMinor(loan.monthlyPaymentMinor, loan.currency)} ·
                    Lãi suất {loan.interestPct}% · Ngày {loan.dueDay} hàng tháng
                  </p>
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <Users size={18} className="text-[#5B84BF]" />
                <span>Chia sẻ gia đình (Chỉ xem tài chính)</span>
              </h2>
              <button
                type="button"
                onClick={() => {
                  setConsentRecipientType('family');
                  setConsentPurpose('Chia sẻ tiến độ trả nợ và lịch gửi tiền gia đình (chỉ đọc)');
                  setConsentOpen(true);
                }}
                className="text-xs font-semibold text-[#5B84BF] hover:underline"
              >
                Cấp quyền mới
              </button>
            </div>
            <p className="text-xs text-[#6B7794]">
              Người thân chỉ thấy lịch gửi tiền và tiến độ trả nợ — không bao giờ thấy hợp đồng,
              tên công ty hay bằng chứng tranh chấp.
            </p>
            {familyGrants.map((fg) => (
              <div
                key={fg.id}
                className="p-4 rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-sm text-[#2B3656]">{fg.recipientName}</p>
                  <p className="text-xs text-[#6B7794]">Hết hạn: {fg.expiresAt.slice(0, 10)}</p>
                </div>
                {fg.status === 'active' ? (
                  <button
                    type="button"
                    onClick={() => handleRevokeGrant(fg.id)}
                    className="px-3 py-1.5 rounded-xl bg-[#FDECEF] text-[#9B2C3F] text-xs font-semibold"
                  >
                    Thu hồi
                  </button>
                ) : (
                  <StatusLabel tone="danger" label="Đã thu hồi" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // === WAGE RADAR (MODE A LOCAL DP + K-ANONYMITY) ===
  if (activeScreen === 'radar') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <Radio size={20} className="text-[#5B84BF]" />
              <span>Ra-đa lương bảo vệ riêng tư (Mode A)</span>
            </h2>
            <p className="text-sm text-[#6B7794]">
              Mọi đóng góp đều thêm nhiễu cục bộ trên thiết bị trước khi gửi. Các nhóm có dưới ngưỡng
              k người tự động ẩn hoàn toàn (&ldquo;Ẩn – dưới ngưỡng&rdquo;).
            </p>
          </div>
          <div className="text-right text-xs font-mono shrink-0">
            <p className="text-[#46567F]">
              Ngân sách riêng tư ε: <strong>{radarEpsilon}</strong> / {radarMaxEps}
            </p>
            <p className="text-[#6B7794]">Mode B: Đang khóa an toàn</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {radarCells.map((cell) => (
            <div
              key={cell.id}
              className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-base text-[#2B3656]">
                  {cell.countryName} · {cell.industry}
                </span>
                <span className="text-xs font-mono text-[#6B7794] tabular-nums">
                  n = {cell.sampleCount} (ngưỡng k = {cell.minK})
                </span>
              </div>
              {cell.suppressed ? (
                <div className="rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] p-4 flex items-center gap-2 text-xs font-semibold text-[#6B7794]">
                  <Lock size={15} />
                  <span>Ẩn – dưới ngưỡng k-ẩn danh để bảo vệ danh tính người đóng góp</span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 tabular-nums">
                  <div className="rounded-2xl bg-[#EFF4FE] p-3.5">
                    <span className="text-[11px] text-[#46567F] block">Lương trung vị tháng</span>
                    <strong className="font-display text-lg text-[#2B3656]">
                      {formatMoneyMinor(cell.medianMonthlyMinor, cell.currency)}
                    </strong>
                  </div>
                  <div className="rounded-2xl bg-[#FDECEF] p-3.5">
                    <span className="text-[11px] text-[#9B2C3F] block">Tỷ lệ báo lệch tăng ca</span>
                    <strong className="font-display text-lg text-[#9B2C3F]">
                      {cell.overtimeShortfallRatePct}%
                    </strong>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmitRadar}
          className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4"
        >
          <h3 className="font-display text-base font-bold">
            Đóng góp tín hiệu ẩn danh (thêm nhiễu cục bộ trên thiết bị)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              aria-label="Chọn nhóm ngành Ra-đa"
              value={radarTargetCell}
              onChange={(e) => setRadarTargetCell(e.target.value)}
              className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-xs font-semibold"
            >
              {radarCells.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.countryName} · {c.industry}
                </option>
              ))}
            </select>
            <input
              type="number"
              aria-label="Mức lương tháng trước khi thêm nhiễu"
              value={radarMonthlyInput}
              onChange={(e) => setRadarMonthlyInput(e.target.value)}
              className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
            />
            <label className="inline-flex items-center gap-2 text-xs text-[#343F5C]">
              <input
                type="checkbox"
                checked={radarShortfall}
                onChange={(e) => setRadarShortfall(e.target.checked)}
              />
              <span>Có phát hiện lệch tăng ca</span>
            </label>
          </div>
          <button
            type="submit"
            disabled={radarBusy}
            className="px-5 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-semibold disabled:opacity-50"
          >
            {radarBusy ? 'Đang thêm nhiễu & gửi...' : 'Thêm nhiễu cục bộ và đóng góp (+0.5 ε)'}
          </button>
        </form>
      </div>
    );
  }

  // === MY SUPPORT CASES ===
  if (activeScreen === 'my_cases') {
    const handleSendWorkerMessage = async (caseId: string) => {
      if (!replyText.trim()) return;
      if (!authToken) {
        onCasesChanged(
          supportCases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  messages: [
                    ...c.messages,
                    {
                      id: `m-${Date.now()}`,
                      senderRole: 'worker',
                      senderName: user.displayName,
                      text: replyText.trim(),
                      createdAt: new Date().toISOString(),
                    },
                  ],
                }
              : c
          )
        );
        setReplyText('');
        return;
      }
      const res = await fetch('/api/cases', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ caseId, action: 'worker-message', text: replyText.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error ?? 'Không gửi được tin nhắn.', 'danger');
        return;
      }
      onCasesChanged(supportCases.map((c) => (c.id === caseId ? data.supportCase : c)));
      setReplyText('');
    };

    return (
      <div className="space-y-5">
        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold">Ca hỗ trợ của tôi</h2>
            <p className="text-sm text-[#6B7794] mt-1">
              Trao đổi an toàn với chuyên viên đã xác minh dựa trên gói bằng chứng đã che thông tin.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConsentOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-semibold shrink-0"
          >
            Mở ca mới qua Cổng đồng ý
          </button>
        </div>

        {supportCases.map((c) => (
          <div
            key={c.id}
            className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-mono text-[#5B84BF] font-bold">
                  {c.code} · Mã gói: {c.casePackHash}
                </p>
                <h3 className="font-display text-lg font-bold text-[#2B3656]">{c.topic}</h3>
              </div>
              <StatusLabel
                tone={c.status === 'closed' ? 'neutral' : 'ok'}
                label={c.assignedSpecialistName ?? 'Đang chờ nhận ca'}
              />
            </div>

            <div className="space-y-2.5">
              {c.messages.map((m) => (
                <div
                  key={m.id}
                  className={`p-3.5 rounded-2xl text-sm ${
                    m.senderRole === 'worker'
                      ? 'bg-[#EFF4FE] text-[#2B3656] ml-6'
                      : 'bg-[#F8FAFE] border border-[#E2E8F4] text-[#343F5C] mr-6'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-[#6B7794] mb-1">
                    <strong>{m.senderName}</strong>
                    {m.checklistVerified && (
                      <span className="text-[#25775C] font-semibold inline-flex items-center gap-1">
                        <CheckCircle2 size={12} /> Đã qua 6 kiểm tra an toàn
                      </span>
                    )}
                  </div>
                  <p className="leading-relaxed">{m.text}</p>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                aria-label={`Nhắn thêm cho ${c.code}`}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Nhập tin nhắn trao đổi thêm với chuyên viên..."
                className="flex-1 h-11 px-4 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              />
              <button
                type="button"
                onClick={() => handleSendWorkerMessage(c.id)}
                className="h-11 px-4 rounded-xl bg-[#2B3656] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Send size={14} />
                <span>Gửi</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // === VERIFIED SUPPORT CHANNELS ===
  if (activeScreen === 'channels') {
    return (
      <div className="space-y-5">
        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow">
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <HeartHandshake size={20} className="text-[#5B84BF]" />
            <span>Danh bạ kênh hỗ trợ &amp; đường dây nóng đã xác minh</span>
          </h2>
          <p className="text-sm text-[#6B7794] mt-1">
            Số điện thoại chính thức của cơ quan bảo vệ lao động, công đoàn và tổ chức xã hội.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {channels.map((ch) => (
            <div
              key={ch.id}
              className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[#6B7794]">
                  <span className="font-semibold text-[#5B84BF]">{ch.countryName}</span>
                  <span>Xác minh: {ch.verifiedAt}</span>
                </div>
                <h3 className="font-display text-base font-bold text-[#2B3656]">{ch.name}</h3>
                <p className="text-xs text-[#6B7794]">
                  Ngôn ngữ: {ch.languages.join(', ')} · Giờ làm việc: {ch.hours}
                </p>
              </div>
              <a
                href={`tel:${ch.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-90"
              >
                <PhoneCall size={14} />
                <span>Gọi {ch.phone}</span>
              </a>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // === SETTINGS & PRIVACY ===
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
        <h2 className="font-display text-xl font-bold flex items-center gap-2">
          <Settings size={20} className="text-[#5B84BF]" />
          <span>Cài đặt riêng tư &amp; sao lưu cục bộ</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] space-y-1">
            <p className="text-xs text-[#6B7794]">Chế độ lưu trữ hiện tại</p>
            <p className="font-bold text-[#2B3656]">
              {user.dataMode === 'local_only'
                ? 'Chỉ trên thiết bị này (Z0)'
                : user.dataMode === 'with_specialist'
                ? 'Cục bộ + Chia sẻ có hạn với chuyên viên'
                : 'Đồng bộ nhiều thiết bị có mã hóa'}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] space-y-1">
            <p className="text-xs text-[#6B7794]">Tính toàn vẹn kho bằng chứng</p>
            <p className="font-bold text-[#25775C] flex items-center gap-1.5">
              <ShieldCheck size={16} />
              <span>{chainCheck.checkedCount} mục đã kiểm chứng SHA-256</span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              const payload = JSON.stringify(
                { exportedAt: new Date().toISOString(), evidenceChain, grants },
                null,
                2
              );
              const blob = new Blob([payload], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `migrantguard-z0-backup-${new Date().toISOString().slice(0, 10)}.json`;
              a.click();
              URL.revokeObjectURL(url);
              onNotify('Đã xuất bản sao lưu cục bộ (JSON) về máy bạn.', 'ok');
            }}
            className="px-4 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-semibold inline-flex items-center gap-2"
          >
            <FileCheck2 size={15} />
            <span>Xuất bản sao lưu cục bộ (JSON)</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onNotify('Cụm từ khôi phục 12 từ chỉ lưu ngoại tuyến trên thiết bị của bạn.', 'info')
            }
            className="px-4 py-2.5 rounded-2xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656]"
          >
            Kiểm tra hướng dẫn khôi phục
          </button>
        </div>
      </div>
    </div>
  );
}
