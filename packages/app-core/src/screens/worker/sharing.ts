import { where } from '../shared.js';
import { isServerAccount } from '../../auth.js';
import { addAction, setAction, str, type Ctx } from '../../context.js';
import type { Field } from '../../model.js';
import type { Screen } from '../../screen.js';
import { columns, link, setSetting, settings, toggle } from '../shared.js';

const grantFields: Field[] = [
  { key: 'who', label: 'Người nhận', required: true },
  {
    key: 'item',
    label: 'Mục',
    type: 'select',
    options: ['Kế hoạch gửi tiền', 'Nợ còn lại', 'Kết quả kiểm tra lương', 'Gói hồ sơ'],
    required: true,
  },
  { key: 'until', label: 'Hạn', type: 'date', required: true },
  { key: 'preview', label: 'Tôi đã xem trước bản đã che', type: 'bool', required: true },
];
const TABS = ['duoc-chia-se-voi-toi', 'chia-se-gia-dinh'];

export const chiaSe: Screen = {
  slug: 'chia-se-gia-dinh',
  title: 'Chia sẻ gia đình',
  group: 'Bằng chứng và riêng tư',
  icon: 'users',
  tabs: TABS,
  build: (ctx) => [
    {
      type: 'table',
      id: 'grants',
      title: 'Quyền bạn đã cấp',
      columns: columns('who:Người nhận|item:Mục|until:Hết hạn|state:Trạng thái', ['state']),
      actions: [
        addAction(ctx, 'grants', {
          area: 'share',
          label: 'Cấp quyền mới',
          fields: grantFields,
          defaults: { state: 'Đang hiệu lực' },
        }),
      ],
      rows: ctx.db.list('grants').map((g) => ({
        id: g.id,
        cells: { who: str(g, 'who'), item: str(g, 'item'), until: str(g, 'until'), state: str(g, 'state') },
        actions:
          g.state === 'Đang hiệu lực'
            ? [
                setAction(
                  ctx,
                  'grants',
                  g.id,
                  { state: 'Đã thu hồi' },
                  {
                    area: 'share',
                    label: 'Thu hồi quyền',
                    confirm: 'Người nhận sẽ không thấy nữa.',
                    variant: 'danger',
                  },
                ),
              ]
            : [],
      })),
    },
    {
      type: 'text',
      title: 'Cách chia sẻ hoạt động',
      lines: [
        'Bạn chọn từng mục, xem trước bản đã che, đặt hạn (mặc định 14 ngày) và thu hồi bất kỳ lúc nào.',
        ...(isServerAccount(ctx.db)
          ? []
          : ['Nhật ký truy cập: 3 lần xem trong 7 ngày qua, không có lần tải về.']),
      ],
    },
  ],
};

export const duocChiaSe: Screen = {
  slug: 'duoc-chia-se-voi-toi',
  title: 'Mục được chia sẻ với tôi',
  tabs: TABS,
  build: (ctx) => {
    const invite = ctx.db.list('invites')[0];
    const accepted = invite?.state === 'Đã chấp nhận';
    return [
      {
        type: 'list',
        id: 'invites',
        title: 'Lời mời',
        empty: 'Không có lời mời nào.',
        items: ctx.db.list('invites').map((i) => ({
          id: i.id,
          title: `${str(i, 'from')} mời bạn xem ${str(i, 'items')} mục`,
          sub: `Quyền xem đến ${str(i, 'until')} · chỉ đọc, không tải về`,
          chip: str(i, 'state'),
          chipTone: i.state === 'Đã chấp nhận' ? 'teal' : 'amber',
          icon: 'users',
          tone: 'blue',
          actions:
            i.state === 'Chờ trả lời'
              ? [
                  setAction(
                    ctx,
                    'invites',
                    i.id,
                    { state: 'Đã chấp nhận' },
                    { area: 'share', label: 'Chấp nhận', confirm: 'Bạn sẽ xem được các mục, chỉ đọc.' },
                  ),
                  setAction(
                    ctx,
                    'invites',
                    i.id,
                    { state: 'Đã từ chối' },
                    {
                      area: 'share',
                      label: 'Từ chối',
                      confirm: 'Người gửi sẽ được báo là bạn từ chối.',
                      variant: 'secondary',
                    },
                  ),
                ]
              : [],
        })),
      },
      {
        type: 'table',
        id: 'shared',
        title: 'Các mục bạn xem được',
        columns: columns('item:Mục|from:Cấp bởi|state:Còn hạn'),
        rows: accepted
          ? ['Kế hoạch gửi tiền', 'Nợ còn lại', 'Kết quả kiểm tra lương'].map((item) => ({
              id: item,
              cells: { item, from: str(invite, 'from'), state: str(invite, 'until') },
            }))
          : [],
      },
      {
        type: 'banner',
        tone: 'blue',
        title: 'Bạn không thấy hợp đồng, nhật ký hay vấn đề pháp lý',
        text: 'Người lao động chỉ cấp từng mục, và có thể thu hồi bất kỳ lúc nào.',
      },
    ];
  },
};

