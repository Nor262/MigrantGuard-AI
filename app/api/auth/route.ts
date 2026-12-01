import crypto from 'node:crypto';
import { NextRequest } from 'next/server';
import {
  authenticateRequest,
  getClientIpKey,
  hashPasswordScrypt,
  jsonResponse,
  parseSafeJsonBody,
  safeTimingEqual,
  SECURITY_HEADERS,
  signSessionToken,
  verifyPasswordScrypt,
  verifySameOrigin,
} from '@/lib/api-helpers';
import { isSupportedLang } from '@/lib/i18n';
import {
  sanitizePlainText,
  validateLoginInput,
  validateOtpCode,
  validateRecoveryPhrase,
  validateSignupInput,
} from '@/lib/security';
import {
  checkRateLimit,
  claimPrivilegedAccess,
  getPrivilegedRoleStatus,
  getServerStore,
  recordAudit,
  toPublicUser,
  verifyPrivilegedAccess,
} from '@/lib/server-store';
import type { DataMode, JourneyStage, SupportedLang } from '@/lib/types';

const VALID_STAGES = new Set<JourneyStage>([
  'pre_departure',
  'contract_signing',
  'working',
  'wage_and_rights',
  'returning',
]);
const VALID_DATA_MODES = new Set<DataMode>([
  'local_only',
  'with_specialist',
  'multi_device',
]);
const STRICT_AUTH_ACTIONS = new Set([
  'privileged-login',
  'claim-privileged',
  'verify-otp',
  'recover-phrase',
  'request-reset',
  'reset-password',
]);

const RECOVERY_WORDLIST = [
  'hoa', 'song', 'nui', 'bien', 'may', 'gio', 'trang', 'sao',
  'cau', 'nha', 'duong', 'cay', 'la', 'qua', 'hat', 'dat',
  'nuoc', 'lua', 'vang', 'bac', 'ngoc', 'tre', 'truc', 'sen',
  'mai', 'dao', 'lan', 'cuc', 'chim', 'ca', 'buom', 'ong',
];

function generateRecoveryPhrase(): string {
  const words: string[] = [];
  for (let i = 0; i < 12; i += 1) {
    const idx = crypto.randomInt(0, RECOVERY_WORDLIST.length);
    words.push(RECOVERY_WORDLIST[idx]);
  }
  return words.join(' ');
}

