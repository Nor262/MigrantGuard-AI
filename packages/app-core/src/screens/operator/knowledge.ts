import { addAction, editAction, removeAction, setAction, str, type Ctx } from '../../context.js';
import { LAW_COUNTRIES, LAW_TOPICS } from '../../law.js';
import type { Block, Field } from '../../model.js';
import type { Screen } from '../../screen.js';
import { columns, link } from '../shared.js';

const countryFields: Field[] = [
  { key: 'country', label: 'Quốc gia', required: true },
  { key: 'language', label: 'Ngôn ngữ', required: true },
];
const sourceFields: Field[] = [
  { key: 'name', label: 'Tên nguồn', required: true },
  {
    key: 'kind',
    label: 'Loại',
    type: 'select',
    options: ['Luật', 'Văn bản dưới luật', 'Hướng dẫn'],
    required: true,
  },
  { key: 'year', label: 'Hiệu lực từ năm', type: 'number', required: true, min: 1900 },
  { key: 'url', label: 'Đường dẫn chính thức', required: true },
];

export const nguonLuat: Screen = {
  slug: 'nguon-luat',
  title: 'Nguồn luật, quốc gia và hành lang di cư',
  menu: 'Nguồn luật',
  group: 'Tri thức',
  icon: 'scale',
  build: (ctx) => [
    {
      type: 'table',
      id: 'countries',
      title: 'Phạm vi gói theo quốc gia',
      columns: columns('country:Quốc gia|pack:Gói luật|language:Ngôn ngữ|ocr:Độ phủ OCR|state:Trạng thái', [
        'state',
      ]),
      actions: [
        addAction(ctx, 'countries', {
          area: 'law',
          label: 'Thêm quốc gia',
          fields: countryFields,
          defaults: { pack: '', ocr: 'Chưa có', state: 'Chưa có gói' },
        }),
      ],
      rows: ctx.db.list('countries').map((c) => ({
        id: c.id,
        cells: {
          country: str(c, 'country'),
          pack: str(c, 'pack') || '—',
          language: str(c, 'language'),
          ocr: str(c, 'ocr'),
          state: str(c, 'state'),
        },
        actions: [
          editAction(ctx, 'countries', c, { area: 'law', title: 'Sửa quốc gia', fields: countryFields }),
        ],
      })),
    },
    {
      type: 'table',
      id: 'sources',
      title: 'Nguồn chính thức',
      columns: columns('name:Nguồn|kind:Loại|year:Hiệu lực'),
      actions: [addAction(ctx, 'sources', { area: 'law', label: 'Thêm nguồn luật', fields: sourceFields })],
      rows: ctx.db.list('sources').map((s) => ({
        id: s.id,
        cells: { name: str(s, 'name'), kind: str(s, 'kind'), year: str(s, 'year') },
        actions: [
          {
            id: `open-${s.id}`,
            label: 'Mở nguồn',
            variant: 'secondary',
            run: () => ({ openUrl: str(s, 'url') }),
          },
          editAction(ctx, 'sources', s, { area: 'law', title: 'Sửa nguồn', fields: sourceFields }),
          removeAction(ctx, 'sources', s.id, { area: 'law', confirm: 'Gỡ nguồn luật này?' }),
        ],
      })),
    },
    {
      type: 'banner',
      tone: 'grey',
      title: 'Chưa có gói được duyệt',
      text: 'Người dùng thấy giới hạn và gợi ý chuyên gia, hệ thống không áp luật nước khác.',
    },
  ],
};

const ruleFields: Field[] = [
  { key: 'code', label: 'Mã', required: true },
  { key: 'name', label: 'Tên', required: true },
  { key: 'value', label: 'Giá trị áp dụng', type: 'number', required: true },
];

const lawFields: Field[] = [
  { key: 'country', label: 'Quốc gia', type: 'select', options: Object.keys(LAW_COUNTRIES), required: true },
  { key: 'topic', label: 'Chủ đề', type: 'select', options: Object.keys(LAW_TOPICS), required: true },
  { key: 'title', label: 'Tên điều luật', required: true },
  { key: 'summary', label: 'Nội dung người lao động đọc', type: 'textarea', required: true },
  { key: 'source', label: 'Nguồn trích dẫn', required: true },
  { key: 'effective', label: 'Hiệu lực', type: 'date', required: true },
];

const move = (ctx: Ctx, id: string, status: string, label: string, confirm?: string) =>
  setAction(ctx, 'lawRules', id, { status }, { area: 'law', label, confirm });

/** Written by one operator, approved by another; only then do workers see it. */
const lawTable = (ctx: Ctx): Block => ({
  type: 'table',
  id: 'lawRules',
  title: 'Điều luật theo quốc gia',
  filters: ['Tất cả', 'Đang dùng', 'Chờ duyệt', 'Bản nháp'],
  columns: columns('country:Quốc gia|topic:Chủ đề|title:Tên|source:Nguồn|status:Trạng thái', ['status']),
  actions: [
    addAction(ctx, 'lawRules', {
      area: 'law',
      label: 'Soạn điều luật',
      confirm: 'Người soạn không tự duyệt.',
      fields: lawFields,
      defaults: { status: 'Bản nháp' },
      toast: 'Đã tạo bản nháp',
    }),
  ],
  rows: ctx.db.list('lawRules').map((r) => ({
    id: r.id,
    group: str(r, 'status'),
    cells: {
      country: str(r, 'country'),
      topic: str(r, 'topic'),
      title: str(r, 'title'),
      source: str(r, 'source'),
      status: str(r, 'status'),
    },
    actions:
      r.status === 'Bản nháp'
        ? [
            move(ctx, r.id, 'Chờ duyệt', 'Gửi duyệt điều luật', 'Cần một người duyệt khác.'),
            editAction(ctx, 'lawRules', r, { area: 'law', title: 'Sửa bản nháp', fields: lawFields }),
            removeAction(ctx, 'lawRules', r.id, { area: 'law', confirm: 'Xóa bản nháp này?' }),
          ]
        : r.status === 'Chờ duyệt'
          ? [
              move(ctx, r.id, 'Đang dùng', 'Phê duyệt', 'Người lao động sẽ thấy điều luật này.'),
              move(ctx, r.id, 'Bản nháp', 'Trả lại'),
            ]
          : [move(ctx, r.id, 'Bản nháp', 'Ngừng áp dụng', 'Người lao động không còn thấy điều luật này.')],
  })),
});

