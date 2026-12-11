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

