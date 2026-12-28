import { where } from '../shared.js';
import { isServerAccount } from '../../auth.js';
import { addAction, editAction, log, num, removeAction, str, today } from '../../context.js';
import type { Field } from '../../model.js';
import type { Screen } from '../../screen.js';
import { columns, download, link, markAllRead, notificationItems } from '../shared.js';
import { signalTable } from '../worker/sharing.js';
import { activeCase, expiring, openCases, select } from './common.js';

export const xacMinh: Screen = {
  slug: 'xac-minh-tu-cach',
  title: 'Xác minh tư cách chuyên viên',
  menu: 'Xác minh tư cách',
  group: 'Tổ chức',
  icon: 'shield',
  build: (ctx) => {
    const v = ctx.db.get('verification', 'verification')!;
    const sent = v.state === 'Chờ xác minh';
    const fields: Field[] = [
      {
        key: 'org',
        label: 'Tổ chức',
        type: 'select',
        options: ['Tổ chức hỗ trợ lao động A', 'Hội cộng đồng B', 'Văn phòng luật C'],
        required: true,
      },
      {
        key: 'group',
        label: 'Nhóm quyền',
        type: 'select',
        options: ['Chuyên viên hỗ trợ', 'Case Manager', 'Legal Expert'],
        required: true,
      },
      { key: 'file', label: 'Chứng nhận', type: 'file' },
      { key: 'expires', label: 'Hết hạn chứng nhận', type: 'date', required: true },
    ];
    return [
      {
        type: 'steps',
        title: 'Hồ sơ xác minh',
        steps: ['Chọn tổ chức', 'Tải chứng nhận', 'Nhóm quyền đề nghị', 'Chờ xác minh'],
        current: sent ? 3 : 2,
      },
      {
        type: 'form',
        id: 'verify',
        title: 'Nhóm quyền đề nghị',
        fields,
        values: v,
        submit: {
          id: 'send-verify',
          label: 'Gửi hồ sơ',
          confirm: 'Quản trị viên sẽ xem hồ sơ và quyết định nhóm quyền.',
          run: (values) => {
            ctx.db.update('verification', 'verification', {
              ...values,
              file: values.file || v.file!,
              state: 'Chờ xác minh',
            });
            const mine = ctx.db.list('applicants').find((a) => a.name === 'Trần Minh Khoa');
            if (mine)
              ctx.db.update('applicants', mine.id, {
                org: values.org!,
                group: values.group!,
                state: 'Chờ xác minh',
              });
            return { toast: 'Đã gửi hồ sơ' };
          },
        },
      },
      {
        type: 'banner',
        tone: sent ? 'amber' : 'blue',
        title: `Trạng thái: ${str(v, 'state')}`,
        text: 'Quyền chuyên viên không tự đăng ký. Sau khi được duyệt bạn mới thấy hàng đợi ca.',
      },
    ];
  },
};

