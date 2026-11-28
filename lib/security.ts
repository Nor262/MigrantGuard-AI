import { detectSafetyDistressMultilingual } from './ai/guardrails';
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
