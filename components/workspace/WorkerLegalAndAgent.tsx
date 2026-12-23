'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CalendarClock,
  CheckCircle2,
  Compass,
  Cpu,
  FileImage,
  FileText,
  Lock,
  Paperclip,
  PhoneCall,
  Scale,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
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
  authToken?: string;
  lawPacks: LawPack[];
  reconcileResult: ReconcileResult | null;
  activeTasks: ActiveEvidenceTask[];
  onUpdateTaskStatus: (id: string, status: 'completed' | 'skipped') => void;
  rcnMilestones: RcnMilestone[];
  onUpdateRcnDay: (id: string, dayOffset: number) => void;
  onSealDocumentToVault?: (doc: { name: string; sha256: string; mimeType: string }) => void;
  onNotify: (text: string, tone?: 'ok' | 'warn' | 'danger' | 'info') => void;
}

interface AttachmentSummaryItem {
  name: string;
  mimeType: string;
  kind: 'image' | 'pdf' | 'text';
  byteSize: number;
  sha256: string;
}

interface AgentAiMeta {
  routeTier?: string;
  model?: string;
  promptVersion?: string;
  retrievalMode?: string;
  cacheHit?: boolean;
  cacheMatchType?: string;
  toolsCalled?: string[];
  toolTraces?: { toolName: string; ok: boolean; durationMs: number }[];
  guardrailFlags?: string[];
  latencyMs?: number;
  inputTokens?: number;
  outputTokens?: number;
  estimatedCostUsd?: number;
  errorCode?: string;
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
  aiErrorCode?: string;
  attachmentsSummary?: AttachmentSummaryItem[];
  aiMeta?: AgentAiMeta;
}

interface PendingUploadFile {
  id: string;
  file: File;
  kind: 'image' | 'pdf' | 'text';
  previewUrl?: string;
}

interface AgentHistoryItem {
  id: string;
  q: string;
  attachedNames: string[];
  res: AgentResponse;
}

const ACCEPTED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'text/plain',
  'text/markdown',
  'text/csv',
]);

const MAX_FILES = 3;
const MAX_BYTES = 8 * 1024 * 1024;

function inferFileMime(file: File): string {
  if (file.type && ACCEPTED_MIME_TYPES.has(file.type.toLowerCase())) {
    return file.type.toLowerCase();
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.md')) return 'text/markdown';
  if (lower.endsWith('.csv')) return 'text/csv';
  if (lower.endsWith('.txt')) return 'text/plain';
  return file.type || 'application/octet-stream';
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function renderInlineTokens(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRe = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\*[^*\n]+\*)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(text.slice(lastIdx, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={`b-${keyIdx++}`} className="font-semibold text-[#1E2744]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={`c-${keyIdx++}`}
          className="px-1.5 py-0.5 rounded bg-[#EFF4FE] border border-[#D5DDEE] font-mono text-[12px] text-[#2B3656]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={`i-${keyIdx++}`} className="italic text-[#46567F]">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIdx = match.index + token.length;
  }

  if (lastIdx < text.length) {
    nodes.push(text.slice(lastIdx));
  }
  return nodes;
}

function renderFormattedAnswer(text: string): React.ReactNode {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-sm text-[#2B3656] leading-relaxed">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trimEnd();
        if (!line.trim()) {
          return <div key={idx} className="h-1" />;
        }
        const headingMatch = line.match(/^\s*#{1,4}\s+(.*)$/);
        if (headingMatch) {
          return (
            <p key={idx} className="font-bold text-[#1E2744] pt-1">
              {renderInlineTokens(headingMatch[1])}
            </p>
          );
        }
        const bulletMatch = line.match(/^\s*[-*•]\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#5B84BF] shrink-0" />
              <span className="flex-1">{renderInlineTokens(bulletMatch[1])}</span>
            </div>
          );
        }
        const numMatch = line.match(/^\s*(\d+\.)\s+(.*)$/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-0.5">
              <span className="font-semibold text-[#5B84BF] shrink-0">{numMatch[1]}</span>
              <span className="flex-1">{renderInlineTokens(numMatch[2])}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineTokens(line)}</p>;
      })}
    </div>
  );
}

