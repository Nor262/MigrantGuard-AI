'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  FlaskConical,
  KeyRound,
  Lock,
  PhoneCall,
  Plus,
  Radio,
  ScrollText,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { StatusLabel } from '@/components/ui/StatusBadge';
import { AppShell, type NavGroupDef } from '@/components/workspace/AppShell';
import { diffLawPacksSynthetic } from '@/lib/legal';
import { INITIAL_NOTIFICATIONS } from '@/lib/seed-data';
import type {
  AppNotification,
  AuditLogEntry,
  AuthUser,
  LawPack,
  OrgVerificationRequest,
  SecurityIncident,
  SupportedLang,
  VerifiedChannel,
} from '@/lib/types';

const ADMIN_NAV_GROUPS: NavGroupDef[] = [
  {
    id: 'sys',
    title: 'Hệ thống & An toàn',
    items: [
      { id: 'overview', label: 'Tổng quan hệ thống', icon: Activity },
      { id: 'incidents', label: 'Sự cố bảo mật', icon: ShieldAlert },
      { id: 'audit', label: 'Nhật ký kiểm toán', icon: ScrollText },
    ],
  },
  {
    id: 'knowledge',
    title: 'Tri thức & Chính sách',
    items: [
      { id: 'law_packs', label: 'Gói luật (Duyệt 2 người)', icon: BookOpenCheck },
      { id: 'impact_lab', label: 'Tác động pháp lý', icon: FlaskConical },
      { id: 'radar_policy', label: 'Chính sách Ra-đa & Đồng ý', icon: Radio },
    ],
  },
  {
    id: 'governance',
    title: 'Quản trị & Xác minh',
    items: [
      { id: 'orgs', label: 'Xác minh chuyên viên', icon: UserCheck },
      { id: 'directory', label: 'Danh bạ hỗ trợ', icon: PhoneCall },
      { id: 'tuf_keys', label: 'Khóa ký TUF & RBAC', icon: KeyRound },
    ],
  },
];

interface AdminDataPayload {
  overview: {
    approvedLawPacks: number;
    pendingLawPacks: number;
    pendingVerifications: number;
    openIncidents: number;
    activeGrantsCount: number;
    totalCasesMetadataOnly: number;
  };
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
}

interface AdminWorkspaceProps {
  user: AuthUser;
  authToken: string;
  lang: SupportedLang;
  onLangChange: (lang: SupportedLang) => void;
  onOpenMobilePreview: () => void;
  onSwitchWorkspace: () => void;
  onLogout: () => void;
  onNotify: (text: string, tone?: 'ok' | 'warn' | 'danger' | 'info') => void;
}

