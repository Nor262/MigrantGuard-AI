import crypto from 'node:crypto';
import { NextRequest } from 'next/server';
import {
  authenticateRequest,
  jsonResponse,
  parseSafeJsonBody,
  verifySameOrigin,
} from '@/lib/api-helpers';
import { sanitizePlainText } from '@/lib/security';
import {
  getServerStore,
  isGrantActiveNow,
  recordAudit,
} from '@/lib/server-store';
import type { ConsentGrant } from '@/lib/types';

export async function GET(req: NextRequest) {
  const { session } = authenticateRequest(req);
  if (!session) {
    return jsonResponse({ error: 'Cần đăng nhập để xem quyền chia sẻ.' }, 401);
  }
  const store = getServerStore();

  if (session.role === 'admin') {
    recordAudit(store, {
      actorId: session.sub,
      actorRole: 'admin',
      action: 'Chặn truy cập quyền chia sẻ cá nhân',
      target: '/api/grants',
      outcome: 'denied',
      detail: 'Quản trị hệ thống không được đọc quyền chia sẻ Z1 của người lao động.',
    });
    return jsonResponse(
      { error: 'Quản trị hệ thống không có quyền xem dữ liệu chia sẻ cá nhân.' },
      403
    );
  }

  const nowMs = Date.now();
  const list = store.grants
    .filter((g) => {
      if (session.role === 'worker') {
        return g.ownerId === session.sub;
      }
      return g.recipientId === session.sub && isGrantActiveNow(g, nowMs);
    })
    .map((g) => ({
      ...g,
      status:
        g.status === 'active' && !isGrantActiveNow(g, nowMs) ? 'expired' : g.status,
    }));

  return jsonResponse({ grants: list, defaultExpiryDays: store.consentPolicy.defaultExpiryDays });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return jsonResponse({ error: 'Nguồn yêu cầu không hợp lệ.' }, 403);
  }
  const { session } = authenticateRequest(req);
  if (!session) {
    return jsonResponse({ error: 'Cần đăng nhập để tạo quyền chia sẻ Z1.' }, 401);
  }
  const store = getServerStore();

  if (session.role !== 'worker') {
    return jsonResponse(
      { error: 'Chỉ người lao động mới có quyền cấp quyền chia sẻ dữ liệu Z1.' },
      403
    );
  }

  const parsed = await parseSafeJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return jsonResponse({ error: parsed.error }, 400);
  const body = parsed.data;

  if (body.explicitConsentConfirmed !== true) {
    return jsonResponse(
      { error: 'Cần xác nhận rõ phạm vi chia sẻ trước khi gửi dữ liệu ra khỏi thiết bị.' },
      400
    );
  }

  const recipientType =
    body.recipientType === 'family' || body.recipientType === 'organization'
      ? body.recipientType
      : 'specialist';
  const recipientId =
    sanitizePlainText(String(body.recipientId ?? 'u-spec-khoa'), 80) || 'u-spec-khoa';
  const recipientName =
    sanitizePlainText(
      String(body.recipientName ?? 'Trần Minh Khoa · Tổ chức hỗ trợ lao động A'),
      140
    ) || 'Chuyên viên hỗ trợ đã xác minh';
  const purpose = sanitizePlainText(String(body.purpose ?? ''), 240);
  if (!purpose) {
    return jsonResponse({ error: 'Vui lòng nêu mục đích chia sẻ.' }, 400);
  }

  // DEC-15: Default 14 days, bounded strictly within [1..maxExpiryDays]
  const requestedDays = Number(body.expiryDays ?? store.consentPolicy.defaultExpiryDays);
  const boundedDays = Number.isFinite(requestedDays)
    ? Math.max(1, Math.min(store.consentPolicy.maxExpiryDays, Math.round(requestedDays)))
    : store.consentPolicy.defaultExpiryDays;

  const scopeFields = Array.isArray(body.scopeFields)
    ? body.scopeFields.map((s) => sanitizePlainText(String(s), 100)).filter(Boolean)
    : ['Bảng đối chiếu 4 nguồn'];
  const redactedFields = Array.isArray(body.redactedFields)
    ? body.redactedFields.map((s) => sanitizePlainText(String(s), 100)).filter(Boolean)
    : ['Họ tên thật', 'Số hộ chiếu'];
  const casePackHash =
    sanitizePlainText(String(body.casePackHash ?? ''), 64) ||
    crypto.randomBytes(12).toString('hex');

  const now = new Date();
  const expires = new Date(now.getTime() + boundedDays * 24 * 60 * 60 * 1000);

  const newGrant: ConsentGrant = {
    id: `gr-${crypto.randomBytes(3).toString('hex')}`,
    ownerId: session.sub,
    ownerAlias: session.displayName,
    recipientType,
    recipientId,
    recipientName,
    recipientFingerprint:
      sanitizePlainText(String(body.recipientFingerprint ?? ''), 64) ||
      'fp:ed25519:4b8e:91f2:cc04:a71d',
    purpose,
    scopeFields,
    redactedFields,
    casePackHash,
    createdAt: now.toISOString(),
    expiresAt: expires.toISOString(),
    status: 'active',
  };

  store.grants.unshift(newGrant);
  recordAudit(store, {
    actorId: session.sub,
    actorRole: 'worker',
    action: 'Cấp quyền chia sẻ Z1',
    target: newGrant.id,
    outcome: 'allowed',
    detail: `Tạo quyền chia sẻ ${boundedDays} ngày tới ${recipientName} (${redactedFields.length} trường đã che).`,
  });

  return jsonResponse({ grant: newGrant }, 201);
}

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return jsonResponse({ error: 'Nguồn yêu cầu không hợp lệ.' }, 403);
  }
  const { session } = authenticateRequest(req);
  if (!session) {
    return jsonResponse({ error: 'Cần đăng nhập để quản lý quyền chia sẻ.' }, 401);
  }
  const store = getServerStore();
  if (session.role !== 'worker') {
    return jsonResponse({ error: 'Chỉ chủ sở hữu dữ liệu mới có thể thu hồi hoặc gia hạn.' }, 403);
  }

  const parsed = await parseSafeJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return jsonResponse({ error: parsed.error }, 400);
  const body = parsed.data;

  const grantId = sanitizePlainText(String(body.grantId ?? ''), 64);
  const action = sanitizePlainText(String(body.action ?? ''), 32);

  const grant = store.grants.find((g) => g.id === grantId && g.ownerId === session.sub);
  if (!grant) {
    return jsonResponse({ error: 'Không tìm thấy quyền chia sẻ hợp lệ.' }, 404);
  }

  if (action === 'revoke') {
    grant.status = 'revoked';
    grant.revokedAt = new Date().toISOString();
    recordAudit(store, {
      actorId: session.sub,
      actorRole: 'worker',
      action: 'Thu hồi quyền chia sẻ',
      target: grant.id,
      outcome: 'allowed',
      detail: `Thu hồi ngay quyền truy cập của ${grant.recipientName}.`,
    });
    return jsonResponse({ grant });
  }

  if (action === 'extend') {
    if (grant.status === 'revoked') {
      return jsonResponse(
        { error: 'Quyền chia sẻ đã bị thu hồi vĩnh viễn. Vui lòng tạo quyền chia sẻ mới nếu muốn cấp lại.' },
        400
      );
    }
    const rawDays = Number(body.days ?? 14);
    const addDays = Number.isFinite(rawDays) ? Math.max(1, Math.min(14, Math.round(rawDays))) : 14;
    const baseMs = Math.max(Date.now(), Date.parse(grant.expiresAt) || Date.now());
    grant.expiresAt = new Date(baseMs + addDays * 24 * 60 * 60 * 1000).toISOString();
    grant.status = 'active';
    recordAudit(store, {
      actorId: session.sub,
      actorRole: 'worker',
      action: 'Gia hạn quyền chia sẻ',
      target: grant.id,
      outcome: 'allowed',
      detail: `Gia hạn thêm ${addDays} ngày cho ${grant.recipientName}.`,
    });
    return jsonResponse({ grant });
  }

  return jsonResponse({ error: 'Hành động cập nhật quyền không hợp lệ.' }, 400);
}
