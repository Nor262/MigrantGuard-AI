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
