import { addAction, editAction, num, removeAction, setAction, str, today, type Ctx } from '../../context.js';
import type { Action, Block, Field } from '../../model.js';
import type { Screen } from '../../screen.js';
import { columns, download, link, markAllRead, notificationItems, where } from '../shared.js';

const incident = (ctx: Ctx) => ctx.db.get('incidents', 'SC-014');
const STEPS = ['Tiếp nhận', 'Điều tra', 'Ngăn chặn', 'Thông báo người dùng', 'Đóng'];
const note = (ctx: Ctx, text: string) => ctx.db.insert('incidentLog', { text, at: today(ctx), by: 'Huy' });

const lockAccount = (ctx: Ctx): Action => ({
  id: 'lock',
  label: 'Khóa tài khoản',
  variant: 'danger',
  confirm: where(
    ctx,
    'Chỉ ghi nhật ký: tài khoản mẫu không khóa được ai.',
    'Tài khoản bị đăng xuất và không đăng nhập được cho đến khi mở khóa.',
  ),
  fields: [{ key: 'account', label: 'Email hoặc số điện thoại', required: true }],
  submitLabel: 'Khóa',
  run: (v) => (
    ctx.db.insert('accountLocks', { account: String(v.account).trim(), at: today(ctx) }),
    note(ctx, `Khóa tài khoản ${String(v.account)}`),
    { toast: 'Đã khóa tài khoản' }
  ),
});

const lockedAccounts = (ctx: Ctx): Block => ({
  type: 'list',
  id: 'locks',
  title: 'Tài khoản đang khóa',
  empty: 'Không có tài khoản nào bị khóa.',
  items: ctx.db.list('accountLocks').map((l) => ({
    id: l.id,
    title: str(l, 'account'),
    meta: str(l, 'at'),
    icon: 'lock',
    actions: [
      removeAction(ctx, 'accountLocks', l.id, {
        area: 'security',
        label: 'Mở khóa',
        confirm: 'Tài khoản đăng nhập lại được.',
        toast: 'Đã mở khóa',
      }),
    ],
  })),
});

export const suCo: Screen = {
  slug: 'su-co-bao-mat',
  title: 'Sự cố bảo mật',
  group: 'Bảo mật',
  icon: 'alert',
  build: (ctx) => {
    const current = incident(ctx);
    if (!current)
      return [
        { type: 'text', title: 'Sự cố', lines: ['Không có sự cố đang mở.'], actions: [lockAccount(ctx)] },
        lockedAccounts(ctx),
      ];
    const step = num(current, 'step')!;
    return [
      { type: 'steps', title: 'Tiến trình xử lý sự cố SC-014', steps: STEPS, current: step },
      {
        type: 'text',
        title: `Chi tiết · ${STEPS[step]}`,
        lines: [
          'Phát hiện nhiều lần đăng nhập thất bại vào tài khoản chuyên viên. Chưa có dấu hiệu lộ dữ liệu hồ sơ.',
        ],
        actions: [
          lockAccount(ctx),
          {
            id: 'note',
            label: 'Ghi chú điều tra',
            variant: 'secondary',
            confirm: 'Ghi chú không chỉnh sửa được sau khi lưu.',
            fields: [{ key: 'text', label: 'Ghi chú', type: 'textarea', required: true }],
            submitLabel: 'Lưu ghi chú',
            run: (v) => (note(ctx, String(v.text)), { toast: 'Đã ghi' }),
          },
          ...(step < STEPS.length - 1
            ? [
                {
                  id: 'next',
                  label: `Sang bước ${STEPS[step + 1]!.toLowerCase()}`,
                  confirm: 'Xác nhận đã xong bước hiện tại.',
                  submitLabel: 'Chuyển bước',
                  run: () => (
                    ctx.db.update('incidents', 'SC-014', { step: step + 1 }),
                    note(ctx, `Chuyển sang: ${STEPS[step + 1]}`),
                    { toast: 'Đã chuyển bước' }
                  ),
                },
              ]
            : []),
        ],
      },
      lockedAccounts(ctx),
      {
        type: 'list',
        id: 'log',
        title: 'Nhật ký sự cố',
        items: ctx.db.list('incidentLog').map((l) => ({
          id: l.id,
          title: str(l, 'text'),
          meta: `${str(l, 'at')} · ${str(l, 'by')}`,
          icon: 'doc',
          tone: 'grey',
        })),
      },
      {
        type: 'banner',
        tone: 'amber',
        title: 'Nếu dữ liệu người dùng bị ảnh hưởng',
        text: 'Thông báo bằng ngôn ngữ của họ trong thời hạn theo luật nơi áp dụng. Nhật ký sự cố không chỉnh sửa được.',
      },
    ];
  },
};

const channelFields: Field[] = [
  { key: 'name', label: 'Tên tổ chức', required: true },
  {
    key: 'country',
    label: 'Quốc gia',
    type: 'select',
    options: ['Nước A', 'Nước B', 'Nước C'],
    required: true,
  },
  { key: 'language', label: 'Ngôn ngữ', required: true },
  {
    key: 'kind',
    label: 'Loại hỗ trợ',
    type: 'select',
    options: ['Tiền lương', 'Đời sống', 'Pháp lý'],
    required: true,
  },
  { key: 'hours', label: 'Giờ hoạt động', required: true },
  { key: 'contact', label: 'Cách liên hệ', required: true },
];

