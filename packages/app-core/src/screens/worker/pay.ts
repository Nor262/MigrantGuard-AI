import { money } from '../../i18n/index.js';
import { addAction, fmt, num, str, type Ctx } from '../../context.js';
import { checkPay } from '../../logic.js';
import type { Field } from '../../model.js';
import type { Screen } from '../../screen.js';
import { columns, download, link, openFile, setSetting, settings } from '../shared.js';

const payslipFields: Field[] = [
  { key: 'period', label: 'Kỳ lương', type: 'period', required: true },
  { key: 'base', label: 'Lương cơ bản', type: 'number', required: true },
  { key: 'otHours', label: 'Số giờ làm thêm', type: 'number' },
  { key: 'otPay', label: 'Tiền làm thêm', type: 'number' },
  { key: 'housing', label: 'Khấu trừ chỗ ở', type: 'number' },
  { key: 'meal', label: 'Phụ cấp ăn', type: 'number' },
  { key: 'net', label: 'Thực lĩnh ghi trên phiếu', type: 'number' },
  { key: 'received', label: 'Số tiền thực nhận', type: 'number' },
  { key: 'file', label: 'Ảnh hoặc PDF phiếu lương', type: 'file' },
];

const current = (ctx: Ctx) => {
  const periods = ctx.db.list('payslips');
  // A new account has no payslip yet: every line then reads as not enough data.
  return periods.find((p) => p.period === settings(ctx)?.payPeriod) ?? periods[0] ?? { id: '' };
};

const lines = (ctx: Ctx) =>
  checkPay(current(ctx), ctx.db.get('contracts', 'contract')!, ctx.db.list('rules'), ctx.db.list('shifts'));
const show = (ctx: Ctx, value: number | null, unit?: 'hours') =>
  value === null ? 'Chưa đủ dữ liệu' : unit ? `${fmt(value)} giờ` : money(ctx, value);

/** A question for HR built from the lines that do not match; the worker decides whether to send it. */
const letter = (ctx: Ctx) => {
  const off = lines(ctx).filter((l) => l.status === 'Lệch' || l.status === 'Vượt mức');
  const period = str(current(ctx), 'period');
  const list = off.map((l) => `- ${l.item}: ${show(ctx, l.expected, l.unit)} / ${show(ctx, l.paid, l.unit)}`);
  return [
    'Kính gửi Bộ phận Nhân sự,',
    `Tôi xin hỏi rõ thêm về bảng lương kỳ ${period}. Các khoản dưới đây (theo tính toán / trên thực tế) đang khác nhau:`,
    ...list,
    'Mong bộ phận giải thích giúp cách tính. Xin cảm ơn.',
    '',
    'Dear HR Department,',
    'Could you please explain how my pay for this period was calculated? These items differ (my calculation / actual):',
    ...list,
    'Thank you.',
  ];
};

