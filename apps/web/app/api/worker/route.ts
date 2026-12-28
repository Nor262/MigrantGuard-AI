import crypto from 'node:crypto';
import { portalRecords } from '@/lib/db/portal-records';
import { attachment } from '@/lib/files';
import { inForce } from '@/lib/law-publish';
import { operatorChannels } from '@/lib/portal-forward';
import { defineRoute, readJson } from '@/lib/http/route';
import { costDetails, editWorkerRecord, WORKER_EDITS } from '@/lib/worker-edits';
import { NextRequest } from 'next/server';
import { authenticateRequest, jsonResponse } from '@/lib/api-helpers';
import { appendEvidenceItem, tombstoneEvidenceItem } from '@migrantguard/domain';
import { computeShiftMinutes, getEffectiveEventMinutes } from '@/lib/reconcile';
import { hasEmploymentContextOverlap, sanitizePlainText } from '@/lib/security';
import {
  buildWorkerNotifications,
  createSeededWorkerWorkspace,
  getOrCreateWorkerWorkspace,
  getServerStore,
  recordAudit,
  saveServerStoreSnapshot,
} from '@/lib/server-store';
import type {
  ContractRecord,
  CostLedgerItem,
  EmploymentContext,
  EvidenceItem,
  PayslipRecord,
  WorkLogEvent,
  WorkerWorkspaceState,
} from '@/lib/types';