export const danhBa: Screen = {
  slug: 'danh-ba-to-chuc',
  title: 'Danh bạ tổ chức và kênh hỗ trợ',
  menu: 'Danh bạ hỗ trợ',
  group: 'Người dùng',
  icon: 'help',
  build: (ctx) => [
    {
      type: 'table',
      id: 'channels',
      title: 'Danh bạ',
      columns: columns(
        'name:Tổ chức|country:Quốc gia|language:Ngôn ngữ|hours:Giờ hoạt động|state:Trạng thái',
        ['state'],
      ),
      actions: [
        addAction(ctx, 'channels', {
          area: 'channel',
          label: 'Thêm kênh',
          confirm: 'Gửi xác minh trước khi hiển thị cho người dùng.',
          fields: channelFields,
          defaults: { state: 'Chờ xác minh' },
        }),
      ],
      rows: ctx.db.list('channels').map((c) => ({
        id: c.id,
        cells: {
          name: str(c, 'name'),
          country: str(c, 'country'),
          language: str(c, 'language'),
          hours: str(c, 'hours'),
          state: str(c, 'state'),
        },
        actions: [
          ...(c.state === 'Đã xác minh'
            ? [
                setAction(
                  ctx,
                  'channels',
                  c.id,
                  { state: 'Đã ngừng' },
                  {
                    area: 'channel',
                    label: 'Ngừng hiển thị',
                    confirm: 'Kênh biến mất khỏi danh bạ người dùng.',
                    variant: 'danger',
                  },
                ),
              ]
            : [
                setAction(
                  ctx,
                  'channels',
                  c.id,
                  { state: 'Đã xác minh' },
                  { area: 'channel', label: 'Xác minh', confirm: 'Người dùng sẽ thấy kênh này.' },
                ),
              ]),
          editAction(ctx, 'channels', c, { area: 'channel', title: 'Sửa kênh', fields: channelFields }),
        ],
      })),
    },
    {
      type: 'banner',
      tone: 'blue',
      title: 'Người dùng chỉ thấy kênh đã xác minh',
      text: 'Kênh ở đây là nguồn cho màn Tìm kênh hỗ trợ của người lao động.',
    },
  ],
};

export const khoa: Screen = {
  slug: 'khoa-va-chu-ky',
  title: 'Khóa và chữ ký',
  group: 'Bảo mật',
  icon: 'key',
  build: (ctx) => [
    {
      type: 'kpis',
      items: [
        { label: 'Khóa ký gói luật', value: 'Đang dùng', hint: 'xoay định kỳ' },
        {
          label: 'Sắp hết hạn',
          value: String(ctx.db.list('keys').filter((k) => k.state === 'Sắp hết hạn').length),
          tone: 'rose',
        },
        { label: 'Ngưỡng chữ ký', value: '2 trên 3', hint: 'người ký' },
      ],
    },
    {
      type: 'table',
      id: 'keys',
      title: 'Khóa',
      columns: columns('name:Khóa|use:Mục đích|expires:Hết hạn|state:Trạng thái', ['state']),
      rows: ctx.db.list('keys').map((k) => ({
        id: k.id,
        cells: {
          name: str(k, 'name'),
          use: str(k, 'use'),
          expires: str(k, 'expires'),
          state: str(k, 'state'),
        },
        actions: [
          setAction(
            ctx,
            'keys',
            k.id,
            { state: 'Đang xoay' },
            {
              area: 'key',
              label: 'Yêu cầu xoay khóa',
              confirm: 'Chỉ ghi nhận yêu cầu. Việc xoay khóa được làm ngoài ứng dụng.',
              toast: 'Đã ghi yêu cầu',
              variant: 'secondary',
            },
          ),
          ...(k.state === 'Sắp hết hạn'
            ? [
                setAction(
                  ctx,
                  'keys',
                  k.id,
                  { state: 'Đang dùng', expires: '20/01/2027' },
                  { area: 'key', label: 'Gia hạn', confirm: 'Chỉ cập nhật ngày hết hạn trong sổ theo dõi.' },
                ),
              ]
            : []),
        ],
      })),
    },
    {
      type: 'banner',
      tone: 'blue',
      title: 'Xoay khóa cần hai người ký',
      text: 'Gói luật cũ vẫn kiểm tra được; gói bị giả hoặc quay về phiên bản cũ sẽ bị từ chối.',
    },
  ],
};

export const thongBaoVh: Screen = {
  slug: 'thong-bao',
  title: 'Thông báo',
  group: 'Vận hành',
  icon: 'bell',
  actions: (ctx) => [markAllRead(ctx, 'operator')],
  build: (ctx) => [
    {
      type: 'list',
      id: 'notifications',
      title: 'Mới nhất',
      search: true,
      items: notificationItems(ctx, 'operator'),
    },
    {
      type: 'table',
      id: 'audit',
      title: 'Nhật ký thao tác',
      columns: columns('at:Ngày|area:Khu vực|text:Thao tác'),
      rows: ctx.db
        .list('activity')
        .map((a) => ({ id: a.id, cells: { at: str(a, 'at'), area: str(a, 'area'), text: str(a, 'text') } })),
      actions: [
        download('Xuất nhật ký', 'nhat-ky.csv', () =>
          ctx.db.list('activity').map((a) => `${str(a, 'at')},${str(a, 'area')},${str(a, 'text')}`),
        ),
        link('Về tổng quan', 'tong-quan'),
      ],
    },
  ],
};
