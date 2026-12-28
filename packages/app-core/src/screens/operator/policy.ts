import { addAction, log, num, removeAction, setAction, str, type Ctx } from '../../context.js';
import type { Field, Row } from '../../model.js';
import type { Screen } from '../../screen.js';
import { columns, toggle } from '../shared.js';

const policy = (ctx: Ctx) => ctx.db.get('radarPolicy', 'radarPolicy')!;

export const chinhSachRaDa: Screen = {
  slug: 'chinh-sach-ra-da',
  title: 'Chính sách Ra-đa lương',
  group: 'Chính sách',
  icon: 'radar',
  build: (ctx) => {
    const k = num(policy(ctx), 'k')!;
    const groups = ctx.db.list('radar');
    return [
      {
        type: 'form',
        id: 'params',
        title: 'Tham số chính sách',
        fields: [
          { key: 'k', label: 'Ngưỡng người tối thiểu (k)', type: 'number', required: true, min: 5 },
          { key: 'epsilon', label: 'Ngân sách riêng tư (ε)', required: true },
          {
            key: 'cycle',
            label: 'Chu kỳ công bố',
            type: 'select',
            options: ['Hằng tháng', 'Hằng quý'],
            required: true,
          },
          { key: 'groups', label: 'Nhóm được công bố', required: true },
        ],
        values: policy(ctx),
        note: 'Người soạn không được duyệt chính sách của mình.',
        submit: {
          id: 'simulate',
          label: 'Lưu nháp và mô phỏng',
          run: (v) => {
            ctx.db.update('radarPolicy', 'radarPolicy', { ...v, state: 'Bản nháp' });
            const counts = ctx.db.list('radar').map((g) => num(g, 'count')!);
            const shown = counts.filter((count) => count >= Number(v.k)).length;
            return { toast: `Đã lưu nháp: ${shown} nhóm được công bố, ${counts.length - shown} nhóm bị ẩn` };
          },
        },
        actions: [
          {
            id: 'send-policy',
            label: 'Gửi duyệt',
            confirm: 'Cần 2 người duyệt khác người soạn.',
            submitLabel: 'Gửi duyệt',
            run: () => (
              ctx.db.update('radarPolicy', 'radarPolicy', { state: 'Chờ duyệt' }),
              log(ctx, 'policy', 'Gửi duyệt chính sách Ra-đa'),
              { toast: 'Đã gửi duyệt' }
            ),
          },
        ],
      },
      {
        type: 'kpis',
        items: [
          { label: 'Nhóm đủ điều kiện', value: String(groups.filter((g) => num(g, 'count')! >= k).length) },
          { label: 'Nhóm bị ẩn', value: String(groups.filter((g) => num(g, 'count')! < k).length) },
          { label: 'Trạng thái', value: str(policy(ctx), 'state') },
        ],
      },
    ];
  },
};

const policyFields: Field[] = [
  { key: 'name', label: 'Chính sách', required: true },
  { key: 'version', label: 'Phiên bản', required: true },
  { key: 'effective', label: 'Hiệu lực', type: 'date', required: true },
];

/** The two latest versions of the first policy that has two; only their particulars are stored. */
function versionDiff(ctx: Ctx): string {
  const all = ctx.db.list('policies');
  for (const first of all) {
    const [newer, older] = all
      .filter((p) => p.name === first.name)
      .sort((a, b) => str(b, 'version').localeCompare(str(a, 'version'), 'en', { numeric: true }));
    if (!older) continue;
    const of = (p: Row) => `bản ${str(p, 'version')} (hiệu lực ${str(p, 'effective')}, ${str(p, 'state')})`;
    return `${str(first, 'name')}: ${of(older)}, ${of(newer!)}. Nội dung điều khoản chưa lưu trong ứng dụng.`;
  }
  return 'Chưa có chính sách nào đủ hai phiên bản để so sánh.';
}

export const chinhSachDongY: Screen = {
  slug: 'chinh-sach-dong-y',
  title: 'Chính sách đồng ý và bảo mật',
  menu: 'Đồng ý và bảo mật',
  group: 'Chính sách',
  icon: 'lock',
  actions: (ctx) => [
    {
      id: 'diff',
      label: 'Xem khác biệt',
      title: 'So sánh phiên bản',
      confirm: versionDiff(ctx),
      submitLabel: 'Đóng',
      variant: 'secondary',
      run: () => ({}),
    },
  ],
  build: (ctx) => [
    {
      type: 'table',
      id: 'policies',
      title: 'Phiên bản chính sách',
      columns: columns('name:Chính sách|version:Phiên bản|effective:Hiệu lực|state:Trạng thái', ['state']),
      actions: [
        addAction(ctx, 'policies', {
          area: 'policy',
          label: 'Tạo bản chính sách mới',
          confirm: 'Bản mới cần duyệt trước khi áp dụng.',
          fields: policyFields,
          defaults: { state: 'Chờ duyệt' },
        }),
      ],
      rows: ctx.db.list('policies').map((p) => ({
        id: p.id,
        cells: {
          name: str(p, 'name'),
          version: str(p, 'version'),
          effective: str(p, 'effective'),
          state: str(p, 'state'),
        },
        actions:
          p.state === 'Chờ duyệt'
            ? [
                setAction(
                  ctx,
                  'policies',
                  p.id,
                  { state: 'Đang áp dụng' },
                  { area: 'policy', label: 'Phê duyệt', confirm: 'Áp dụng từ ngày hiệu lực.' },
                ),
              ]
            : [],
      })),
    },
    {
      type: 'toggles',
      title: 'Thiết lập mặc định',
      note: 'Mọi thay đổi chính sách có người soạn và người duyệt.',
      items: [
        toggle(ctx, 'shareDefault', 'Hạn chia sẻ mặc định 14 ngày'),
        toggle(ctx, 'sharePreview', 'Bắt buộc xem trước bản đã che'),
        toggle(ctx, 'anonReports', 'Báo cáo ẩn danh để cải thiện (mặc định tắt)'),
      ],
    },
  ],
};

