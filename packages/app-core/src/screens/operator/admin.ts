import { where } from '../shared.js';
import { addAction, num, setAction, str } from '../../context.js';
import type { Screen } from '../../screen.js';
import { columns, openFile } from '../shared.js';
import { decide, incident, pendingPack, waiting } from './admin-helpers.js';

export const tongQuan: Screen = {
  slug: 'tong-quan',
  title: 'Tổng quan quản trị',
  subtitle: 'Sức khỏe hệ thống, gói luật và chuyên viên trong một nhìn.',
  group: 'Vận hành',
  icon: 'home',
  tabs: ['tong-quan', 'phe-duyet-nhanh'],
  build: (ctx) => [
    {
      type: 'kpis',
      items: [
        { sample: true, label: 'Người dùng hoạt động', value: '12.480', hint: '7 ngày' },
        { label: 'Việc chờ', value: String(waiting(ctx).length), hint: 'trong hàng đợi', go: 'hang-doi' },
        {
          label: 'Cảnh báo bảo mật',
          value: (num(incident(ctx), 'step') ?? 4) < 4 ? '1' : '0',
          hint: 'đang điều tra',
          tone: 'rose',
          go: 'su-co-bao-mat',
        },
        {
          label: 'Gói luật đang dùng',
          value: `${ctx.db.list('countries').filter((c) => c.state === 'Đã duyệt').length} nước`,
          hint: where(ctx, '2026.11', 'đã duyệt'),
          go: 'nguon-luat',
        },
      ],
    },
    {
      type: 'chart',
      sample: true,
      title: 'Lượt dùng 14 ngày · nghìn lượt',
      chart: 'line',
      labels: Array.from({ length: 14 }, (_, i) => String(i + 1)),
      series: [
        { name: 'Truy cập', values: [8, 9, 11, 10, 12, 13, 9, 8, 12, 14, 13, 15, 12, 13] },
        { name: 'Hoàn tất tác vụ', values: [5, 6, 8, 7, 9, 9, 6, 5, 9, 10, 9, 11, 9, 10] },
      ],
    },
    {
      type: 'chart',
      sample: true,
      title: 'Tình trạng hệ thống',
      chart: 'donut',
      labels: ['Hoạt động tốt', 'Cần theo dõi', 'Sự cố'],
      series: [{ name: '%', values: [82, 13, 5] }],
    },
    {
      type: 'table',
      sample: true,
      id: 'health',
      title: 'Sức khỏe hệ thống',
      columns: columns('name:Thành phần|state:Trạng thái|latency:Độ trễ'),
      rows: [
        ['Máy chủ đồng bộ', 'Tốt', '120 ms'],
        ['Dịch vụ tri thức', 'Tốt', '210 ms'],
        ['Hàng đợi thông báo', 'Chậm', '1,8 s'],
      ].map(([name, state, latency]) => ({
        id: name!,
        cells: { name: name!, state: state!, latency: latency! },
      })),
    },
    {
      type: 'list',
      sample: true,
      id: 'todo',
      title: 'Cần xử lý',
      actions: [
        {
          id: 'alerts',
          label: 'Xem cảnh báo',
          confirm: 'Đăng nhập thất bại nhiều lần vào tài khoản chuyên viên.',
          submitLabel: 'Mở sự cố',
          run: () => ({ go: 'su-co-bao-mat' }),
        },
      ],
      items: [
        { id: 'i1', title: 'Sự cố SC-014', icon: 'alert', tone: 'rose', go: 'su-co-bao-mat' },
        { id: 'i2', title: 'Gói luật 2026.12-rc1 chờ duyệt', icon: 'scale', tone: 'amber', go: 'tri-thuc' },
        { id: 'i3', title: 'Khóa metadata sắp hết hạn', icon: 'key', tone: 'amber', go: 'khoa-va-chu-ky' },
      ],
    },
  ],
};

