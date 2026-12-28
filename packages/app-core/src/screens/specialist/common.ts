import { log, num, str, today, type Ctx } from '../../context.js';
import type { Action, Row, TableRow } from '../../model.js';

export const openCases = (ctx: Ctx) => ctx.db.list('cases').filter((c) => c.state !== 'Đã đóng');
export const expiring = (ctx: Ctx) => openCases(ctx).filter((c) => (num(c, 'days') ?? 0) <= 3);
export const activeCase = (ctx: Ctx): Row => {
  const all = ctx.db.list('cases');
  return (
    all.find((c) => c.code === ctx.db.get('settings', 'settings')?.staffCase) ??
    openCases(ctx)[0] ??
    all[0] ?? { id: '', code: '—', owner: '—' }
  );
};
export const owners = (ctx: Ctx) => ctx.db.list('members').map((m) => str(m, 'name'));

export const select = (ctx: Ctx, code: string): Action => ({
  id: `view-${code}`,
  label: 'Xem',
  variant: 'secondary',
  run: () => (ctx.db.update('settings', 'settings', { staffCase: code }), { toast: `Đang xem ca ${code}` }),
});

export const assign = (ctx: Ctx, row: Row): Action => ({
  id: `assign-${row.id}`,
  label: row.owner ? 'Chuyển ca' : 'Phân công',
  title: row.owner ? 'Chuyển ca' : 'Phân công ca',
  confirm: 'Chọn người xử lý và ghi lý do. Lịch sử được giữ.',
  fields: [
    { key: 'owner', label: 'Người xử lý', type: 'select', options: owners(ctx), required: true },
    {
      key: 'priority',
      label: 'Ưu tiên',
      type: 'select',
      options: ['Cao', 'Trung bình', 'Thấp'],
      required: true,
    },
    { key: 'reason', label: 'Lý do', required: Boolean(row.owner) },
  ],
  initial: { priority: str(row, 'priority') },
  run: (v) => {
    if (row.owner)
      ctx.db.insert('transfers', {
        code: str(row, 'code'),
        from: str(row, 'owner'),
        to: String(v.owner),
        reason: String(v.reason),
        date: today(ctx),
      });
    ctx.db.update('cases', row.id, { owner: v.owner!, priority: v.priority! });
    log(ctx, 'case', `Phân công ca ${str(row, 'code')} cho ${String(v.owner)}`);
    return { toast: 'Đã phân công' };
  },
});

/** The specialist side of a case message; the worker's list shows that an answer is waiting. */
export function answerCase(ctx: Ctx, code: string, text: string) {
  ctx.db.insert('caseMessages', { code, from: 'them', text, at: today(ctx) });
  const mine = ctx.db.list('myCases').find((c) => c.code === code);
  if (mine) ctx.db.update('myCases', mine.id, { state: 'Chờ bạn', note: 'Chuyên viên đã trả lời' });
}

export const closeCase = (ctx: Ctx, row: Row): Action => ({
  id: `close-${row.id}`,
  label: 'Đóng ca',
  variant: 'secondary',
  confirm: 'Sau khi đóng, chỉ còn siêu dữ liệu của ca.',
  submitLabel: 'Đóng ca',
  run: () => {
    ctx.db.update('cases', row.id, { state: 'Đã đóng', days: 0, closed: today(ctx) });
    const mine = ctx.db.list('myCases').find((c) => c.code === row.code);
    if (mine) ctx.db.update('myCases', mine.id, { state: 'Đã đóng', note: 'Đã đóng' });
    return { toast: 'Đã đóng ca' };
  },
});

export const caseRow = (ctx: Ctx, c: Row): TableRow => ({
  id: c.id,
  group: !c.owner
    ? 'Chưa phân công'
    : (num(c, 'days') ?? 9) <= 3
      ? 'Sắp hết quyền đọc'
      : str(c, 'priority') === 'Cao'
        ? 'Cao'
        : 'Của nhóm tôi',
  cells: {
    code: str(c, 'code'),
    topic: str(c, 'topic'),
    priority: str(c, 'priority'),
    owner: str(c, 'owner') || 'Chưa phân công',
    days: c.state === 'Đã đóng' ? '—' : `${str(c, 'days')} ngày`,
    state: str(c, 'state'),
  },
  actions: [
    select(ctx, str(c, 'code')),
    ...(c.state === 'Đã đóng' ? [] : [assign(ctx, c), closeCase(ctx, c)]),
  ],
});
