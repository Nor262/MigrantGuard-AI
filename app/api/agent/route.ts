import { NextRequest, NextResponse } from 'next/server';
import {
  authenticateRequest,
  jsonResponse,
  parseSafeJsonBody,
  SECURITY_HEADERS,
  verifySameOrigin,
} from '@/lib/api-helpers';
import {
  MAX_ATTACHMENTS_PER_MESSAGE,
  validateAndPrepareAttachments,
  type PreparedAttachment,
  type RawAttachmentInput,
} from '@/lib/ai/attachments';
import {
  getAiResponseCache,
  routeAiQuery,
  type RouteTier,
} from '@/lib/ai/cache-router';
import {
  AiServiceError,
  classifyAiError,
  estimateModelCostUsd,
  estimateTokens,
  executeWithRetryAndTimeout,
  getGeminiClient,
  type AiModelId,
} from '@/lib/ai/client';
import {
  detectPromptInjection,
  detectSafetyDistressMultilingual,
  parseStructuredAgentJson,
  redactPiiBeforeLlm,
  validateAndSanitizeAiOutput,
} from '@/lib/ai/guardrails';
import {
  buildRightsAgentSystemPrompt,
  buildRightsAgentUserPrompt,
  LOCALIZED_DISCLAIMERS,
  LOCALIZED_DISTRESS_REPLY,
  LOCALIZED_INJECTION_BLOCKED,
  LOCALIZED_UNSUPPORTED_REPLY,
  PROMPT_REGISTRY_VERSION,
  RIGHTS_AGENT_OUTPUT_SCHEMA,
} from '@/lib/ai/prompts';
import { retrieveBitemporalRag } from '@/lib/ai/rag';
import { recordAiTelemetry } from '@/lib/ai/telemetry';
import {
  executeMcpTool,
  getGeminiToolDeclarations,
  type AiCallerRole,
  type ToolTraceRecord,
} from '@/lib/ai/tools';
import { sanitizePlainText } from '@/lib/security';
import {
  checkRateLimit,
  getServerStore,
  recordAudit,
  ROLE_RATE_LIMITS,
} from '@/lib/server-store';
import type { SupportedLang } from '@/lib/types';

const VALID_LANGS: ReadonlySet<SupportedLang> = new Set([
  'vi',
  'en',
  'id',
  'th',
  'tl',
  'my',
  'km',
  'ne',
]);

const DEFAULT_OCR_QUESTIONS: Record<SupportedLang, string> = {
  vi: 'Hãy đọc OCR và kiểm tra các điều khoản chính trong tài liệu/hợp đồng đính kèm, đối chiếu với gói luật đã duyệt và chỉ ra điểm cần lưu ý.',
  en: 'Please OCR and inspect the key clauses in the attached contract/document against the verified law pack, and highlight anything that needs clarification.',
  id: 'Mohon baca OCR dan periksa klausul utama dalam dokumen/kontrak terlampir dibandingkan paket hukum terverifikasi.',
  th: 'กรุณาอ่าน OCR และตรวจสอบข้อกำหนดสำคัญในสัญญา/เอกสารที่แนบมา เทียบกับชุดกฎหมายที่ผ่านการตรวจสอบ',
  tl: 'Pakibasa gamit ang OCR at suriin ang mga pangunahing probisyon sa nakalakip na kontrata/dokumento laban sa beripikadong batas.',
  my: 'ပူးတွဲပါ စာချုပ်/စာရွက်စာတမ်းကို OCR ဖြင့်ဖတ်ပြီး အတည်ပြုပြီးဥပဒေနှင့် တိုက်ဆိုင်စစ်ဆေးပေးပါ။',
  km: 'សូមអាន OCR និងពិនិត្យមើលលក្ខខណ្ឌសំខាន់ៗក្នុងកិច្ចសន្យា/ឯកសារដែលបានភ្ជាប់ ធៀបនឹងកញ្ចប់ច្បាប់ដែលបានអនុម័ត។',
  ne: 'कृपया संलग्न सम्झौता/कागजात OCR मार्फत पढेर प्रमाणित कानुन प्याकसँग तुलना गरी मुख्य बुँदाहरू जाँच गर्नुहोस्।',
};

function normalizeLang(raw: unknown): SupportedLang {
  const s = String(raw ?? 'vi').trim().toLowerCase() as SupportedLang;
  return VALID_LANGS.has(s) ? s : 'vi';
}

interface ParsedAgentRequest {
  question: string;
  countryCode: string;
  asOfDate: string;
  lang: SupportedLang;
  shortfallSummary: string;
  contractSnippet: string;
  stream: boolean;
  rawAttachments: RawAttachmentInput[];
}

async function parseAgentRequest(
  req: NextRequest
): Promise<{ ok: true; data: ParsedAgentRequest } | { ok: false; error: string }> {
  const contentType = (req.headers.get('content-type') ?? '').toLowerCase();

  if (contentType.includes('multipart/form-data')) {
    try {
      const form = await req.formData();
      const rawAttachments: RawAttachmentInput[] = [];
      const files = form.getAll('files');
      if (files.length > MAX_ATTACHMENTS_PER_MESSAGE) {
        return {
          ok: false,
          error: `Tối đa ${MAX_ATTACHMENTS_PER_MESSAGE} tệp đính kèm mỗi lượt hỏi.`,
        };
      }
      for (const entry of files) {
        if (entry instanceof File) {
          const buf = Buffer.from(await entry.arrayBuffer());
          rawAttachments.push({
            name: entry.name || 'document',
            mimeType: entry.type || 'application/octet-stream',
            dataBase64: buf.toString('base64'),
          });
        }
      }
      return {
        ok: true,
        data: {
          question: sanitizePlainText(String(form.get('question') ?? ''), 1600),
          countryCode: sanitizePlainText(String(form.get('countryCode') ?? 'TW'), 8).toUpperCase(),
          asOfDate: sanitizePlainText(
            String(form.get('asOfDate') ?? new Date().toISOString().slice(0, 10)),
            16
          ),
          lang: normalizeLang(form.get('lang')),
          shortfallSummary: sanitizePlainText(String(form.get('shortfallSummary') ?? ''), 500),
          contractSnippet: sanitizePlainText(String(form.get('contractSnippet') ?? ''), 3000),
          stream: String(form.get('stream') ?? '') === 'true',
          rawAttachments,
        },
      };
    } catch {
      return { ok: false, error: 'Không thể đọc dữ liệu tệp tải lên.' };
    }
  }

  // Allow up to 24 MB JSON body specifically for base64-encoded image/PDF contract attachments
  const parsed = await parseSafeJsonBody<Record<string, unknown>>(req, 24 * 1024 * 1024);
  if (!parsed.ok) return { ok: false, error: parsed.error };
  const body = parsed.data;
  const rawAttachments = Array.isArray(body.attachments)
    ? (body.attachments as RawAttachmentInput[])
    : [];

  return {
    ok: true,
    data: {
      question: sanitizePlainText(String(body.question ?? ''), 1600),
      countryCode: sanitizePlainText(String(body.countryCode ?? 'TW'), 8).toUpperCase(),
      asOfDate: sanitizePlainText(
        String(body.asOfDate ?? new Date().toISOString().slice(0, 10)),
        16
      ),
      lang: normalizeLang(body.lang),
      shortfallSummary: sanitizePlainText(String(body.shortfallSummary ?? ''), 500),
      contractSnippet: sanitizePlainText(String(body.contractSnippet ?? ''), 3000),
      stream: body.stream === true,
      rawAttachments,
    },
  };
}

