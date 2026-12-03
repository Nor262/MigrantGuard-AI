import crypto from 'node:crypto';
import { NextRequest } from 'next/server';
import {
  authenticateRequest,
  jsonResponse,
  parseSafeJsonBody,
  verifySameOrigin,
} from '@/lib/api-helpers';
import {
  canRoleAccessCasePayload,
  isSpecialistChecklistComplete,
  sanitizePlainText,
} from '@/lib/security';
import {
  authorizeCaseAccess,
  buildSpecialistNotifications,
  computeSpecialistAnalytics,
  getServerStore,
  isGrantActiveNow,
  recordAudit,
} from '@/lib/server-store';
import type { SpecialistChecklist, SupportCase } from '@/lib/types';

export async function GET(req: NextRequest) {
  const { session } = authenticateRequest(req);
  if (!session) {
    return jsonResponse({ error: 'Cần đăng nhập để truy cập hồ sơ ca hỗ trợ.' }, 401);
  }

  const store = getServerStore();
  if (!canRoleAccessCasePayload(session.role)) {
    recordAudit(store, {
      actorId: session.sub,
      actorRole: session.role,
      action: 'Chặn Admin đọc nội dung ca',
      target: '/api/cases',
      outcome: 'denied',
      detail: 'Quản trị hệ thống bị chặn tuyệt đối không được xem hồ sơ cá nhân của người lao động.',
    });
    return jsonResponse(
      { error: 'Quản trị hệ thống không được phép truy cập nội dung ca hỗ trợ cá nhân.' },
      403
    );
  }

  const requestedCaseId = req.nextUrl.searchParams.get('caseId');
  if (requestedCaseId) {
    const targetCase = store.cases.find((c) => c.id === requestedCaseId);
    if (!targetCase) {
      return jsonResponse({ error: 'Không tìm thấy ca hỗ trợ.' }, 404);
    }
    const authz = authorizeCaseAccess(
      store,
      { id: session.sub, role: session.role },
      targetCase
    );
    if (!authz.allowed) {
      recordAudit(store, {
        actorId: session.sub,
        actorRole: session.role,
        action: 'Từ chối truy cập ca hỗ trợ',
        target: targetCase.id,
        outcome: 'denied',
        detail: authz.reason ?? 'Quyền chia sẻ không còn hiệu lực.',
      });
      return jsonResponse({ error: authz.reason }, 403);
    }
    return jsonResponse({ supportCase: targetCase });
  }

  const visibleCases = store.cases.filter((c) => {
    if (session.role === 'worker') {
      return c.ownerId === session.sub;
    }
    return authorizeCaseAccess(store, { id: session.sub, role: 'specialist' }, c).allowed;
  });

  // Also tell specialist how many cases are currently locked due to revoked/expired grants (metadata only, zero payload!)
  const revokedOrExpiredCount =
    session.role === 'specialist'
      ? store.cases.filter((c) => {
          const g = store.grants.find((gr) => gr.id === c.grantId);
          return !g || !isGrantActiveNow(g);
        }).length
      : 0;

  const analytics =
    session.role === 'specialist'
      ? computeSpecialistAnalytics(store, visibleCases, revokedOrExpiredCount)
      : undefined;

  const notifications =
    session.role === 'specialist'
      ? buildSpecialistNotifications(visibleCases, revokedOrExpiredCount)
      : undefined;

  // For specialist RCN review, derive milestones ONLY from the first authorized case's worker workspace (never raw PII)
  const rcnMilestones =
    session.role === 'specialist' && visibleCases.length > 0
      ? (store.workerWorkspaces.get(visibleCases[0].ownerId)?.rcnMilestones ?? [])
      : [];

  return jsonResponse({
    cases: visibleCases,
    revokedOrExpiredCount,
    analytics,
    notifications,
    rcnMilestones,
  });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return jsonResponse({ error: 'Nguồn yêu cầu không hợp lệ.' }, 403);
  }
  const { session } = authenticateRequest(req);
  if (!session) {
    return jsonResponse({ error: 'Cần đăng nhập để tạo ca hỗ trợ.' }, 401);
  }
  const store = getServerStore();
  if (session.role !== 'worker') {
    return jsonResponse({ error: 'Chỉ người lao động mới có thể mở ca hỗ trợ mới.' }, 403);
  }

  const parsed = await parseSafeJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return jsonResponse({ error: parsed.error }, 400);
  const body = parsed.data;

