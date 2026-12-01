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
