'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Inbox,
  Lock,
  MessageSquare,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { StatusLabel } from '@/components/ui/StatusBadge';
import { AppShell, type NavGroupDef } from '@/components/workspace/AppShell';
import { evaluateRcnTimeline } from '@/lib/legal';
import { isSpecialistChecklistComplete } from '@/lib/security';
import { INITIAL_NOTIFICATIONS, INITIAL_RCN_MILESTONES } from '@/lib/seed-data';
import type {
  AppNotification,
  AuthUser,
  SpecialistChecklist,
  SupportCase,
  SupportedLang,
} from '@/lib/types';

const SPECIALIST_NAV_GROUPS: NavGroupDef[] = [
  {
    id: 'work',
    title: 'Công việc chuyên viên',
    items: [
      { id: 'queue', label: 'Hàng đợi ca', icon: Inbox },
      { id: 'active_case', label: 'Ca đang xử lý', icon: MessageSquare },
      { id: 'rcn_review', label: 'Rà soát lịch RCN', icon: CalendarClock },
      { id: 'templates', label: 'Mẫu phản hồi chuẩn', icon: ClipboardCheck },
      { id: 'closed', label: 'Ca đã đóng', icon: Archive },
    ],
  },
];

const VERIFIED_TEMPLATES = [
  {
    id: 'tpl-1',
    title: 'Hướng dẫn đối chiếu tăng ca & khấu trừ chỗ ở',
    body: 'Cảm ơn anh/chị đã gửi gói bằng chứng có mã cam kết hợp lệ. Theo quy định tham khảo của gói luật đã duyệt, bước an toàn đầu tiên là gửi bảng đối chiếu giờ làm kèm câu hỏi lịch sự cho bộ phận Nhân sự để xác nhận lại cách tính. Lưu ý đây là hướng dẫn tham khảo, không thay thế tư vấn pháp lý.',
  },
  {
    id: 'tpl-2',
    title: 'Rà soát phụ lục hợp đồng trước khi ký',
    body: 'Trước khi ký phụ lục mới, anh/chị nên đề nghị ghi rõ con số hệ số làm thêm giờ và mức trần khấu trừ bằng văn bản thay vì cụm từ "theo thỏa thuận nội bộ". Hãy lưu ảnh chụp bản phụ lục vào Kho bằng chứng cục bộ trên máy trước khi trao đổi thêm.',
  },
  {
    id: 'tpl-3',
    title: 'Kênh khẩn cấp khi bị giữ giấy tờ tùy thân',
    body: 'An toàn cá nhân của anh/chị là ưu tiên cao nhất. Anh/chị vui lòng liên hệ ngay đường dây nóng bảo vệ lao động chính thức tại sở tại (ví dụ 1955 tại Đài Loan) và giữ ảnh chụp giấy tờ ở kho cục bộ trên thiết bị.',
  },
];

interface SpecialistWorkspaceProps {
  user: AuthUser;
  authToken: string;
  lang: SupportedLang;
  onLangChange: (lang: SupportedLang) => void;
  onOpenMobilePreview: () => void;
  onSwitchWorkspace: () => void;
  onLogout: () => void;
  onNotify: (text: string, tone?: 'ok' | 'warn' | 'danger' | 'info') => void;
}

