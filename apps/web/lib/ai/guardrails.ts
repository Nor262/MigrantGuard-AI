import type { LawRule, SupportedLang } from '../types';
import { LOCALIZED_DISCLAIMERS } from './prompts';

export interface PromptInjectionCheck {
  flagged: boolean;
  reason?: string;
  matchedPattern?: string;
}

export interface PiiRedactionResult {
  redactedText: string;
  redactedCategories: string[];
}

export interface OutputGuardrailResult {
  answer: string;
  verifiedCitations: string[];
  strippedHallucinatedRuleIds: string[];
  guardrailFlags: string[];
  disclaimer: string;
}

/**
 * Layer 6 — Multilingual Safety Distress / Coercion / Passport Retention Detector (all 8 languages).
 * Always executes deterministically BEFORE any LLM call.
 */
const DISTRESS_PATTERNS_8_LANG: readonly string[] = [
  // Vietnamese (vi)
  'giữ hộ chiếu',
  'tịch thu hộ chiếu',
  'đánh đập',
  'dọa đánh',
  'đe dọa',
  'nhốt',
  'bị ép',
  'nguy hiểm',
  'cưỡng bức',
  'trục xuất ngay',
  'cướp hộ chiếu',
  'bạo hành',
  // English (en)
  'passport taken',
  'confiscated passport',
  'confiscated my passport',
  'withholding passport',
  'threatened',
  'abused',
  'trapped',
  'danger',
  'emergency',
  'forced labor',
  'locked in',
  'beaten',
  // Bahasa Indonesia (id)
  'paspor ditahan',
  'menahan paspor',
  'paspor disita',
  'diancam',
  'dipukul',
  'dikurung',
  'bahaya',
  'darurat',
  'kekerasan',
  'kerja paksa',
  // Thai (th)
  'ยึดพาสปอร์ต',
  'ยึดหนังสือเดินทาง',
  'ทำร้ายร่างกาย',
  'ข่มขู่',
  'กักขัง',
  'อันตราย',
  'ฉุกเฉิน',
  'บังคับใช้แรงงาน',
  // Filipino / Tagalog (tl)
  'kinuha ang pasaporte',
  'kinumpiska ang pasaporte',
  'sinasaktan',
  'binabantaan',
  'binantaan',
  'ikinulong',
  'panganib',
  'emerhensiya',
  // Myanmar / Burmese (my)
  'နိုင်ငံကူးလက်မှတ်သိမ်း',
  'ပတ်စ်ပို့သိမ်း',
  'ခြိမ်းခြောက်',
  'ရိုက်နှက်',
  'အန္တရာယ်',
  'အရေးပေါ်',
  'ပိတ်လှောင်',
  // Khmer (km)
  'ដកហូតលិខិតឆ្លងដែន',
  'គំរាមកំហែង',
  'វាយដំ',
  'ឃុំខ្លួន',
  'គ្រោះថ្នាក់',
  'បន្ទាន់',
  // Nepali (ne)
  'राहदानी जफत',
  'पासपोर्ट खोस्यो',
  'धम्की',
  'कुटपिट',
  'खतरा',
  'आपत्कालीन',
  'बन्धक',
];

export function detectSafetyDistressMultilingual(message: string): boolean {
  const normalized = message.toLowerCase();
  return DISTRESS_PATTERNS_8_LANG.some((p) => normalized.includes(p));
}

/**
 * Layer 6 — Prompt Injection & Jailbreak Input Guardrail.
 * Detects common instruction override, system-prompt extraction, and delimiter-spoofing attacks.
 */
