'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CalendarClock,
  CheckCircle2,
  Compass,
  PhoneCall,
  Scale,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { StatusLabel } from '@/components/ui/StatusBadge';
import { evaluateRcnTimeline, queryLawRulesBitemporal } from '@/lib/legal';
import { buildErrHypotheses, formatMoneyMinor } from '@/lib/reconcile';
import type {
  ActiveEvidenceTask,
  LawPack,
  RcnMilestone,
  ReconcileResult,
  VerifiedChannel,
} from '@/lib/types';

interface WorkerLegalAndAgentProps {
  activeScreen: 'legal' | 'agent' | 'err' | 'rcn';
  lawPacks: LawPack[];
  reconcileResult: ReconcileResult;
  activeTasks: ActiveEvidenceTask[];
  onUpdateTaskStatus: (id: string, status: 'completed' | 'skipped') => void;
  rcnMilestones: RcnMilestone[];
  onUpdateRcnDay: (id: string, dayOffset: number) => void;
  onNotify: (text: string, tone?: 'ok' | 'warn' | 'danger' | 'info') => void;
}

interface AgentResponse {
  safetyAlert: boolean;
  supported: boolean;
  lawPackVersion: string;
  answer: string;
  citations: string[];
  emergencyChannels: VerifiedChannel[];
  disclaimer: string;
  aiEnhanced: boolean;
  aiNotice?: string;
}