export function WorkerLegalAndAgent({
  activeScreen,
  authToken,
  lawPacks,
  reconcileResult,
  activeTasks,
  onUpdateTaskStatus,
  rcnMilestones,
  onUpdateRcnDay,
  onSealDocumentToVault,
  onNotify,
}: WorkerLegalAndAgentProps) {
  const { t, lang, countryLabel } = useI18n();

  // Legal Compass state
  const [countryCode, setCountryCode] = useState('TW');
  const [asOfDate, setAsOfDate] = useState('2026-11-15');
  const [topicFilter, setTopicFilter] = useState<string>('all');

  // Rights Agent state (Multimodal OCR + SSE Streaming)
  const [question, setQuestion] = useState('');
  const [agentBusy, setAgentBusy] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [activeTools, setActiveTools] = useState<string[]>([]);
  const [pendingFiles, setPendingFiles] = useState<PendingUploadFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [sealedHashes, setSealedHashes] = useState<Record<string, boolean>>({});
  const [agentHistory, setAgentHistory] = useState<AgentHistoryItem[]>([]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Revoke object URLs on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      pendingFiles.forEach((pf) => {
        if (pf.previewUrl) URL.revokeObjectURL(pf.previewUrl);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    () => (reconcileResult ? buildErrHypotheses(reconcileResult, completedTaskIds) : []),
    [reconcileResult, completedTaskIds]
  );

  const rcnResult = useMemo(() => evaluateRcnTimeline(rcnMilestones), [rcnMilestones]);

  const addFiles = (incoming: FileList | File[]) => {
    const list = Array.from(incoming);
    if (list.length === 0) return;

    const next: PendingUploadFile[] = [];
    for (const file of list) {
      if (pendingFiles.length + next.length >= MAX_FILES) {
        onNotify(t('wAgentUploadHint'), 'warn');
        break;
      }
      const mime = inferFileMime(file);
      if (!ACCEPTED_MIME_TYPES.has(mime)) {
        onNotify(`${file.name}: ${t('wAgentUploadHint')}`, 'warn');
        continue;
      }
      if (file.size === 0 || file.size > MAX_BYTES) {
        onNotify(`${file.name}: max 8 MB`, 'warn');
        continue;
      }
      const kind: 'image' | 'pdf' | 'text' = mime.startsWith('image/')
        ? 'image'
        : mime === 'application/pdf'
        ? 'pdf'
        : 'text';
      const normalizedFile =
        file.type === mime ? file : new File([file], file.name, { type: mime });
      next.push({
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file: normalizedFile,
        kind,
        previewUrl: kind === 'image' ? URL.createObjectURL(normalizedFile) : undefined,
      });
    }

    if (next.length > 0) {
      setPendingFiles((prev) => [...prev, ...next]);
    }
  };

  const removePendingFile = (id: string) => {
    setPendingFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((f) => f.id !== id);
    });
  };

  const clearPendingFiles = () => {
    setPendingFiles((prev) => {
      prev.forEach((f) => {
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
      });
      return [];
    });
  };

  const askAgent = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean && pendingFiles.length === 0) {
      onNotify(t('wAgentPlaceholder'), 'warn');
      return;
    }

    const filesToSend = [...pendingFiles];
    const displayPrompt = clean || t('wAgentContractScanCta');
    const attachedNames = filesToSend.map((f) => f.file.name);

    setAgentBusy(true);
    setStreamingText('');
    setActiveTools([]);

    try {
      const form = new FormData();
      form.append('question', clean);
      form.append('countryCode', countryCode);
      form.append('asOfDate', asOfDate);
      form.append('lang', lang);
      form.append(
        'shortfallSummary',
        reconcileResult ? reconcileResult.guardProof.summary : t('wEmptyTitle')
      );
      form.append('stream', 'true');
      for (const item of filesToSend) {
        form.append('files', item.file, item.file.name);
      }

      const headers: Record<string, string> = {};
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch('/api/agent', {
        method: 'POST',
        headers,
        body: form,
      });

      const contentType = (res.headers.get('content-type') ?? '').toLowerCase();

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        onNotify(errData.error ?? t('errServerOffline'), 'danger');
        return;
      }

      if (contentType.includes('text/event-stream') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let finalPayload: AgentResponse | null = null;
        let accumulatedText = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const blocks = buffer.split('\n\n');
          buffer = blocks.pop() ?? '';

          for (const block of blocks) {
            const lines = block.split('\n');
            let eventName = 'message';
            let dataStr = '';
            for (const line of lines) {
              if (line.startsWith('event:')) eventName = line.slice(6).trim();
              if (line.startsWith('data:')) dataStr += line.slice(5).trim();
            }
            if (!dataStr) continue;
            try {
              const parsed = JSON.parse(dataStr);
              if (eventName === 'delta' && typeof parsed.text === 'string') {
                accumulatedText += parsed.text;
                setStreamingText(accumulatedText);
              } else if (eventName === 'tool_call' && typeof parsed.name === 'string') {
                setActiveTools((prev) =>
                  prev.includes(parsed.name) ? prev : [...prev, parsed.name]
                );
              } else if (eventName === 'done') {
                finalPayload = parsed as AgentResponse;
              }
            } catch {
              // Ignore partial non-JSON lines
            }
          }
        }

        // Flush any trailing SSE block without final double-newline
        if (buffer.trim()) {
          const lines = buffer.split('\n');
          let eventName = 'message';
          let dataStr = '';
          for (const line of lines) {
            if (line.startsWith('event:')) eventName = line.slice(6).trim();
            if (line.startsWith('data:')) dataStr += line.slice(5).trim();
          }
          if (dataStr) {
            try {
              const parsed = JSON.parse(dataStr);
              if (eventName === 'done') {
                finalPayload = parsed as AgentResponse;
              }
            } catch {
              // Ignore malformed tail
            }
          }
        }

        if (finalPayload) {
          setAgentHistory((prev) => [
            { id: `ag-${Date.now()}`, q: displayPrompt, attachedNames, res: finalPayload! },
            ...prev,
          ]);
          setQuestion('');
          clearPendingFiles();
        }
      } else {
        const data = (await res.json()) as AgentResponse;
        setAgentHistory((prev) => [
          { id: `ag-${Date.now()}`, q: displayPrompt, attachedNames, res: data },
          ...prev,
        ]);
        setQuestion('');
        clearPendingFiles();
      }
    } catch {
      onNotify(t('errServerOffline'), 'danger');
    } finally {
      setAgentBusy(false);
      setStreamingText('');
      setActiveTools([]);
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
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files?.length) {
              addFiles(e.dataTransfer.files);
            }
          }}
          className={`bg-white rounded-3xl border p-6 mg-card-shadow space-y-4 transition ${
            isDragging ? 'border-[#5B84BF] bg-[#EFF4FE]/60 ring-2 ring-[#5B84BF]/30' : 'border-[#E2E8F4]'
          }`}
        >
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
                disabled={agentBusy}
                onClick={() => askAgent(sample)}
                className="px-3 py-1.5 rounded-xl bg-[#EFF4FE] hover:bg-[#D9EBFB] text-xs font-semibold text-[#2B3656] text-left transition disabled:opacity-50"
              >
                {sample}
              </button>
            ))}
          </div>

          {/* Pending Multimodal Attachments Preview */}
          {pendingFiles.length > 0 && (
            <div className="flex flex-wrap gap-2.5 pt-1" data-testid="agent-pending-files">
              {pendingFiles.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-[#F8FAFE] border border-[#99BEE0] text-xs text-[#2B3656] max-w-full"
                >
                  {item.kind === 'image' && item.previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="w-9 h-9 rounded-lg object-cover border border-[#D5DDEE] shrink-0"
                    />
                  ) : item.kind === 'pdf' ? (
                    <div className="w-9 h-9 rounded-lg bg-[#FDECEF] text-[#9B2C3F] flex items-center justify-center shrink-0">
                      <FileText size={16} />
                    </div>
                  ) : (
                    <div className="w-9 h-9 rounded-lg bg-[#EFF4FE] text-[#5B84BF] flex items-center justify-center shrink-0">
                      <FileText size={16} />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold truncate max-w-[180px]">{item.file.name}</p>
                    <p className="text-[11px] text-[#6B7794] font-mono">
                      {item.kind.toUpperCase()} · {formatBytes(item.file.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={t('wAgentRemoveFileAria', { name: item.file.name })}
                    onClick={() => removePendingFile(item.id)}
                    className="p-1 rounded-lg hover:bg-[#E2E8F4] text-[#6B7794] transition"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Multimodal Composer Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askAgent(question);
            }}
            className="space-y-2.5"
          >
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                ref={fileInputRef}
                id="agent-file-input"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,application/pdf,.txt,.md,.csv"
                onChange={(e) => {
                  if (e.target.files) addFiles(e.target.files);
                  e.target.value = '';
                }}
                className="sr-only"
              />
              <button
                type="button"
                disabled={agentBusy || pendingFiles.length >= MAX_FILES}
                onClick={() => fileInputRef.current?.click()}
                aria-label={t('wAgentUploadBtn')}
                title={t('wAgentUploadBtn')}
                className="h-12 px-4 rounded-2xl bg-[#EFF4FE] border border-[#99BEE0] text-[#2B3656] text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#D9EBFB] disabled:opacity-50 whitespace-nowrap shrink-0 transition"
              >
                <Paperclip size={15} className="text-[#5B84BF]" />
                <span>{t('wAgentUploadBtn')}</span>
              </button>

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
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B7794] px-1">
              <span className="inline-flex items-center gap-1.5">
                <Lock size={12} className="text-[#5B84BF] shrink-0" />
                <span>{isDragging ? t('wAgentDropPrompt') : t('wAgentUploadHint')}</span>
              </span>
            </div>
          </form>
        </div>

        {/* Live SSE Streaming & Tool Execution Preview */}
        {agentBusy && (
          <div
            data-testid="agent-streaming-card"
            className="bg-white rounded-3xl border border-[#99BEE0] p-6 mg-card-shadow space-y-3"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5B84BF]">
              <Sparkles size={15} className="animate-pulse shrink-0" />
              <span>{t('wAgentStreaming')}</span>
            </div>
            {activeTools.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {activeTools.map((tool) => (
                  <span
                    key={tool}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EFF4FE] border border-[#D5DDEE] text-[11px] font-mono text-[#2B3656]"
                  >
                    <Wrench size={12} className="text-[#5B84BF]" />
                    <span>{t('wAgentToolRunning', { tool })}</span>
                  </span>
                ))}
              </div>
            )}
            {streamingText && renderFormattedAnswer(streamingText)}
          </div>
        )}

        {/* Conversation Responses */}
        <div className="space-y-4">
          {agentHistory.length === 0 && !agentBusy ? (
            <div className="bg-white rounded-3xl border border-[#E2E8F4] p-8 text-center text-sm text-[#6B7794]">
              {t('wAgentEmpty')}
            </div>
          ) : (
            agentHistory.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#5B84BF]">{t('wAgentYourQ')}</p>
                  <p className="font-semibold text-sm text-[#2B3656]">{item.q}</p>
                  {item.attachedNames.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.attachedNames.map((name) => (
                        <span
                          key={name}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F8FAFE] border border-[#D5DDEE] text-[11px] font-medium text-[#46567F]"
                        >
                          <FileImage size={12} className="text-[#5B84BF]" />
                          <span>{name}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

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

                {item.res.aiNotice && (
                  <div className="rounded-2xl bg-[#FFF6DF] border border-[#E7B24C] px-4 py-2.5 text-xs text-[#7A530B] flex items-center gap-2">
                    <AlertTriangle size={14} className="shrink-0" />
                    <span>{item.res.aiNotice}</span>
                  </div>
                )}

                <div className="rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7794]">
                    <span>{t('wAgentLawPack', { ver: item.res.lawPackVersion })}</span>
                    <div className="flex flex-wrap items-center gap-2">
                      {item.res.aiMeta?.cacheHit && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#DDF3EA] text-[#25775C] font-mono text-[11px]">
                          {t('wAgentCacheHit', {
                            type: item.res.aiMeta.cacheMatchType ?? 'hit',
                          })}
                        </span>
                      )}
                      {item.res.aiMeta?.model && item.res.aiMeta.model !== 'none' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EFF4FE] text-[#46567F] font-mono text-[11px]">
                          <Cpu size={11} />
                          <span>{item.res.aiMeta.model}</span>
                        </span>
                      )}
                      {typeof item.res.aiMeta?.latencyMs === 'number' && (
                        <span className="font-mono text-[11px] text-[#6B7794]">
                          {item.res.aiMeta.latencyMs}ms
                        </span>
                      )}
                      {item.res.aiEnhanced && (
                        <span className="inline-flex items-center gap-1 text-[#5B84BF] font-semibold">
                          <Sparkles size={13} /> {t('wAgentAiNote')}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Executed Deterministic Tool Traces */}
                  {item.res.aiMeta?.toolTraces && item.res.aiMeta.toolTraces.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {item.res.aiMeta.toolTraces.map((tr, idx) => (
                        <span
                          key={`${tr.toolName}-${idx}`}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-[#D5DDEE] text-[11px] font-mono text-[#2B3656]"
                        >
                          <Wrench size={11} className="text-[#5B84BF]" />
                          <span>
                            {tr.toolName} ({tr.durationMs}ms)
                          </span>
                        </span>
                      ))}
                    </div>
                  )}

                  {renderFormattedAnswer(item.res.answer)}

                  {/* Analyzed Attachments SHA-256 + 1-Click Local Z0 Vault Seal */}
                  {item.res.attachmentsSummary && item.res.attachmentsSummary.length > 0 && (
                    <div className="pt-2 border-t border-[#E2E8F4] space-y-2">
                      {item.res.attachmentsSummary.map((doc) => {
                        const alreadySealed = Boolean(sealedHashes[doc.sha256]);
                        return (
                          <div
                            key={doc.sha256}
                            className="rounded-xl bg-white border border-[#D5DDEE] px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-[#2B3656] truncate">
                                {doc.name} · {formatBytes(doc.byteSize)}
                              </p>
                              <p className="font-mono text-[11px] text-[#5B84BF] truncate max-w-[300px]">
                                {doc.sha256}
                              </p>
                            </div>
                            {onSealDocumentToVault && (
                              <button
                                type="button"
                                disabled={alreadySealed}
                                onClick={() => {
                                  onSealDocumentToVault({
                                    name: doc.name,
                                    sha256: doc.sha256,
                                    mimeType: doc.mimeType,
                                  });
                                  setSealedHashes((prev) => ({ ...prev, [doc.sha256]: true }));
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFF4FE] hover:bg-[#D9EBFB] disabled:bg-[#DDF3EA] disabled:text-[#25775C] text-[#2B3656] text-[11px] font-semibold transition shrink-0"
                              >
                                <ShieldCheck size={13} />
                                <span>
                                  {alreadySealed ? t('statusVerified') : t('wAgentSealDocBtn')}
                                </span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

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

        {errHypotheses.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-[#D5DDEE] p-8 text-center text-sm text-[#6B7794]">
            {t('wEmptyDesc')}
          </div>
        ) : (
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
                      {formatMoneyMinor(hyp.minClaimMinor, reconcileResult?.currency ?? 'VND')}
                    </strong>
                  </div>
                  <span className="text-[#99BEE0] font-bold">→</span>
                  <div className="text-right">
                    <span className="text-xs text-[#6B7794] block">{t('wErrMaxEst')}</span>
                    <strong className="font-display text-lg text-[#5B84BF]">
                      {formatMoneyMinor(hyp.maxClaimMinor, reconcileResult?.currency ?? 'VND')}
                    </strong>
                  </div>
                </div>
                <p className="text-xs text-[#46567F]">{hyp.missingEvidence}</p>
              </div>
            ))}
          </div>
        )}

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
