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
import { useI18n } from '@/components/i18n/I18nProvider';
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
  const { t, countryLabel } = useI18n();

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
    () => activeTasks.filter((tk) => tk.status === 'completed').map((tk) => tk.id),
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
      onNotify(t('wAgentPlaceholder'), 'warn');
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
        onNotify(data.error ?? t('errServerOffline'), 'danger');
        return;
      }
      setAgentHistory((prev) => [
        { id: `ag-${Date.now()}`, q: clean, res: data as AgentResponse },
        ...prev,
      ]);
      setQuestion('');
    } catch {
      onNotify(t('errServerOffline'), 'danger');
    } finally {
      setAgentBusy(false);
    }
  };

  if (activeScreen === 'legal') {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold">{t('wLegalTitle')}</h2>
              <p className="text-sm text-[#6B7794] mt-1">{t('wLegalDesc')}</p>
            </div>
            <StatusLabel
              tone={legalQuery.supported ? 'ok' : 'warn'}
              label={legalQuery.supported ? t('wLegalApprovedBadge') : t('wLegalUnapprovedBadge')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="space-y-1">
              <label htmlFor="lc-country" className="text-xs font-semibold text-[#343F5C]">
                {t('wLegalCountry')}
              </label>
              <select
                id="lc-country"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              >
                <option value="TW">{countryLabel('TW')} ({t('statusApproved')})</option>
                <option value="KR">{countryLabel('KR')} ({t('statusApproved')})</option>
                <option value="MY">{countryLabel('MY')} ({t('statusApproved')})</option>
                <option value="JP">{countryLabel('JP')} ({t('statusPendingReview')})</option>
                <option value="SG">{countryLabel('SG')} ({t('statusPendingReview')})</option>
                <option value="SA">{countryLabel('SA')} ({t('statusUnsupported')})</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="lc-date" className="text-xs font-semibold text-[#343F5C]">
                {t('wLegalAsOf')}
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
                {t('wLegalTopic')}
              </label>
              <select
                id="lc-topic"
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              >
                <option value="all">{t('wLegalTopicAll')}</option>
                <option value="overtime">{t('wLegalTopicOt')}</option>
                <option value="housing_deduction">{t('wLegalTopicHousing')}</option>
                <option value="minimum_wage">{t('wLegalTopicMinWage')}</option>
                <option value="passport_retention">{t('wLegalTopicPassport')}</option>
              </select>
            </div>
          </div>

          <p className="text-xs font-medium text-[#46567F] bg-[#F8FAFE] rounded-2xl px-4 py-3 border border-[#E2E8F4]">
            {legalQuery.message}
          </p>
        </div>

        {!legalQuery.supported ? (
          <div className="bg-white rounded-3xl border border-[#E7B24C] p-6 space-y-2">
            <StatusLabel tone="warn" label={t('wLegalUnsupportedTitle')} />
            <p className="text-sm text-[#343F5C]">{t('wLegalUnsupportedDesc')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {legalQuery.rules.map((rule) => (
              <div
                key={rule.id}
                className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7794]">
                  <span className="font-mono font-semibold text-[#5B84BF]">{rule.id}</span>
                  <span>{t('wLegalEffectiveFrom', { date: rule.effectiveFrom })}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#2B3656]">{rule.title}</h3>
                <p className="text-sm text-[#46567F] leading-relaxed">{rule.summary}</p>
                <div className="rounded-xl bg-[#F8FAFE] px-3.5 py-2 font-mono text-xs text-[#2B3656] border border-[#E2E8F4] break-words">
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
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold flex items-center gap-2">
                <Bot size={20} className="text-[#5B84BF] shrink-0" />
                <span>{t('wAgentTitle')}</span>
              </h2>
              <p className="text-sm text-[#6B7794] mt-1">{t('wAgentDesc')}</p>
            </div>
            <select
              aria-label={t('wLegalCountry')}
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="h-10 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-xs font-semibold"
            >
              <option value="TW">{countryLabel('TW')} ({t('statusApproved')})</option>
              <option value="KR">{countryLabel('KR')} ({t('statusApproved')})</option>
              <option value="MY">{countryLabel('MY')} ({t('statusApproved')})</option>
              <option value="SA">{countryLabel('SA')} ({t('statusUnsupported')})</option>
            </select>
          </div>

          {/* Suggested quick prompts */}
          <div className="flex flex-wrap gap-2">
            {[t('wAgentQ1'), t('wAgentQ2'), t('wAgentQ3')].map((sample) => (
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
              {t('wAgentPlaceholder')}
            </label>
            <input
              id="agent-q"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={t('wAgentPlaceholder')}
              className="flex-1 h-12 px-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm focus:outline-none focus:border-[#5B84BF]"
            />
            <button
              type="submit"
              disabled={agentBusy}
              className="h-12 px-5 rounded-2xl bg-[#2B3656] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-50 whitespace-nowrap shrink-0 transition"
            >
              <Send size={15} />
              <span>{agentBusy ? t('wAgentBusy') : t('wAgentAskBtn')}</span>
            </button>
          </form>
        </div>

        {/* Conversation Responses */}
        <div className="space-y-4">
          {agentHistory.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E2E8F4] p-8 text-center text-sm text-[#6B7794]">
              {t('wAgentEmpty')}
            </div>
          ) : (
            agentHistory.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4"
              >
                <p className="text-xs font-semibold text-[#5B84BF]">{t('wAgentYourQ')}</p>
                <p className="font-semibold text-sm text-[#2B3656]">{item.q}</p>

                {item.res.safetyAlert && (
                  <div className="rounded-2xl bg-[#FDECEF] border border-[#E8BCC8] p-4 space-y-3">
                    <div className="flex items-center gap-2 text-[#9B2C3F] font-bold text-sm">
                      <ShieldAlert size={18} className="shrink-0" />
                      <span>{t('wAgentSafetyBanner')}</span>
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
                    <span>{t('wAgentLawPack', { ver: item.res.lawPackVersion })}</span>
                    {item.res.aiEnhanced && (
                      <span className="inline-flex items-center gap-1 text-[#5B84BF] font-semibold">
                        <Sparkles size={13} /> {t('wAgentAiNote')}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#2B3656] whitespace-pre-line leading-relaxed">
                    {item.res.answer}
                  </p>
                  {item.res.citations.length > 0 && (
                    <div className="pt-2 border-t border-[#E2E8F4] space-y-1">
                      <p className="text-[11px] font-bold text-[#46567F]">{t('wAgentCitations')}</p>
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
            <Compass size={20} className="text-[#5B84BF] shrink-0" />
            <span>{t('wErrTitle')}</span>
          </h2>
          <p className="text-sm text-[#6B7794]">{t('wErrDesc')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {errHypotheses.map((hyp) => (
            <div
              key={hyp.id}
              className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusLabel
                  tone={hyp.confidence === 'high' ? 'ok' : 'warn'}
                  label={hyp.confidence === 'high' ? t('wErrNarrow') : t('wErrNeedMore')}
                />
                <span className="text-xs text-[#6B7794]">{hyp.basis}</span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#2B3656]">{hyp.title}</h3>
              <div className="rounded-2xl bg-[#F8FAFE] p-4 border border-[#E2E8F4] flex items-center justify-between tabular-nums gap-2">
                <div>
                  <span className="text-xs text-[#6B7794] block">{t('wErrMinEst')}</span>
                  <strong className="font-display text-lg text-[#2B3656]">
                    {formatMoneyMinor(hyp.minClaimMinor, reconcileResult.currency)}
                  </strong>
                </div>
                <span className="text-[#99BEE0] font-bold">→</span>
                <div className="text-right">
                  <span className="text-xs text-[#6B7794] block">{t('wErrMaxEst')}</span>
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
          <h3 className="font-display text-lg font-bold">{t('wErrTasksTitle')}</h3>
          <div className="divide-y divide-[#E2E8F4]">
            {activeTasks.map((task) => (
              <div
                key={task.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <p className="font-semibold text-sm text-[#2B3656]">{task.title}</p>
                  <p className="text-xs text-[#6B7794]">{task.reason}</p>
                  <p className="text-xs font-mono text-[#5B84BF] tabular-nums">
                    {t('wErrUncertainty')} ±{formatMoneyMinor(task.uncertaintyBeforeMinor, 'VND')} → ±
                    {formatMoneyMinor(task.uncertaintyAfterMinor, 'VND')}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {task.status === 'completed' ? (
                    <StatusLabel tone="ok" label={t('wErrCompleted')} />
                  ) : task.status === 'skipped' ? (
                    <StatusLabel tone="neutral" label={t('wErrSkipped')} />
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateTaskStatus(task.id, 'completed');
                          onNotify(t('wErrCompleted'), 'ok');
                        }}
                        className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-90 transition"
                      >
                        {t('wErrDoBtn')}
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateTaskStatus(task.id, 'skipped')}
                        className="px-3.5 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold text-[#6B7794] hover:bg-[#F3F6FC] transition"
                      >
                        {t('skip')}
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
        <div className="min-w-0">
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <CalendarClock size={20} className="text-[#5B84BF] shrink-0" />
            <span>{t('wRcnTitle')}</span>
          </h2>
          <p className="text-sm text-[#6B7794] mt-1">{t('wRcnDesc')}</p>
        </div>
        <StatusLabel
          tone={rcnResult.feasible ? 'ok' : 'danger'}
          label={
            rcnResult.feasible
              ? t('wRcnFeasible')
              : t('wRcnConflicts', { count: rcnResult.violations.length })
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
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[#2B3656]">{m.label}</p>
                  <p className="text-xs text-[#6B7794] mt-0.5">{m.ruleCitation}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <label htmlFor={`rcn-day-${m.id}`} className="text-xs font-semibold text-[#46567F]">
                    {t('wRcnPlannedDay')}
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
                    <AlertTriangle size={14} className="shrink-0" /> {violation.reason}
                  </p>
                  <p>{violation.counterexample}</p>
                </div>
              ) : (
                <p className="text-xs text-[#25775C] font-semibold flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="shrink-0" />{' '}
                  {t('wRcnDayValid', { day: m.dayOffset })}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