export const triThuc: Screen = {
  slug: 'tri-thuc',
  title: 'Quản trị tri thức',
  group: 'Tri thức',
  icon: 'doc',
  build: (ctx) => [
    lawTable(ctx),
    {
      type: 'table',
      id: 'rules',
      title: 'Quy tắc',
      filters: ['Tất cả', 'Đang dùng', 'Chờ duyệt', 'Bản nháp'],
      columns: columns('code:Mã|name:Tên|version:Phiên bản|value:Giá trị|status:Trạng thái', ['status']),
      actions: [
        addAction(ctx, 'rules', {
          area: 'rule',
          label: 'Soạn quy tắc',
          confirm: 'Người soạn không tự duyệt.',
          fields: ruleFields,
          defaults: { version: '0.1', status: 'Bản nháp', state: 'Bản nháp' },
          toast: 'Đã tạo bản nháp',
        }),
      ],
      rows: ctx.db.list('rules').map((r) => ({
        id: r.id,
        group: str(r, 'status'),
        cells: {
          code: str(r, 'code'),
          name: str(r, 'name'),
          version: str(r, 'version'),
          value: str(r, 'value'),
          status: str(r, 'status'),
        },
        actions:
          r.status === 'Bản nháp'
            ? [
                setAction(
                  ctx,
                  'rules',
                  r.id,
                  { status: 'Chờ duyệt' },
                  { area: 'rule', label: 'Gửi duyệt quy tắc', confirm: 'Cần một người duyệt khác.' },
                ),
                editAction(ctx, 'rules', r, { area: 'rule', title: 'Sửa bản nháp', fields: ruleFields }),
                removeAction(ctx, 'rules', r.id, { area: 'rule', confirm: 'Xóa bản nháp này?' }),
              ]
            : r.status === 'Chờ duyệt'
              ? [
                  setAction(
                    ctx,
                    'rules',
                    r.id,
                    { status: 'Đang dùng' },
                    {
                      area: 'rule',
                      label: 'Phê duyệt',
                      confirm: 'Quy tắc sẽ áp dụng cho mọi phép đối chiếu.',
                    },
                  ),
                  setAction(
                    ctx,
                    'rules',
                    r.id,
                    { status: 'Bản nháp' },
                    { area: 'rule', label: 'Trả lại', variant: 'secondary' },
                  ),
                ]
              : [],
      })),
    },
    {
      type: 'text',
      // Shows the sample rule OT_01, which a server account does not have.
      sample: true,
      title: 'Trình soạn quy tắc',
      mono: true,
      lines: [
        'rule OT_01 {',
        '  when overtime_hours > 0',
        `  then multiplier = ${str(
          ctx.db.list('rules').find((r) => r.code === 'OT_01'),
          'value',
        )}`,
        '  source "Điều 98"',
        '}',
      ],
      actions: [link('Xem tác động', 'tac-dong-phap-ly')],
    },
  ],
};

export const tacDong: Screen = {
  slug: 'tac-dong-phap-ly',
  title: 'Tác động pháp lý',
  group: 'Tri thức',
  icon: 'chart',
  build: (ctx) => [
    {
      type: 'table',
      id: 'releases',
      title: 'Thay đổi quy tắc chờ phát hành',
      columns: columns('code:Quy tắc|change:Thay đổi|affected:Người dùng bị ảnh hưởng|state:Trạng thái', [
        'state',
      ]),
      rows: ctx.db.list('releases').map((r) => ({
        id: r.id,
        cells: {
          code: str(r, 'code'),
          change: str(r, 'change'),
          affected: str(r, 'affected'),
          state: str(r, 'state'),
        },
        actions: [
          setAction(
            ctx,
            'releases',
            r.id,
            { state: 'Đang mô phỏng' },
            { area: 'rule', label: 'Chạy mô phỏng', confirm: 'Dùng dữ liệu tổng hợp.', variant: 'secondary' },
          ),
          setAction(
            ctx,
            'releases',
            r.id,
            { state: 'Chờ duyệt' },
            { area: 'rule', label: 'Gửi duyệt phát hành', confirm: 'Cần người duyệt thứ hai.' },
          ),
        ],
      })),
    },
    {
      type: 'chart',
      sample: true,
      title: 'Kết quả mô phỏng (dữ liệu tổng hợp)',
      chart: 'donut',
      labels: ['Có lợi', 'Bất lợi', 'Chưa rõ'],
      series: [{ name: '%', values: [62, 9, 29] }],
    },
    {
      type: 'banner',
      tone: 'amber',
      title: 'Chỉ phát hành khi người duyệt thứ hai đồng ý',
      text: 'Người soạn không tự duyệt.',
    },
  ],
};
