import crypto from 'node:crypto';
import { NextRequest } from 'next/server';
import {
  authenticateRequest,
  jsonResponse,
  parseSafeJsonBody,
  verifySameOrigin,
} from '@/lib/api-helpers';
import {
  RADAR_MAX_EPSILON_CEILING,
  RADAR_MIN_K_FLOOR,
  RADAR_MODE_B_ENABLED,
} from '@/lib/radar';
import {
  canApproveLawPack,
  isSafeUrl,
  sanitizePlainText,
} from '@/lib/security';
import { getAiResponseCache } from '@/lib/ai/cache-router';
import { runLawPackSyntheticRegression } from '@/lib/ai/evals';
import { PROMPT_REGISTRY_VERSION } from '@/lib/ai/prompts';
import { getAiTelemetrySummary } from '@/lib/ai/telemetry';
import {
  buildAdminNotifications,
  computeAdminAnalytics,
  getServerStore,
  recordAudit,
  saveServerStoreSnapshot,
} from '@/lib/server-store';
import type { KnowledgeSourceRecord, LawPack, VerifiedChannel } from '@/lib/types';

function requireAdmin(req: NextRequest) {
  const { session } = authenticateRequest(req);
  const store = getServerStore();
  if (!session) {
    return {
      ok: false as const,
      response: jsonResponse({ error: 'Cần đăng nhập Quản trị hệ thống.' }, 401),
    };
  }
  if (session.role !== 'admin') {
    recordAudit(store, {
      actorId: session.sub,
      actorRole: session.role,
      action: 'Chặn truy cập khu vực Quản trị',
      target: '/api/admin',
      outcome: 'denied',
      detail: `Vai trò ${session.role} không có quyền truy cập API quản trị Z3.`,
    });
    return {
      ok: false as const,
      response: jsonResponse({ error: 'Không đủ quyền truy cập khu vực quản trị.' }, 403),
    };
  }
  return { ok: true as const, session, store };
}

export async function GET(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;
  const { store } = auth;

  const telemetry = getAiTelemetrySummary();
  const analytics = computeAdminAnalytics(store, telemetry);
  const notifications = buildAdminNotifications(store);

  // Admin receives ONLY Z3 governance metadata and anonymized aggregate counts — NEVER personal worker Z0/Z1/Z2 case contents.
  return jsonResponse({
    overview: {
      approvedLawPacks: store.lawPacks.filter((p) => p.status === 'approved').length,
      pendingLawPacks: store.lawPacks.filter((p) => p.status === 'pending_review').length,
      pendingVerifications: store.orgVerifications.filter((v) => v.status === 'pending').length,
      openIncidents: store.incidents.filter((i) => i.status !== 'resolved').length,
      activeGrantsCount: store.grants.filter((g) => g.status === 'active').length,
      totalCasesMetadataOnly: store.cases.length,
    },
    analytics,
    notifications,
    knowledgeSources: store.knowledgeSources,
    adminSettings: store.adminSettings,
    lawPacks: store.lawPacks,
    orgVerifications: store.orgVerifications,
    incidents: store.incidents,
    verifiedChannels: store.verifiedChannels,
    radarPolicy: { ...store.radarPolicy, modeBEnabled: RADAR_MODE_B_ENABLED },
    consentPolicy: store.consentPolicy,
    tufKeys: store.tufKeys,
    auditLogs: store.auditLogs,
    aiObservability: {
      promptVersion: PROMPT_REGISTRY_VERSION,
      telemetry,
      cacheStats: getAiResponseCache().getStats(),
    },
  });
}

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return jsonResponse({ error: 'Nguồn yêu cầu không hợp lệ.' }, 403);
  }
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.response;
  const { session, store } = auth;

  const parsed = await parseSafeJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return jsonResponse({ error: parsed.error }, 400);
  const body = parsed.data;
  const action = sanitizePlainText(String(body.action ?? ''), 48);

  if (action === 'run-regression') {
    const packId = sanitizePlainText(String(body.packId ?? ''), 64);
    const pack = store.lawPacks.find((p) => p.id === packId);
    if (!pack) return jsonResponse({ error: 'Không tìm thấy gói luật.' }, 404);
    const regression = runLawPackSyntheticRegression(pack);
    pack.regressionPassed = regression.passed;
    recordAudit(store, {
      actorId: session.sub,
      actorRole: 'admin',
      action: 'Chạy kiểm thử hồi quy gói luật',
      target: `${pack.countryCode} ${pack.version}`,
      outcome: regression.passed ? 'allowed' : 'denied',
      detail: regression.summary,
    });
    if (!regression.passed) {
      return jsonResponse({ error: regression.summary, lawPack: pack, regression }, 400);
    }
    return jsonResponse({ lawPack: pack, regression });
  }

  if (action === 'approve-law-pack') {
    const packId = sanitizePlainText(String(body.packId ?? ''), 64);
    const pack = store.lawPacks.find((p) => p.id === packId);
    if (!pack) return jsonResponse({ error: 'Không tìm thấy gói luật.' }, 404);

    // Optional simulation flag ONLY to allow verifying SoD rejection by passing the author's own ID is forbidden:
    // server ALWAYS uses authenticated session.sub as approverId!
    const approverId = session.sub;
    const sodCheck = canApproveLawPack(pack, approverId);
    if (!sodCheck.valid) {
      recordAudit(store, {
        actorId: session.sub,
        actorRole: 'admin',
        action: 'Chặn vi phạm phân tách nhiệm vụ (SoD)',
        target: `${pack.countryCode} ${pack.version}`,
        outcome: 'denied',
        detail: sodCheck.error ?? 'Không thỏa quy tắc duyệt hai người.',
      });
      return jsonResponse({ error: sodCheck.error }, 403);
    }

    if (!pack.reviewer1Id) {
      pack.reviewer1Id = session.sub;
      pack.reviewer1Name = session.displayName;
      pack.status = 'pending_review';
      pack.tufSignature = `tuf:1of3:${crypto.randomBytes(6).toString('hex')}`;
    } else {
      pack.reviewer2Id = session.sub;