function extractTextFromInteraction(interaction: {
  output_text?: string;
  steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
}): string {
  const parts: string[] = [];
  if (Array.isArray(interaction.steps)) {
    for (const step of interaction.steps) {
      if (step.type === 'model_output' && Array.isArray(step.content)) {
        for (const item of step.content) {
          if (item.type === 'text' && typeof item.text === 'string' && item.text.trim()) {
            parts.push(item.text);
          }
        }
      }
    }
  }
  const combined = parts.join('\n').trim();
  if (combined) return combined;
  return interaction.output_text?.trim() ?? '';
}

function buildMultimodalUserContent(
  userPrompt: string,
  attachments: PreparedAttachment[],
  standaloneContractSnippet?: string
): Array<Record<string, unknown>> {
  const parts: Array<Record<string, unknown>> = [{ type: 'text', text: userPrompt }];
  let hasTextAttachment = false;
  for (const att of attachments) {
    if (att.kind === 'image' && att.base64Data) {
      parts.push({
        type: 'image',
        data: att.base64Data,
        mime_type: att.mimeType,
      });
    } else if (att.kind === 'pdf' && att.base64Data) {
      parts.push({
        type: 'document',
        data: att.base64Data,
        mime_type: 'application/pdf',
      });
    } else if (att.kind === 'text' && att.extractedText) {
      hasTextAttachment = true;
      parts.push({
        type: 'text',
        text: `<attached_document name="${att.name}" mime="${att.mimeType}" sha256="${att.sha256}">\n${att.extractedText}\n</attached_document>`,
      });
    }
  }
  if (!hasTextAttachment && standaloneContractSnippet && standaloneContractSnippet.trim().length > 0) {
    parts.push({
      type: 'text',
      text: `<user_contract_snippet>\n${standaloneContractSnippet.trim()}\n</user_contract_snippet>`,
    });
  }
  return parts;
}

