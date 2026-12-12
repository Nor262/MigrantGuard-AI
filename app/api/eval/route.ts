import { NextRequest } from 'next/server';
import {
  authenticateRequest,
  jsonResponse,
  verifySameOrigin,
} from '@/lib/api-helpers';
import { getAiResponseCache } from '@/lib/ai/cache-router';
import { runAiEvalSuite, type EvalSuiteReport } from '@/lib/ai/evals';
import { PROMPT_REGISTRY_VERSION } from '@/lib/ai/prompts';
import { getAiTelemetrySummary } from '@/lib/ai/telemetry';
import { getServerStore, recordAudit } from '@/lib/server-store';

const globalForEval = globalThis as unknown as {
  __mgLastEvalReport?: EvalSuiteReport;
};

function requireAdminForEval(req: NextRequest) {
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
      action: 'Chặn truy cập hệ thống AI Eval Z3',
      target: '/api/eval',
      outcome: 'denied',
      detail: `Vai trò ${session.role} không có quyền xem hoặc chạy đánh giá AI Z3.`,
    });
    return {
      ok: false as const,
      response: jsonResponse({ error: 'Chỉ Quản trị hệ thống mới có quyền truy cập AI Eval.' }, 403),
    };
  }
  return { ok: true as const, session, store };
}

/**
 * Layer 8 — Admin-only Z3 AI Telemetry & Golden Eval Suite Endpoint.
 * Returns strictly anonymized architecture metrics & eval results (zero worker Z0 PII).
 */
export async function GET(req: NextRequest) {
  const auth = requireAdminForEval(req);
  if (!auth.ok) return auth.response;

  return jsonResponse({
    promptVersion: PROMPT_REGISTRY_VERSION,
    telemetry: getAiTelemetrySummary(),
    cacheStats: getAiResponseCache().getStats(),
    lastEvalReport: globalForEval.__mgLastEvalReport ?? null,
  });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return jsonResponse({ error: 'Nguồn yêu cầu không hợp lệ.' }, 403);
  }
  const auth = requireAdminForEval(req);
  if (!auth.ok) return auth.response;
  const { session, store } = auth;

  const report = await runAiEvalSuite(store);
  globalForEval.__mgLastEvalReport = report;

  recordAudit(store, {
    actorId: session.sub,
    actorRole: 'admin',
    action: 'Chạy bộ kiểm định AI 8 tầng (Z3 Eval)',
    target: report.promptVersion,
    outcome: report.passedCases === report.totalCases ? 'allowed' : 'recorded',
    detail: `Đạt ${report.passedCases}/${report.totalCases} (${report.passRatePct}%) trong ${report.durationMs}ms — không sử dụng dữ liệu cá nhân Z0.`,
  });

  return jsonResponse({
    report,
    telemetry: getAiTelemetrySummary(),
    cacheStats: getAiResponseCache().getStats(),
  });
}