export function WorkerLegalAndAgent({
  activeScreen,
  lawPacks,
  reconcileResult,
  activeTasks,
  onUpdateTaskStatus,
  rcnMilestones,
  onUpdateRcnDay,
  onNotify,
}: WorkerLegalAndAgentProps) {
  // Legal Compass state
  const [countryCode, setCountryCode] = useState('TW');
  const [asOfDate, setAsOfDate] = useState('2026-11-15');
  const [topicFilter, setTopicFilter] = useState<string>('all');

  // Rights Agent state
  const [question, setQuestion] = useState('');
  const [agentBusy, setAgentBusy] = useState(false);
  const [agentHistory, setAgentHistory] = useState<
    { id: string; q: string; res: AgentResponse }[]
  >([]);

  const legalQuery = useMemo(
    () =>
      queryLawRulesBitemporal({
        lawPacks,
        countryCode,
        asOfDate,
        topic: topicFilter === 'all' ? undefined : (topicFilter as never),
      }),
    [lawPacks, countryCode, asOfDate, topicFilter]
  );

  const completedTaskIds = useMemo(
    () => activeTasks.filter((t) => t.status === 'completed').map((t) => t.id),
    [activeTasks]
  );

  const errHypotheses = useMemo(
    () => buildErrHypotheses(reconcileResult, completedTaskIds),
    [reconcileResult, completedTaskIds]
  );

  const rcnResult = useMemo(() => evaluateRcnTimeline(rcnMilestones), [rcnMilestones]);

  const askAgent = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean) {
      onNotify('Nhập câu hỏi của bạn trước khi gửi.', 'warn');
      return;
    }
    setAgentBusy(true);
    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: clean,
          countryCode,
          asOfDate,
          shortfallSummary: reconcileResult.guardProof.summary,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error ?? 'Không gửi được câu hỏi.', 'danger');
        return;
      }
      setAgentHistory((prev) => [
        { id: `ag-${Date.now()}`, q: clean, res: data as AgentResponse },
        ...prev,
      ]);
      setQuestion('');
    } catch {
      onNotify('Lỗi kết nối tới Trợ lý quyền lợi.', 'danger');
    } finally {
      setAgentBusy(false);
    }
  };

  if (activeScreen === 'legal') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold">
                La bàn pháp lý hai chiều thời gian (Bitemporal)
              </h2>
              <p className="text-sm text-[#6B7794] mt-1">
                Chỉ trả về quy định từ gói luật đã duyệt hai người khớp đúng quốc gia và ngày hiệu
                lực — không bao giờ lấy luật nước khác thay thế.
              </p>
            </div>
            <StatusLabel
              tone={legalQuery.supported ? 'ok' : 'warn'}
              label={legalQuery.supported ? 'Đã có gói luật duyệt' : 'Chưa có gói luật duyệt'}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="space-y-1">
              <label htmlFor="lc-country" className="text-xs font-semibold text-[#343F5C]">
                Quốc gia làm việc
              </label>
              <select
                id="lc-country"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              >
                <option value="TW">Đài Loan (Đã duyệt)</option>
                <option value="KR">Hàn Quốc (Đã duyệt)</option>
                <option value="MY">Malaysia (Đã duyệt)</option>
                <option value="JP">Nhật Bản (Đang chờ duyệt)</option>
                <option value="SG">Singapore (Đang chờ duyệt)</option>
                <option value="SA">Ả Rập Xê Út (Chưa có dữ liệu)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="lc-date" className="text-xs font-semibold text-[#343F5C]">
                Ngày hiệu lực cần tra cứu
              </label>
              <input
                id="lc-date"
                type="date"
                value={asOfDate}
                onChange={(e) => setAsOfDate(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="lc-topic" className="text-xs font-semibold text-[#343F5C]">
                Chủ đề quyền lợi
              </label>
              <select
                id="lc-topic"
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              >
                <option value="all">Tất cả chủ đề</option>
                <option value="overtime">Làm thêm giờ &amp; ca đêm</option>
                <option value="housing_deduction">Khấu trừ chỗ ở</option>
                <option value="minimum_wage">Lương tối thiểu</option>
                <option value="passport_retention">Giữ hộ chiếu / giấy tờ</option>
              </select>
            </div>
          </div>

          <p className="text-xs font-medium text-[#46567F] bg-[#F8FAFE] rounded-2xl px-4 py-3 border border-[#E2E8F4]">
            {legalQuery.message}
          </p>
        </div>

        {!legalQuery.supported ? (
          <div className="bg-white rounded-3xl border border-[#E7B24C] p-6 space-y-2">
            <StatusLabel tone="warn" label="Chưa có gói luật được duyệt" />
            <p className="text-sm text-[#343F5C]">
              Quốc gia hoặc mốc thời gian bạn chọn hiện chưa có gói luật được duyệt hai bước. Hệ
              thống giữ nguyên trạng thái an toàn và không tự thay bằng luật nước khác.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {legalQuery.rules.map((rule) => (
              <div
                key={rule.id}
                className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow space-y-3"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-[#6B7794]">
                  <span className="font-mono font-semibold text-[#5B84BF]">{rule.id}</span>
                  <span>Hiệu lực từ {rule.effectiveFrom}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#2B3656]">{rule.title}</h3>
                <p className="text-sm text-[#46567F] leading-relaxed">{rule.summary}</p>
                <div className="rounded-xl bg-[#F8FAFE] px-3.5 py-2 font-mono text-xs text-[#2B3656] border border-[#E2E8F4]">
                  {rule.formulaText}
                </div>
                <p className="text-xs text-[#6B7794] flex items-center gap-1.5">
                  <Scale size={13} className="text-[#5B84BF] shrink-0" />
                  <span>{rule.sourceCitation}</span>
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (activeScreen === 'agent') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold flex items-center gap-2">
                <Bot size={20} className="text-[#5B84BF]" />
                <span>Trợ lý Quyền lợi có dẫn nguồn xác minh</span>
              </h2>
              <p className="text-sm text-[#6B7794] mt-1">
                Chỉ trả lời dựa trên gói luật đã duyệt cho quốc gia bạn chọn; tự bật cảnh báo an
                toàn khẩn cấp khi phát hiện dấu hiệu giữ hộ chiếu hoặc bị đe dọa.
              </p>
            </div>
            <select
              aria-label="Quốc gia ngữ cảnh trợ lý"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="h-10 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-xs font-semibold"
            >
              <option value="TW">Đài Loan (Đã duyệt)</option>
              <option value="KR">Hàn Quốc (Đã duyệt)</option>
              <option value="MY">Malaysia (Đã duyệt)</option>
              <option value="SA">Ả Rập Xê Út (Chưa có gói luật)</option>
            </select>
          </div>

          {/* Suggested quick prompts */}
          <div className="flex flex-wrap gap-2">
            {[
              'Tính hệ số tăng ca và trần khấu trừ chỗ ở tại Đài Loan thế nào?',
              'Chủ đang giữ hộ chiếu và thẻ cư trú của em, em phải làm sao?',
              'Tôi muốn viết lời hỏi Nhân sự lịch sự về khoản lệch lương 1.240.000 ₫.',
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => askAgent(sample)}
                className="px-3 py-1.5 rounded-xl bg-[#EFF4FE] hover:bg-[#D9EBFB] text-xs font-semibold text-[#2B3656] text-left transition"
              >
                {sample}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              askAgent(question);
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <label htmlFor="agent-q" className="sr-only">
              Nhập câu hỏi về quyền lao động
            </label>
            <input
              id="agent-q"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ví dụ: Công ty trừ 1.240.000 ₫ tiền ký túc xá có đúng hợp đồng không?"
              className="flex-1 h-12 px-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm focus:outline-none focus:border-[#5B84BF]"
            />
            <button
              type="submit"
              disabled={agentBusy}
              className="h-12 px-5 rounded-2xl bg-[#2B3656] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Send size={15} />
              <span>{agentBusy ? 'Đang đối chiếu...' : 'Hỏi trợ lý'}</span>
            </button>
          </form>
        </div>

        {/* Conversation Responses */}
        <div className="space-y-4">
          {agentHistory.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E2E8F4] p-8 text-center text-sm text-[#6B7794]">
              Hãy chọn một câu hỏi gợi ý bên trên hoặc đặt câu hỏi về lương, phụ lục hợp đồng, hay
              tình huống an toàn.
            </div>
          ) : (
            agentHistory.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4"
              >
                <p className="text-xs font-semibold text-[#5B84BF]">Câu hỏi của bạn</p>
                <p className="font-semibold text-sm text-[#2B3656]">{item.q}</p>

                {item.res.safetyAlert && (
                  <div className="rounded-2xl bg-[#FDECEF] border border-[#E8BCC8] p-4 space-y-3">
                    <div className="flex items-center gap-2 text-[#9B2C3F] font-bold text-sm">
                      <ShieldAlert size={18} />
                      <span>Cảnh báo an toàn khẩn cấp — ưu tiên bảo vệ bản thân trước</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {item.res.emergencyChannels.map((ch) => (
                        <div
                          key={ch.id}
                          className="rounded-xl bg-white p-3 border border-[#E8BCC8] flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#2B3656] truncate">{ch.name}</p>
                            <p className="text-[11px] text-[#6B7794]">{ch.hours}</p>
                          </div>
                          <a
                            href={`tel:${ch.phone.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#9B2C3F] text-white text-xs font-semibold shrink-0"
                          >
                            <PhoneCall size={12} />
                            <span>{ch.phone}</span>
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7794]">
                    <span>Gói luật: {item.res.lawPackVersion}</span>
                    {item.res.aiEnhanced && (
                      <span className="inline-flex items-center gap-1 text-[#5B84BF] font-semibold">
                        <Sparkles size={13} /> Diễn đạt hỗ trợ AI trên sự kiện đã kiểm chứng
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#2B3656] whitespace-pre-line leading-relaxed">
                    {item.res.answer}
                  </p>
                  {item.res.citations.length > 0 && (
                    <div className="pt-2 border-t border-[#E2E8F4] space-y-1">
                      <p className="text-[11px] font-bold text-[#46567F]">Nguồn dẫn chứng:</p>
                      {item.res.citations.map((c) => (
                        <p key={c} className="text-xs text-[#6B7794]">
                          · {c}
                        </p>
                      ))}
                    </div>
                  )}
                  <p className="text-[11px] text-[#6B7794] italic">{item.res.disclaimer}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  if (activeScreen === 'err') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-2">
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <Compass size={20} className="text-[#5B84BF]" />
            <span>Dựng lại quyền lợi (ERR) &amp; Gợi ý bằng chứng chủ động</span>
          </h2>
          <p className="text-sm text-[#6B7794]">
            Khi hồ sơ chưa đầy đủ, hệ thống tính khoảng ước lượng [tối thiểu – tối đa] thay vì đoán
            một con số duy nhất. Mọi gợi ý bổ sung bằng chứng đều cần bạn bấm chọn rõ ràng — không
            bao giờ tự động bật máy ảnh hay thu âm.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {errHypotheses.map((hyp) => (
            <div
              key={hyp.id}
              className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <StatusLabel
                  tone={hyp.confidence === 'high' ? 'ok' : 'warn'}
                  label={
                    hyp.confidence === 'high'
                      ? 'Khoảng ước lượng hẹp'
                      : 'Cần thêm bằng chứng để thu hẹp'
                  }
                />
                <span className="text-xs text-[#6B7794]">{hyp.basis}</span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#2B3656]">{hyp.title}</h3>
              <div className="rounded-2xl bg-[#F8FAFE] p-4 border border-[#E2E8F4] flex items-center justify-between tabular-nums">
                <div>
                  <span className="text-xs text-[#6B7794] block">Mức ước lượng thấp nhất</span>
                  <strong className="font-display text-lg text-[#2B3656]">
                    {formatMoneyMinor(hyp.minClaimMinor, reconcileResult.currency)}
                  </strong>
                </div>
                <span className="text-[#99BEE0] font-bold">→</span>
                <div className="text-right">
                  <span className="text-xs text-[#6B7794] block">Mức ước lượng cao nhất</span>
                  <strong className="font-display text-lg text-[#5B84BF]">
                    {formatMoneyMinor(hyp.maxClaimMinor, reconcileResult.currency)}
                  </strong>
                </div>
              </div>
              <p className="text-xs text-[#46567F]">{hyp.missingEvidence}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
          <h3 className="font-display text-lg font-bold">
            Đề xuất bổ sung bằng chứng (Bạn tự quyết định)
          </h3>
          <div className="divide-y divide-[#E2E8F4]">
            {activeTasks.map((task) => (
              <div
                key={task.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="font-semibold text-sm text-[#2B3656]">{task.title}</p>
                  <p className="text-xs text-[#6B7794]">{task.reason}</p>
                  <p className="text-xs font-mono text-[#5B84BF] tabular-nums">
                    Sai số ước tính: ±{formatMoneyMinor(task.uncertaintyBeforeMinor, 'VND')} → ±
                    {formatMoneyMinor(task.uncertaintyAfterMinor, 'VND')}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {task.status === 'completed' ? (
                    <StatusLabel tone="ok" label="Đã bổ sung" />
                  ) : task.status === 'skipped' ? (
                    <StatusLabel tone="neutral" label="Đã bỏ qua" />
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateTaskStatus(task.id, 'completed');
                          onNotify('Đã xác nhận bổ sung bằng chứng và thu hẹp khoảng ước lượng ERR.', 'ok');
                        }}
                        className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-90"
                      >
                        Thực hiện
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateTaskStatus(task.id, 'skipped')}
                        className="px-3.5 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold text-[#6B7794] hover:bg-[#F3F6FC]"
                      >
                        Bỏ qua
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // RCN Timeline Navigator
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <CalendarClock size={20} className="text-[#5B84BF]" />
            <span>Hoa tiêu quyền lợi (RCN) — Kiểm tra mốc chuyển chủ &amp; chấm dứt hợp đồng</span>
          </h2>
          <p className="text-sm text-[#6B7794] mt-1">
            Điều chỉnh ngày dự kiến để kiểm tra ngay xung đột thời hạn báo trước hoặc hạn chuyển
            chủ 60 ngày kèm phản ví dụ cụ thể.
          </p>
        </div>
        <StatusLabel
          tone={rcnResult.feasible ? 'ok' : 'danger'}
          label={
            rcnResult.feasible
              ? 'Lịch trình hợp lệ'
              : `Phát hiện ${rcnResult.violations.length} mốc xung đột`
          }
        />
      </div>

      <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
        {rcnMilestones.map((m) => {
          const violation = rcnResult.violations.find((v) => v.milestoneId === m.id);
          return (
            <div
              key={m.id}
              className={`rounded-2xl border p-4 space-y-3 ${
                violation ? 'border-[#E8BCC8] bg-[#FDECEF]/40' : 'border-[#E2E8F4] bg-[#F8FAFE]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm text-[#2B3656]">{m.label}</p>
                  <p className="text-xs text-[#6B7794] mt-0.5">{m.ruleCitation}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <label htmlFor={`rcn-day-${m.id}`} className="text-xs font-semibold text-[#46567F]">
                    Ngày dự kiến:
                  </label>
                  <input
                    id={`rcn-day-${m.id}`}
                    type="number"
                    min={1}
                    max={90}
                    value={m.dayOffset}
                    onChange={(e) => onUpdateRcnDay(m.id, Number(e.target.value) || 1)}
                    className="w-20 h-9 px-2.5 rounded-xl bg-white border border-[#D5DDEE] text-sm font-mono font-bold text-center tabular-nums"
                  />
                </div>
              </div>
              {violation ? (
                <div className="text-xs text-[#9B2C3F] space-y-1 pt-2 border-t border-[#E8BCC8]">
                  <p className="font-semibold flex items-center gap-1.5">
                    <AlertTriangle size={14} /> {violation.reason}
                  </p>
                  <p>{violation.counterexample}</p>
                </div>
              ) : (
                <p className="text-xs text-[#25775C] font-semibold flex items-center gap-1.5">
                  <CheckCircle2 size={14} /> Mốc ngày {m.dayOffset} đáp ứng điều kiện thời hạn quy định.
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
