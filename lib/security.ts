import type {
  EmploymentContext,
  LawPack,
  SpecialistChecklist,
  UserRole,
} from './types';

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validate Login input per MO_TA_GIAO_DIEN §9.2 & SRS §22.2
 */
export function validateLoginInput(
  contact: string,
  password: string
): ValidationResult {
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

export function getPasswordStrength(password: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
} {
  if (!password) return { score: 0, label: 'Chưa nhập' };
  let score = 0;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const labels = ['Rất yếu', 'Yếu', 'Trung bình', 'Khá mạnh', 'Mạnh'];
  return { score: score as 0 | 1 | 2 | 3 | 4, label: labels[score] };
}

export function validateOtpCode(code: string): ValidationResult {
  if (!/^\d{6}$/.test(code.trim())) {
    return { valid: false, error: 'Nhập đủ 6 chữ số của mã.' };
  }
  return { valid: true };
}

export function validateRecoveryPhrase(phrase: string): ValidationResult {
  const words = phrase
    .trim()
    .split(/\s+/)
    .filter(Boolean);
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
  candidate: { countryCode: string; startDate: string; endDate: string | null; id?: string }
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
export function isSpecialistChecklistComplete(
  checklist: SpecialistChecklist
): boolean {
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
 * Separation of Duties (SoD) check for Law Pack 2-person approval:
 * - Approver cannot be the authoring editor.
 * - Second reviewer cannot be the same person as the first reviewer.
 */
export function canApproveLawPack(
  pack: Pick<LawPack, 'authorId' | 'reviewer1Id' | 'reviewer2Id' | 'regressionPassed'>,
  approverId: string
): ValidationResult {
  if (!pack.regressionPassed) {
    return {
      valid: false,
      error: 'Cần chạy bộ kiểm thử hồi quy đạt chuẩn trước khi duyệt gói luật.',
    };
  }
  if (pack.authorId === approverId) {
    return {
      valid: false,
      error: 'Vi phạm phân tách nhiệm vụ: người soạn thảo không thể tự duyệt gói luật của mình.',
    };
  }
  if (pack.reviewer1Id && pack.reviewer1Id === approverId) {
    return {
      valid: false,
      error: 'Cần người duyệt thứ hai khác với người duyệt thứ nhất (duyệt hai người).',
    };
  }
  return { valid: true };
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
    return (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'tel:'
    );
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

/**
 * Detect distress / coercion / passport retention keywords (UC-AGT-03 / HX08).
 */
export function detectSafetyDistress(message: string): boolean {
  const normalized = message.toLowerCase();
  const patterns = [
    'giữ hộ chiếu',
    'tịch thu hộ chiếu',
    'đánh đập',
    'đe dọa',
    'nhốt',
    'bị ép',
    'nguy hiểm',
    'cưỡng bức',
    'trục xuất ngay',
    'passport taken',
    'confiscated passport',
    'threatened',
    'abused',
    'trapped',
    'danger',
    'emergency',
  ];
  return patterns.some((p) => normalized.includes(p));
}
