import { isServerAccount } from '../auth.js';
import { str, type Ctx } from '../context.js';
import type { Action, Row, Tone } from '../model.js';

export const settings = (ctx: Ctx) => ctx.db.get('settings', 'settings');

export function setSetting(ctx: Ctx, key: string, value: string | number | boolean): { toast: string } {
  ctx.db.update('settings', 'settings', { [key]: value });
  return { toast: 'Đã lưu lựa chọn' };
}

/** Picks the wording that is true for where this account's data is kept. */
export const where = (ctx: Ctx, onDevice: string, onServer: string) =>
  isServerAccount(ctx.db) ? onServer : onDevice;

/** dd/mm/yyyy -> mm/yyyy of the newest row, or of today. */
export function currentPeriod(ctx: Ctx, rows: Row[]): string {
  const key = (period: string) => period.split('/').reverse().join('');
  const periods = rows.map((r) => String(r.date ?? '').slice(3)).filter(Boolean);
  if (periods.length) return periods.reduce((a, b) => (key(b) > key(a) ? b : a));
  const now = ctx.now();
  return `${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
}

export const toggle = (ctx: Ctx, key: string, label: string, sub?: string) => ({
  key,
  label,
  sub,
  value: settings(ctx)?.[key] === true,
  set: (value: boolean) => setSetting(ctx, key, value),
});

export const link = (label: string, go: string, variant: Action['variant'] = 'secondary'): Action => ({
  id: `go-${go}-${label}`,
  label,
  go,
  variant,
});

export const download = (label: string, name: string, lines: () => string[], confirm?: string): Action => ({
  id: `export-${name}`,
  label,
  title: label,
  confirm,
  submitLabel: 'Xuất tệp',
  variant: 'secondary',
  run: () => ({ download: { name, content: lines().join('\n') }, toast: 'Đã xuất tệp' }),
});

export const TONES: Record<string, Tone> = {
  'Đã niêm phong': 'teal',
  'Đang dùng': 'teal',
  'Đã duyệt': 'teal',
  'Đã xác minh': 'teal',
  'Đang áp dụng': 'teal',
  'Đang hiệu lực': 'teal',
  'Đã đọc': 'teal',
  Khớp: 'teal',
  'Có lợi': 'teal',
  'Có đính chính': 'amber',
  'Chờ duyệt': 'amber',
  'Chờ xác minh': 'amber',
  'Cần bổ sung': 'amber',
  'Cần xem': 'amber',
  'Cần hỏi lại': 'amber',
  'Cần xác nhận số liệu': 'amber',
  'Đang kiểm thử': 'amber',
  'Đang mô phỏng': 'blue',
  'Đang xử lý': 'blue',
  'Đã trả lời': 'blue',
  'Trùng ngày': 'rose',
  Lệch: 'rose',
  'Vượt mức': 'rose',
  'Bất lợi': 'rose',
  'Hết hạn': 'rose',
  'Sắp hết hạn': 'rose',
  'Đã thu hồi': 'grey',
  'Đã kết thúc': 'grey',
  'Đã đóng': 'grey',
  'Không đổi': 'grey',
  'Bản nháp': 'grey',
  'Chưa đủ dữ liệu': 'grey',
  Cao: 'rose',
  'Trung bình': 'amber',
  Thấp: 'grey',
};

export const columns = (spec: string, chips: string[] = []) =>
  spec.split('|').map((part) => {
    const [key, label] = part.split(':') as [string, string];
    return { key, label, chips: chips.includes(key) ? TONES : undefined };
  });

export const notificationItems = (ctx: Ctx, role: string) =>
  ctx.db
    .list('notifications')
    .filter((n) => n.role === role)
    .map((n) => ({
      id: n.id,
      title: str(n, 'title'),
      sub: str(n, 'sub'),
      icon: 'bell',
      tone: (n.read ? 'grey' : 'blue') as Tone,
      chip: n.read ? undefined : 'Mới',
      chipTone: 'rose' as Tone,
      meta: str(n, 'at'),
      group: str(n, 'group'),
      go: str(n, 'go'),
    }));

export const markAllRead = (ctx: Ctx, role: string): Action => ({
  id: 'read-all',
  label: 'Đánh dấu đã đọc',
  variant: 'secondary',
  confirm: `Có ${ctx.db.list('notifications').filter((n) => n.role === role && !n.read).length} thông báo chưa đọc.`,
  submitLabel: 'Đánh dấu',
  run: () => {
    for (const n of ctx.db.list('notifications'))
      if (n.role === role) ctx.db.update('notifications', n.id, { read: true });
    return { toast: 'Đã đánh dấu tất cả là đã đọc' };
  },
});

/** A button on rows that have an uploaded document. */
export const openFile = (row: Row | undefined): Action[] =>
  row?.fileId
    ? [
        {
          id: `file-${row.id}`,
          label: 'Xem tệp',
          variant: 'secondary',
          run: () => ({ file: String(row.fileId) }),
        },
      ]
    : [];
