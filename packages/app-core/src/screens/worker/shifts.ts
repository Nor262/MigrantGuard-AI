import { dayTicks } from '../../chart.js';
import { where } from '../shared.js';
import {
  addAction,
  editAction,
  fmt,
  log,
  removeAction,
  setAction,
  str,
  today,
  type Ctx,
} from '../../context.js';
import { hoursSummary, shiftHours, STANDARD_DAY } from '../../logic.js';
import type { Field } from '../../model.js';
import type { Screen } from '../../screen.js';
import { columns, download, link, settings, setSetting, currentPeriod } from '../shared.js';

export const shiftFields: Field[] = [
  { key: 'date', label: 'Ngày', type: 'date', required: true },
  { key: 'start', label: 'Giờ vào', type: 'time', required: true },
  { key: 'end', label: 'Giờ ra', type: 'time', required: true },
  { key: 'holiday', label: 'Ngày nghỉ lễ', type: 'bool' },
  { key: 'note', label: 'Ghi chú' },
];

const TABS = ['hieu-chinh-gio-lam', 'nhat-ky-gio-lam'];
const rowHours = (ctx: Ctx, id: string) => {
  const shift = ctx.db.get('shifts', id);
  return shiftHours(str(shift, 'start'), str(shift, 'end'));
};

export const nhatKy: Screen = {
  slug: 'nhat-ky-gio-lam',
  title: 'Nhật ký giờ làm',
  group: 'Hành trình',
  icon: 'clock',
  tabs: TABS,
  actions: (ctx) =>
    settings(ctx)?.periodLocked
      ? [link('Hiệu chỉnh giờ đã khóa', 'hieu-chinh-gio-lam')]
      : [
          {
            id: 'lock-period',
            label: `Khóa kỳ ${currentPeriod(ctx, ctx.db.list('shifts'))}`,
            confirm: 'Sau khi khóa, sửa đổi được ghi thành bản hiệu chỉnh.',
            submitLabel: 'Khóa kỳ',
            variant: 'secondary',
            run: () => {
              const name = `Khóa kỳ ${currentPeriod(ctx, ctx.db.list('shifts'))}`;
              log(ctx, 'log', name);
              return { ...setSetting(ctx, 'periodLocked', true), toast: `Đã ${name.toLowerCase()}` };
            },
          },
        ],
  build: (ctx) => {
    const shifts = ctx.db.list('shifts');
    const locked = settings(ctx)?.periodLocked === true;
    const summary = hoursSummary(shifts);
    const night = shifts.filter((s) => str(s, 'note').toLowerCase().includes('đêm')).length;
    const days = dayTicks(ctx.now());
    const onDay = (day: string) => shifts.filter((s) => str(s, 'date').slice(0, 5) === day);
    return [
      {
        type: 'table',
        id: 'shifts',
        title: 'Giờ làm đã ghi',
        columns: columns('date:Ngày|start:Giờ vào|end:Giờ ra|total:Tổng giờ|note:Ghi chú'),
        actions: [
          addAction(ctx, 'shifts', { area: 'log', label: 'Thêm giờ làm', fields: shiftFields }),
          download('Xuất nhật ký', 'nhat-ky-gio-lam.csv', () => [
            'Ngày,Giờ vào,Giờ ra,Ghi chú',
            ...ctx.db.list('shifts').map((s) => [s.date, s.start, s.end, s.note].join(',')),
          ]),
        ],
        rows: shifts.map((s) => {
          const hours = shiftHours(str(s, 'start'), str(s, 'end'));
          return {
            id: s.id,
            cells: {
              date: str(s, 'date'),
              start: str(s, 'start'),
              end: str(s, 'end'),
              total: hours === null ? '—' : fmt(hours),
              note: str(s, 'note') || '—',
            },
            actions: locked
              ? []
              : [
                  editAction(ctx, 'shifts', s, { area: 'log', title: 'Sửa giờ làm', fields: shiftFields }),
                  removeAction(ctx, 'shifts', s.id, {
                    area: 'log',
                    confirm: `Xóa giờ làm ngày ${str(s, 'date')}?`,
                  }),
                ],
          };
        }),
      },
      {
        type: 'kpis',
        items: [
          {
            label: 'Tổng giờ trong kỳ',
            value: `${fmt(summary.total)} giờ`,
            hint: `${summary.days} ngày đã ghi`,
          },
          {
            label: 'Làm thêm',
            value: `${fmt(summary.overtime)} giờ`,
            hint: summary.total
              ? `${Math.round((summary.overtime / summary.total) * 100)}% tổng giờ`
              : 'Chưa có giờ làm thêm',
            tone: 'amber',
          },
          {
            label: 'Ca đêm',
            value: `${night} ca`,
            hint: night ? `${fmt(night * 8)} giờ` : 'Chưa có ca đêm',
            tone: 'violet',
          },
        ],
      },
      {
        type: 'chart',
        title: 'Giờ làm theo ngày · 6 ngày gần nhất',
        chart: 'bars',
        // Always the last six calendar days, a day with nothing logged left null, not zero.
        labels: days,
        series: [
          {
            name: 'Giờ thường',
            values: days.map((d) => {
              const rows = onDay(d);
              return rows.length
                ? Math.min(
                    rows.reduce((t, s) => t + (rowHours(ctx, s.id) ?? 0), 0),
                    STANDARD_DAY,
                  )
                : null;
            }),
          },
          {
            name: 'Làm thêm',
            values: days.map((d) => {
              const rows = onDay(d);
              return rows.length
                ? Math.max(0, rows.reduce((t, s) => t + (rowHours(ctx, s.id) ?? 0), 0) - STANDARD_DAY)
                : null;
            }),
          },
        ],
      },
      {
        type: 'chart',
        title: 'Loại giờ trong tháng',
        chart: 'donut',
        labels: ['Giờ thường', 'Làm thêm', 'Ca đêm'],
        series: [
          {
            name: 'Giờ',
            values: [summary.total - summary.overtime - night * 8, summary.overtime, night * 8],
          },
        ],
      },
      {
        type: 'banner',
        tone: locked ? 'amber' : 'blue',
        title: `Kỳ ${currentPeriod(ctx, shifts)} ${locked ? 'đã khóa' : 'chưa khóa'}`,
        text: 'Sau khi khóa kỳ, sửa đổi được ghi thành bản hiệu chỉnh riêng.',
      },
    ];
  },
};

