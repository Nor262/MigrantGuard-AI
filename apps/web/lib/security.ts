import type { EmploymentContext, SpecialistChecklist, UserRole } from './types';

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validate Login input per MO_TA_GIAO_DIEN §9.2 & SRS §22.2
 */
export function validateLoginInput(contact: string, password: string): ValidationResult {
  if (!contact.trim()) {
    return { valid: false, error: 'Nhập email hoặc số điện thoại của bạn.' };
  }
  if (password.length < 6) {
    return {
      valid: false,
      error: 'Mật khẩu chưa đúng. Kiểm tra lại hoặc chọn Quên mật khẩu.',
    };
  }
  return { valid: true };
}

/**
 * Validate Signup Step 1 per MO_TA_GIAO_DIEN §9.2 & SRS §22.2
 */
export function validateSignupInput(params: {
  contact: string;
  password: string;
  acceptedTerms: boolean;
}): ValidationResult {
  if (!params.contact.trim()) {
    return { valid: false, error: 'Nhập email hoặc số điện thoại.' };
  }
  const c = params.contact.trim();
  const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c);
  const looksLikePhone = /^\+?[\d\s\-().]{8,18}$/.test(c);
  if (!looksLikeEmail && !looksLikePhone) {
    return {
      valid: false,
      error: 'Email hoặc số điện thoại chưa đúng định dạng. Kiểm tra lại rồi thử tiếp.',
    };
  }
  if (params.password.length < 10) {
    return { valid: false, error: 'Mật khẩu cần ít nhất 10 ký tự.' };
  }
  if (!params.acceptedTerms) {
    return {
      valid: false,
      error: 'Bạn cần đồng ý với điều khoản để tiếp tục.',
    };
  }
  return { valid: true };
}

export function validateOtpCode(code: string): ValidationResult {
  if (!/^\d{6}$/.test(code.trim())) {
    return { valid: false, error: 'Nhập đủ 6 chữ số của mã.' };
  }
  return { valid: true };
}

export function validateRecoveryPhrase(phrase: string): ValidationResult {
  const words = phrase.trim().split(/\s+/).filter(Boolean);
  if (words.length !== 12) {
    return { valid: false, error: 'Cụm từ khôi phục gồm 12 từ.' };
  }
  return { valid: true };
}

/**
 * DEC-03: Detect overlapping EmploymentContext dates in the same country.
 */
export function hasEmploymentContextOverlap(
  existing: EmploymentContext[],
  candidate: { countryCode: string; startDate: string; endDate: string | null; id?: string },
): boolean {
  const candStart = candidate.startDate;
  const candEnd = candidate.endDate ?? '9999-12-31';

  return existing.some((ctx) => {
    if (candidate.id && ctx.id === candidate.id) return false;
    if (ctx.countryCode.toUpperCase() !== candidate.countryCode.toUpperCase()) return false;
    const ctxEnd = ctx.endDate ?? '9999-12-31';
    return candStart <= ctxEnd && ctx.startDate <= candEnd;
  });
}

/**
 * FR-SUP-07: Mandatory 6-point safety & non-legal-advice checklist for Specialist replies.
 */
export function isSpecialistChecklistComplete(checklist: SpecialistChecklist): boolean {
  return (
    checklist.noLegalConclusion &&
    checklist.sourcesCited &&
    checklist.safetyChecked &&
    checklist.noPiiLeak &&
    checklist.plainLanguage &&
    checklist.nextStepClear
  );
}

/**
 * RBAC check: Admin is strictly blocked from accessing worker personal case payloads (NFR-03 / BRL-UI-04).
 */
export function canRoleAccessCasePayload(role: UserRole): boolean {
  return role === 'worker' || role === 'specialist';
}

/**
 * Validate safe URLs (only https:, http:, tel:, or relative / paths). Blocks javascript: / data:.
 */
export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'tel:';
  } catch {
    return false;
  }
}

/**
 * Normalize and bound untrusted plain text inputs (prevent oversized payloads & control characters).
 */
export function sanitizePlainText(input: string, maxLength = 2000): string {
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}