function resolveWorkerOwner(req: NextRequest) {
  const { session, token } = authenticateRequest(req);
  const store = getServerStore();

  // If a bearer token was supplied but is invalid/expired, reject cleanly
  if (token && !session) {
    return {
      ok: false as const,
      response: jsonResponse({ error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.' }, 401),
    };
  }

  // Strictly enforce RBAC & Admin Z0-Blindness: admin/specialist MUST NEVER read or modify personal worker Z0 data
  if (session && session.role !== 'worker') {
    recordAudit(store, {
      actorId: session.sub,
      actorRole: session.role,
      action: 'Chặn truy cập kho dữ liệu Z0 người lao động',
      target: '/api/worker',
      outcome: 'denied',
      detail: `Vai trò ${session.role} bị chặn truy cập dữ liệu cá nhân Z0.`,
    });
    return {
      ok: false as const,
      response: jsonResponse(
        { error: 'Vai trò này không có quyền truy cập dữ liệu cá nhân của người lao động.' },
        403,
      ),
    };
  }

  const isLocal = !session;
  const ownerId = session ? session.sub : 'u-worker-local';
  return { ok: true as const, store, session, isLocal, ownerId };
}

function buildWorkerResponse(ownerId: string, isLocal: boolean, workspace: WorkerWorkspaceState) {
  const store = getServerStore();
  const userGrants = store.grants.filter((g) => g.ownerId === ownerId);
  const userCases = store.cases.filter((c) => c.ownerId === ownerId);
  const notifications = buildWorkerNotifications(store, workspace, userGrants);

  return {
    ownerId,
    isLocal,
    workspace,
    lawPacks: inForce(store.lawPacks, new Date().toISOString().slice(0, 10)),
    verifiedChannels: [...store.verifiedChannels, ...operatorChannels(portalRecords())],
    grants: userGrants,
    supportCases: userCases,
    notifications,
  };
}

export const GET = defineRoute({}, async ({ req }) => {
  const resolved = resolveWorkerOwner(req);
  if (!resolved.ok) return resolved.response;
  const { store, isLocal, ownerId } = resolved;

  const workspace = getOrCreateWorkerWorkspace(store, ownerId, {
    // Zero automatic mockup data: both local-only and newly registered workers start cleanly empty
    // until they create a contract or explicitly opt into loading a starter profile.
    seedIfMissing: false,
  });

  return jsonResponse(buildWorkerResponse(ownerId, isLocal, workspace));
});

export const PATCH = defineRoute({}, async ({ req }) => {
  const resolved = resolveWorkerOwner(req);
  if (!resolved.ok) return resolved.response;
  const { store, isLocal, ownerId } = resolved;

  const body = await readJson(req);
  const action = sanitizePlainText(String(body.action ?? ''), 48);

  const workspace = getOrCreateWorkerWorkspace(store, ownerId, {
    seedIfMissing: false,
  });

  if (WORKER_EDITS.has(action)) {
    editWorkerRecord(workspace, action, body);
    saveServerStoreSnapshot(store);
    return jsonResponse(buildWorkerResponse(ownerId, isLocal, workspace));
  }

  if (action === 'init-starter-profile') {
    const seeded = createSeededWorkerWorkspace(ownerId);
    store.workerWorkspaces.set(ownerId, seeded);
    saveServerStoreSnapshot(store);
    return jsonResponse(buildWorkerResponse(ownerId, isLocal, seeded));
  }

  if (action === 'create-contract') {
    const title = sanitizePlainText(String(body.title ?? ''), 120);
    const employerAlias = sanitizePlainText(String(body.employerAlias ?? ''), 100);
    const countryCode = sanitizePlainText(String(body.countryCode ?? 'TW'), 6).toUpperCase();
    const baseHourlyMinor = Math.round(Number(body.baseHourlyMinor ?? 0));
    if (!title || !employerAlias || !Number.isFinite(baseHourlyMinor) || baseHourlyMinor <= 0) {
      return jsonResponse({ error: 'Nhập đầy đủ tên hợp đồng, đơn vị sử dụng và lương giờ.' }, 400);
    }
    const maxHousing = Number(body.maxLegalHousingDeductionMinor ?? 1200000);
    const contract: ContractRecord = {
      id: `ctr-${crypto.randomBytes(3).toString('hex')}`,
      title,
      employerAlias,
      countryCode,
      currency: 'VND',
      baseHourlyMinor,
      overtimeMultiplierBps: 13400,
      nightMultiplierBps: 15000,
      holidayMultiplierBps: 20000,
      maxLegalHousingDeductionMinor:
        Number.isFinite(maxHousing) && maxHousing > 0 ? Math.round(maxHousing) : 1200000,
      effectiveFrom: new Date().toISOString().slice(0, 10),
      version: 'v1.0',
      clauses: [
        {
          id: `cl-${crypto.randomBytes(2).toString('hex')}`,
          category: 'wage',
          title: 'Base hourly rate',
          extractedText: `${baseHourlyMinor.toLocaleString('vi-VN')} VND / h`,
          sourceRef: 'User entry',
          status: 'verified',
        },
      ],
    };
    workspace.contract = contract;
    if (!workspace.payslip) {
      workspace.payslip = {
        id: `pay-${crypto.randomBytes(3).toString('hex')}`,
        period: new Date().toISOString().slice(0, 7),
        currency: 'VND',
        statedBaseMinor: null,
        statedOvertimeMinor: null,
        statedAllowanceMinor: 0,
        statedGrossMinor: null,
        statedNetMinor: null,
        actualPaidMinor: null,
        deductions: [],
      };
    }
    saveServerStoreSnapshot(store);
    return jsonResponse(buildWorkerResponse(ownerId, isLocal, workspace));
  }

  if (action === 'add-shift') {
    const date = sanitizePlainText(String(body.date ?? ''), 16);
    const startTime = sanitizePlainText(String(body.startTime ?? ''), 8);
    const endTime = sanitizePlainText(String(body.endTime ?? ''), 8);
    const breakMinutes = Math.max(0, Math.round(Number(body.breakMinutes ?? 0)));
    const rawType = body.shiftType;
    const shiftType: WorkLogEvent['shiftType'] =
      rawType === 'overtime' || rawType === 'night' || rawType === 'holiday' ? rawType : 'regular';

    const calc = computeShiftMinutes(startTime, endTime, breakMinutes);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !calc) {
      return jsonResponse({ error: 'Thông tin ngày hoặc giờ ca làm chưa hợp lệ.' }, 400);
    }

    const hrsLabel = (calc.totalMinutes / 60).toFixed(1);
    const note = sanitizePlainText(String(body.note ?? ''), 160) || `${startTime}–${endTime} (${hrsLabel}h)`;
    const ev: WorkLogEvent = {
      id: `wl-${crypto.randomBytes(3).toString('hex')}`,
      period: date.slice(0, 7),
      date,
      startTime,
      endTime,
      breakMinutes,
      shiftType,
      locked: false,
      note,
      corrections: [],
    };
    workspace.workLogs.push(ev);
    saveServerStoreSnapshot(store);
    return jsonResponse(buildWorkerResponse(ownerId, isLocal, workspace));
  }

  if (action === 'lock-shift') {
    const shiftId = sanitizePlainText(String(body.shiftId ?? ''), 64);
    const target = workspace.workLogs.find((w) => w.id === shiftId);
    if (!target) return jsonResponse({ error: 'Không tìm thấy ca làm.' }, 404);
    target.locked = true;
    saveServerStoreSnapshot(store);
    return jsonResponse(buildWorkerResponse(ownerId, isLocal, workspace));
  }

  if (action === 'append-correction') {
    const shiftId = sanitizePlainText(String(body.shiftId ?? ''), 64);
    const reason = sanitizePlainText(String(body.reason ?? ''), 300);
    const newHours = Number(body.newHours);
    const target = workspace.workLogs.find((w) => w.id === shiftId);
    if (!target) return jsonResponse({ error: 'Không tìm thấy ca làm.' }, 404);
    if (!reason || !Number.isFinite(newHours) || newHours < 0 || newHours > 24) {
      return jsonResponse({ error: 'Nhập số giờ (0–24) và lý do đính chính.' }, 400);
    }
    const prevMins = getEffectiveEventMinutes(target);
    target.corrections.push({
      id: `wlc-${crypto.randomBytes(3).toString('hex')}`,
      createdAt: new Date().toISOString(),
      previousMinutes: prevMins,
      newMinutes: Math.round(newHours * 60),
      reason,
    });
    saveServerStoreSnapshot(store);
    return jsonResponse(buildWorkerResponse(ownerId, isLocal, workspace));
  }

  if (action === 'update-payslip') {
    const period = sanitizePlainText(String(body.period ?? workspace.payslip?.period ?? '2026-11'), 12);
    const parseNullableMinor = (val: unknown): number | null => {
      if (val === null || val === undefined || val === '') return null;
      const n = Number(val);
      return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
    };
    const nextPayslip: PayslipRecord = {
      id: workspace.payslip?.id ?? `pay-${crypto.randomBytes(3).toString('hex')}`,
      period,
      currency: workspace.payslip?.currency ?? 'VND',
      statedBaseMinor:
        'statedBaseMinor' in body
          ? parseNullableMinor(body.statedBaseMinor)
          : (workspace.payslip?.statedBaseMinor ?? null),
      statedOvertimeMinor:
        'statedOvertimeMinor' in body
          ? parseNullableMinor(body.statedOvertimeMinor)
          : (workspace.payslip?.statedOvertimeMinor ?? null),
      statedAllowanceMinor:
        'statedAllowanceMinor' in body
          ? parseNullableMinor(body.statedAllowanceMinor)
          : (workspace.payslip?.statedAllowanceMinor ?? 0),
      statedGrossMinor:
        'statedGrossMinor' in body
          ? parseNullableMinor(body.statedGrossMinor)
          : (workspace.payslip?.statedGrossMinor ?? null),
      statedNetMinor:
        'statedNetMinor' in body
          ? parseNullableMinor(body.statedNetMinor)
          : (workspace.payslip?.statedNetMinor ?? null),
      actualPaidMinor:
        'actualPaidMinor' in body
          ? parseNullableMinor(body.actualPaidMinor)
          : (workspace.payslip?.actualPaidMinor ?? null),
      deductions: workspace.payslip?.deductions ?? [],
    };
    workspace.payslip = nextPayslip;
    saveServerStoreSnapshot(store);
    return jsonResponse(buildWorkerResponse(ownerId, isLocal, workspace));
  }

  if (action === 'add-context') {
    const countryCode = sanitizePlainText(String(body.countryCode ?? 'TW'), 6).toUpperCase();
    const countryName = sanitizePlainText(String(body.countryName ?? countryCode), 60);
    const region = sanitizePlainText(String(body.region ?? '—'), 80);
    const industry = sanitizePlainText(String(body.industry ?? '—'), 80);
    const startDate = sanitizePlainText(String(body.startDate ?? ''), 16);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
      return jsonResponse({ error: 'Ngày bắt đầu cần theo định dạng YYYY-MM-DD.' }, 400);
    }
    const overlap = hasEmploymentContextOverlap(workspace.contexts, {
      countryCode,
      startDate,
      endDate: null,
    });
    const nextCtx: EmploymentContext = {
      id: `ctx-${crypto.randomBytes(3).toString('hex')}`,
      countryCode,
      countryName,
      region,
      industry,
      startDate,
      endDate: null,
      status: overlap ? 'overlap_warning' : 'active',
    };
    workspace.contexts.unshift(nextCtx);
    saveServerStoreSnapshot(store);
    return jsonResponse({
      ...buildWorkerResponse(ownerId, isLocal, workspace),
      overlapWarning: overlap,
    });
  }

  if (action === 'seal-evidence') {
    const title = sanitizePlainText(String(body.title ?? ''), 120);
    const { fileId, seal } = await attachment(ownerId, body.fileId);
    const summary = sanitizePlainText(String(body.summary ?? ''), 300) + seal;
    const payload = sanitizePlainText(String(body.payload ?? summary), 800);
    const rawCat = body.category;
    const category: EvidenceItem['category'] =
      rawCat === 'contract' ||
      rawCat === 'payslip' ||
      rawCat === 'timesheet' ||
      rawCat === 'transfer' ||
      rawCat === 'message' ||
      rawCat === 'correction'
        ? rawCat
        : 'payslip';
    if (!title || !summary) {
      return jsonResponse({ error: 'Nhập tiêu đề và tóm tắt cho mục bằng chứng.' }, 400);
    }
    workspace.evidenceChain = appendEvidenceItem(workspace.evidenceChain, {
      id: `ev-${String(workspace.evidenceChain.length + 1).padStart(2, '0')}-${crypto.randomBytes(2).toString('hex')}`,
      title,
      category,
      capturedAt: new Date().toISOString(),
      period: workspace.payslip?.period ?? new Date().toISOString().slice(0, 7),
      summary,
      payload,
    });
    if (fileId) Object.assign(workspace.evidenceChain.at(-1)!, { fileId });
    saveServerStoreSnapshot(store);
    return jsonResponse(buildWorkerResponse(ownerId, isLocal, workspace));
  }

  if (action === 'tombstone-evidence') {
    const evidenceId = sanitizePlainText(String(body.evidenceId ?? ''), 64);
    if (!workspace.evidenceChain.some((e) => e.id === evidenceId)) {
      return jsonResponse({ error: 'Không tìm thấy mục bằng chứng.' }, 404);
    }
    workspace.evidenceChain = tombstoneEvidenceItem(workspace.evidenceChain, evidenceId);
    saveServerStoreSnapshot(store);
    return jsonResponse(buildWorkerResponse(ownerId, isLocal, workspace));
  }

  if (action === 'add-cost') {
    const label = sanitizePlainText(String(body.label ?? ''), 120);
    const amountMinor = Math.round(Number(body.amountMinor ?? 0));
    const hasReceipt = Boolean(body.hasReceipt);
    if (!label || !Number.isFinite(amountMinor) || amountMinor <= 0) {
      return jsonResponse({ error: 'Nhập tên khoản chi và số tiền hợp lệ.' }, 400);
    }
    const item: CostLedgerItem = {
      id: `cost-${crypto.randomBytes(3).toString('hex')}`,
      category: 'other',
      label,
      amountMinor,
      currency: 'VND',
      ...costDetails(body),
      hasReceipt,
      corridorCapMinor: null,
    };
    workspace.costLedger.unshift(item);
    saveServerStoreSnapshot(store);
    return jsonResponse(buildWorkerResponse(ownerId, isLocal, workspace));
  }

  if (action === 'update-task') {
    const taskId = sanitizePlainText(String(body.taskId ?? ''), 64);
    const status = body.status === 'completed' || body.status === 'skipped' ? body.status : null;
    if (!status) return jsonResponse({ error: 'Trạng thái tác vụ không hợp lệ.' }, 400);
    const task = workspace.activeTasks.find((tk) => tk.id === taskId);
    if (!task) return jsonResponse({ error: 'Không tìm thấy tác vụ.' }, 404);
    task.status = status;
    saveServerStoreSnapshot(store);
    return jsonResponse(buildWorkerResponse(ownerId, isLocal, workspace));
  }

  if (action === 'update-rcn-day') {
    const milestoneId = sanitizePlainText(String(body.milestoneId ?? ''), 64);
    const dayOffset = Math.max(1, Math.min(180, Math.round(Number(body.dayOffset ?? 1))));
    const m = workspace.rcnMilestones.find((x) => x.id === milestoneId);
    if (!m) return jsonResponse({ error: 'Không tìm thấy mốc thời hạn.' }, 404);
    m.dayOffset = dayOffset;
    saveServerStoreSnapshot(store);
    return jsonResponse(buildWorkerResponse(ownerId, isLocal, workspace));
  }

  return jsonResponse({ error: 'Hành động không được hỗ trợ.' }, 400);
});
