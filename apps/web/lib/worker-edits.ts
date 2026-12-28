// Changing and removing the worker's own shifts and costs.
import { sanitizePlainText } from '@/lib/security';
import { computeShiftMinutes } from '@/lib/reconcile';
import { ApiError } from '@/lib/http/route';
import type { WorkerWorkspaceState } from '@/lib/types';

/** The date (today when none is given) and grouping of a cost. */
export function costDetails(body: Record<string, unknown>) {
  const date = String(body.date ?? '');
  return {
    date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : new Date().toISOString().slice(0, 10),
    kind: sanitizePlainText(String(body.kind ?? ''), 40) || undefined,
  };
}

export const WORKER_EDITS = new Set(['update-shift', 'delete-shift', 'update-cost', 'delete-cost']);

export function editWorkerRecord(
  workspace: WorkerWorkspaceState,
  action: string,
  body: Record<string, unknown>,
) {
  if (action === 'update-shift' || action === 'delete-shift') {
    const shift = workspace.workLogs.find((w) => w.id === String(body.shiftId ?? ''));
    if (!shift) throw new ApiError(404, 'Không tìm thấy ca làm.');
    if (shift.locked) throw new ApiError(409, 'Ca đã khóa. Hãy dùng đính chính để giữ lịch sử.');
    if (action === 'delete-shift') {
      workspace.workLogs = workspace.workLogs.filter((w) => w !== shift);
      return;
    }
    const date = sanitizePlainText(String(body.date ?? ''), 16);
    const startTime = sanitizePlainText(String(body.startTime ?? ''), 8);
    const endTime = sanitizePlainText(String(body.endTime ?? ''), 8);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !computeShiftMinutes(startTime, endTime, shift.breakMinutes))
      throw new ApiError(400, 'Thông tin ngày hoặc giờ ca làm chưa hợp lệ.');
    Object.assign(shift, { date, period: date.slice(0, 7), startTime, endTime });
    shift.note = sanitizePlainText(String(body.note ?? ''), 160);
    return;
  }
  const cost = workspace.costLedger.find((c) => c.id === String(body.costId ?? ''));
  if (!cost) throw new ApiError(404, 'Không tìm thấy khoản chi.');
  if (action === 'delete-cost') {
    workspace.costLedger = workspace.costLedger.filter((c) => c !== cost);
    return;
  }
  const label = sanitizePlainText(String(body.label ?? ''), 120);
  const amountMinor = Math.round(Number(body.amountMinor));
  if (!label || !Number.isFinite(amountMinor) || amountMinor <= 0)
    throw new ApiError(400, 'Nhập tên khoản chi và số tiền hợp lệ.');
  Object.assign(cost, { label, amountMinor, ...costDetails(body) });
}