function buildDeterministicFallback(params: {
  countryName: string;
  lawPackVersion: string;
  effectiveFrom: string;
  chunks: { title: string; text: string; sourceCitation: string }[];
  shortfallSummary: string;
  hasAttachments: boolean;
  lang: SupportedLang;
}): string {
  if (params.lang === 'en') {
    return [
      `Based on verified Law Pack ${params.countryName} ${params.lawPackVersion} (effective ${params.effectiveFrom}):`,
      ...params.chunks.slice(0, 3).map((c) => `• ${c.title}: ${c.text} (${c.sourceCitation}).`),
      params.shortfallSummary ? `• Payroll context: ${params.shortfallSummary}` : '',
      params.hasAttachments
        ? '• Attached document SHA-256 fingerprint verified locally. Live AI OCR is unavailable right now — review extracted text or configure the server Gemini API key for image/PDF OCR.'
        : '',
      'Safe next step: keep sealed SHA-256 evidence on your device, send a polite written question to HR, or share a time-limited 14-day grant with a verified specialist.',
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    `Dựa trên Gói luật đã duyệt ${params.countryName} ${params.lawPackVersion} (hiệu lực từ ${params.effectiveFrom}):`,
    ...params.chunks.slice(0, 3).map((c) => `• ${c.title}: ${c.text} (${c.sourceCitation}).`),
    params.shortfallSummary ? `• Ngữ cảnh đối chiếu hiện tại: ${params.shortfallSummary}` : '',
    params.hasAttachments
      ? '• Tệp đính kèm đã được kiểm tra định dạng và băm vân tay SHA-256 tạm thời (không lưu máy chủ). Dịch vụ OCR AI trực tiếp hiện tạm gián đoạn — vui lòng thử lại sau hoặc kiểm tra cấu hình khóa API trên máy chủ.'
      : '',
    'Bước tiếp theo an toàn: lưu bằng chứng vào Kho cục bộ (Z0), gửi câu hỏi lịch sự bằng văn bản cho Nhân sự, hoặc mở quyền chia sẻ có hạn 14 ngày cho chuyên viên đã xác minh.',
  ]
    .filter(Boolean)
    .join('\n');
}

function formatSseEvent(event: string, data: unknown): Uint8Array {
  return new TextEncoder().encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

export async function POST(req: NextRequest) {
  const startedAt = Date.now();

  if (!verifySameOrigin(req)) {
    return jsonResponse({ error: 'Nguồn yêu cầu không hợp lệ.' }, 403);
  }

  // Layer 5 — Auth & Role-based Sliding-Window Rate Limiting
  const { session } = authenticateRequest(req);
  const role: AiCallerRole = session?.role ?? 'guest';
  const actorId = session?.sub ?? 'guest-local';
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip')?.trim() ||
    'local';
  const rateLimitKey = `${role}:${session ? actorId : clientIp}:agent`;
  const limitPerMin = ROLE_RATE_LIMITS[role];
  const rl = checkRateLimit(rateLimitKey, limitPerMin, 60_000);

  if (!rl.allowed) {
    recordAiTelemetry({
      endpoint: '/api/agent',
      role,
      lang: 'vi',
      countryCode: 'N/A',
      lawPackVersion: 'N/A',
      promptVersion: PROMPT_REGISTRY_VERSION,
      routeTier: 'deterministic',
      model: 'none',
      retrievalMode: 'none',
      cacheHit: false,
      attachmentCount: 0,
      attachmentKinds: [],
      toolsCalled: [],
      guardrailFlags: ['rate_limited'],
      latencyMs: Date.now() - startedAt,
      inputTokens: 0,
      outputTokens: 0,
      estimatedCostUsd: 0,
      status: 'rate_limited',
    });
    return NextResponse.json(
      {
        error: `Bạn đã gửi quá số lượt cho phép (${rl.limit} lượt/phút). Vui lòng chờ ${rl.retryAfterSec} giây.`,
        retryAfterSec: rl.retryAfterSec,
      },
      {
        status: 429,
        headers: {
          ...SECURITY_HEADERS,
          'Retry-After': String(rl.retryAfterSec),
          'X-RateLimit-Limit': String(rl.limit),
          'X-RateLimit-Remaining': '0',
        },
      }
    );
  }

  const parsed = await parseAgentRequest(req);
  if (!parsed.ok) {
    return jsonResponse({ error: parsed.error }, 400);
  }
  const {
    countryCode,
    asOfDate,
    lang,
    shortfallSummary,
    contractSnippet,
    stream: wantStream,
    rawAttachments,
  } = parsed.data;

  // Validate & prepare multimodal attachments (JPG/PNG/WebP/PDF/TXT/MD/CSV with magic-byte checks)
  const attResult = validateAndPrepareAttachments(rawAttachments);
  if (!attResult.ok) {
    const store = getServerStore();
    if (attResult.blockedInjection) {
      recordAudit(store, {
        actorId,
        actorRole: role === 'guest' ? 'worker' : role,
        action: 'Chặn chỉ thị tiêm nhiễm trong tệp đính kèm',
        target: '/api/agent',
        outcome: 'denied',
        detail: 'Phát hiện mẫu prompt injection trong tệp văn bản tải lên.',
      });
    }
    return jsonResponse({ error: attResult.error }, 400);
  }

  const attachments = attResult.attachments;
  const hasAttachments = attachments.length > 0;
  const attachmentKinds = attachments.map((a) => a.kind);
  const attachmentsSummary = attachments.map((a) => ({
    name: a.name,
    mimeType: a.mimeType,
    kind: a.kind,
    byteSize: a.byteSize,
    sha256: a.sha256,
  }));

  const question = parsed.data.question || (hasAttachments ? DEFAULT_OCR_QUESTIONS[lang] : '');
  if (!question) {
    return jsonResponse({ error: 'Hãy nhập câu hỏi hoặc đính kèm ảnh/PDF hợp đồng để kiểm tra.' }, 400);
  }

  const store = getServerStore();
  const disclaimer = LOCALIZED_DISCLAIMERS[lang] ?? LOCALIZED_DISCLAIMERS.vi;
  const emergencyChannels = store.verifiedChannels.filter(
    (c) => c.countryCode === countryCode || c.type === 'emergency'
  );

  // Combine extracted text from text attachments into ephemeral contract snippet for RAG & distress checks
  const combinedTextAttachments = attachments
    .filter((a) => a.kind === 'text' && a.extractedText)
    .map((a) => `[Document: ${a.name}]\n${a.extractedText}`)
    .join('\n\n');
  const fullContractContext = [contractSnippet, combinedTextAttachments]
    .filter(Boolean)
    .join('\n\n')
    .slice(0, 12_000);

  // Layer 6a — 8-Language Safety Distress Short-Circuit (before any LLM call)
  const distressDetected =
    detectSafetyDistressMultilingual(question) ||
    (fullContractContext ? detectSafetyDistressMultilingual(fullContractContext) : false);

  if (distressDetected) {
    const ragForDistress = await retrieveBitemporalRag({
      lawPacks: store.lawPacks,
      countryCode,
      asOfDate,
      query: question,
      enableVectorEmbedding: false,
    });
    const payload = {
      safetyAlert: true,
      supported: ragForDistress.lawQuery.supported,
      lawPackVersion: ragForDistress.lawQuery.lawPack
        ? `${ragForDistress.lawQuery.lawPack.countryName} ${ragForDistress.lawQuery.lawPack.version}`
        : 'Chưa có gói luật duyệt',
      answer: LOCALIZED_DISTRESS_REPLY[lang] ?? LOCALIZED_DISTRESS_REPLY.vi,
      citations: ragForDistress.lawQuery.rules.map((r) => `${r.title} · ${r.sourceCitation}`),
      emergencyChannels,
      disclaimer,
      aiEnhanced: false,
      attachmentsSummary,
      aiMeta: {
        routeTier: 'deterministic' as RouteTier,
        model: 'none',
        promptVersion: PROMPT_REGISTRY_VERSION,
        retrievalMode: 'none',
        cacheHit: false,
        toolsCalled: [],
        toolTraces: [],
        guardrailFlags: ['safety_distress_shortcircuit'],
        latencyMs: Date.now() - startedAt,
        inputTokens: 0,
        outputTokens: 0,
        estimatedCostUsd: 0,
        rateLimitRemaining: rl.remaining,
      },
    };
    recordAiTelemetry({
      endpoint: '/api/agent',
      role,
      lang,
      countryCode,
      lawPackVersion: payload.lawPackVersion,
      promptVersion: PROMPT_REGISTRY_VERSION,
      routeTier: 'deterministic',
      model: 'none',
      retrievalMode: 'none',
      cacheHit: false,
      attachmentCount: attachments.length,
      attachmentKinds,
      toolsCalled: [],
      guardrailFlags: ['safety_distress_shortcircuit'],
      latencyMs: Date.now() - startedAt,
      inputTokens: 0,
      outputTokens: 0,
      estimatedCostUsd: 0,
      status: 'distress_shortcircuit',
    });
    if (wantStream) {
      const sse = new ReadableStream({
        start(controller) {
          controller.enqueue(formatSseEvent('meta', payload.aiMeta));
          controller.enqueue(formatSseEvent('delta', { text: payload.answer }));
          controller.enqueue(formatSseEvent('done', payload));
          controller.close();
        },
      });
      return new NextResponse(sse, {
        headers: {
          ...SECURITY_HEADERS,
          'Content-Type': 'text/event-stream; charset=utf-8',
        },
      });
    }
    return jsonResponse(payload);
  }

  // Layer 6b — Prompt Injection & Jailbreak Shield
  const injCheck = detectPromptInjection(`${question}\n${contractSnippet}`);
  if (injCheck.flagged) {
    recordAudit(store, {
      actorId,
      actorRole: role === 'guest' ? 'worker' : role,
      action: 'Chặn tấn công Prompt Injection',
      target: '/api/agent',
      outcome: 'denied',
      detail: `Mẫu vi phạm: ${injCheck.matchedPattern ?? injCheck.reason ?? 'injection'}`,
    });
    const blockedPayload = {
      safetyAlert: false,
      supported: true,
      lawPackVersion: 'Guardrail Shield',
      answer: LOCALIZED_INJECTION_BLOCKED[lang] ?? LOCALIZED_INJECTION_BLOCKED.vi,
      citations: [],
      emergencyChannels: [],
      disclaimer,
      aiEnhanced: false,
      guardrailBlocked: true,
      attachmentsSummary,
      aiMeta: {
        routeTier: 'deterministic' as RouteTier,
        model: 'none',
        promptVersion: PROMPT_REGISTRY_VERSION,
        retrievalMode: 'none',
        cacheHit: false,
        toolsCalled: [],
        toolTraces: [],
        guardrailFlags: ['prompt_injection_blocked'],
        latencyMs: Date.now() - startedAt,
        inputTokens: 0,
        outputTokens: 0,
        estimatedCostUsd: 0,
        rateLimitRemaining: rl.remaining,
      },
    };
    recordAiTelemetry({
      endpoint: '/api/agent',
      role,
      lang,
      countryCode,
      lawPackVersion: 'Guardrail Shield',
      promptVersion: PROMPT_REGISTRY_VERSION,
      routeTier: 'deterministic',
      model: 'none',
      retrievalMode: 'none',
      cacheHit: false,
      attachmentCount: attachments.length,
      attachmentKinds,
      toolsCalled: [],
      guardrailFlags: ['prompt_injection_blocked'],
      latencyMs: Date.now() - startedAt,
      inputTokens: 0,
      outputTokens: 0,
      estimatedCostUsd: 0,
      status: 'blocked_injection',
    });
    if (wantStream) {
      const sse = new ReadableStream({
        start(controller) {
          controller.enqueue(formatSseEvent('meta', blockedPayload.aiMeta));
          controller.enqueue(formatSseEvent('delta', { text: blockedPayload.answer }));
          controller.enqueue(formatSseEvent('done', blockedPayload));
          controller.close();
        },
      });
      return new NextResponse(sse, {
        headers: {
          ...SECURITY_HEADERS,
          'Content-Type': 'text/event-stream; charset=utf-8',
        },
      });
    }
    return jsonResponse(blockedPayload);
  }

  // Layer 6c — Pre-LLM PII Redaction
  const piiQuestion = redactPiiBeforeLlm(question);
  const piiShortfall = redactPiiBeforeLlm(shortfallSummary);
  const piiContract = redactPiiBeforeLlm(fullContractContext);
  const guardrailFlags: string[] = [];
  const totalPiiRedacted =
    piiQuestion.redactedCategories.length +
    piiShortfall.redactedCategories.length +
    piiContract.redactedCategories.length +
    attachments.reduce((s, a) => s + a.piiRedactedCount, 0);
  if (totalPiiRedacted > 0) {
    guardrailFlags.push(`pii_redacted:${totalPiiRedacted}`);
  }
  if (hasAttachments) {
    guardrailFlags.push(`ephemeral_z0_ocr:${attachments.length}`);
  }

  // Layer 3 — Hybrid Bitemporal RAG (Hard Jurisdiction Pre-Filter + BM25 + Gemini Embedding RRF)
  const rag = await retrieveBitemporalRag({
    lawPacks: store.lawPacks,
    countryCode,
    asOfDate,
    query: piiQuestion.redactedText,
    contractSnippet: piiContract.redactedText || undefined,
    topK: 4,
    enableVectorEmbedding: true,
  });

  const approvedLawPack = rag.lawQuery.lawPack;
  const approvedRules = rag.lawQuery.rules;

  if (!rag.lawQuery.supported || !approvedLawPack) {
    const unsupportedPayload = {
      safetyAlert: false,
      supported: false,
      lawPackVersion: 'Chưa có gói luật duyệt',
      answer: LOCALIZED_UNSUPPORTED_REPLY[lang] ?? LOCALIZED_UNSUPPORTED_REPLY.vi,
      citations: [],
      emergencyChannels,
      disclaimer,
      aiEnhanced: false,
      attachmentsSummary,
      aiMeta: {
        routeTier: 'deterministic' as RouteTier,
        model: 'none',
        promptVersion: PROMPT_REGISTRY_VERSION,
        retrievalMode: 'none',
        cacheHit: false,
        toolsCalled: [],
        toolTraces: [],
        guardrailFlags: [...guardrailFlags, 'unsupported_jurisdiction'],
        latencyMs: Date.now() - startedAt,
        inputTokens: 0,
        outputTokens: 0,
        estimatedCostUsd: 0,
        rateLimitRemaining: rl.remaining,
      },
    };
    recordAiTelemetry({
      endpoint: '/api/agent',
      role,
      lang,
      countryCode,
      lawPackVersion: 'Chưa có gói luật duyệt',
      promptVersion: PROMPT_REGISTRY_VERSION,
      routeTier: 'deterministic',
      model: 'none',
      retrievalMode: 'none',
      cacheHit: false,
      attachmentCount: attachments.length,
      attachmentKinds,
      toolsCalled: [],
      guardrailFlags: [...guardrailFlags, 'unsupported_jurisdiction'],
      latencyMs: Date.now() - startedAt,
      inputTokens: 0,
      outputTokens: 0,
      estimatedCostUsd: 0,
      status: 'unsupported_country',
    });
    if (wantStream) {
      const sse = new ReadableStream({
        start(controller) {
          controller.enqueue(formatSseEvent('meta', unsupportedPayload.aiMeta));
          controller.enqueue(formatSseEvent('delta', { text: unsupportedPayload.answer }));
          controller.enqueue(formatSseEvent('done', unsupportedPayload));
          controller.close();
        },
      });
      return new NextResponse(sse, {
        headers: {
          ...SECURITY_HEADERS,
          'Content-Type': 'text/event-stream; charset=utf-8',
        },
      });
    }
    return jsonResponse(unsupportedPayload);
  }

  const lawPackLabel = `${approvedLawPack.countryName} ${approvedLawPack.version}`;
  const allowedRuleIds = approvedRules.map((r) => r.id);

  // Layer 7a — Version-Aware Exact + Semantic Cache (NEVER cache personal Z0 contract/attachment requests)
  const isCacheEligible = !hasAttachments && !piiContract.redactedText && !piiShortfall.redactedText;
  const cache = getAiResponseCache();
  if (isCacheEligible) {
    const cached = cache.lookup({
      countryCode,
      lawPackVersion: approvedLawPack.version,
      lang,
      promptVersion: PROMPT_REGISTRY_VERSION,
      role,
      query: piiQuestion.redactedText,
      queryEmbedding: rag.queryEmbedding,
    });
    if (cached.hit && cached.payload) {
      const cachedPayload = {
        safetyAlert: false,
        supported: true,
        lawPackVersion: cached.payload.lawPackVersion,
        answer: cached.payload.answer,
        citations: cached.payload.citations,
        emergencyChannels: [],
        disclaimer: cached.payload.disclaimer,
        aiEnhanced: true,
        attachmentsSummary,
        aiMeta: {
          routeTier: 'cache' as RouteTier,
          model: cached.payload.model,
          promptVersion: cached.payload.promptVersion,
          retrievalMode: rag.retrievalMode,
          cacheHit: true,
          cacheMatchType: cached.matchType,
          cacheSimilarity: cached.similarity,
          toolsCalled: cached.payload.toolsCalled,
          toolTraces: [],
          guardrailFlags,
          latencyMs: Date.now() - startedAt,
          inputTokens: 0,
          outputTokens: 0,
          estimatedCostUsd: 0,
          rateLimitRemaining: rl.remaining,
        },
      };
      recordAiTelemetry({
        endpoint: '/api/agent',
        role,
        lang,
        countryCode,
        lawPackVersion: lawPackLabel,
        promptVersion: PROMPT_REGISTRY_VERSION,
        routeTier: 'cache',
        model: cached.payload.model,
        retrievalMode: rag.retrievalMode,
        cacheHit: true,
        cacheMatchType: cached.matchType,
        attachmentCount: 0,
        attachmentKinds: [],
        toolsCalled: cached.payload.toolsCalled,
        guardrailFlags,
        latencyMs: Date.now() - startedAt,
        inputTokens: 0,
        outputTokens: 0,
        estimatedCostUsd: 0,
        status: 'cached',
      });
      if (wantStream) {
        const sse = new ReadableStream({
          start(controller) {
            controller.enqueue(formatSseEvent('meta', cachedPayload.aiMeta));
            controller.enqueue(formatSseEvent('delta', { text: cachedPayload.answer }));
            controller.enqueue(formatSseEvent('done', cachedPayload));
            controller.close();
          },
        });
        return new NextResponse(sse, {
          headers: {
            ...SECURITY_HEADERS,
            'Content-Type': 'text/event-stream; charset=utf-8',
          },
        });
      }
      return jsonResponse(cachedPayload);
    }
  }

  // Layer 7b — Complexity-Aware Model Router
  const route = routeAiQuery({
    question: piiQuestion.redactedText,
    shortfallSummary: piiShortfall.redactedText,
    contractSnippet: piiContract.redactedText,
    hasAttachments,
    role,
  });

  // Layer 2 — Versioned 8-Language System Prompt + Delimited User Prompt
  const retrievedContextText = rag.chunks
    .map(
      (c, i) =>
        `[Chunk ${i + 1} | ruleId=${c.ruleId ?? 'contract_z0'} | source=${c.sourceCitation} | score=${c.score}]\n${c.title}: ${c.text}`
    )
    .join('\n\n');

  const systemInstruction = buildRightsAgentSystemPrompt({
    lang,
    role,
    countryName: approvedLawPack.countryName,
    countryCode,
    lawPackVersion: approvedLawPack.version,
    asOfDate,
    retrievedContext: retrievedContextText,
    shortfallSummary: piiShortfall.redactedText,
    toolsEnabled: route.enableTools,
    hasAttachments,
  });

  const userPromptText = buildRightsAgentUserPrompt({
    redactedQuestion: piiQuestion.redactedText,
    countryName: approvedLawPack.countryName,
    countryCode,
    lawPackVersion: approvedLawPack.version,
    asOfDate,
    retrievedContext: retrievedContextText,
    shortfallSummary: piiShortfall.redactedText,
  });

  const fallbackAnswer = buildDeterministicFallback({
    countryName: approvedLawPack.countryName,
    lawPackVersion: approvedLawPack.version,
    effectiveFrom: approvedLawPack.effectiveFrom,
    chunks: rag.chunks,
    shortfallSummary: piiShortfall.redactedText,
    hasAttachments,
    lang,
  });

  const baseCitations = approvedRules.map((r) => `${r.title} · ${r.sourceCitation}`);

  // Layer 1 — Gemini Client Check
  const ai = getGeminiClient();
  if (!ai) {
    const missingKeyNotice =
      lang === 'en'
        ? 'Gemini API key is not configured on the server; showing deterministic verified Law Pack rules.'
        : 'Chưa cấu hình GEMINI_API_KEY trên máy chủ; đang hiển thị đối chiếu quy tắc xác định từ Gói luật đã duyệt.';
    const fallbackPayload = {
      safetyAlert: false,
      supported: true,
      lawPackVersion: lawPackLabel,
      answer: fallbackAnswer,
      citations: baseCitations,
      emergencyChannels: [],
      disclaimer,
      aiEnhanced: false,
      aiNotice: missingKeyNotice,
      aiErrorCode: 'MISSING_API_KEY',
      attachmentsSummary,
      aiMeta: {
        routeTier: route.tier as RouteTier,
        model: route.model,
        promptVersion: PROMPT_REGISTRY_VERSION,
        retrievalMode: rag.retrievalMode,
        cacheHit: false,
        toolsCalled: [],
        toolTraces: [],
        guardrailFlags,
        latencyMs: Date.now() - startedAt,
        inputTokens: 0,
        outputTokens: 0,
        estimatedCostUsd: 0,
        rateLimitRemaining: rl.remaining,
        errorCode: 'MISSING_API_KEY',
      },
    };
    recordAiTelemetry({
      endpoint: '/api/agent',
      role,
      lang,
      countryCode,
      lawPackVersion: lawPackLabel,
      promptVersion: PROMPT_REGISTRY_VERSION,
      routeTier: route.tier,
      model: route.model,
      retrievalMode: rag.retrievalMode,
      cacheHit: false,
      attachmentCount: attachments.length,
      attachmentKinds,
      toolsCalled: [],
      guardrailFlags,
      latencyMs: Date.now() - startedAt,
      inputTokens: 0,
      outputTokens: 0,
      estimatedCostUsd: 0,
      status: 'fallback',
      errorCode: 'MISSING_API_KEY',
    });
    if (wantStream) {
      const sse = new ReadableStream({
        start(controller) {
          controller.enqueue(formatSseEvent('meta', fallbackPayload.aiMeta));
          controller.enqueue(formatSseEvent('notice', { code: 'MISSING_API_KEY', message: missingKeyNotice }));
          controller.enqueue(formatSseEvent('delta', { text: fallbackAnswer }));
          controller.enqueue(formatSseEvent('done', fallbackPayload));
          controller.close();
        },
      });
      return new NextResponse(sse, {
        headers: {
          ...SECURITY_HEADERS,
          'Content-Type': 'text/event-stream; charset=utf-8',
        },
      });
    }
    return jsonResponse(fallbackPayload);
  }

  const tools = route.enableTools ? getGeminiToolDeclarations(role) : undefined;
  const userContentParts = buildMultimodalUserContent(
    userPromptText,
    attachments,
    piiContract.redactedText
  );
  const inputTokensEst =
    estimateTokens(systemInstruction + userPromptText + piiContract.redactedText) +
    attachments.filter((a) => a.kind !== 'text').length * 600;

  // === STREAMING SSE EXECUTION (Layer 1 + Layer 4 Live Tool Traces + Layer 6 Output Guardrail) ===
  if (wantStream) {
    const sse = new ReadableStream({
      async start(controller) {
        const toolTraces: ToolTraceRecord[] = [];
        const toolsCalled: string[] = [];

        try {
          controller.enqueue(
            formatSseEvent('meta', {
              routeTier: route.tier,
              model: route.model,
              thinkingLevel: route.thinkingLevel,
              routeReason: route.reason,
              promptVersion: PROMPT_REGISTRY_VERSION,
              retrievalMode: rag.retrievalMode,
              cacheHit: false,
              attachmentsSummary,
              rateLimitRemaining: rl.remaining,
            })
          );

          const conversationSteps: Array<Record<string, unknown>> = [
            { type: 'user_input', content: userContentParts },
          ];

          let rawAnswer = '';
          let usedStreamDirect = false;

          // If tools are enabled, resolve up to 2 tool-calling turns first with live tool SSE updates
          if (tools && tools.length > 0) {
            for (let turn = 0; turn < 2; turn++) {
              const interaction = (await executeWithRetryAndTimeout(
                () =>
                  ai.interactions.create({
                    model: route.model,
                    input: conversationSteps as any,
                    system_instruction: systemInstruction,
                    tools: tools as any,
                    generation_config: { thinking_level: route.thinkingLevel },
                    store: false,
                  }),
                { timeoutMs: hasAttachments ? 60_000 : 25_000, maxRetries: 1 }
              )) as {
                output_text?: string;
                steps?: Array<{
                  type?: string;
                  id?: string;
                  name?: string;
                  arguments?: Record<string, unknown>;
                  content?: Array<{ type?: string; text?: string }>;
                }>;
              };

              const fnCalls = (interaction.steps ?? []).filter((s) => s.type === 'function_call');
              if (fnCalls.length === 0) {
                rawAnswer = extractTextFromInteraction(interaction);
                break;
              }

              conversationSteps.push(...(interaction.steps ?? []));
              for (const call of fnCalls) {
                const callName = call.name ?? 'unknown_tool';
                controller.enqueue(
                  formatSseEvent('tool_call', { name: callName, args: call.arguments ?? {} })
                );
                const execRes = executeMcpTool(callName, call.arguments ?? {}, {
                  role,
                  actorId,
                  store,
                  defaultCountryCode: countryCode,
                  defaultAsOfDate: asOfDate,
                });
                toolTraces.push(execRes.trace);
                toolsCalled.push(callName);
                controller.enqueue(
                  formatSseEvent('tool_result', {
                    name: callName,
                    ok: execRes.ok,
                    durationMs: execRes.trace.durationMs,
                  })
                );
                conversationSteps.push({
                  type: 'function_result',
                  call_id: call.id ?? callName,
                  name: callName,
                  result: JSON.stringify(execRes.ok ? execRes.data : { error: execRes.error }),
                });
              }
            }
          }

          // Stream final text if we haven't received final prose yet
          if (!rawAnswer) {
            usedStreamDirect = true;
            const streamResp = await executeWithRetryAndTimeout(
              () =>
                ai.interactions.create({
                  model: route.model,
                  input: conversationSteps as any,
                  system_instruction: systemInstruction,
                  generation_config: { thinking_level: route.thinkingLevel },
                  stream: true,
                  store: false,
                }),
              { timeoutMs: hasAttachments ? 60_000 : 25_000, maxRetries: 1 }
            );

            for await (const event of streamResp as AsyncIterable<{
              event_type?: string;
              delta?: { type?: string; text?: string };
            }>) {
              if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
                rawAnswer += event.delta.text;
                controller.enqueue(formatSseEvent('delta', { text: event.delta.text }));
              }
            }
          } else {
            // Emit the non-streamed post-tool answer cleanly in chunks for responsive UX
            controller.enqueue(formatSseEvent('delta', { text: rawAnswer }));
          }

          // Layer 6d — Output Guardrail (citation grounding, PII scrub, legal claim softening)
          const matchedRuleIds = allowedRuleIds.filter((id) => rawAnswer.includes(id));
          const guarded = validateAndSanitizeAiOutput({
            rawAnswer: rawAnswer || fallbackAnswer,
            citedRuleIds: matchedRuleIds,
            approvedRules,
            lang,
          });
          const allFlags = [...guardrailFlags, ...guarded.guardrailFlags];
          const citations = guarded.verifiedCitations.length > 0 ? guarded.verifiedCitations : baseCitations;

          const outputTokensEst = estimateTokens(guarded.answer);
          const costUsd = estimateModelCostUsd(route.model, inputTokensEst, outputTokensEst);

          if (isCacheEligible && rawAnswer.trim()) {
            cache.set({
              countryCode,
              lawPackVersion: approvedLawPack.version,
              lang,
              promptVersion: PROMPT_REGISTRY_VERSION,
              role,
              query: piiQuestion.redactedText,
              queryEmbedding: rag.queryEmbedding,
              payload: {
                answer: guarded.answer,
                citations,
                lawPackVersion: lawPackLabel,
                disclaimer: guarded.disclaimer,
                toolsCalled,
                model: route.model,
                promptVersion: PROMPT_REGISTRY_VERSION,
              },
            });
          }

          const finalPayload = {
            safetyAlert: false,
            supported: true,
            lawPackVersion: lawPackLabel,
            answer: guarded.answer,
            citations,
            emergencyChannels: [],
            disclaimer: guarded.disclaimer,
            aiEnhanced: Boolean(rawAnswer.trim()),
            attachmentsSummary,
            aiMeta: {
              routeTier: route.tier as RouteTier,
              model: route.model,
              thinkingLevel: route.thinkingLevel,
              routeReason: route.reason,
              promptVersion: PROMPT_REGISTRY_VERSION,
              retrievalMode: rag.retrievalMode,
              cacheHit: false,
              streamed: usedStreamDirect,
              toolsCalled,
              toolTraces: toolTraces.map((tr) => ({
                toolName: tr.toolName,
                ok: tr.ok,
                durationMs: tr.durationMs,
              })),
              guardrailFlags: allFlags,
              latencyMs: Date.now() - startedAt,
              inputTokens: inputTokensEst,
              outputTokens: outputTokensEst,
              estimatedCostUsd: costUsd,
              rateLimitRemaining: rl.remaining,
            },
          };

          recordAiTelemetry({
            endpoint: '/api/agent',
            role,
            lang,
            countryCode,
            lawPackVersion: lawPackLabel,
            promptVersion: PROMPT_REGISTRY_VERSION,
            routeTier: route.tier,
            model: route.model,
            retrievalMode: rag.retrievalMode,
            cacheHit: false,
            attachmentCount: attachments.length,
            attachmentKinds,
            toolsCalled,
            guardrailFlags: allFlags,
            latencyMs: Date.now() - startedAt,
            inputTokens: inputTokensEst,
            outputTokens: outputTokensEst,
            estimatedCostUsd: costUsd,
            status: 'ok',
          });

          controller.enqueue(formatSseEvent('done', finalPayload));
        } catch (err) {
          const classified: AiServiceError = classifyAiError(err);
          const errorNotice =
            lang === 'en'
              ? `Live AI service notice (${classified.code}): showing verified deterministic Law Pack rules instead.`
              : `Thông báo dịch vụ AI (${classified.code}): đang hiển thị đối chiếu quy tắc xác định từ Gói luật đã duyệt.`;

          const fallbackPayload = {
            safetyAlert: false,
            supported: true,
            lawPackVersion: lawPackLabel,
            answer: fallbackAnswer,
            citations: baseCitations,
            emergencyChannels: [],
            disclaimer,
            aiEnhanced: false,
            aiNotice: errorNotice,
            aiErrorCode: classified.code,
            attachmentsSummary,
            aiMeta: {
              routeTier: route.tier as RouteTier,
              model: route.model,
              promptVersion: PROMPT_REGISTRY_VERSION,
              retrievalMode: rag.retrievalMode,
              cacheHit: false,
              toolsCalled,
              toolTraces: toolTraces.map((tr) => ({
                toolName: tr.toolName,
                ok: tr.ok,
                durationMs: tr.durationMs,
              })),
              guardrailFlags,
              latencyMs: Date.now() - startedAt,
              inputTokens: inputTokensEst,
              outputTokens: 0,
              estimatedCostUsd: 0,
              rateLimitRemaining: rl.remaining,
              errorCode: classified.code,
            },
          };

          recordAiTelemetry({
            endpoint: '/api/agent',
            role,
            lang,
            countryCode,
            lawPackVersion: lawPackLabel,
            promptVersion: PROMPT_REGISTRY_VERSION,
            routeTier: route.tier,
            model: route.model,
            retrievalMode: rag.retrievalMode,
            cacheHit: false,
            attachmentCount: attachments.length,
            attachmentKinds,
            toolsCalled,
            guardrailFlags,
            latencyMs: Date.now() - startedAt,
            inputTokens: inputTokensEst,
            outputTokens: 0,
            estimatedCostUsd: 0,
            status: 'error',
            errorCode: classified.code,
          });

          controller.enqueue(formatSseEvent('notice', { code: classified.code, message: errorNotice }));
          controller.enqueue(formatSseEvent('delta', { text: fallbackAnswer }));
          controller.enqueue(formatSseEvent('done', fallbackPayload));
        } finally {
          controller.close();
        }
      },
    });

    return new NextResponse(sse, {
      headers: {
        ...SECURITY_HEADERS,
        'Content-Type': 'text/event-stream; charset=utf-8',
        'X-RateLimit-Limit': String(rl.limit),
        'X-RateLimit-Remaining': String(rl.remaining),
      },
    });
  }

  // === NON-STREAMING STRUCTURED EXECUTION ===
  const toolTraces: ToolTraceRecord[] = [];
  const toolsCalled: string[] = [];

  try {
    const conversationSteps: Array<Record<string, unknown>> = [
      { type: 'user_input', content: userContentParts },
    ];

    let rawText = '';
    const useStructuredJson = !tools || tools.length === 0;

    if (useStructuredJson) {
      const interaction = (await executeWithRetryAndTimeout(
        () =>
          ai.interactions.create({
            model: route.model,
            input: conversationSteps as any,
            system_instruction: systemInstruction,
            generation_config: { thinking_level: route.thinkingLevel },
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: RIGHTS_AGENT_OUTPUT_SCHEMA as any,
            },
            store: false,
          }),
        { timeoutMs: hasAttachments ? 60_000 : 25_000, maxRetries: 2 }
      )) as { output_text?: string; steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }> };
      rawText = extractTextFromInteraction(interaction);
    } else {
      for (let turn = 0; turn < 3; turn++) {
        const interaction = (await executeWithRetryAndTimeout(
          () =>
            ai.interactions.create({
              model: route.model,
              input: conversationSteps as any,
              system_instruction: systemInstruction,
              tools: tools as any,
              generation_config: { thinking_level: route.thinkingLevel },
              store: false,
            }),
          { timeoutMs: hasAttachments ? 60_000 : 25_000, maxRetries: 1 }
        )) as {
          output_text?: string;
          steps?: Array<{
            type?: string;
            id?: string;
            name?: string;
            arguments?: Record<string, unknown>;
            content?: Array<{ type?: string; text?: string }>;
          }>;
        };

        const fnCalls = (interaction.steps ?? []).filter((s) => s.type === 'function_call');
        if (fnCalls.length === 0) {
          rawText = extractTextFromInteraction(interaction);
          break;
        }
        conversationSteps.push(...(interaction.steps ?? []));
        for (const call of fnCalls) {
          const callName = call.name ?? 'unknown_tool';
          const execRes = executeMcpTool(callName, call.arguments ?? {}, {
            role,
            actorId,
            store,
            defaultCountryCode: countryCode,
            defaultAsOfDate: asOfDate,
          });
          toolTraces.push(execRes.trace);
          toolsCalled.push(callName);
          conversationSteps.push({
            type: 'function_result',
            call_id: call.id ?? callName,
            name: callName,
            result: JSON.stringify(execRes.ok ? execRes.data : { error: execRes.error }),
          });
        }
      }
    }

    const structured = useStructuredJson ? parseStructuredAgentJson(rawText) : null;
    const answerText = structured?.answer || rawText || fallbackAnswer;
    const citedIds = structured?.citedRuleIds ?? allowedRuleIds.filter((id) => answerText.includes(id));

    const guarded = validateAndSanitizeAiOutput({
      rawAnswer: answerText,
      citedRuleIds: citedIds,
      approvedRules,
      lang,
    });
    const allFlags = [...guardrailFlags, ...guarded.guardrailFlags];
    const citations = guarded.verifiedCitations.length > 0 ? guarded.verifiedCitations : baseCitations;

    const outputTokensEst = estimateTokens(guarded.answer);
    const costUsd = estimateModelCostUsd(route.model, inputTokensEst, outputTokensEst);

    if (isCacheEligible && rawText.trim()) {
      cache.set({
        countryCode,
        lawPackVersion: approvedLawPack.version,
        lang,
        promptVersion: PROMPT_REGISTRY_VERSION,
        role,
        query: piiQuestion.redactedText,
        queryEmbedding: rag.queryEmbedding,
        payload: {
          answer: guarded.answer,
          citations,
          lawPackVersion: lawPackLabel,
          disclaimer: guarded.disclaimer,
          needsHumanSpecialist: structured?.needsHumanSpecialist,
          confidence: structured?.confidence,
          toolsCalled,
          model: route.model,
          promptVersion: PROMPT_REGISTRY_VERSION,
        },
      });
    }

    recordAiTelemetry({
      endpoint: '/api/agent',
      role,
      lang,
      countryCode,
      lawPackVersion: lawPackLabel,
      promptVersion: PROMPT_REGISTRY_VERSION,
      routeTier: route.tier,
      model: route.model,
      retrievalMode: rag.retrievalMode,
      cacheHit: false,
      attachmentCount: attachments.length,
      attachmentKinds,
      toolsCalled,
      guardrailFlags: allFlags,
      latencyMs: Date.now() - startedAt,
      inputTokens: inputTokensEst,
      outputTokens: outputTokensEst,
      estimatedCostUsd: costUsd,
      status: 'ok',
    });

    return NextResponse.json(
      {
        safetyAlert: false,
        supported: true,
        lawPackVersion: lawPackLabel,
        answer: guarded.answer,
        citations,
        emergencyChannels: [],
        disclaimer: guarded.disclaimer,
        needsHumanSpecialist: structured?.needsHumanSpecialist ?? false,
        confidence: structured?.confidence ?? 'high',
        aiEnhanced: Boolean(rawText.trim()),
        attachmentsSummary,
        aiMeta: {
          routeTier: route.tier,
          model: route.model,
          thinkingLevel: route.thinkingLevel,
          routeReason: route.reason,
          promptVersion: PROMPT_REGISTRY_VERSION,
          retrievalMode: rag.retrievalMode,
          cacheHit: false,
          toolsCalled,
          toolTraces: toolTraces.map((tr) => ({
            toolName: tr.toolName,
            ok: tr.ok,
            durationMs: tr.durationMs,
          })),
          guardrailFlags: allFlags,
          latencyMs: Date.now() - startedAt,
          inputTokens: inputTokensEst,
          outputTokens: outputTokensEst,
          estimatedCostUsd: costUsd,
          rateLimitRemaining: rl.remaining,
        },
      },
      {
        status: 200,
        headers: {
          ...SECURITY_HEADERS,
          'X-RateLimit-Limit': String(rl.limit),
          'X-RateLimit-Remaining': String(rl.remaining),
        },
      }
    );
  } catch (err) {
    const classified = classifyAiError(err);
    recordAiTelemetry({
      endpoint: '/api/agent',
      role,
      lang,
      countryCode,
      lawPackVersion: lawPackLabel,
      promptVersion: PROMPT_REGISTRY_VERSION,
      routeTier: route.tier,
      model: route.model,
      retrievalMode: rag.retrievalMode,
      cacheHit: false,
      attachmentCount: attachments.length,
      attachmentKinds,
      toolsCalled,
      guardrailFlags,
      latencyMs: Date.now() - startedAt,
      inputTokens: inputTokensEst,
      outputTokens: 0,
      estimatedCostUsd: 0,
      status: 'error',
      errorCode: classified.code,
    });

    return jsonResponse({
      safetyAlert: false,
      supported: true,
      lawPackVersion: lawPackLabel,
      answer: fallbackAnswer,
      citations: baseCitations,
      emergencyChannels: [],
      disclaimer,
      aiEnhanced: false,
      aiErrorCode: classified.code,
      aiNotice: `Thông báo dịch vụ AI (${classified.code}): đang hiển thị đối chiếu quy tắc xác định từ Gói luật đã duyệt.`,
      attachmentsSummary,
      aiMeta: {
        routeTier: route.tier,
        model: route.model,
        promptVersion: PROMPT_REGISTRY_VERSION,
        retrievalMode: rag.retrievalMode,
        cacheHit: false,
        toolsCalled,
        toolTraces: toolTraces.map((tr) => ({
          toolName: tr.toolName,
          ok: tr.ok,
          durationMs: tr.durationMs,
        })),
        guardrailFlags,
        latencyMs: Date.now() - startedAt,
        inputTokens: inputTokensEst,
        outputTokens: 0,
        estimatedCostUsd: 0,
        rateLimitRemaining: rl.remaining,
        errorCode: classified.code,
      },
    });
  }
}