export const kiemTraLuong: Screen = {
  slug: 'kiem-tra-luong',
  title: 'Kiểm tra lương',
  group: 'Hành trình',
  icon: 'wallet',
  actions: (ctx) => [
    addAction(ctx, 'payslips', {
      area: 'pay',
      label: 'Thêm phiếu lương',
      fields: payslipFields,
      variant: 'primary',
    }),
    download(
      'Xuất bản tóm tắt',
      'tom-tat-ky-luong.txt',
      () => [
        `Đối chiếu ${str(current(ctx), 'period')}`,
        ...lines(ctx).map(
          (l) =>
            `${l.item}: phải trả ${show(ctx, l.expected, l.unit)}, thực nhận ${show(ctx, l.paid, l.unit)} (${l.status})`,
        ),
      ],
      'Bản tóm tắt dùng để hỏi chuyên viên.',
    ),
    download('Soạn thư hỏi nhân sự', 'thu-hoi-nhan-su.txt', () => letter(ctx), 'Đọc lại trước khi gửi.'),
    ...openFile(current(ctx)),
  ],
  build: (ctx) => {
    const result = lines(ctx);
    const period = current(ctx);
    const off = result.filter((l) => l.status === 'Lệch' || l.status === 'Vượt mức');
    // "Matches" may only be claimed when something was actually compared.
    const compared = result.some((l) => l.status !== 'Chưa đủ dữ liệu');
    return [
      {
        type: 'form',
        id: 'period',
        title: 'Kỳ đang xem',
        fields: [
          {
            key: 'payPeriod',
            label: 'Kỳ lương',
            type: 'select',
            options: ctx.db.list('payslips').map((p) => str(p, 'period')),
            required: true,
          },
        ],
        values: { payPeriod: str(period, 'period') },
        submit: {
          id: 'pick-period',
          label: 'Xem kỳ này',
          run: (values) => ({
            ...setSetting(ctx, 'payPeriod', String(values.payPeriod)),
            toast: 'Đã đổi kỳ',
          }),
        },
      },
      {
        type: 'chart',
        title: off.length
          ? `Đã nhận và đáng nhận · Lệch ${off.length} khoản`
          : result.slice(0, 3).some((l) => l.status !== 'Chưa đủ dữ liệu')
            ? 'Đã nhận và đáng nhận · Khớp'
            : 'Đã nhận và đáng nhận · Chưa đủ dữ liệu',
        chart: 'bars',
        labels: result.slice(0, 3).map((l) => l.item),
        series: [
          { name: 'Đã nhận', values: result.slice(0, 3).map((l) => l.paid) },
          { name: 'Đáng nhận', values: result.slice(0, 3).map((l) => l.expected) },
        ],
      },
      {
        type: 'table',
        id: 'check',
        title: `Đối chiếu ${str(period, 'period')}`,
        columns: columns('item:Khoản|expected:Phải trả theo quy tắc|paid:Thực nhận|status:Kết quả', [
          'status',
        ]),
        rows: result.map((l) => ({
          id: l.item,
          cells: {
            item: l.item,
            expected:
              l.item === 'Khấu trừ chỗ ở' && l.expected !== null
                ? `Tối đa ${money(ctx, l.expected)}`
                : show(ctx, l.expected, l.unit),
            paid: show(ctx, l.paid, l.unit),
            status: l.status,
          },
          actions:
            l.status === 'Lệch' || l.status === 'Vượt mức'
              ? [
                  {
                    id: `detail-${l.item}`,
                    label: 'Chi tiết',
                    title: 'Chi tiết khoản lệch',
                    confirm: `${l.item}: phải trả ${show(ctx, l.expected, l.unit)}, thực nhận ${show(ctx, l.paid, l.unit)}.`,
                    submitLabel: 'Hỏi chuyên viên',
                    variant: 'secondary',
                    run: () => ({ go: 'ca-ho-tro' }),
                  },
                ]
              : [],
        })),
      },
      {
        type: 'text',
        title: 'Vì sao lệch',
        lines: off.length
          ? off.map(
              (l) =>
                `${l.item}: chênh ${show(ctx, Math.abs((l.expected ?? 0) - (l.paid ?? 0)), l.unit)} so với mức tính được.`,
            )
          : compared
            ? ['Không có khoản nào lệch ở kỳ này.']
            : ['Chưa đối chiếu được: hãy nhập số liệu hợp đồng và phiếu lương.'],
        actions: [
          link('Xem giờ làm', 'nhat-ky-gio-lam'),
          link('Gửi cho chuyên viên', 'ca-ho-tro', 'primary'),
        ],
      },
      {
        type: 'table',
        id: 'slips',
        title: 'Phiếu lương đã nhập',
        columns: columns('period:Kỳ|base:Lương cơ bản|otPay:Làm thêm|housing:Khấu trừ'),
        rows: ctx.db.list('payslips').map((p) => ({
          id: p.id,
          cells: {
            period: str(p, 'period'),
            base: show(ctx, num(p, 'base')),
            otPay: show(ctx, num(p, 'otPay')),
            housing: show(ctx, num(p, 'housing')),
          },
        })),
      },
      {
        type: 'banner',
        tone: 'blue',
        title: 'Đây là đối chiếu theo quy tắc, không phải kết luận pháp lý',
        text: 'Bạn có thể gửi cho chuyên viên để được tư vấn.',
      },
    ];
  },
};