const radarTabs = ['ra-da-tham-gia', 'ra-da-tin-hieu'];

export const raDaThamGia: Screen = {
  slug: 'ra-da-tham-gia',
  title: 'Ra-đa lương: quyền tham gia',
  menu: 'Ra-đa lương',
  group: 'Bằng chứng và riêng tư',
  icon: 'radar',
  tabs: radarTabs,
  actions: (ctx) =>
    settings(ctx)?.radarOut
      ? [
          {
            id: 'join',
            label: 'Tham gia lại',
            run: () => ({ ...setSetting(ctx, 'radarOut', false), toast: 'Đã tham gia' }),
          },
        ]
      : [
          {
            id: 'leave',
            label: 'Rút khỏi Ra-đa',
            variant: 'danger',
            confirm: 'Dữ liệu đã đóng góp là số liệu tổng hợp, không thể tách ra.',
            submitLabel: 'Rút',
            run: () => ({ ...setSetting(ctx, 'radarOut', true), toast: 'Đã rút khỏi Ra-đa' }),
          },
        ],
  build: (ctx) => [
    {
      type: 'banner',
      tone: 'blue',
      title: 'Tham gia là tùy chọn và có thể rút bất kỳ lúc nào',
      text: 'Chỉ số liệu tổng hợp được dùng cho tín hiệu tập thể.',
    },
    settings(ctx)?.radarOut
      ? {
          type: 'banner',
          tone: 'grey',
          title: 'Bạn đang không tham gia',
          text: 'Không có số liệu nào của bạn được gửi.',
        }
      : {
          type: 'toggles',
          title: 'Bạn đồng ý chia sẻ gì cho tín hiệu tập thể?',
          items: [
            toggle(ctx, 'radarWage', 'Mức lương theo ngành và vùng', 'Làm tròn, gộp nhóm'),
            toggle(ctx, 'radarLate', 'Chậm trả lương', 'Chỉ có/không'),
            toggle(ctx, 'radarHousing', 'Khấu trừ chỗ ở', 'Làm tròn'),
          ],
        },
    {
      type: 'text',
      title: 'Chính sách đang áp dụng',
      lines: [
        where(
          ctx,
          'radar-policy 2026.11 · nhóm tối thiểu k do Quản trị đặt',
          'Nhóm tối thiểu do Quản trị đặt',
        ),
      ],
      actions: [link('Xem tín hiệu', 'ra-da-tin-hieu')],
    },
  ],
};

export const signalTable = (ctx: Ctx) => {
  const k = Number(ctx.db.get('radarPolicy', 'radarPolicy')?.k ?? 20);
  return {
    type: 'table' as const,
    sample: true as const,
    id: 'signals',
    title: 'Tín hiệu tập thể (dữ liệu mô phỏng)',
    columns: columns('segment:Ngành · vùng · kỳ|signal:Tín hiệu|trend:Xu hướng|count:Số người đóng góp'),
    rows: ctx.db.list('radar').map((r) => {
      const enough = Number(r.count) >= k;
      return {
        id: r.id,
        cells: {
          segment: str(r, 'segment'),
          signal: str(r, 'signal'),
          trend: enough ? str(r, 'trend') : 'Chưa đủ nhóm',
          count: enough ? `≥ ${k}` : `< ${k}`,
        },
      };
    }),
  };
};

export const raDaTinHieu: Screen = {
  slug: 'ra-da-tin-hieu',
  title: 'Ra-đa lương: tín hiệu tập thể',
  tabs: radarTabs,
  build: (ctx) => [
    {
      type: 'banner',
      tone: 'amber',
      title: 'Dữ liệu mô phỏng',
      text: 'Không dùng để kết luận về một bên sử dụng lao động.',
    },
    signalTable(ctx),
    {
      type: 'text',
      title: 'Điều bạn có thể làm',
      lines: ['So sánh với kỳ lương của bạn rồi hỏi chuyên viên nếu thấy khác biệt.'],
      actions: [link('Kiểm tra lương', 'kiem-tra-luong'), link('Hỏi chuyên viên', 'ca-ho-tro')],
    },
  ],
};
