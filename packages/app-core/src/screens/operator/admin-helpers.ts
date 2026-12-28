import { log, str, type Ctx } from '../../context.js';
import type { Row } from '../../model.js';

export const incident = (ctx: Ctx) => ctx.db.get('incidents', 'SC-014');
export const waiting = (ctx: Ctx) => ctx.db.list('opsQueue').filter((q) => q.state !== 'Đã đóng');
export const pendingPack = (ctx: Ctx) => ctx.db.list('countries').find((c) => c.state === 'Đang kiểm thử');
export const decide = (ctx: Ctx, row: Row, state: string, label: string, noteRequired: boolean) => ({
  id: `${label}-${row.id}`,
  label,
  variant: state === 'Đã duyệt' ? ('primary' as const) : ('secondary' as const),
  confirm:
    state === 'Đã duyệt'
      ? `Cấp nhóm quyền ${str(row, 'group')} cho ${str(row, 'name')}.`
      : 'Ghi chú không chứa dữ liệu ca.',
  fields: [{ key: 'note', label: 'Ghi chú', type: 'textarea' as const, required: noteRequired }],
  submitLabel: label,
  run: (v: Record<string, unknown>) => {
    ctx.db.update('applicants', row.id, { state, note: String(v.note ?? '') });
    if (row.name === 'Trần Minh Khoa') ctx.db.update('verification', 'verification', { state });
    log(ctx, 'verify', `${label}: ${str(row, 'name')}`);
    return { toast: `${label} thành công` };
  },
});