export const hieuChinh: Screen = {
  slug: 'hieu-chinh-gio-lam',
  title: 'Hiệu chỉnh giờ làm sau khi khóa kỳ',
  tabs: TABS,
  build: (ctx) => {
    const last = ctx.db.list('corrections')[0];
    return [
      {
        type: 'banner',
        tone: 'blue',
        title: 'Bản cũ được giữ nguyên',
        text: 'Hiệu chỉnh tạo bản ghi mới có lý do, và kết quả kiểm tra lương của kỳ này sẽ tính lại.',
      },
      {
        type: 'form',
        id: 'correction',
        title: 'Hiệu chỉnh',
        fields: [
          { key: 'event', label: 'Sự kiện', required: true },
          { key: 'before', label: 'Giá trị cũ', required: true },
          { key: 'after', label: 'Giá trị mới', required: true },
          { key: 'reason', label: 'Lý do', required: true },
          { key: 'proof', label: 'Ảnh chấm công', type: 'file' },
        ],
        values: { event: where(ctx, '12/11 · 08:00–19:30', '') },
        submit: {
          id: 'save-correction',
          label: 'Lưu hiệu chỉnh',
          run: (values) => {
            ctx.db.insert('corrections', { ...values, date: today(ctx) });
            if (values.proof)
              ctx.db.insert('evidence', {
                name: String(values.proof),
                kind: 'Ảnh',
                date: today(ctx),
                hash: 'đính kèm',
                state: 'Đã niêm phong',
              });
            log(ctx, 'log', 'Lưu hiệu chỉnh giờ làm');
            return { toast: 'Đã lưu hiệu chỉnh, kỳ này sẽ được tính lại' };
          },
        },
      },
      {
        type: 'list',
        id: 'history',
        title: 'Lịch sử hiệu chỉnh',
        empty: 'Chưa có hiệu chỉnh nào.',
        items: ctx.db.list('corrections').map((c) => ({
          id: c.id,
          title: `${str(c, 'event')}: ${str(c, 'before')} → ${str(c, 'after')}`,
          sub: str(c, 'reason'),
          meta: str(c, 'date'),
          icon: 'clock',
          tone: 'blue',
          actions: [
            setAction(
              ctx,
              'corrections',
              c.id,
              { reason: `${str(c, 'reason')} (đã xác nhận)` },
              { area: 'log', label: 'Xác nhận', toast: 'Đã xác nhận' },
            ),
          ],
        })),
      },
      {
        type: 'table',
        id: 'impact',
        title: 'Ảnh hưởng của hiệu chỉnh',
        columns: columns('name:Kết quả|before:Trước|after:Sau'),
        rows: last
          ? [
              {
                id: 'i1',
                cells: { name: str(last, 'event'), before: str(last, 'before'), after: str(last, 'after') },
              },
              { id: 'i2', cells: { name: 'Kiểm tra lương kỳ 11', before: 'Đã tính', after: 'Cần tính lại' } },
            ]
          : [],
      },
    ];
  },
};
