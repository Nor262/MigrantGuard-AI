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
      pack.reviewer2Name = session.displayName;
      pack.status = 'approved';
      pack.tufSignature = `tuf:2of3:${crypto.randomBytes(8).toString('hex')}`;
    }

    let cachePurged = 0;
    if (pack.status === 'approved') {
      cachePurged = getAiResponseCache().invalidateCountry(pack.countryCode);
    }

    recordAudit(store, {
      actorId: session.sub,
      actorRole: 'admin',
      action: pack.status === 'approved' ? 'Phát hành gói luật (2/2)' : 'Duyệt gói luật (1/2)',
      target: `${pack.countryCode} ${pack.version}`,
      outcome: 'allowed',
      detail: `Chữ ký duyệt từ ${session.displayName}. Trạng thái: ${pack.status}.${
        pack.status === 'approved' ? ` Đã làm mới ${cachePurged} bản ghi cache AI.` : ''
      }`,
    });

    return jsonResponse({ lawPack: pack, cachePurged });
  }

  if (action === 'create-law-pack-draft') {
    const countryCode = sanitizePlainText(String(body.countryCode ?? ''), 8).toUpperCase();
    const countryName = sanitizePlainText(String(body.countryName ?? ''), 80);
    const version = sanitizePlainText(String(body.version ?? ''), 32);
    const effectiveFrom = sanitizePlainText(String(body.effectiveFrom ?? '2027-01-01'), 16);
    if (!/^[A-Z]{2,3}$/.test(countryCode) || !countryName || !version) {
      return jsonResponse({ error: 'Nhập đúng mã quốc gia (2–3 chữ in hoa), tên quốc gia và phiên bản.' }, 400);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(effectiveFrom)) {
      return jsonResponse({ error: 'Ngày hiệu lực cần theo định dạng YYYY-MM-DD.' }, 400);
    }
    const draft: LawPack = {
      id: `lp-${countryCode.toLowerCase()}-${crypto.randomBytes(3).toString('hex')}`,
      countryCode,
      countryName,
      version,
      status: 'pending_review',
      effectiveFrom,
      recordedAt: new Date().toISOString().slice(0, 10),
      authorId: session.sub, // Authenticated admin is recorded as author -> cannot self-approve!
      authorName: session.displayName,
      regressionPassed: false,
      tufSignature: 'unsigned-draft',
      rules: [],
    };
    store.lawPacks.unshift(draft);
    recordAudit(store, {
      actorId: session.sub,
      actorRole: 'admin',
      action: 'Tạo dự thảo gói luật',
      target: `${countryCode} ${version}`,
      outcome: 'allowed',
      detail: `Tạo dự thảo mới bởi ${session.displayName} (cần 2 người duyệt khác để phát hành).`,
    });
    return jsonResponse({ lawPack: draft }, 201);
  }

  if (action === 'verify-org') {
    const orgId = sanitizePlainText(String(body.orgId ?? ''), 64);
    const decision = body.decision === 'approved' ? 'approved' : 'rejected';
    const item = store.orgVerifications.find((v) => v.id === orgId);
    if (!item) return jsonResponse({ error: 'Không tìm thấy hồ sơ tổ chức.' }, 404);
    if (decision === 'approved' && !item.documentsComplete) {
      return jsonResponse(
        { error: 'Hồ sơ chưa đầy đủ giấy tờ xác minh, không thể duyệt.' },
        400
      );
    }
    item.status = decision;
    recordAudit(store, {
      actorId: session.sub,
      actorRole: 'admin',
      action: decision === 'approved' ? 'Xác minh chuyên viên' : 'Từ chối hồ sơ chuyên viên',
      target: `${item.applicantName} (${item.orgName})`,
      outcome: 'allowed',
      detail: `Quyết định: ${decision}.`,
    });
    return jsonResponse({ orgVerification: item });
  }

  if (action === 'update-radar-policy') {
    const minK = Math.round(Number(body.minK ?? store.radarPolicy.minK));
    const maxEpsilon = Number(body.maxEpsilon ?? store.radarPolicy.maxEpsilon);
    if (!Number.isFinite(minK) || minK < RADAR_MIN_K_FLOOR) {
      return jsonResponse(
        { error: `Ngưỡng ẩn danh k không được thấp hơn sàn an toàn (${RADAR_MIN_K_FLOOR}).` },
        400
      );
    }
    if (!Number.isFinite(maxEpsilon) || maxEpsilon < 0.2 || maxEpsilon > RADAR_MAX_EPSILON_CEILING) {
      return jsonResponse(
        {
          error: `Ngân sách riêng tư ε phải nằm trong khoảng [0.2 .. ${RADAR_MAX_EPSILON_CEILING}].`,
        },
        400
      );
    }
    store.radarPolicy = {
      minK,
      maxEpsilon: Number(maxEpsilon.toFixed(2)),
      modeBEnabled: RADAR_MODE_B_ENABLED,
    };
    recordAudit(store, {
      actorId: session.sub,
      actorRole: 'admin',
      action: 'Cập nhật chính sách Ra-đa lương',
      target: `k>=${minK}, ε<=${store.radarPolicy.maxEpsilon}`,
      outcome: 'allowed',
      detail: 'Áp dụng ngưỡng ẩn danh k và trần ngân sách riêng tư ε.',
    });
    return jsonResponse({ radarPolicy: store.radarPolicy });
  }

  if (action === 'update-incident') {
    const incidentId = sanitizePlainText(String(body.incidentId ?? ''), 32);
    const status = body.status;
    if (status !== 'open' && status !== 'investigating' && status !== 'resolved') {
      return jsonResponse({ error: 'Trạng thái sự cố không hợp lệ.' }, 400);
    }
    const inc = store.incidents.find((i) => i.id === incidentId);
    if (!inc) return jsonResponse({ error: 'Không tìm thấy sự cố.' }, 404);
    inc.status = status;
    recordAudit(store, {
      actorId: session.sub,
      actorRole: 'admin',
      action: 'Cập nhật sự cố bảo mật',
      target: inc.id,
      outcome: 'allowed',
      detail: `Chuyển trạng thái sang ${status}.`,
    });
    return jsonResponse({ incident: inc });
  }

  if (action === 'add-channel') {
    const name = sanitizePlainText(String(body.name ?? ''), 120);
    const phone = sanitizePlainText(String(body.phone ?? ''), 40);
    const countryCode = sanitizePlainText(String(body.countryCode ?? 'TW'), 8).toUpperCase();
    const countryName = sanitizePlainText(String(body.countryName ?? 'Đài Loan'), 60);
    const hours = sanitizePlainText(String(body.hours ?? '09:00–17:00'), 60);
    const website = sanitizePlainText(String(body.website ?? ''), 200);
    if (website && !isSafeUrl(website)) {
      return jsonResponse({ error: 'Đường dẫn liên hệ không hợp lệ.' }, 400);
    }
    if (!name || !phone) {
      return jsonResponse({ error: 'Nhập đủ tên tổ chức và số điện thoại đã xác minh.' }, 400);
    }
    const channel: VerifiedChannel = {
      id: `ch-${crypto.randomBytes(3).toString('hex')}`,
      countryCode,
      countryName,
      name,
      type: body.type === 'emergency' || body.type === 'union' || body.type === 'embassy' ? body.type : 'ngo',
      languages: ['Tiếng Việt', 'English'],
      phone,
      hours,
      verifiedAt: new Date().toISOString().slice(0, 10),
    };
    store.verifiedChannels.unshift(channel);
    recordAudit(store, {
      actorId: session.sub,
      actorRole: 'admin',
      action: 'Thêm danh bạ hỗ trợ xác minh',
      target: channel.name,
      outcome: 'allowed',
      detail: `Thêm kênh ${channel.countryCode} · ${channel.phone}.`,
    });
    return jsonResponse({ channel }, 201);
  }

  if (action === 'add-law-source') {
    const title = sanitizePlainText(String(body.title ?? ''), 140);
    const authority = sanitizePlainText(String(body.authority ?? ''), 120);
    const countryCode = sanitizePlainText(String(body.countryCode ?? 'TW'), 6).toUpperCase();
    const url = sanitizePlainText(String(body.url ?? ''), 220);
    if (!title || !authority || !/^[A-Z]{2,3}$/.test(countryCode)) {
      return jsonResponse({ error: 'Nhập đầy đủ tên nguồn luật, cơ quan ban hành và mã quốc gia.' }, 400);
    }
    if (url && !isSafeUrl(url)) {
      return jsonResponse({ error: 'URL nguồn luật phải bắt đầu bằng https:// hoặc http://.' }, 400);
    }
    const source: KnowledgeSourceRecord = {
      id: `ks-${countryCode.toLowerCase()}-${crypto.randomBytes(2).toString('hex')}`,
      countryCode,
      title,
      authority,
      url: url || 'https://law.moj.gov.tw',
      lastSyncedAt: new Date().toISOString().slice(0, 10),
      status: 'pending_review',
      rulesIndexed: 0,
    };
    store.knowledgeSources.unshift(source);
    recordAudit(store, {
      actorId: session.sub,
      actorRole: 'admin',
      action: 'Thêm nguồn luật chính thống',
      target: `${source.countryCode} · ${source.title}`,
      outcome: 'allowed',
      detail: `Cơ quan: ${source.authority}.`,
    });
    return jsonResponse({ source }, 201);
  }

  if (action === 'update-settings') {
    const retention = Math.round(Number(body.auditRetentionDays ?? store.adminSettings.auditRetentionDays));
    const sessionMins = Math.round(Number(body.defaultSessionMinutes ?? store.adminSettings.defaultSessionMinutes));
    if (!Number.isFinite(retention) || retention < 30 || retention > 3650) {
      return jsonResponse({ error: 'Thời gian lưu nhật ký kiểm toán phải từ 30 đến 3650 ngày.' }, 400);
    }
    if (!Number.isFinite(sessionMins) || sessionMins < 15 || sessionMins > 1440) {
      return jsonResponse({ error: 'Thời hạn phiên đăng nhập phải từ 15 đến 1440 phút.' }, 400);
    }
    store.adminSettings = {
      maintenanceMode: Boolean(body.maintenanceMode),
      auditRetentionDays: retention,
      strictSodEnabled: body.strictSodEnabled !== false,
      autoCachePurgeOnPublish: body.autoCachePurgeOnPublish !== false,
      defaultSessionMinutes: sessionMins,
    };
    saveServerStoreSnapshot(store);
    recordAudit(store, {
      actorId: session.sub,
      actorRole: 'admin',
      action: 'Cập nhật cấu hình hệ thống Z3',
      target: 'adminSettings',
      outcome: 'allowed',
      detail: `Audit ${retention}d · Session ${sessionMins}m · SoD=${store.adminSettings.strictSodEnabled}.`,
    });
    return jsonResponse({ adminSettings: store.adminSettings });
  }

  return jsonResponse({ error: 'Hành động quản trị không được hỗ trợ.' }, 400);
}
