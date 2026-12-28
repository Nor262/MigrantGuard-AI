import { fmt, log, num, str, today, type Ctx } from '../../context.js';
import type { Screen } from '../../screen.js';
import type { Row } from '../../model.js';
import { columns, download, link } from '../shared.js';
import { answerCase, activeCase, assign, caseRow, expiring, openCases, select } from './common.js';

const caseColumns = columns(
  'code:Ca|topic:Chủ đề|priority:Ưu tiên|owner:Người xử lý|days:Quyền đọc còn|state:Trạng thái',
  ['priority', 'state'],
);

export const khongGian: Screen = {
  slug: 'khong-gian-ho-tro',
  title: 'Không gian hỗ trợ',
  subtitle: 'Ca đang xử lý, việc cần phản hồi và tình hình trong ngày.',
  group: 'Xử lý ca',
  icon: 'home',
  build: (ctx) => {
    const current = activeCase(ctx);
    const states = ['Đang xử lý', 'Chờ xác minh', 'Đã đóng'];
    return [
      {
        type: 'kpis',
        items: [
          {
            label: 'Ca đang mở',
            value: String(openCases(ctx).length),
            hint: 'trong tổ chức',
            go: 'phan-cong',
          },
          {
            label: 'Quyền đọc sắp hết',
            value: String(expiring(ctx).length),
            hint: 'trong 3 ngày',
            tone: 'rose',
          },
          {
            label: 'Đã đóng',
            value: String(ctx.db.list('cases').length - openCases(ctx).length),
            hint: 'chỉ còn siêu dữ liệu',
            go: 'ca-da-dong',
          },
        ],
      },
      {
        type: 'chart',
        sample: true,
        title: 'Ca mới mỗi ngày · 7 ngày',
        chart: 'line',
        labels: ['T5', 'T6', 'T7', 'CN', 'T2', 'T3', 'T4'],
        series: [
          { name: 'Ca mới', values: [3, 5, 2, 1, 6, 4, 5] },
          { name: 'Đã xử lý', values: [2, 4, 3, 1, 4, 5, 4] },
        ],
      },
      {
        type: 'chart',
        title: 'Trạng thái ca',
        chart: 'donut',
        labels: states,
        series: [
          { name: 'Ca', values: states.map((s) => ctx.db.list('cases').filter((c) => c.state === s).length) },
        ],
      },
      {
        type: 'table',
        id: 'queue',
        title: 'Hàng đợi',
        columns: caseColumns,
        rows: openCases(ctx).map((c) => caseRow(ctx, c)),
      },
      {
        type: 'text',
        title: `Ca ${str(current, 'code')} · Tóm tắt`,
        lines: [
          `Người dùng hỏi: ${str(current, 'question')}`,
          `Đã cấp: ${str(current, 'grantedItems') || 'không còn quyền đọc'}`,
        ],
        actions: [
          ...(current.owner
            ? []
            : [
                {
                  id: 'take',
                  label: 'Nhận ca',
                  confirm: 'Ca sẽ gán cho bạn.',
                  submitLabel: 'Nhận ca',
                  run: () => (
                    ctx.db.update('cases', current.id, { owner: 'Khoa' }),
                    log(ctx, 'case', `Nhận ca ${str(current, 'code')}`),
                    { toast: 'Đã nhận ca' }
                  ),
                },
              ]),
          assign(ctx, current),
          link('Mở hồ sơ', 'ho-so-kiem-chung'),
        ],
      },
    ];
  },
};

export const phanCong: Screen = {
  slug: 'phan-cong',
  title: 'Phân công, ưu tiên và chuyển ca',
  menu: 'Phân công ca',
  group: 'Xử lý ca',
  icon: 'users',
  build: (ctx) => [
    {
      type: 'table',
      id: 'cases',
      title: 'Ca trong tổ chức',
      columns: caseColumns,
      filters: ['Tất cả', 'Chưa phân công', 'Cao', 'Sắp hết quyền đọc', 'Của nhóm tôi'],
      rows: openCases(ctx).map((c) => caseRow(ctx, c)),
    },
    {
      type: 'text',
      title: 'Cách xếp ưu tiên',
      lines: [
        'Cao nếu có dấu hiệu ép buộc, quyền đọc còn dưới 3 ngày, hoặc tranh chấp lương quá hạn. Quản lý ca có thể đổi và ghi lý do.',
      ],
    },
    {
      type: 'list',
      id: 'transfers',
      title: 'Lịch sử chuyển ca',
      empty: 'Chưa có lần chuyển nào.',
      items: ctx.db.list('transfers').map((t) => ({
        id: t.id,
        title: `${str(t, 'code')} · ${str(t, 'from')} → ${str(t, 'to')}`,
        sub: str(t, 'reason'),
        meta: str(t, 'date'),
        icon: 'users',
        tone: 'blue',
      })),
    },
  ],
};

