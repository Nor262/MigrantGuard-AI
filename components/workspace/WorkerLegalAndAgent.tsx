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
