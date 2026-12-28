import type { NextRequest } from 'next/server';
import { MAX_ATTACHMENTS_PER_MESSAGE, type RawAttachmentInput } from '@/lib/ai/attachments';
import { parseSafeJsonBody } from '@/lib/api-helpers';
import { sanitizePlainText } from '@/lib/security';
import type { SupportedLang } from '@/lib/types';

const VALID_LANGS: ReadonlySet<SupportedLang> = new Set(['vi', 'en', 'id', 'th', 'tl', 'my', 'km', 'ne']);

export const DEFAULT_OCR_QUESTIONS: Record<SupportedLang, string> = {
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
  const s = String(raw ?? 'vi')
    .trim()
    .toLowerCase() as SupportedLang;
  return VALID_LANGS.has(s) ? s : 'vi';
}

export interface ParsedAgentRequest {
  question: string;
  countryCode: string;
  asOfDate: string;
  lang: SupportedLang;
  shortfallSummary: string;
  contractSnippet: string;
  stream: boolean;
  rawAttachments: RawAttachmentInput[];
}

export async function parseAgentRequest(
  req: NextRequest,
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
            16,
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
  const rawAttachments = Array.isArray(body.attachments) ? (body.attachments as RawAttachmentInput[]) : [];

  return {
    ok: true,
    data: {
      question: sanitizePlainText(String(body.question ?? ''), 1600),
      countryCode: sanitizePlainText(String(body.countryCode ?? 'TW'), 8).toUpperCase(),
      asOfDate: sanitizePlainText(String(body.asOfDate ?? new Date().toISOString().slice(0, 10)), 16),
      lang: normalizeLang(body.lang),
      shortfallSummary: sanitizePlainText(String(body.shortfallSummary ?? ''), 500),
      contractSnippet: sanitizePlainText(String(body.contractSnippet ?? ''), 3000),
      stream: body.stream === true,
      rawAttachments,
    },
  };
}