export const hoSo: Screen = {
  slug: 'ho-so-kiem-chung',
  title: 'Hồ sơ kiểm chứng',
  group: 'Xử lý ca',
  icon: 'doc',
  build: (ctx) => {
    const current = activeCase(ctx);
    const code = str(current, 'code');
    const granted = str(current, 'grantedItems')
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
    const readable = (num(current, 'days') ?? 0) > 0;
    return [
      {
        type: 'table',
        id: 'pack',
        title: `Ca ${code} · Gói hồ sơ`,
        note: readable
          ? `Chỉ thấy mục người dùng đã cấp. Quyền xem còn ${str(current, 'days')} ngày.`
          : 'Quyền xem đã hết. Không đọc được nội dung.',
        columns: columns('name:Mục|state:Quyền'),
        rows: (readable ? granted : []).map((name) => ({ id: name, cells: { name, state: 'Đã cấp' } })),
      },
      {
        type: 'list',
        id: 'verify',
        title: 'Kiểm chứng',
        items: [
          ['v1', 'Chữ ký gói hợp lệ'],
          ['v2', 'Mã băm các mục khớp'],
          ['v3', 'Một đính chính sau khi niêm phong'],
        ].map(([id, title]) => ({ id: id!, title: title!, icon: 'check', tone: 'teal' })),
      },
      {
        type: 'form',
        id: 'note',
        title: 'Ghi chú của chuyên viên',
        fields: [{ key: 'text', label: 'Ghi chú', type: 'textarea', required: true }],
        note: 'Ghi chú chỉ chuyên viên thấy.',
        submit: {
          id: 'save-note',
          label: 'Lưu ghi chú',
          run: (v) => (
            ctx.db.insert('notes', { code, text: v.text!, at: today(ctx) }),
            { toast: 'Đã lưu ghi chú' }
          ),
        },
        actions: [
          {
            id: 'report',
            label: 'Báo hồ sơ có sai lệch',
            variant: 'danger',
            confirm: 'Gửi lại cho người dùng đính chính.',
            fields: [{ key: 'reason', label: 'Lý do', required: true }],
            submitLabel: 'Báo sai lệch',
            run: (v) => (
              answerCase(ctx, code, `Hồ sơ cần đính chính: ${String(v.reason)}`),
              ctx.db.update('cases', current.id, { state: 'Chờ xác minh' }),
              { toast: 'Đã báo người dùng' }
            ),
          },
          download('Tải gói hồ sơ', `goi-ho-so-${code.slice(1)}.txt`, () => [`Ca ${code}`, ...granted]),
        ],
      },
      {
        type: 'list',
        id: 'notes',
        title: 'Ghi chú đã lưu',
        empty: 'Chưa có ghi chú.',
        items: ctx.db
          .list('notes')
          .filter((n) => n.code === code)
          .map((n) => ({ id: n.id, title: str(n, 'text'), meta: str(n, 'at'), icon: 'doc', tone: 'grey' })),
      },
      {
        type: 'text',
        title: 'Ca khác',
        lines: [],
        actions: openCases(ctx).map((c) => ({ ...select(ctx, str(c, 'code')), label: str(c, 'code') })),
      },
    ];
  },
};

