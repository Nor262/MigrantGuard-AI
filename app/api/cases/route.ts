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

  const grantId = sanitizePlainText(String(body.grantId ?? ''), 64);
  const grant = store.grants.find((g) => g.id === grantId && g.ownerId === session.sub);
  if (!grant || !isGrantActiveNow(grant)) {
    return jsonResponse(
      { error: 'Cần một quyền chia sẻ Z1 đang có hiệu lực trước khi gửi ca hỗ trợ.' },
      400
    );
  }

  const topic = sanitizePlainText(String(body.topic ?? ''), 180);
  const sharedSummary = sanitizePlainText(String(body.sharedSummary ?? ''), 800);
  if (!topic || !sharedSummary) {
    return jsonResponse({ error: 'Vui lòng nhập tiêu đề và tóm tắt cho ca hỗ trợ.' }, 400);
  }

  const sharedFields = Array.isArray(body.sharedFields)
    ? body.sharedFields
        .slice(0, 12)
        .map((item) => {
          const f = item as Record<string, unknown>;
          return {
            label: sanitizePlainText(String(f.label ?? ''), 80),
            value: sanitizePlainText(String(f.value ?? ''), 240),
            commitmentHash: sanitizePlainText(String(f.commitmentHash ?? ''), 64),
          };
        })
        .filter((f) => f.label && f.value)
    : [];

  const num = 215 + store.cases.length;
  const nowIso = new Date().toISOString();
  const newCase: SupportCase = {
    id: `case-${crypto.randomBytes(3).toString('hex')}`,
    code: `Ca #${num}`,
    ownerId: session.sub,
    workerAlias: session.displayName,
    countryCode: sanitizePlainText(String(body.countryCode ?? 'TW'), 8).toUpperCase(),
    topic,
    priority: body.priority === 'high' || body.priority === 'low' ? body.priority : 'medium',
    status: 'open',
    grantId: grant.id,
    assignedSpecialistId:
      grant.recipientType === 'specialist' ? grant.recipientId : null,
    assignedSpecialistName:
      grant.recipientType === 'specialist' ? grant.recipientName.split('·')[0].trim() : null,
    casePackHash: grant.casePackHash,
    sharedSummary,
    sharedFields,
    slaRemainingHours: 12,
    createdAt: nowIso,
    updatedAt: nowIso,
    messages: [
      {
        id: `m-${crypto.randomBytes(3).toString('hex')}`,
        senderRole: 'worker',
        senderName: session.displayName,
        text: sharedSummary,
        createdAt: nowIso,
      },
    ],
  };

  store.cases.unshift(newCase);
  recordAudit(store, {
    actorId: session.sub,
    actorRole: 'worker',
    action: 'Tạo ca hỗ trợ Z1→Z2',
    target: newCase.code,
    outcome: 'allowed',
    detail: `Gửi gói bằng chứng đã che thông tin kèm quyền ${grant.id}.`,
  });

  return jsonResponse({ supportCase: newCase }, 201);
}

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return jsonResponse({ error: 'Nguồn yêu cầu không hợp lệ.' }, 403);
  }
  const { session } = authenticateRequest(req);
  if (!session) {
    return jsonResponse({ error: 'Cần đăng nhập để cập nhật ca hỗ trợ.' }, 401);
  }
  const store = getServerStore();

  if (!canRoleAccessCasePayload(session.role)) {
    recordAudit(store, {
      actorId: session.sub,
      actorRole: session.role,
      action: 'Chặn Admin sửa ca hỗ trợ',
      target: '/api/cases',
      outcome: 'denied',
      detail: 'Quản trị hệ thống bị chặn thao tác trên hồ sơ ca cá nhân.',
    });
    return jsonResponse({ error: 'Quản trị hệ thống không được thao tác trên ca cá nhân.' }, 403);
  }

  const parsed = await parseSafeJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return jsonResponse({ error: parsed.error }, 400);
  const body = parsed.data;

  const caseId = sanitizePlainText(String(body.caseId ?? ''), 64);
  const action = sanitizePlainText(String(body.action ?? ''), 32);
  const targetCase = store.cases.find((c) => c.id === caseId);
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
      action: 'Từ chối cập nhật ca hỗ trợ',
      target: targetCase.code,
      outcome: 'denied',
      detail: authz.reason ?? 'Quyền chia sẻ đã thu hồi hoặc hết hạn.',
    });
    return jsonResponse({ error: authz.reason }, 403);
  }

  if (action === 'worker-message') {
    if (session.role !== 'worker') {
      return jsonResponse({ error: 'Chỉ người lao động mới dùng hành động này.' }, 403);
    }
    const text = sanitizePlainText(String(body.text ?? ''), 1500);
    if (!text) return jsonResponse({ error: 'Nội dung tin nhắn không được để trống.' }, 400);
    targetCase.messages.push({
      id: `m-${crypto.randomBytes(3).toString('hex')}`,
      senderRole: 'worker',
      senderName: session.displayName,
      text,
      createdAt: new Date().toISOString(),
    });
    targetCase.updatedAt = new Date().toISOString();
    return jsonResponse({ supportCase: targetCase });
  }

  if (session.role !== 'specialist') {
    return jsonResponse({ error: 'Chỉ chuyên viên hỗ trợ mới có quyền xử lý ca.' }, 403);
  }

  if (action === 'assign') {
    targetCase.assignedSpecialistId = session.sub;
    targetCase.assignedSpecialistName = session.displayName;
    targetCase.status = 'in_review';
    targetCase.updatedAt = new Date().toISOString();
  } else if (action === 'priority') {
    const p = body.priority;
    if (p !== 'high' && p !== 'medium' && p !== 'low') {
      return jsonResponse({ error: 'Mức ưu tiên không hợp lệ.' }, 400);
    }
    targetCase.priority = p;
    targetCase.updatedAt = new Date().toISOString();
  } else if (action === 'escalate') {
    const note = sanitizePlainText(String(body.note ?? ''), 600);
    if (!note) {
      return jsonResponse({ error: 'Cần ghi rõ lý do chuyển tuyến chuyên gia.' }, 400);
    }
    targetCase.status = 'escalated';
    targetCase.escalationNote = note;
    targetCase.updatedAt = new Date().toISOString();
  } else if (action === 'close' || action === 'reopen') {
    targetCase.status = action === 'close' ? 'closed' : 'in_review';
    targetCase.updatedAt = new Date().toISOString();
  } else if (action === 'reply') {
    // FR-SUP-07: Enforce mandatory 6-point safety & non-legal-advice checklist server-side
    const checklist = body.checklist as SpecialistChecklist | undefined;
    if (!checklist || !isSpecialistChecklistComplete(checklist)) {
      return jsonResponse(
        {
          error:
            'Cần hoàn tất đủ 6 mục kiểm tra an toàn & không đưa kết luận pháp lý trước khi gửi phản hồi.',
        },
        400
      );
    }
    const text = sanitizePlainText(String(body.text ?? ''), 2000);
    if (!text) {
      return jsonResponse({ error: 'Nội dung phản hồi không được để trống.' }, 400);
    }
    targetCase.messages.push({
      id: `m-${crypto.randomBytes(3).toString('hex')}`,
      senderRole: 'specialist',
      senderName: session.displayName,
      text,
      createdAt: new Date().toISOString(),
      checklistVerified: true,
    });
    targetCase.status = 'waiting_worker';
    targetCase.updatedAt = new Date().toISOString();
  } else {
    return jsonResponse({ error: 'Hành động xử lý ca không hợp lệ.' }, 400);
  }

  recordAudit(store, {
    actorId: session.sub,
    actorRole: 'specialist',
    action: `Xử lý ca (${action})`,
    target: targetCase.code,
    outcome: 'allowed',
    detail: `Cập nhật trạng thái ${targetCase.status} với quyền chia sẻ đang hợp lệ.`,
  });

  return jsonResponse({ supportCase: targetCase });
}