export const yKien: Screen = {
  slug: 'y-kien-phap-ly',
  title: 'Ý kiến chuyên gia pháp lý',
  menu: 'Ý kiến pháp lý',
  group: 'Xử lý ca',
  icon: 'scale',
  build: (ctx) => {
    const current = activeCase(ctx);
    const code = str(current, 'code');
    return [
      {
        type: 'list',
        id: 'waiting',
        title: 'Ca chờ ý kiến',
        items: openCases(ctx).map((c) => ({
          id: c.id,
          title: `${str(c, 'code')} · ${str(c, 'topic')}`,
          sub: str(c, 'question'),
          icon: 'scale',
          tone: c.code === code ? 'blue' : 'grey',
          actions: [select(ctx, str(c, 'code'))],
        })),
      },
      {
        type: 'text',
        title: `Ca ${code} · Câu hỏi của chuyên viên`,
        lines: [
          str(current, 'question'),
          `Gói trong phạm vi quyền: ${str(current, 'grantedItems') || 'đã hết'} · còn ${str(current, 'days')} ngày`,
        ],
      },
      {
        type: 'form',
        id: 'opinion',
        title: 'Ý kiến',
        fields: [
          { key: 'text', label: 'Ý kiến', type: 'textarea', required: true },
          { key: 'source', label: 'Nguồn dẫn', required: true },
        ],
        submit: {
          id: 'send-opinion',
          label: 'Gửi ý kiến',
          run: (v) => (
            ctx.db.insert('opinions', {
              code,
              text: `${String(v.text)} (${String(v.source)})`,
              state: 'Đã gửi',
            }),
            log(ctx, 'case', `Ý kiến ca ${code}`),
            { toast: 'Đã gửi ý kiến' }
          ),
        },
        actions: [
          {
            id: 'return',
            label: 'Trả lại chuyên viên',
            variant: 'secondary',
            confirm: 'Ghi rõ cần bổ sung gì.',
            fields: [{ key: 'reason', label: 'Lý do', required: true }],
            submitLabel: 'Trả lại',
            run: (v) => (
              ctx.db.insert('opinions', { code, text: `Cần bổ sung: ${String(v.reason)}`, state: 'Trả lại' }),
              { toast: 'Đã trả lại' }
            ),
          },
        ],
      },
      {
        type: 'list',
        id: 'opinions',
        title: 'Ý kiến đã gửi',
        empty: 'Chưa có ý kiến.',
        items: ctx.db.list('opinions').map((o) => ({
          id: o.id,
          title: `${str(o, 'code')}: ${str(o, 'text')}`,
          chip: str(o, 'state'),
          chipTone: 'blue',
          icon: 'doc',
          tone: 'grey',
        })),
      },
    ];
  },
};

export const raDa: Screen = {
  slug: 'ra-da-luong',
  title: 'Ra-đa lương (chỉ xem)',
  group: 'Tổ chức',
  icon: 'radar',
  build: (ctx) => [
    {
      type: 'banner',
      tone: 'blue',
      title: 'Chỉ có tín hiệu tổng hợp',
      text: 'Nhóm dưới ngưỡng người tối thiểu không được hiển thị. Không có dữ liệu của từng người.',
    },
    signalTable(ctx),
    {
      type: 'text',
      title: 'Cách đọc',
      lines: [
        'Tín hiệu giúp bạn biết nơi nên chú ý khi tư vấn, không dùng để kết luận về một bên sử dụng lao động cụ thể.',
        `${where(ctx, 'radar-policy 2026.11 · ', '')}ngưỡng k = ${str(ctx.db.get('radarPolicy', 'radarPolicy'), 'k')}`,
      ],
    },
  ],
};

const memberFields: Field[] = [
  { key: 'name', label: 'Tên', required: true },
  { key: 'email', label: 'Email công việc', type: 'email', required: true },
  {
    key: 'group',
    label: 'Nhóm quyền',
    type: 'select',
    options: ['Chuyên viên', 'Case Manager', 'Legal Expert'],
    required: true,
  },
];

export const quanLyNhom: Screen = {
  slug: 'quan-ly-nhom',
  title: 'Quản lý nhóm',
  group: 'Tổ chức',
  icon: 'users',
  build: (ctx) => {
    const open = openCases(ctx);
    return [
      {
        type: 'kpis',
        items: [
          {
            label: 'Ca đang mở',
            value: String(open.length),
            hint: `${open.filter((c) => !c.owner).length} chưa phân công`,
            go: 'phan-cong',
          },
          { sample: true, label: 'Thời gian phản hồi', value: '1,8 ngày', hint: 'trung bình tuần này' },
          {
            label: 'Sắp hết quyền đọc',
            value: String(expiring(ctx).length),
            hint: 'trong 3 ngày',
            tone: 'rose',
          },
        ],
      },
      {
        type: 'table',
        id: 'members',
        title: 'Thành viên và tải công việc',
        columns: columns('name:Thành viên|email:Email|group:Nhóm quyền|open:Ca mở'),
        actions: [
          addAction(ctx, 'members', {
            area: 'team',
            label: 'Thêm thành viên',
            fields: memberFields,
            defaults: { open: 0 },
            toast: 'Đã thêm vào danh sách, chưa gửi thư mời',
          }),
          download(
            'Xuất báo cáo tuần',
            'bao-cao-tuan.csv',
            () => [
              'Thành viên,Ca mở',
              ...ctx.db.list('members').map((m) => `${str(m, 'name')},${str(m, 'open')}`),
            ],
            'Số liệu đã che, không có nội dung hồ sơ.',
          ),
        ],
        rows: ctx.db.list('members').map((m) => ({
          id: m.id,
          cells: {
            name: str(m, 'name'),
            email: str(m, 'email'),
            group: str(m, 'group'),
            open: String(num(m, 'open') ?? 0),
          },
          actions: [
            editAction(ctx, 'members', m, { area: 'team', title: 'Sửa thành viên', fields: memberFields }),
            removeAction(ctx, 'members', m.id, {
              area: 'team',
              label: 'Gỡ',
              confirm: 'Thành viên mất quyền truy cập.',
            }),
          ],
        })),
      },
    ];
  },
};