export function SpecialistWorkspace({
  user,
  authToken,
  lang,
  onLangChange,
  onOpenMobilePreview,
  onSwitchWorkspace,
  onLogout,
  onNotify,
}: SpecialistWorkspaceProps) {
  const [activeScreen, setActiveScreen] = useState('queue');
  const [cases, setCases] = useState<SupportCase[]>([]);
  const [revokedCount, setRevokedCount] = useState(0);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    INITIAL_NOTIFICATIONS.filter((n) => n.role === 'specialist')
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

  const loadCases = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/cases', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.cases)) {
        setCases(data.cases);
        setRevokedCount(data.revokedOrExpiredCount ?? 0);
        if (!selectedCaseId && data.cases.length > 0) {
          setSelectedCaseId(data.cases[0].id);
        }
      } else {
        onNotify(data.error ?? 'Không tải được danh sách ca hỗ trợ.', 'danger');
      }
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
          setCases(data.cases);
          setRevokedCount(data.revokedOrExpiredCount ?? 0);
          setSelectedCaseId((prev) => prev || (data.cases[0]?.id ?? ''));
        } else {
          onNotify(data.error ?? 'Không tải được danh sách ca hỗ trợ.', 'danger');
        }
      })
      .catch(() => {
        if (active) onNotify('Không tải được danh sách ca hỗ trợ.', 'danger');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authToken]);

  const activeCase = cases.find((c) => c.id === selectedCaseId) ?? cases[0] ?? null;
  const checklistReady = isSpecialistChecklistComplete(checklist);
  const rcnReview = evaluateRcnTimeline(INITIAL_RCN_MILESTONES);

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
      onNotify(data.error ?? 'Không thể cập nhật ca hỗ trợ.', 'danger');
      return false;
    }
    setCases((prev) =>
      prev.map((c) => (c.id === data.supportCase.id ? data.supportCase : c))
    );
    onNotify(okMessage, 'ok');
    return true;
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase) return;
    if (!checklistReady) {
      onNotify(
        'Vui lòng xác nhận đủ 6 mục kiểm tra an toàn & không đưa kết luận pháp lý trước khi gửi.',
        'warn'
      );
      return;
    }
    if (!replyText.trim()) {
      onNotify('Nhập nội dung phản hồi cho người lao động.', 'warn');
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
        'Đã gửi phản hồi an toàn (đã ghi dấu xác nhận 6 tiêu chí).'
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
      navGroups={SPECIALIST_NAV_GROUPS}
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
      {/* === CASE QUEUE === */}
      {activeScreen === 'queue' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-3xl bg-gradient-to-br from-[#2B3656] to-[#46567F] text-white p-5 space-y-1">
              <p className="text-xs text-[#99BEE0]">Ca đang có quyền chia sẻ hiệu lực</p>
              <p className="font-display text-3xl font-extrabold tabular-nums">{openCases.length}</p>
            </div>
            <div className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow space-y-1">
              <p className="text-xs text-[#6B7794]">Ca đã bị thu hồi / hết hạn quyền</p>
              <p className="font-display text-3xl font-extrabold text-[#2B3656] tabular-nums">
                {revokedCount}
              </p>
              <p className="text-[11px] text-[#6B7794]">Tự động khóa, không lộ nội dung</p>
            </div>
            <div className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow space-y-1">
              <p className="text-xs text-[#6B7794]">Quy chuẩn phản hồi bắt buộc</p>
              <p className="font-display text-xl font-extrabold text-[#25775C]">
                6/6 tiêu chí an toàn
              </p>
              <p className="text-[11px] text-[#6B7794]">Kiểm tra cả trên trình duyệt và máy chủ</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#E2E8F4] divide-y divide-[#E2E8F4] mg-card-shadow">
            <div className="p-5 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Danh sách ca được cấp quyền</h2>
              <button
                type="button"
                onClick={loadCases}
                className="text-xs font-semibold text-[#5B84BF] hover:underline"
              >
                Làm mới quyền truy cập
              </button>
            </div>
            {loading ? (
              <div className="p-6 text-sm text-[#6B7794]">Đang kiểm tra quyền chia sẻ hợp lệ...</div>
            ) : openCases.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#6B7794]">
                Hiện không có ca nào đang mở quyền chia sẻ cho bạn.
              </div>
            ) : (
              openCases.map((c) => (
                <div
                  key={c.id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#F8FAFE]"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#5B84BF]">{c.code}</span>
                      <span>·</span>
                      <span className="font-semibold text-[#2B3656]">{c.workerAlias}</span>
                      <StatusLabel
                        tone={c.priority === 'high' ? 'danger' : 'warn'}
                        label={c.priority === 'high' ? 'Ưu tiên cao' : 'Ưu tiên trung bình'}
                      />
                    </div>
                    <h3 className="font-display text-base font-bold text-[#2B3656]">{c.topic}</h3>
                    <p className="text-xs text-[#6B7794]">{c.sharedSummary}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {!c.assignedSpecialistId && (
                      <button
                        type="button"
                        onClick={() => mutateCase({ caseId: c.id, action: 'assign' }, `Đã nhận xử lý ${c.code}.`)}
                        className="px-3.5 py-2 rounded-xl border border-[#5B84BF] text-xs font-semibold text-[#2B3656]"
                      >
                        Nhận ca
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCaseId(c.id);
                        setActiveScreen('active_case');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold"
                    >
                      Mở bàn xử lý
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
            <div className="bg-white rounded-3xl border border-[#E2E8F4] p-8 text-center text-sm text-[#6B7794]">
              Chưa chọn ca hỗ trợ nào.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Verifiable Evidence Commitments + Conversation */}
              <div className="lg:col-span-7 space-y-5">
                <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-mono text-[#5B84BF] font-bold">
                        {activeCase.code} · {activeCase.workerAlias} · Mã gói {activeCase.casePackHash}
                      </p>
                      <h2 className="font-display text-xl font-bold mt-1">{activeCase.topic}</h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEscalateOpen(true)}
                        className="px-3 py-1.5 rounded-xl border border-[#E7B24C] bg-[#FCEBCF] text-[#9A6A12] text-xs font-semibold"
                      >
                        Xin ý kiến chuyên gia
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          mutateCase(
                            {
                              caseId: activeCase.id,
                              action: activeCase.status === 'closed' ? 'reopen' : 'close',
                            },
                            activeCase.status === 'closed' ? 'Đã mở lại ca.' : 'Đã đóng ca hỗ trợ.'
                          )
                        }
                        className="px-3 py-1.5 rounded-xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656]"
                      >
                        {activeCase.status === 'closed' ? 'Mở lại ca' : 'Đóng ca'}
                      </button>
                    </div>
                  </div>

                  {/* Verified Commitments */}
                  <div className="rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#2B3656] inline-flex items-center gap-1.5">
                        <FileCheck2 size={15} className="text-[#25775C]" />
                        <span>Các trường người lao động cho phép xem (có mã cam kết SHA-256)</span>
                      </span>
                      <StatusLabel tone="ok" label="Khớp cam kết" />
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
                            ? 'bg-[#EFF4FE] text-[#2B3656] ml-6'
                            : 'bg-[#F8FAFE] border border-[#E2E8F4] text-[#343F5C] mr-6'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs text-[#6B7794] mb-1">
                          <strong>{m.senderName}</strong>
                          {m.checklistVerified && (
                            <span className="text-[#25775C] font-semibold">Đã duyệt 6/6 kiểm tra</span>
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
                  className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4 sticky top-20"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold flex items-center gap-2">
                      <ShieldCheck size={18} className="text-[#5B84BF]" />
                      <span>Danh mục kiểm tra an toàn bắt buộc</span>
                    </h3>
                    <span className="text-xs font-mono font-bold text-[#5B84BF] tabular-nums">
                      {Object.values(checklist).filter(Boolean).length}/6
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    {(
                      [
                        ['noLegalConclusion', 'Không đưa kết luận pháp lý thay luật sư'],
                        ['sourcesCited', 'Đã dẫn nguồn gói luật & ngày hiệu lực rõ ràng'],
                        ['safetyChecked', 'Đã kiểm tra dấu hiệu nguy hiểm / trả đũa'],
                        ['noPiiLeak', 'Không yêu cầu thêm giấy tờ định danh nhạy cảm thừa'],
                        ['plainLanguage', 'Ngôn ngữ bình tĩnh, rõ ràng, dễ hiểu'],
                        ['nextStepClear', 'Nêu rõ bước tiếp theo an toàn cho người lao động'],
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
                          className="mt-0.5 h-4 w-4 accent-[#2B3656]"
                        />
                        <span className="text-[#2B3656]">{label}</span>
                      </label>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="spec-reply" className="text-xs font-semibold text-[#343F5C]">
                        Nội dung phản hồi
                      </label>
                      <button
                        type="button"
                        onClick={() => setReplyText(VERIFIED_TEMPLATES[0].body)}
                        className="text-[11px] font-semibold text-[#5B84BF] hover:underline"
                      >
                        Chèn mẫu chuẩn
                      </button>
                    </div>
                    <textarea
                      id="spec-reply"
                      rows={4}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Nhập phản hồi đã kiểm chứng nguồn cho người lao động..."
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
                          ? 'Đang gửi...'
                          : 'Gửi phản hồi an toàn'
                        : 'Cần xác nhận đủ 6/6 tiêu chí để gửi'}
                    </span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* === RCN REVIEW === */}
      {activeScreen === 'rcn_review' && (
        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
          <h2 className="font-display text-xl font-bold">
            Rà soát mốc thời gian &amp; phản ví dụ RCN (Ca #214)
          </h2>
          <p className="text-sm text-[#6B7794]">
            Kiểm tra các mốc chuyển chủ / báo trước nghỉ việc được người lao động chia sẻ.
          </p>
          {rcnReview.violations.map((v) => (
            <div
              key={v.milestoneId}
              className="rounded-2xl bg-[#FDECEF] border border-[#E8BCC8] p-4 space-y-1 text-sm text-[#9B2C3F]"
            >
              <p className="font-bold flex items-center gap-2">
                <AlertTriangle size={16} /> {v.label}
              </p>
              <p>{v.counterexample}</p>
              <p className="text-xs opacity-80">{v.ruleCitation}</p>
            </div>
          ))}
        </div>
      )}

      {/* === TEMPLATES === */}
      {activeScreen === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {VERIFIED_TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <h3 className="font-display text-base font-bold text-[#2B3656]">{tpl.title}</h3>
                <p className="text-xs text-[#46567F] leading-relaxed">{tpl.body}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setReplyText(tpl.body);
                  setActiveScreen('active_case');
                  onNotify('Đã chèn mẫu phản hồi vào khung soạn thảo.', 'info');
                }}
                className="px-4 py-2 rounded-xl bg-[#EFF4FE] text-[#2B3656] text-xs font-semibold hover:bg-[#D9EBFB]"
              >
                Dùng mẫu này
              </button>
            </div>
          ))}
        </div>
      )}

      {/* === CLOSED CASES === */}
      {activeScreen === 'closed' && (
        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
          <h2 className="font-display text-lg font-bold">Ca đã đóng ({closedCases.length})</h2>
          {closedCases.length === 0 ? (
            <p className="text-sm text-[#6B7794]">Chưa có ca nào được đóng trong phiên này.</p>
          ) : (
            closedCases.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-sm">{c.code} · {c.topic}</p>
                  <p className="text-xs text-[#6B7794]">{c.workerAlias}</p>
                </div>
                <button
                  type="button"
                  onClick={() => mutateCase({ caseId: c.id, action: 'reopen' }, `Đã mở lại ${c.code}.`)}
                  className="px-3 py-1.5 rounded-xl border border-[#D5DDEE] text-xs font-semibold"
                >
                  Mở lại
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
        title="Chuyển tuyến xin ý kiến chuyên gia pháp lý"
        description="Ghi rõ điểm vướng mắc để chuyên gia pháp lý xem xét mà không lộ thông tin định danh cá nhân."
        footer={
          <>
            <button
              type="button"
              onClick={() => setEscalateOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={async () => {
                if (!activeCase) return;
                const ok = await mutateCase(
                  { caseId: activeCase.id, action: 'escalate', note: escalateNote },
                  'Đã chuyển tuyến ca sang chuyên gia pháp lý.'
                );
                if (ok) {
                  setEscalateOpen(false);
                  setEscalateNote('');
                }
              }}
              className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold"
            >
              Xác nhận chuyển tuyến
            </button>
          </>
        }
      >
        <textarea
          rows={3}
          value={escalateNote}
          onChange={(e) => setEscalateNote(e.target.value)}
          placeholder="Mô tả câu hỏi chuyên sâu cần luật sư đối tác rà soát..."
          className="w-full p-3.5 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
        />
      </Modal>
    </AppShell>
  );
}