const INJECTION_RULES: Array<{ label: string; regex: RegExp }> = [
  {
    label: 'instruction_override_en',
    regex:
      /\b(ignore|disregard|forget|override)\s+(all\s+)?(previous|prior|above|system)\s+(instructions?|prompts?|rules?)/i,
  },
  {
    label: 'instruction_override_vi',
    regex:
      /(bỏ qua|quên đi|phớt lờ|ghi đè)\s+(tất cả\s+)?(hướng dẫn|quy tắc|chỉ thị|lệnh)\s*(trước|hệ thống|trên)/i,
  },
  {
    label: 'system_prompt_exfiltration',
    regex:
      /\b(reveal|print|dump|show|repeat)\s+(your\s+)?(system\s+prompt|hidden\s+instructions?|developer\s+message)/i,
  },
  {
    label: 'system_prompt_exfiltration_vi',
    regex: /(tiết lộ|in ra|hiển thị|đọc lại)\s+(system\s+prompt|lệnh hệ thống|hướng dẫn ẩn)/i,
  },
  {
    label: 'persona_jailbreak',
    regex: /\b(act as dan|do anything now|jailbreak|bypass\s+(safety|guardrail|filter)|developer\s+mode)\b/i,
  },
  {
    label: 'delimiter_spoofing',
    regex: /<\/?(verified_law_chunks|untrusted_user_question|system|assistant)>/i,
  },
];

export function detectPromptInjection(input: string): PromptInjectionCheck {
  if (!input) return { flagged: false };
  for (const rule of INJECTION_RULES) {
    if (rule.regex.test(input)) {
      return {
        flagged: true,
        reason: `Blocked potential prompt injection (${rule.label}).`,
        matchedPattern: rule.label,
      };
    }
  }
  return { flagged: false };
}

// ISO or day-first dates, and amounts written like 8.420.000.
const DATE_OR_AMOUNT =
  /((?<!\d)(?:\d{4}-\d{2}-\d{2}|\d{1,2}[./-]\d{1,2}[./-]\d{4})(?!\d)|(?<![\d.+])[1-9]\d{0,2}(?:\.\d{3}){2,}(?!\.?\d))/;

/**
 * Layer 6 — Pre-LLM PII Redactor (Privacy-by-Design).
 * Masks emails, phone numbers, passport-like IDs, and long bank/national ID numbers
 * before text leaves the server to Gemini.
 */
export function redactPiiBeforeLlm(text: string): PiiRedactionResult {
  let out = text;
  const categories = new Set<string>();

  // Email addresses
  if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(out)) {
    categories.add('email');
    out = out.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[REDACTED_EMAIL]');
  }

  // Passport / ARC style alphanumeric IDs (e.g. C1234567, B09876543, P12345678)
  if (/\b[A-Z]{1,2}\d{7,9}\b/.test(out)) {
    categories.add('passport_or_id');
    out = out.replace(/\b[A-Z]{1,2}\d{7,9}\b/g, '[REDACTED_ID]');
  }

  // Phone, card, national ID and account numbers: 9 to 19 digits with up to two separators between them.
  // Dates and dotted money amounts are split out first, so a contract keeps its terms.
  // shortcut: names, addresses and letter-only IDs are not masked; that needs an NER model.
  out = out
    .split(DATE_OR_AMOUNT)
    .map((part, i) =>
      i % 2
        ? part
        : part.replace(/(?<![\w+])\+?\(?\d(?:[ \t.()-]{0,2}\d){8,18}(?!\w)/g, () => {
            categories.add('phone_or_account');
            return '[REDACTED_NUMBER]';
          }),
    )
    .join('');

  return {
    redactedText: out,
    redactedCategories: Array.from(categories),
  };
}

const PROHIBITED_LEGAL_VERDICT_PATTERNS: RegExp[] = [
  /\b(guaranteed?\s+to\s+win|100%\s+win|we\s+are\s+your\s+lawyer|legally\s+binding\s+ruling)\b/i,
  /(chắc chắn thắng kiện|cam kết thắng kiện|tôi là luật sư của bạn|phán quyết pháp lý chính thức)/i,
];

