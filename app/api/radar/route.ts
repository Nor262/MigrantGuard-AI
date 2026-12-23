import { NextRequest } from 'next/server';
import {
  authenticateRequest,
  getClientIpKey,
  jsonResponse,
  parseSafeJsonBody,
  SECURITY_HEADERS,
  verifySameOrigin,
} from '@/lib/api-helpers';
import {
  enforceKAnonymity,
  RADAR_MODE_B_ENABLED,
  validateRadarPrivacyBudget,
} from '@/lib/radar';
import { sanitizePlainText } from '@/lib/security';
import { checkRateLimit, getServerStore, recordAudit } from '@/lib/server-store';

const MIN_REALISTIC_MONTHLY_MINOR = 100_000;
const MAX_REALISTIC_MONTHLY_MINOR = 500_000_000;

const FORBIDDEN_PII_KEYS = [
  'name',
  'fullName',
  'email',
  'phone',
  'passport',
  'employer',
  'company',
  'address',
  'idNumber',
];

export async function GET(req: NextRequest) {
  const store = getServerStore();
  const { session } = authenticateRequest(req);
  const userKey = session?.sub ?? `local:${getClientIpKey(req)}`;
  const epsilonUsed = store.radarBudgetByUser.get(userKey) ?? 0;

  const safeCells = enforceKAnonymity(store.radarCells, store.radarPolicy.minK);
  return jsonResponse({
    cells: safeCells,
    policy: {
      ...store.radarPolicy,
      modeBEnabled: RADAR_MODE_B_ENABLED,
    },
    userEpsilonUsed: epsilonUsed,
  });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return jsonResponse({ error: 'Nguồn yêu cầu không hợp lệ.' }, 403);
  }
  const store = getServerStore();
  const { session } = authenticateRequest(req);
  const ipKey = getClientIpKey(req);
  const rl = checkRateLimit(`radar:${session?.sub ?? ipKey}`, 10, 60_000);
  if (!rl.allowed) {
    return new Response(
      JSON.stringify({
        error: `Quá nhiều lượt gửi tín hiệu Ra-đa lương. Vui lòng thử lại sau ${rl.retryAfterSec} giây.`,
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
  const parsed = await parseSafeJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return jsonResponse({ error: parsed.error }, 400);
  const body = parsed.data;

  // Reject any PII fields strictly before accepting Mode A DP submission
  for (const key of FORBIDDEN_PII_KEYS) {
    if (body[key] !== undefined && body[key] !== null && String(body[key]).trim() !== '') {
      return jsonResponse(
        {
          error:
            'Ra-đa lương chỉ chấp nhận tín hiệu đã thêm nhiễu cục bộ (Mode A), tuyệt đối không gửi thông tin định danh cá nhân.',
        },
        400
      );
    }
  }

  if (body.mode === 'B') {
    return jsonResponse(
      {
        error:
          'Mode B đang bị khóa cho đến khi đáp ứng điều kiện tiền đề bộ tổng hợp kép (dual-aggregator).',
      },
      403
    );
  }

  const cellId = sanitizePlainText(String(body.cellId ?? ''), 64);
  const noisyMonthlyMinor = Number(body.noisyMonthlyMinor);
  const hadShortfall = body.hadShortfall === true;
  const epsilonCost = Number(body.epsilonCost ?? 0.5);

  if (
    !cellId ||
    !Number.isFinite(noisyMonthlyMinor) ||
    noisyMonthlyMinor < MIN_REALISTIC_MONTHLY_MINOR ||
    noisyMonthlyMinor > MAX_REALISTIC_MONTHLY_MINOR
  ) {
    return jsonResponse(
      { error: 'Dữ liệu mức lương đã thêm nhiễu nằm ngoài phạm vi hợp lệ.' },
      400
    );
  }

  const userKey = session?.sub ?? `local:${ipKey}`;
  const currentEps = store.radarBudgetByUser.get(userKey) ?? 0;
  const budgetCheck = validateRadarPrivacyBudget(
    currentEps,
    Math.max(0.2, Math.min(1.0, epsilonCost)),
    store.radarPolicy.maxEpsilon
  );

  if (!budgetCheck.allowed) {
    return jsonResponse({ error: budgetCheck.reason }, 429);
  }

  const cell = store.radarCells.find((c) => c.id === cellId);
  if (!cell) {
    return jsonResponse({ error: 'Không tìm thấy nhóm ngành/quốc gia phù hợp.' }, 404);
  }

  const prevCount = cell.sampleCount;
  const nextCount = prevCount + 1;
  const prevMedian = cell.medianMonthlyMinor ?? noisyMonthlyMinor;
  cell.sampleCount = nextCount;
  cell.medianMonthlyMinor = Math.round((prevMedian * prevCount + noisyMonthlyMinor) / nextCount);
  const prevRate = cell.overtimeShortfallRatePct ?? 20;
  cell.overtimeShortfallRatePct = Math.round(
    (prevRate * prevCount + (hadShortfall ? 100 : 0)) / nextCount
  );
  cell.updatedAt = new Date().toISOString().slice(0, 10);

  store.radarBudgetByUser.set(userKey, budgetCheck.nextEpsilon);
  recordAudit(store, {
    actorId: session?.sub ?? 'local-worker',
    actorRole: session?.role ?? 'worker',
    action: 'Đóng góp Ra-đa lương (Mode A)',
    target: cell.id,
    outcome: 'recorded',
    detail: `Ghi nhận tín hiệu đã thêm nhiễu cục bộ (ε=${budgetCheck.nextEpsilon}/${store.radarPolicy.maxEpsilon}).`,
  });

  return jsonResponse(
    {
      cells: enforceKAnonymity(store.radarCells, store.radarPolicy.minK),
      userEpsilonUsed: budgetCheck.nextEpsilon,
    },
    201
  );
}