export const thongBaoCv: Screen = {
  slug: 'thong-bao',
  title: 'Thông báo',
  group: 'Tổ chức',
  icon: 'bell',
  actions: (ctx) => [markAllRead(ctx, 'specialist')],
  build: (ctx) => [
    {
      type: 'list',
      id: 'notifications',
      title: 'Mới nhất',
      search: true,
      filters: ['Tất cả', 'Ca mới', 'Quyền đọc', 'Cần bổ sung'],
      items: notificationItems(ctx, 'specialist'),
    },
  ],
};

export const raSoat: Screen = {
  slug: 'ra-soat-lich',
  title: 'Rà soát lịch và phản ví dụ',
  menu: 'Rà soát lịch',
  group: 'Xử lý ca',
  icon: 'clock',
  build: (ctx) => {
    const current = activeCase(ctx);
    const code = str(current, 'code');
    return [
      {
        type: 'table',
        sample: true,
        id: 'schedule',
        title: `Lịch làm việc đã cấp quyền · Ca ${code}`,
        columns: columns('date:Ngày|hours:Ghi|rule:Quy tắc|check:Kiểm tra', ['check']),
        rows: [
          ['10/11', '8,5 giờ', 'Ngày làm', 'Khớp'],
          ['11/11', '10 giờ', 'Làm thêm 2 giờ', 'Khớp'],
          ['12/11', '10,5 giờ · ca đêm', 'Phụ cấp đêm', 'Cần xem'],
          ['18/11', '12 giờ', 'Giới hạn ngày', 'Vượt mức'],
        ].map(([date, hours, rule, check]) => ({
          id: date!,
          cells: { date: date!, hours: hours!, rule: rule!, check: check! },
        })),
      },
      {
        type: 'text',
        title: 'Phản ví dụ',
        lines: [
          ...(isServerAccount(ctx.db)
            ? []
            : ['Trường hợp ngoại lệ có thể làm quy tắc không áp dụng: ca đêm đã có thỏa thuận riêng.']),
          ...ctx.db
            .list('notes')
            .filter((n) => n.code === code)
            .map((n) => str(n, 'text')),
        ],
        actions: [
          {
            id: 'counter',
            label: 'Thêm vào kho phản ví dụ',
            confirm: 'Cần người duyệt.',
            fields: [{ key: 'text', label: 'Mô tả', type: 'textarea', required: true }],
            submitLabel: 'Gửi duyệt',
            run: (v) => (
              ctx.db.insert('notes', { code, text: `Phản ví dụ: ${String(v.text)}`, at: today(ctx) }),
              { toast: 'Đã gửi duyệt' }
            ),
          },
          {
            id: 'conclude',
            label: 'Ghi kết luận rà soát',
            variant: 'secondary',
            fields: [{ key: 'text', label: 'Kết luận', type: 'textarea', required: true }],
            submitLabel: 'Lưu',
            run: (v) => (
              ctx.db.insert('notes', { code, text: `Kết luận: ${String(v.text)}`, at: today(ctx) }),
              { toast: 'Đã lưu kết luận' }
            ),
          },
          link('Mở hồ sơ', 'ho-so-kiem-chung'),
        ],
      },
      {
        type: 'banner',
        tone: 'blue',
        title: 'Hệ thống chỉ gợi ý để chuyên viên rà soát',
        text: 'Quyết định cuối là của chuyên viên.',
      },
    ];
  },
};