export function AdminWorkspace({
  user,
  authToken,
  lang,
  onLangChange,
  onOpenMobilePreview,
  onSwitchWorkspace,
  onLogout,
  onNotify,
}: AdminWorkspaceProps) {
  const [activeScreen, setActiveScreen] = useState('overview');
  const [data, setData] = useState<AdminDataPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    INITIAL_NOTIFICATIONS.filter((n) => n.role === 'admin')
  );

  // Policy inputs
  const [minKInput, setMinKInput] = useState('20');
  const [maxEpsInput, setMaxEpsInput] = useState('4.0');

  // New draft form
  const [draftCode, setDraftCode] = useState('DE');
  const [draftName, setDraftName] = useState('Đức');
  const [draftVersion, setDraftVersion] = useState('2027.01-draft');

  // New verified channel form
  const [chName, setChName] = useState('');
  const [chPhone, setChPhone] = useState('');
  const [chCountry, setChCountry] = useState('TW');

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify(json.error ?? 'Không tải được dữ liệu quản trị.', 'danger');
        return;
      }
      setData(json as AdminDataPayload);
      setMinKInput(String(json.radarPolicy.minK));
      setMaxEpsInput(String(json.radarPolicy.maxEpsilon));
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
          onNotify(json.error ?? 'Không tải được dữ liệu quản trị.', 'danger');
          return;
        }
        setData(json as AdminDataPayload);
        setMinKInput(String(json.radarPolicy.minK));
        setMaxEpsInput(String(json.radarPolicy.maxEpsilon));
      })
      .catch(() => {
        if (active) onNotify('Không tải được dữ liệu quản trị.', 'danger');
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
      onNotify(json.error ?? 'Thao tác quản trị bị từ chối.', 'danger');
      await fetchAdminData();
      return;
    }
    onNotify(okMessage, 'ok');
    await fetchAdminData();
  };

  const impactRows = useMemo(() => {
    if (!data) return [];
    const oldPack = data.lawPacks.find((p) => p.id === 'lp-tw-2026-11');
    const newPack = data.lawPacks.find((p) => p.id === 'lp-tw-2026-12-rc1');
    if (!oldPack || !newPack) return [];
    return diffLawPacksSynthetic(oldPack, newPack);
  }, [data]);

  return (
    <AppShell
      user={user}
      isLocalOnly={false}
      lang={lang}
      onLangChange={onLangChange}
      navGroups={ADMIN_NAV_GROUPS}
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
      {/* Mandatory Admin Blindness Banner */}
      <div className="mb-6 rounded-2xl bg-[#EFF4FE] border border-[#99BEE0] px-5 py-3.5 text-xs text-[#2B3656] flex items-center justify-between gap-4">
        <span className="flex items-center gap-2 font-medium">
          <Lock size={15} className="text-[#5B84BF] shrink-0" />
          <span>
            Nguyên tắc cách ly vai trò: Quản trị hệ thống chỉ quản trị gói luật, chính sách và kiểm
            toán — bị chặn tuyệt đối ở máy chủ khi truy cập hồ sơ cá nhân hay nội dung ca người lao
            động.
          </span>
        </span>
        <button
          type="button"
          onClick={async () => {
            const res = await fetch('/api/cases', {
              headers: { Authorization: `Bearer ${authToken}` },
            });
            const j = await res.json();
            onNotify(
              `Kiểm thử chặn Admin đọc ca cá nhân: HTTP ${res.status} — ${j.error}`,
              res.status === 403 ? 'ok' : 'danger'
            );
            fetchAdminData();
          }}
          className="px-3 py-1.5 rounded-xl bg-white border border-[#D5DDEE] text-[11px] font-semibold text-[#2B3656] whitespace-nowrap shrink-0 hover:bg-[#F3F6FC]"
        >
          Kiểm thử chặn đọc ca (403)
        </button>
      </div>

      {loading || !data ? (
        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-8 text-sm text-[#6B7794]">
          Đang tải bảng điều khiển quản trị hệ thống...
        </div>
      ) : (
        <>
          {/* === OVERVIEW === */}
          {activeScreen === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-3xl bg-gradient-to-br from-[#2B3656] to-[#46567F] text-white p-5 space-y-1">
                  <p className="text-xs text-[#99BEE0]">Gói luật đã duyệt (Z3)</p>
                  <p className="font-display text-3xl font-extrabold tabular-nums">
                    {data.overview.approvedLawPacks}
                  </p>
                </div>
                <div className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow space-y-1">
                  <p className="text-xs text-[#6B7794]">Gói luật chờ duyệt 2 người</p>
                  <p className="font-display text-3xl font-extrabold text-[#9A6A12] tabular-nums">
                    {data.overview.pendingLawPacks}
                  </p>
                </div>
                <div className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow space-y-1">
                  <p className="text-xs text-[#6B7794]">Hồ sơ chuyên viên chờ xác minh</p>
                  <p className="font-display text-3xl font-extrabold text-[#2B3656] tabular-nums">
                    {data.overview.pendingVerifications}
                  </p>
                </div>
                <div className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow space-y-1">
                  <p className="text-xs text-[#6B7794]">Sự cố bảo mật đang mở</p>
                  <p className="font-display text-3xl font-extrabold text-[#9B2C3F] tabular-nums">
                    {data.overview.openIncidents}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-3">
                  <h2 className="font-display text-lg font-bold">Sức khỏe 4 vùng dữ liệu</h2>
                  {[
                    ['Vùng cục bộ (Z0)', 'Mặc định trên máy người lao động · Admin không có quyền đọc'],
                    ['Cổng đồng ý (Z1)', `Hạn mặc định ${data.consentPolicy.defaultExpiryDays} ngày · Đang mở ${data.overview.activeGrantsCount} quyền`],
                    ['Máy chủ khu vực (Z2)', `${data.overview.totalCasesMetadataOnly} ca hỗ trợ (chỉ hiển thị số lượng tổng hợp)`],
                    ['Kho luật công khai (Z3)', `${data.overview.approvedLawPacks} gói luật đã ký TUF 2/3`],
                  ].map(([title, desc]) => (
                    <div
                      key={title}
                      className="p-3.5 rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#2B3656]">{title}</p>
                        <p className="text-xs text-[#6B7794]">{desc}</p>
                      </div>
                      <StatusLabel tone="ok" label="Ổn định" />
                    </div>
                  ))}
                </div>

                <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-3">
                  <h2 className="font-display text-lg font-bold">
                    Giám sát chất lượng AI (Chỉ trên bộ dữ liệu tổng hợp)
                  </h2>
                  <p className="text-xs text-[#6B7794]">
                    Đánh giá độ trung thực dẫn nguồn trên 120 tình huống giả lập — tuyệt đối không
                    huấn luyện hay đọc dữ liệu thật của người lao động.
                  </p>
                  <div className="grid grid-cols-2 gap-3 pt-2 tabular-nums">
                    <div className="p-4 rounded-2xl bg-[#DDF3EA] text-[#25775C]">
                      <p className="text-xs font-semibold">Khớp nguồn luật</p>
                      <p className="font-display text-2xl font-extrabold mt-1">100%</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#EFF4FE] text-[#2B3656]">
                      <p className="text-xs font-semibold">Không đoán thay số thiếu</p>
                      <p className="font-display text-2xl font-extrabold mt-1">100%</p>
                    </div>
                  </div>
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
                    `Đã tạo dự thảo gói luật ${draftCode} ${draftVersion}. Lưu ý: bạn là người soạn nên không thể tự duyệt.`
                  );
                }}
                className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-3"
              >
                <h2 className="font-display text-lg font-bold">
                  Tạo dự thảo gói luật mới (Kiểm chứng quy tắc phân tách nhiệm vụ)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    aria-label="Mã quốc gia"
                    value={draftCode}
                    onChange={(e) => setDraftCode(e.target.value)}
                    placeholder="Mã (DE, JP...)"
                    className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                  />
                  <input
                    type="text"
                    aria-label="Tên quốc gia"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="Tên quốc gia"
                    className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                  />
                  <input
                    type="text"
                    aria-label="Phiên bản"
                    value={draftVersion}
                    onChange={(e) => setDraftVersion(e.target.value)}
                    placeholder="2027.01-draft"
                    className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                  />
                  <button
                    type="submit"
                    className="h-11 px-4 rounded-xl bg-[#2B3656] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  >
                    <Plus size={14} />
                    <span>Tạo dự thảo</span>
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                {data.lawPacks.map((pack) => (
                  <div
                    key={pack.id}
                    className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-bold text-[#2B3656]">
                          {pack.countryName} ({pack.countryCode}) · {pack.version}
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
                              ? 'Đã phát hành (2/2)'
                              : pack.status === 'pending_review'
                              ? 'Chờ duyệt'
                              : 'Chưa có dữ liệu'
                          }
                        />
                      </div>
                      <p className="text-xs text-[#6B7794]">
                        Soạn thảo: <strong>{pack.authorName}</strong> · Duyệt 1:{' '}
                        {pack.reviewer1Name ?? 'Chưa có'} · Duyệt 2:{' '}
                        {pack.reviewer2Name ?? 'Chưa có'} · Hồi quy:{' '}
                        {pack.regressionPassed ? 'Đạt' : 'Chưa chạy'}
                      </p>
                      <p className="text-[11px] font-mono text-[#5B84BF]">
                        Chữ ký TUF: {pack.tufSignature}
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
                                `Kiểm thử hồi quy tổng hợp cho ${pack.countryName} ${pack.version} đạt 100%.`
                              )
                            }
                            className="px-3.5 py-2 rounded-xl border border-[#5B84BF] text-xs font-semibold text-[#2B3656]"
                          >
                            Chạy kiểm thử hồi quy
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            mutateAdmin(
                              { action: 'approve-law-pack', packId: pack.id },
                              `Đã ghi nhận chữ ký duyệt cho ${pack.countryName} ${pack.version}.`
                            )
                          }
                          className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold"
                        >
                          Ký duyệt gói luật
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
            <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold">
                  Phòng thử nghiệm tác động pháp lý (Đài Loan 2026.11 → 2026.12-rc1)
                </h2>
                <p className="text-sm text-[#6B7794] mt-1">
                  So sánh khác biệt công thức trên dữ liệu tổng hợp trước khi phát hành chính thức.
                </p>
              </div>
              <div className="divide-y divide-[#E2E8F4]">
                {impactRows.map((row) => (
                  <div key={row.topic} className="py-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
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
                            ? 'Tăng quyền lợi'
                            : row.impact === 'attention'
                            ? 'Cần rà soát'
                            : 'Không đổi'
                        }
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                      <div className="p-3 rounded-xl bg-[#F8FAFE] border border-[#E2E8F4]">
                        Trước: {row.beforeValue}
                      </div>
                      <div className="p-3 rounded-xl bg-[#EFF4FE] border border-[#99BEE0]">
                        Sau: {row.afterValue}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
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
                    'Đã cập nhật ngưỡng k-ẩn danh và trần ngân sách riêng tư ε.'
                  );
                }}
                className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4"
              >
                <h2 className="font-display text-lg font-bold">Chính sách Ra-đa lương (k / ε)</h2>
                <div className="space-y-1">
                  <label htmlFor="pol-k" className="text-xs font-semibold text-[#343F5C]">
                    Ngưỡng ẩn danh k tối thiểu (sàn an toàn ≥ 5)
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
                    Trần ngân sách riêng tư ε (tối đa 4.0)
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
                <p className="text-xs text-[#6B7794]">
                  Mode B: <strong>Đang khóa</strong> (chỉ mở khi đạt đủ điều kiện bộ tổng hợp kép).
                </p>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-semibold"
                >
                  Lưu chính sách Ra-đa
                </button>
              </form>

              <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-3">
                <h2 className="font-display text-lg font-bold">Chính sách Cổng đồng ý (Z1)</h2>
                <ul className="text-sm text-[#343F5C] space-y-2">
                  <li>· Thời hạn mặc định mọi quyền chia sẻ: <strong>{data.consentPolicy.defaultExpiryDays} ngày</strong></li>
                  <li>· Thời hạn tối đa cho phép: <strong>{data.consentPolicy.maxExpiryDays} ngày</strong></li>
                  <li>· Bắt buộc xem trước trường che &amp; mã cam kết: <strong>Bật</strong></li>
                  <li>· Thu hồi ngay lập tức khóa truy cập tức thì: <strong>Bật</strong></li>
                </ul>
              </div>
            </div>
          )}

          {/* === ORG & SPECIALIST VERIFICATION === */}
          {activeScreen === 'orgs' && (
            <div className="bg-white rounded-3xl border border-[#E2E8F4] divide-y divide-[#E2E8F4] mg-card-shadow">
              {data.orgVerifications.map((ov) => (
                <div
                  key={ov.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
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
                            ? 'Đã xác minh'
                            : ov.status === 'rejected'
                            ? 'Từ chối'
                            : 'Chờ duyệt'
                        }
                      />
                    </div>
                    <p className="text-xs text-[#6B7794]">
                      Quốc gia: {ov.countryCode} · Nộp ngày {ov.submittedAt} · Giấy tờ:{' '}
                      {ov.documentsComplete ? 'Đầy đủ' : 'Còn thiếu giấy tờ'}
                    </p>
                  </div>
                  {ov.status === 'pending' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          mutateAdmin(
                            { action: 'verify-org', orgId: ov.id, decision: 'approved' },
                            `Đã xác minh chuyên viên ${ov.applicantName}.`
                          )
                        }
                        className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold"
                      >
                        Duyệt xác minh
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          mutateAdmin(
                            { action: 'verify-org', orgId: ov.id, decision: 'rejected' },
                            `Đã từ chối hồ sơ ${ov.applicantName}.`
                          )
                        }
                        className="px-3.5 py-2 rounded-xl bg-[#FDECEF] text-[#9B2C3F] text-xs font-semibold"
                      >
                        Từ chối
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
                  className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#9B2C3F]">{inc.id}</span>
                      <span>·</span>
                      <span className="text-[#6B7794]">{inc.service} · {inc.detectedAt}</span>
                      <StatusLabel
                        tone={inc.status === 'resolved' ? 'ok' : inc.severity === 'high' ? 'danger' : 'warn'}
                        label={
                          inc.status === 'resolved'
                            ? 'Đã xử lý'
                            : inc.status === 'investigating'
                            ? 'Đang điều tra'
                            : 'Đang mở'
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
                          `Đã đánh dấu xử lý xong sự cố ${inc.id}.`
                        )
                      }
                      className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold shrink-0"
                    >
                      Đánh dấu đã xử lý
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
                onSubmit={(e) => {
                  e.preventDefault();
                  mutateAdmin(
                    {
                      action: 'add-channel',
                      name: chName,
                      phone: chPhone,
                      countryCode: chCountry,
                      countryName: chCountry === 'KR' ? 'Hàn Quốc' : 'Đài Loan',
                    },
                    'Đã thêm kênh hỗ trợ vào danh bạ đã xác minh.'
                  );
                  setChName('');
                  setChPhone('');
                }}
                className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow flex flex-wrap gap-3"
              >
                <input
                  type="text"
                  aria-label="Tên tổ chức hỗ trợ"
                  value={chName}
                  onChange={(e) => setChName(e.target.value)}
                  placeholder="Tên tổ chức / đường dây nóng..."
                  className="flex-1 min-w-[200px] h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                />
                <input
                  type="text"
                  aria-label="Số điện thoại"
                  value={chPhone}
                  onChange={(e) => setChPhone(e.target.value)}
                  placeholder="Số điện thoại"
                  className="w-44 h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                />
                <select
                  aria-label="Quốc gia"
                  value={chCountry}
                  onChange={(e) => setChCountry(e.target.value)}
                  className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                >
                  <option value="TW">Đài Loan</option>
                  <option value="KR">Hàn Quốc</option>
                </select>
                <button
                  type="submit"
                  className="h-11 px-5 rounded-xl bg-[#2B3656] text-white text-xs font-semibold"
                >
                  Thêm kênh xác minh
                </button>
              </form>

              <div className="bg-white rounded-3xl border border-[#E2E8F4] divide-y divide-[#E2E8F4] mg-card-shadow">
                {data.verifiedChannels.map((ch) => (
                  <div key={ch.id} className="p-4 flex items-center justify-between gap-3 text-sm">
                    <div>
                      <p className="font-bold text-[#2B3656]">{ch.name}</p>
                      <p className="text-xs text-[#6B7794]">
                        {ch.countryName} · {ch.hours} · Xác minh {ch.verifiedAt}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-[#5B84BF]">{ch.phone}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === TUF KEYS & RBAC MATRIX === */}
          {activeScreen === 'tuf_keys' && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-3">
                <h2 className="font-display text-lg font-bold">Khóa ký phát hành gói luật (TUF)</h2>
                {data.tufKeys.map((k) => (
                  <div
                    key={k.id}
                    className="p-4 rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-sm text-[#2B3656] uppercase">{k.role}</p>
                      <p className="text-[#6B7794]">{k.threshold} · Hết hạn {k.expiresAt}</p>
                    </div>
                    <span className="font-mono text-[#5B84BF]">{k.fingerprint}</span>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow overflow-x-auto">
                <h2 className="font-display text-lg font-bold mb-3">Ma trận phân quyền RBAC</h2>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F4] text-[#6B7794]">
                      <th className="py-2.5 pr-4">Phạm vi tài nguyên</th>
                      <th className="py-2.5 px-4">Người lao động</th>
                      <th className="py-2.5 px-4">Chuyên viên</th>
                      <th className="py-2.5 px-4">Quản trị</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F4]">
                    {[
                      ['Hồ sơ cá nhân & Kho bằng chứng (Z0)', 'Toàn quyền trên máy', 'Không', 'Bị chặn tuyệt đối'],
                      ['Ca hỗ trợ đã cấp quyền 14 ngày (Z1→Z2)', 'Chủ sở hữu & thu hồi', 'Chỉ khi quyền hiệu lực', 'Bị chặn (HTTP 403)'],
                      ['Gói luật & Phê duyệt 2 người (Z3)', 'Chỉ đọc bản đã duyệt', 'Chỉ đọc bản đã duyệt', 'Soạn & duyệt chéo 2 người'],
                      ['Nhật ký kiểm toán chỉ đọc', 'Nhật ký chia sẻ riêng', 'Theo ca được giao', 'Toàn hệ thống (chỉ đọc)'],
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
            </div>
          )}

          {/* === IMMUTABLE AUDIT LOG === */}
          {activeScreen === 'audit' && (
            <div className="bg-white rounded-3xl border border-[#E2E8F4] mg-card-shadow overflow-x-auto">
              <div className="p-5 border-b border-[#E2E8F4]">
                <h2 className="font-display text-lg font-bold">
                  Nhật ký kiểm toán chỉ đọc (Append-only)
                </h2>
                <p className="text-xs text-[#6B7794] mt-0.5">
                  Ghi nhận mọi thao tác duyệt gói luật, thu hồi quyền và các yêu cầu bị từ chối phân quyền.
                </p>
              </div>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F4] text-[#6B7794]">
                    <th className="py-3 px-5">Thời gian</th>
                    <th className="py-3 px-4">Hành động</th>
                    <th className="py-3 px-4">Đối tượng</th>
                    <th className="py-3 px-4">Kết quả</th>
                    <th className="py-3 px-5">Chi tiết</th>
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
                              ? 'Cho phép'
                              : log.outcome === 'denied'
                              ? 'Bị chặn'
                              : 'Đã ghi'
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