export const duyetNhanh: Screen = {
  slug: 'phe-duyet-nhanh',
  title: 'Phê duyệt nhanh',
  tabs: ['tong-quan', 'phe-duyet-nhanh'],
  build: (ctx) => {
    const pack = pendingPack(ctx);
    return [
      {
        type: 'banner',
        tone: 'blue',
        title: 'Theo dõi và duyệt nhanh',
        text: 'Việc nặng như soạn quy tắc vẫn làm trên web.',
      },
      {
        type: 'list',
        id: 'approvals',
        title: 'Chờ phê duyệt',
        empty: 'Không còn việc chờ duyệt.',
        items: [
          ...(pack
            ? [
                {
                  id: pack.id,
                  title: `Gói luật ${str(pack, 'pack')} · ${str(pack, 'country')}`,
                  icon: 'scale',
                  tone: 'amber' as const,
                  actions: [
                    setAction(
                      ctx,
                      'countries',
                      pack.id,
                      { state: 'Đã duyệt' },
                      { area: 'law', label: 'Duyệt', confirm: 'Xác nhận duyệt gói luật.' },
                    ),
                  ],
                },
              ]
            : []),
          ...ctx.db
            .list('applicants')
            .filter((a) => a.state === 'Chờ xác minh')
            .map((a) => ({
              id: a.id,
              title: `Xác minh ${str(a, 'name')}`,
              sub: str(a, 'org'),
              icon: 'shield',
              tone: 'blue' as const,
              actions: [decide(ctx, a, 'Đã duyệt', 'Duyệt', false)],
            })),
        ],
      },
      {
        type: 'list',
        sample: true,
        id: 'alerts',
        title: 'Cảnh báo',
        items: [
          { id: 'sc', title: 'SC-014 · Đang điều tra', icon: 'alert', tone: 'rose', go: 'su-co-bao-mat' },
        ],
      },
    ];
  },
};

export const xacMinhTk: Screen = {
  slug: 'tai-khoan-va-xac-minh',
  title: 'Người dùng, tổ chức và xác minh chuyên viên',
  menu: 'Người dùng, xác minh',
  group: 'Người dùng',
  icon: 'users',
  build: (ctx) => [
    {
      type: 'table',
      id: 'applicants',
      title: 'Yêu cầu xác minh',
      filters: ['Tất cả', 'Chờ xác minh', 'Cần bổ sung', 'Đã duyệt', 'Từ chối', 'Hết hạn'],
      columns: columns(
        'name:Người đề nghị|org:Tổ chức|group:Nhóm quyền|expires:Chứng nhận đến|state:Trạng thái|note:Ghi chú',
        ['state'],
      ),
      rows: ctx.db.list('applicants').map((a) => ({
        id: a.id,
        group: str(a, 'state'),
        cells: {
          name: str(a, 'name'),
          org: str(a, 'org'),
          group: str(a, 'group'),
          expires: str(a, 'expires'),
          state: str(a, 'state'),
          note: str(a, 'note') || '—',
        },
        actions:
          a.state === 'Đã duyệt'
            ? openFile(a)
            : [
                ...openFile(a),
                decide(ctx, a, 'Đã duyệt', 'Duyệt', false),
                decide(ctx, a, 'Cần bổ sung', 'Yêu cầu bổ sung', true),
                decide(ctx, a, 'Từ chối', 'Từ chối', true),
              ],
      })),
    },
    {
      type: 'table',
      id: 'accounts',
      title: 'Tài khoản',
      columns: columns('name:Tên|email:Email|role:Vai trò'),
      rows: ctx.db.list('users').map((u) => ({
        id: u.id,
        cells: {
          name: str(u, 'name'),
          email: str(u, 'email'),
          role:
            str(u, 'role') === 'worker'
              ? 'Người lao động'
              : str(u, 'role') === 'specialist'
                ? 'Chuyên viên'
                : 'Vận hành',
        },
      })),
    },
  ],
};