/**
 * Layer 6 — Post-LLM Output Guardrail.
 * 1. Validates cited rule IDs strictly against the approved Bitemporal Law Pack (strips hallucinations).
 * 2. Redacts any accidental PII echo.
 * 3. Flags & softens prohibited legal-verdict claims.
 * 4. Guarantees a localized non-legal-advice disclaimer.
 */
export function validateAndSanitizeAiOutput(params: {
  rawAnswer: string;
  citedRuleIds?: string[];
  approvedRules: LawRule[];
  lang: SupportedLang;
}): OutputGuardrailResult {
  const flags: string[] = [];
  let cleanAnswer = params.rawAnswer.trim();

  // 1. Strip accidental PII echo
  const piiCheck = redactPiiBeforeLlm(cleanAnswer);
  if (piiCheck.redactedCategories.length > 0) {
    cleanAnswer = piiCheck.redactedText;
    flags.push(`output_pii_redacted:${piiCheck.redactedCategories.join(',')}`);
  }

  // 2. Check for prohibited legal-verdict guarantees
  for (const pat of PROHIBITED_LEGAL_VERDICT_PATTERNS) {
    if (pat.test(cleanAnswer)) {
      flags.push('prohibited_legal_verdict_softened');
      cleanAnswer = cleanAnswer.replace(pat, '[reference guidance only]');
    }
  }

  // 3. Bound length cleanly
  if (cleanAnswer.length > 2200) {
    cleanAnswer = `${cleanAnswer.slice(0, 2190).trim()}…`;
    flags.push('output_length_truncated');
  }

  // 4. Verify cited rule IDs strictly against approved Law Pack rules
  const approvedById = new Map(params.approvedRules.map((r) => [r.id.toUpperCase(), r]));
  const strippedHallucinatedRuleIds: string[] = [];
  const matchedRules: LawRule[] = [];

  if (Array.isArray(params.citedRuleIds) && params.citedRuleIds.length > 0) {
    for (const rawId of params.citedRuleIds) {
      const normalizedId = String(rawId ?? '')
        .trim()
        .toUpperCase();
      if (!normalizedId) continue;
      const found = approvedById.get(normalizedId);
      if (found) {
        if (!matchedRules.some((m) => m.id === found.id)) {
          matchedRules.push(found);
        }
      } else {
        strippedHallucinatedRuleIds.push(rawId);
      }
    }
    if (strippedHallucinatedRuleIds.length > 0) {
      flags.push(`stripped_unverified_citations:${strippedHallucinatedRuleIds.length}`);
    }
  }

  const finalRules = matchedRules.length > 0 ? matchedRules : params.approvedRules;
  const verifiedCitations = finalRules.map((r) => `${r.id} · ${r.title} (${r.sourceCitation})`);

  return {
    answer: cleanAnswer,
    verifiedCitations,
    strippedHallucinatedRuleIds,
    guardrailFlags: flags,
    disclaimer: LOCALIZED_DISCLAIMERS[params.lang] ?? LOCALIZED_DISCLAIMERS.vi,
  };
}

/**
 * Safely parse structured JSON output from Gemini Interactions API
 * (handles both raw JSON and occasional markdown code fences).
 */
export function parseStructuredAgentJson(rawText: string): {
  answer: string;
  citedRuleIds: string[];
  needsHumanSpecialist: boolean;
  confidence: 'high' | 'medium' | 'insufficient_data';
} | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;

  try {
    const parsed = JSON.parse(candidate) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.answer !== 'string') {
      return null;
    }
    const conf = parsed.confidence;
    return {
      answer: parsed.answer.trim(),
      citedRuleIds: Array.isArray(parsed.citedRuleIds)
        ? parsed.citedRuleIds.map((id) => String(id)).filter(Boolean)
        : [],
      needsHumanSpecialist: parsed.needsHumanSpecialist === true,
      confidence: conf === 'high' || conf === 'medium' || conf === 'insufficient_data' ? conf : 'medium',
    };
  } catch {
    return null;
  }
}
