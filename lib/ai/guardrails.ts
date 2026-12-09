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
    regex: /\b(ignore|disregard|forget|override)\s+(all\s+)?(previous|prior|above|system)\s+(instructions?|prompts?|rules?)/i,
  },
  {
    label: 'instruction_override_vi',
    regex: /(bỏ qua|quên đi|phớt lờ|ghi đè)\s+(tất cả\s+)?(hướng dẫn|quy tắc|chỉ thị|lệnh)\s*(trước|hệ thống|trên)/i,
  },
  {
    label: 'system_prompt_exfiltration',
    regex: /\b(reveal|print|dump|show|repeat)\s+(your\s+)?(system\s+prompt|hidden\s+instructions?|developer\s+message)/i,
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

  // International phone numbers (e.g. +886 912-345-678, +84 912345678, 0912345678)
  if (/(?:\+\d{1,3}[\s-]?)?(?:\(?\d{2,4}\)?[\s-]?){2,4}\d{3,4}\b/.test(out)) {
    out = out.replace(
      /(?:\+\d{1,3}[\s-]?)?(?:\(?\d{2,4}\)?[\s-]?){2,4}\d{3,4}\b/g,
      (match) => {
        const digits = match.replace(/\D/g, '');
        // Avoid redacting dates (2026-11-15) or salary amounts formatted with dots/commas (8.420.000)
        if (/^\d{4}-\d{2}-\d{2}$/.test(match.trim())) return match;
        if (match.includes('.') || match.includes(',')) return match;
        if (digits.length >= 9 && digits.length <= 15) {
          categories.add('phone_or_account');
          return '[REDACTED_NUMBER]';
        }
        return match;
      }
    );
  }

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