export const vaiTro: Screen = {
  slug: 'vai-tro-va-phan-quyen',
  title: 'Vai trò và phân quyền',
  group: 'Người dùng',
  icon: 'key',
  build: (ctx) => [
    {
      type: 'banner',
      tone: 'amber',
      title: 'Người soạn không tự duyệt, người duyệt không tự phát hành',
      text: 'Quản trị viên không đọc được nội dung hồ sơ cá nhân.',
    },
    {
      type: 'table',
      id: 'matrix',
      title: 'Ma trận quyền',
      columns: columns('cap:Khả năng|w:Người lao động|s:Chuyên viên|a:Quản trị|c:Security'),
      rows: [
        ['Xem hồ sơ của chính mình', '✓', '—', '—', '—'],
        ['Đọc ca được cấp', '—', '✓', '—', '—'],
        ['Soạn quy tắc', '—', '—', '✓', '—'],
        ['Duyệt gói luật', '—', '—', '✓ (người khác)', '—'],
        ['Quản lý khóa ký', '—', '—', '—', '✓'],
        ['Đọc nhật ký kiểm toán', '—', '—', '—', '✓'],
      ].map(([cap, w, s, a, c]) => ({ id: cap!, cells: { cap: cap!, w: w!, s: s!, a: a!, c: c! } })),
    },
    {
      type: 'list',
      id: 'changes',
      title: 'Thay đổi đang chờ',
      empty: 'Không có thay đổi nào chờ duyệt.',
      actions: [
        addAction(ctx, 'roleChanges', {
          area: 'role',
          label: 'Gán vai trò',
          confirm: 'Thay đổi cần người duyệt khác.',
          fields: [
            { key: 'user', label: 'Người dùng', required: true },
            {
              key: 'role',
              label: 'Vai trò',
              type: 'select',
              options: ['Knowledge Reviewer', 'Legal Expert', 'Security Admin'],
              required: true,
            },
          ],
          defaults: { by: 'Bạn', state: 'Chờ duyệt' },
          toast: 'Đã gửi duyệt',
        }),
      ],
      items: ctx.db.list('roleChanges').map((r) => ({
        id: r.id,
        title: `Gán "${str(r, 'role')}" cho ${str(r, 'user')}`,
        sub: `Đề xuất bởi ${str(r, 'by')}`,
        chip: str(r, 'state'),
        chipTone: r.state === 'Đã duyệt' ? 'teal' : 'amber',
        icon: 'key',
        tone: 'blue',
        actions:
          r.state !== 'Chờ duyệt' || r.by === 'Bạn'
            ? []
            : [
                setAction(
                  ctx,
                  'roleChanges',
                  r.id,
                  { state: 'Đã duyệt' },
                  {
                    area: 'role',
                    label: 'Phê duyệt',
                    confirm: 'Bạn không phải người đề xuất nên được duyệt.',
                  },
                ),
                setAction(
                  ctx,
                  'roleChanges',
                  r.id,
                  { state: 'Trả lại' },
                  { area: 'role', label: 'Trả lại', variant: 'secondary' },
                ),
              ],
      })),
    },
    // The server has no second factor yet, so only the device samples claim one.
    {
      type: 'banner',
      sample: true,
      tone: 'blue',
      title: 'MFA chống phishing bắt buộc với chuyên viên và quản trị',
    },
  ],
};

export const hangDoi: Screen = {
  slug: 'hang-doi',
  title: 'Hàng đợi vận hành',
  group: 'Vận hành',
  icon: 'list',
  build: (ctx) => [
    {
      type: 'kpis',
      items: [
        { label: 'Việc chờ', value: String(waiting(ctx).length) },
        {
          label: 'Mức cao',
          value: String(waiting(ctx).filter((q) => q.level === 'Cao').length),
          tone: 'rose',
        },
        { label: 'Đã xử lý', value: String(ctx.db.list('opsQueue').length - waiting(ctx).length) },
      ],
    },
    {
      type: 'table',
      id: 'queue',
      title: 'Việc cần xử lý',
      filters: ['Tất cả', 'Chờ', 'Đang xử lý', 'Đã đóng'],
      columns: columns('name:Việc|kind:Loại|level:Mức độ|due:Hạn|owner:Người xử lý|state:Trạng thái', [
        'level',
        'state',
      ]),
      actions: [
        addAction(ctx, 'opsQueue', {
          area: 'ops',
          label: 'Thêm việc',
          fields: [
            { key: 'name', label: 'Việc', required: true },
            { key: 'kind', label: 'Loại', required: true },
            {
              key: 'level',
              label: 'Mức độ',
              type: 'select',
              options: ['Cao', 'Trung bình', 'Thấp'],
              required: true,
            },
            { key: 'due', label: 'Hạn', type: 'date', required: true },
          ],
          defaults: { owner: '', state: 'Chờ' },
        }),
      ],
      rows: ctx.db.list('opsQueue').map((q) => ({
        id: q.id,
        group: str(q, 'state'),
        cells: {
          name: str(q, 'name'),
          kind: str(q, 'kind'),
          level: str(q, 'level'),
          due: str(q, 'due'),
          owner: str(q, 'owner') || '—',
          state: str(q, 'state'),
        },
        actions:
          q.state === 'Đã đóng'
            ? []
            : [
                setAction(
                  ctx,
                  'opsQueue',
                  q.id,
                  { owner: 'Huy', state: 'Đang xử lý' },
                  { area: 'ops', label: 'Nhận việc', confirm: 'Việc sẽ gán cho bạn.' },
                ),
                setAction(
                  ctx,
                  'opsQueue',
                  q.id,
                  { state: 'Đã đóng' },
                  {
                    area: 'ops',
                    label: 'Đóng việc',
                    variant: 'secondary',
                    fields: [{ key: 'note', label: 'Ghi chú xử lý', required: true }],
                  },
                ),
              ],
      })),
    },
  ],
};