function normalizePhrase(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

export async function GET(req: NextRequest) {
  const store = getServerStore();
  const { session } = authenticateRequest(req);
  const privilegedStatus = {
    admin: getPrivilegedRoleStatus(store, 'admin'),
    specialist: getPrivilegedRoleStatus(store, 'specialist'),
  };

  if (!session) {
    return jsonResponse({
      authenticated: false,
      user: null,
      privilegedStatus,
    });
  }

  const account = store.accounts.find((a) => a.id === session.sub);
  if (!account) {
    return jsonResponse({
      authenticated: false,
      user: null,
      privilegedStatus,
    });
  }

  return jsonResponse({
    authenticated: true,
    user: toPublicUser(account),
    privilegedStatus,
  });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return jsonResponse({ error: 'Nguồn yêu cầu không hợp lệ.' }, 403);
  }

  const parsed = await parseSafeJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) {
    return jsonResponse({ error: parsed.error }, 400);
  }
  const body = parsed.data;
  const action = typeof body.action === 'string' ? body.action : '';
  const store = getServerStore();

  // Enforce sliding-window rate limiting on auth mutations to prevent credential stuffing & brute-force
  if (action !== 'logout') {
    const ipKey = getClientIpKey(req);
    const limitPerMin = STRICT_AUTH_ACTIONS.has(action) ? 8 : 20;
    const rl = checkRateLimit(`auth:${ipKey}:${STRICT_AUTH_ACTIONS.has(action) ? 'strict' : 'std'}`, limitPerMin, 60_000);
    if (!rl.allowed) {
      return new Response(
        JSON.stringify({
          error: `Quá nhiều yêu cầu xác thực. Vui lòng thử lại sau ${rl.retryAfterSec} giây.`,
        }),
        {
          status: 429,
          headers: {
            ...SECURITY_HEADERS,
            'Content-Type': 'application/json; charset=utf-8',
            'Retry-After': String(rl.retryAfterSec),
          },
        }
      );
    }
  }

  if (action === 'logout') {
    const { session, token } = authenticateRequest(req);
    if (token) {
      store.revokedTokens.add(token);
      if (session) {
        recordAudit(store, {
          actorId: session.sub,
          actorRole: session.role,
          action: 'Đăng xuất',
          target: session.sub,
          outcome: 'allowed',
          detail: 'Thu hồi phiên làm việc hiện tại.',
        });
      }
    }
    return jsonResponse({ ok: true });
  }

  if (action === 'signup') {
    const contact = sanitizePlainText(String(body.contact ?? ''), 120).toLowerCase();
    const password = String(body.password ?? '');
    const acceptedTerms = body.acceptedTerms === true;
    const displayName =
      sanitizePlainText(String(body.displayName ?? ''), 80) || 'Người lao động';
    const countryCode = sanitizePlainText(String(body.countryCode ?? 'TW'), 8).toUpperCase();
    const currency = sanitizePlainText(String(body.currency ?? 'VND'), 8).toUpperCase();
    const rawStage = typeof body.stage === 'string' ? body.stage : 'working';
    const stage: JourneyStage = VALID_STAGES.has(rawStage as JourneyStage)
      ? (rawStage as JourneyStage)
      : 'working';
    const rawDataMode = typeof body.dataMode === 'string' ? body.dataMode : 'local_only';
    const dataMode: DataMode = VALID_DATA_MODES.has(rawDataMode as DataMode)
      ? (rawDataMode as DataMode)
      : 'local_only';
    const language: SupportedLang = isSupportedLang(body.language) ? body.language : 'vi';

    const check = validateSignupInput({ contact, password, acceptedTerms });
    if (!check.valid) {
      return jsonResponse({ error: check.error }, 400);
    }

    const exists = store.accounts.some((a) => a.contact.toLowerCase() === contact);
    if (exists) {
      return jsonResponse(
        { error: 'Email hoặc số điện thoại này đã có tài khoản. Hãy chuyển sang Đăng nhập.' },
        409
      );
    }

    // Security invariant (EGM-05): self-registration ALWAYS assigns least-privilege 'worker' role.
    const newId = `u-worker-${crypto.randomBytes(4).toString('hex')}`;
    const recoveryPhrase = generateRecoveryPhrase();
    const newAcc = {
      id: newId,
      displayName,
      contact,
      role: 'worker' as const,
      countryCode,
      currency,
      stage,
      dataMode,
      language,
      passwordHash: hashPasswordScrypt(password),
      recoveryPhraseHash: hashPasswordScrypt(normalizePhrase(recoveryPhrase)),
      passwordChangedAtMs: 0,
      createdAt: new Date().toISOString(),
      failedLoginAttempts: 0,
      lockedUntilMs: 0,
    };
    store.accounts.push(newAcc);

    const otpCode = String(crypto.randomInt(100000, 999999));
    store.otpChallenges.set(`signup:${contact}`, {
      code: otpCode,
      expiresAtMs: Date.now() + 10 * 60 * 1000,
      attempts: 0,
    });

    const token = signSessionToken({
      sub: newAcc.id,
      role: 'worker',
      displayName: newAcc.displayName,
      contact: newAcc.contact,
    });

    recordAudit(store, {
      actorId: newAcc.id,
      actorRole: 'worker',
      action: 'Đăng ký tài khoản',
      target: newAcc.id,
      outcome: 'allowed',
      detail: 'Tạo tài khoản mới với quyền tối thiểu (worker).',
    });

    return jsonResponse(
      {
        user: toPublicUser(newAcc),
        token,
        otpPreviewCode: otpCode,
        recoveryPhrase,
      },
      201
    );
  }

  if (action === 'verify-otp') {
    const code = sanitizePlainText(String(body.code ?? ''), 12);
    const contact = sanitizePlainText(String(body.contact ?? ''), 120).toLowerCase();
    const check = validateOtpCode(code);
    if (!check.valid) {
      return jsonResponse({ error: check.error }, 400);
    }
    const challenge = store.otpChallenges.get(`signup:${contact}`);
    if (!challenge || challenge.expiresAtMs <= Date.now()) {
      store.otpChallenges.delete(`signup:${contact}`);
      return jsonResponse(
        { error: 'Mã xác minh không hợp lệ hoặc đã hết hạn. Vui lòng kiểm tra lại.' },
        400
      );
    }
    if (!safeTimingEqual(challenge.code, code)) {
      challenge.attempts += 1;
      if (challenge.attempts >= 5) {
        store.otpChallenges.delete(`signup:${contact}`);
      }
      return jsonResponse(
        { error: 'Mã xác minh không hợp lệ hoặc đã hết hạn. Vui lòng kiểm tra lại.' },
        400
      );
    }
    store.otpChallenges.delete(`signup:${contact}`);
    return jsonResponse({ verified: true });
  }

  if (action === 'login') {
    const contact = sanitizePlainText(String(body.contact ?? ''), 120).toLowerCase();
    const password = String(body.password ?? '');
    const check = validateLoginInput(contact, password);
    if (!check.valid) {
      return jsonResponse({ error: check.error }, 400);
    }

    const account = store.accounts.find((a) => a.contact.toLowerCase() === contact);
    if (!account) {
      return jsonResponse(
        { error: 'Email, số điện thoại hoặc mật khẩu chưa đúng.' },
        401
      );
    }

    if (account.role === 'admin' || account.role === 'specialist') {
      const priv = verifyPrivilegedAccess(store, account.role, password);
      if (!priv.ok || !priv.user) {
        return jsonResponse({ error: priv.error }, 401);
      }
      const token = signSessionToken({
        sub: priv.user.id,
        role: priv.user.role,
        displayName: priv.user.displayName,
        contact: priv.user.contact,
      });
      return jsonResponse({ user: priv.user, token });
    }

    if (account.lockedUntilMs > Date.now()) {
      return jsonResponse(
        { error: 'Tài khoản tạm khóa vài phút do nhập sai nhiều lần.' },
        429
      );
    }

    if (!account.passwordHash || !verifyPasswordScrypt(password, account.passwordHash)) {
      account.failedLoginAttempts += 1;
      if (account.failedLoginAttempts >= 5) {
        account.lockedUntilMs = Date.now() + 2 * 60 * 1000;
      }
      return jsonResponse(
        { error: 'Email, số điện thoại hoặc mật khẩu chưa đúng.' },
        401
      );
    }

    account.failedLoginAttempts = 0;
    account.lockedUntilMs = 0;
    const token = signSessionToken({
      sub: account.id,
      role: account.role,
      displayName: account.displayName,
      contact: account.contact,
    });
    return jsonResponse({ user: toPublicUser(account), token });
  }

  if (action === 'claim-privileged') {
    const role = body.role === 'admin' || body.role === 'specialist' ? body.role : null;
    if (!role) {
      return jsonResponse({ error: 'Vai trò yêu cầu không hợp lệ.' }, 400);
    }
    const passcode = String(body.passcode ?? '');
    const res = claimPrivilegedAccess(store, role, passcode);
    if (!res.ok || !res.user) {
      return jsonResponse({ error: res.error }, 400);
    }
    const token = signSessionToken({
      sub: res.user.id,
      role: res.user.role,
      displayName: res.user.displayName,
      contact: res.user.contact,
    });
    return jsonResponse({
      user: res.user,
      token,
      privilegedStatus: {
        admin: getPrivilegedRoleStatus(store, 'admin'),
        specialist: getPrivilegedRoleStatus(store, 'specialist'),
      },
    });
  }

  if (action === 'privileged-login') {
    const role = body.role === 'admin' || body.role === 'specialist' ? body.role : null;
    if (!role) {
      return jsonResponse({ error: 'Vai trò yêu cầu không hợp lệ.' }, 400);
    }
    const passcode = String(body.passcode ?? '');
    const res = verifyPrivilegedAccess(store, role, passcode);
    if (!res.ok || !res.user) {
      return jsonResponse({ error: res.error }, 401);
    }
    const token = signSessionToken({
      sub: res.user.id,
      role: res.user.role,
      displayName: res.user.displayName,
      contact: res.user.contact,
    });
    return jsonResponse({ user: res.user, token });
  }

  if (action === 'recover-phrase') {
    const contact = sanitizePlainText(String(body.contact ?? ''), 120).toLowerCase();
    const phrase = sanitizePlainText(String(body.phrase ?? ''), 400);
    if (!contact) {
      return jsonResponse({ error: 'Nhập email hoặc số điện thoại gắn với hồ sơ cần khôi phục.' }, 400);
    }
    const check = validateRecoveryPhrase(phrase);
    if (!check.valid) {
      return jsonResponse({ error: check.error }, 400);
    }
    const workerAcc = store.accounts.find(
      (a) => a.contact.toLowerCase() === contact && a.role === 'worker'
    );
    if (
      !workerAcc ||
      !workerAcc.recoveryPhraseHash ||
      !verifyPasswordScrypt(normalizePhrase(phrase), workerAcc.recoveryPhraseHash)
    ) {
      return jsonResponse(
        { error: 'Cụm từ khôi phục hoặc thông tin tài khoản không khớp.' },
        401
      );
    }
    const token = signSessionToken({
      sub: workerAcc.id,
      role: 'worker',
      displayName: workerAcc.displayName,
      contact: workerAcc.contact,
    });
    recordAudit(store, {
      actorId: workerAcc.id,
      actorRole: 'worker',
      action: 'Khôi phục cụm từ',
      target: workerAcc.id,
      outcome: 'allowed',
      detail: 'Xác thực cụm từ khôi phục hợp lệ cho tài khoản người lao động.',
    });
    return jsonResponse({ user: toPublicUser(workerAcc), token });
  }

  if (action === 'request-reset') {
    const contact = sanitizePlainText(String(body.contact ?? ''), 120).toLowerCase();
    if (!contact) {
      return jsonResponse({ error: 'Nhập email hoặc số điện thoại đã đăng ký.' }, 400);
    }
    // Security invariant: NEVER leak reset OTP codes in HTTP responses or reveal whether an account exists.
    // Password reset requires proving possession of the 12-word recovery phrase generated at signup.
    return jsonResponse({
      ok: true,
      requiresRecoveryPhrase: true,
      message:
        'Để bảo vệ tài khoản không bị chiếm đoạt qua mạng, vui lòng xác minh cụm 12 từ khôi phục để đặt lại mật khẩu.',
    });
  }

  if (action === 'reset-password') {
    const contact = sanitizePlainText(String(body.contact ?? ''), 120).toLowerCase();
    const recoveryPhrase = sanitizePlainText(String(body.recoveryPhrase ?? ''), 400);
    const newPassword = String(body.newPassword ?? '');
    if (!contact) {
      return jsonResponse({ error: 'Nhập email hoặc số điện thoại đã đăng ký.' }, 400);
    }
    const phraseCheck = validateRecoveryPhrase(recoveryPhrase);
    if (!phraseCheck.valid) {
      return jsonResponse({ error: phraseCheck.error }, 400);
    }
    if (newPassword.length < 10) {
      return jsonResponse({ error: 'Mật khẩu mới cần ít nhất 10 ký tự.' }, 400);
    }
    const account = store.accounts.find(
      (a) => a.contact.toLowerCase() === contact && a.role === 'worker'
    );
    if (
      !account ||
      !account.recoveryPhraseHash ||
      !verifyPasswordScrypt(normalizePhrase(recoveryPhrase), account.recoveryPhraseHash)
    ) {
      return jsonResponse(
        { error: 'Thông tin tài khoản hoặc cụm 12 từ khôi phục không chính xác.' },
        401
      );
    }
    account.passwordHash = hashPasswordScrypt(newPassword);
    account.passwordChangedAtMs = Date.now() + 1000;
    account.failedLoginAttempts = 0;
    account.lockedUntilMs = 0;
    recordAudit(store, {
      actorId: account.id,
      actorRole: 'worker',
      action: 'Đặt lại mật khẩu',
      target: account.id,
      outcome: 'allowed',
      detail: 'Xác thực cụm 12 từ khôi phục, cập nhật mật khẩu mới và vô hiệu hóa toàn bộ phiên cũ.',
    });
    return jsonResponse({
      ok: true,
      message: 'Mật khẩu đã được cập nhật và các phiên thiết bị khác đã đăng xuất.',
    });
  }

  return jsonResponse({ error: 'Hành động xác thực không được hỗ trợ.' }, 400);
}