export const ungDung: Screen = {
  slug: 'ung-dung-chuyen-vien',
  title: 'Trả lời người dùng',
  group: 'Xử lý ca',
  icon: 'chat',
  actions: () => [link('Hỏi chuyên gia pháp lý', 'y-kien-phap-ly')],
  build: (ctx) => {
    const current = activeCase(ctx);
    const code = str(current, 'code');
    const messages = ctx.db
      .list('caseMessages')
      .filter((m) => m.code === code)
      .reverse();
    return [
      {
        type: 'list',
        id: 'open',
        title: 'Ca đang xử lý',
        search: true,
        items: openCases(ctx).map((c) => ({
          id: c.id,
          title: `${str(c, 'code')} · ${str(c, 'topic')}`,
          sub: str(c, 'state'),
          icon: 'help',
          tone: c.code === code ? 'blue' : 'grey',
          actions: [select(ctx, str(c, 'code'))],
        })),
      },
      {
        type: 'chat',
        placeholder: `Trả lời ca ${code}…`,
        // Stored from the worker's side, so it is mirrored here.
        messages: messages.map((m) => ({
          id: m.id,
          from: m.from === 'me' ? 'them' : 'me',
          text: str(m, 'text'),
          source: str(m, 'at'),
        })),
        send: (text) => {
          if (!text.trim()) return { errors: { text: 'Nhập nội dung trả lời' } };
          answerCase(ctx, code, text.trim());
          ctx.db.update('cases', current.id, { state: 'Đã trả lời' });
          log(ctx, 'case', `Trả lời ca ${code}`);
          return { toast: 'Đã gửi cho người dùng' };
        },
      },
    ];
  },
};

/** Dates and counts only: the content of a closed case is not shown again. */
function history(ctx: Ctx, c: Row): string {
  const code = str(c, 'code');
  const sent = ctx.db.list('caseMessages').filter((m) => m.code === code);
  const moved = ctx.db.list('transfers').filter((t) => t.code === code);
  const lines = [
    ...moved.map((t) => `${str(t, 'date')} chuyển từ ${str(t, 'from')} sang ${str(t, 'to')}`),
    ...(sent.length ? [`${sent.length} tin nhắn, gần nhất ${str(sent[0]!, 'at')}`] : []),
    ...(c.closed ? [`Đóng ngày ${str(c, 'closed')}`] : []),
  ];
  return lines.join(' · ') || 'Chưa có mốc nào được ghi lại cho ca này.';
}

export const caDaDong: Screen = {
  slug: 'ca-da-dong',
  title: 'Ca đã đóng và mở lại',
  group: 'Xử lý ca',
  icon: 'clock',
  build: (ctx) => {
    const closed = ctx.db.list('cases').filter((c) => c.state === 'Đã đóng' || c.state === 'Đã mở lại');
    return [
      {
        type: 'table',
        id: 'closed',
        title: 'Ca đã đóng',
        filters: ['Tất cả', 'Đã đóng', 'Đã mở lại'],
        columns: columns('code:Ca|topic:Chủ đề|owner:Người đóng|state:Trạng thái|content:Nội dung ca', [
          'state',
        ]),
        rows: closed.map((c) => ({
          id: c.id,
          group: str(c, 'state'),
          cells: {
            code: str(c, 'code'),
            topic: str(c, 'topic'),
            owner: str(c, 'owner'),
            state: str(c, 'state'),
            content: c.state === 'Đã đóng' ? 'Chỉ còn siêu dữ liệu' : 'Đã mở lại',
          },
          actions: [
            {
              id: `history-${c.id}`,
              label: 'Lịch sử',
              title: `Lịch sử ca ${str(c, 'code')}`,
              confirm: history(ctx, c),
              submitLabel: 'Đóng',
              variant: 'secondary' as const,
              run: () => ({}),
            },
            ...(c.state === 'Đã đóng'
              ? [
                  {
                    id: `reopen-${c.id}`,
                    label: 'Mở lại ca',
                    confirm: 'Cần quyền chia sẻ mới từ người dùng.',
                    fields: [{ key: 'reason', label: 'Lý do', required: true }],
                    submitLabel: 'Mở lại ca',
                    run: () => (
                      ctx.db.update('cases', c.id, { state: 'Đã mở lại', days: 0 }),
                      log(ctx, 'case', `Mở lại ca ${str(c, 'code')}`),
                      { toast: 'Đã mở lại, chờ quyền mới' }
                    ),
                  },
                ]
              : []),
          ],
        })),
      },
      {
        type: 'banner',
        tone: 'blue',
        title: 'Khi mở lại',
        text: `Chuyên viên không đọc lại nội dung cũ khi quyền đã hết hạn. Hiện có ${fmt(closed.length)} ca trong danh sách.`,
      },
    ];
  },
};