export const tinhNang: Screen = {
  slug: 'tinh-nang-va-goi',
  title: 'Cấu hình tính năng và gói dịch vụ',
  menu: 'Tính năng và gói',
  group: 'Chính sách',
  icon: 'gear',
  build: (ctx) => [
    ...(['basic', 'org'] as const).map((plan) => ({
      type: 'toggles' as const,
      title: plan === 'basic' ? 'Gói Cơ bản' : 'Gói Tổ chức',
      items: ctx.db.list('features').map((f) => ({
        key: `${f.id}-${plan}`,
        label: str(f, 'name'),
        sub: str(f, 'phase'),
        value: f[plan] === true,
        set: (value: boolean) => (
          ctx.db.update('features', f.id, { [plan]: value }),
          { toast: value ? 'Đã bật' : 'Đã tắt' }
        ),
      })),
    })),
    {
      type: 'table',
      id: 'templates',
      title: 'Mẫu thông báo',
      columns: columns('name:Tên mẫu|languages:Ngôn ngữ|state:Trạng thái', ['state']),
      actions: [
        addAction(ctx, 'templates', {
          area: 'template',
          label: 'Thêm mẫu',
          confirm: 'Mẫu không ghi số tiền hay tên tổ chức.',
          fields: [
            { key: 'name', label: 'Tên mẫu', required: true },
            { key: 'languages', label: 'Ngôn ngữ', required: true },
          ],
          defaults: { state: 'Đang dùng' },
        }),
      ],
      rows: ctx.db.list('templates').map((t) => ({
        id: t.id,
        cells: { name: str(t, 'name'), languages: str(t, 'languages'), state: str(t, 'state') },
        actions: [removeAction(ctx, 'templates', t.id, { area: 'template', confirm: 'Xóa mẫu này?' })],
      })),
    },
  ],
};

export const giamSatAi: Screen = {
  slug: 'giam-sat-ai',
  title: 'Giám sát AI',
  group: 'Tri thức',
  icon: 'chat',
  build: (ctx) => {
    const flags = ctx.db.list('aiFlags');
    return [
      {
        type: 'kpis',
        items: [
          { sample: true, label: 'Câu trả lời hôm nay', value: '1.240', hint: 'từ nguồn đã duyệt' },
          { sample: true, label: 'Từ chối do thiếu căn cứ', value: '86', hint: '7%' },
          {
            label: 'Bị báo sai',
            value: String(flags.filter((f) => f.state !== 'Đã ghi nhận').length),
            hint: 'chờ rà soát',
            tone: 'rose',
          },
        ],
      },
      {
        type: 'chart',
        sample: true,
        title: 'Câu trả lời theo mức tin cậy',
        chart: 'donut',
        labels: ['Cao', 'Trung bình', 'Chưa đủ dữ liệu'],
        series: [{ name: '%', values: [68, 24, 8] }],
      },
      {
        type: 'table',
        id: 'flags',
        title: 'Câu trả lời bị báo',
        columns: columns('question:Câu hỏi (đã che)|reason:Lý do|rule:Mã quy tắc|state:Trạng thái'),
        rows: flags.map((f) => ({
          id: f.id,
          cells: {
            question: str(f, 'question'),
            reason: str(f, 'reason'),
            rule: str(f, 'rule') || '—',
            state: str(f, 'state'),
          },
          actions:
            f.state === 'Đã ghi nhận'
              ? []
              : [
                  setAction(
                    ctx,
                    'aiFlags',
                    f.id,
                    { state: 'Đã ghi nhận' },
                    {
                      area: 'ai',
                      label: 'Ghi nhận lỗi',
                      fields: [{ key: 'rule', label: 'Quy tắc', required: true }],
                    },
                  ),
                ],
        })),
      },
      {
        type: 'banner',
        tone: 'blue',
        title: 'Nhật ký không chứa nội dung hồ sơ cá nhân',
        text: 'Chỉ lưu mã quy tắc, phiên bản và kết quả.',
      },
    ];
  },
};
