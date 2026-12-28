import { monthTicks } from '../../chart.js';
import { currenciesOf, money } from '../../i18n/index.js';
import { addAction, fmt, num, str } from '../../context.js';
import { checkPay, hoursSummary } from '../../logic.js';
import type { Screen } from '../../screen.js';
import { link, setSetting, settings, currentPeriod, where } from '../shared.js';
import { shiftFields } from './shifts.js';

const TABS = ['trang-thai-he-thong', 'tong-quan', 'tong-quan-lao-dong', 'dieu-huong'];
const PHASES = ['Trước khi đi', 'Ký hợp đồng', 'Đang làm việc', 'Khi có vấn đề', 'Về nước'];

const mismatches = (ctx: Parameters<Screen['build']>[0]) =>
  checkPay(
    ctx.db.list('payslips')[0]!,
    ctx.db.get('contracts', 'contract')!,
    ctx.db.list('rules'),
    ctx.db.list('shifts'),
  ).filter((line) => line.status === 'Lệch' || line.status === 'Vượt mức').length;

export const tongQuan: Screen = {
  slug: 'tong-quan',
  title: 'Tổng quan hành trình',
  subtitle: 'Công việc, thu nhập và bằng chứng của bạn, gom trong một màn hình.',
  icon: 'home',
  tabs: TABS,
  actions: (ctx) => [
    {
      id: 'skip-todo',
      label: 'Bỏ qua việc này',
      confirm: 'Việc sẽ ẩn trong 7 ngày.',
      submitLabel: 'Bỏ qua',
      variant: 'secondary',
      run: () => ({ ...setSetting(ctx, 'todoSkipped', true), toast: 'Đã ẩn việc này' }),
    },
  ],
  build: (ctx) => {
    const period = currentPeriod(ctx, ctx.db.list('shifts'));
    const shifts = ctx.db.list('shifts').filter((s) => str(s, 'date').slice(3) === period);
    const hours = hoursSummary(shifts);
    const slip = ctx.db.list('payslips')[0];
    const contracted = num(ctx.db.get('contracts', 'contract'), 'base');
    // Without both documents there is nothing to compare, and "matches" would be a lie.
    const checked = Boolean(slip && contracted);
    const off = checked ? mismatches(ctx) : 0;
    const job = ctx.db.list('contexts').find((c) => c.state === 'Đang áp dụng');
    const paid = num(ctx.db.list('payslips')[0], 'base') ?? 0;
    const expenses = ctx.db.list('expenses');
    const sent = expenses
      .filter((e) => e.kind === 'Gửi tiền')
      .reduce((s, e) => s + (num(e, 'amount') ?? 0), 0);
    const living = expenses
      .filter((e) => e.kind !== 'Gửi tiền')
      .reduce((s, e) => s + (num(e, 'amount') ?? 0), 0);
    const debt = ctx.db.list('loans').reduce((s, l) => s + (num(l, 'monthly') ?? 0), 0);
    const phase = PHASES.indexOf(str(settings(ctx), 'phase'));
    return [
      {
        type: 'kpis',
        items: [
          {
            label: 'Giai đoạn hiện tại',
            value: str(settings(ctx), 'phase'),
            hint: job ? `${str(job, 'country')} · từ ${str(job, 'from')}` : 'chưa khai nơi làm việc',
            go: 'hanh-trinh-cua-toi',
          },
          {
            label: slip
              ? `Kiểm tra lương T${str(slip, 'period').replace('Tháng ', '').split('/')[0]}`
              : 'Kiểm tra lương',
            value: !checked ? 'Chưa đủ dữ liệu' : off ? `Lệch ${off} khoản` : 'Khớp',
            hint: !checked ? 'thêm hợp đồng và phiếu lương' : off ? 'cần xem' : 'không lệch',
            tone: off ? 'rose' : 'teal',
            go: 'kiem-tra-luong',
          },
          {
            label: 'Giờ làm tháng này',
            value: shifts.length ? `${fmt(hours.total)} giờ` : 'Chưa ghi nhận',
            hint: `đã ghi ${hours.days} ngày`,
            go: 'nhat-ky-gio-lam',
          },
          {
            label: 'Bằng chứng đã lưu',
            value: `${ctx.db.list('evidence').length} mục`,
            hint: where(ctx, 'chỉ trên máy bạn', 'đã niêm phong trên máy chủ'),
            go: 'kho-bang-chung',
          },
        ],
      },
      {
        type: 'chart',
        title: 'Giờ làm theo tuần · 4 tuần gần nhất',
        chart: 'bars',
        labels: ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4'],
        series: [
          {
            name: 'Thực tế',
            values: [1, 8, 15, 22].map((start) => {
              const week = shifts.filter((s) => {
                const day = Number(str(s, 'date').slice(0, 2));
                return day >= start && day < start + 7;
              });
              return week.length ? hoursSummary(week).total : null;
            }),
          },
          ...(contracted ? [{ name: 'Theo hợp đồng', values: [48, 48, 48, 48] }] : []),
        ],
      },
      {
        type: 'chart',
        title: 'Thu nhập đi về đâu',
        chart: 'donut',
        labels: ['Gửi về gia đình', 'Sinh hoạt', 'Trả nợ', 'Tiết kiệm'],
        series: [
          {
            name: currenciesOf(ctx.db).record,
            // With nothing spent recorded, calling the whole pay "saved" would be made up.
            values:
              sent + living + debt > 0
                ? [sent, living, debt, Math.max(0, paid - sent - living - debt)]
                : [null, null, null, null],
          },
        ],
      },
      { type: 'steps', title: 'Hành trình của bạn', steps: PHASES, current: phase < 0 ? 0 : phase },
      {
        type: 'list',
        sample: true,
        id: 'todo',
        title: 'Việc nên làm tuần này',
        empty: 'Không còn việc nào trong tuần này.',
        items: settings(ctx)?.todoSkipped
          ? []
          : [
              {
                id: 't1',
                title: 'Xem khoản lệch kỳ lương T11',
                sub: 'Có thể do làm thêm giờ chưa tính',
                icon: 'wallet',
                tone: 'amber',
                go: 'kiem-tra-luong',
              },
              {
                id: 't2',
                title: 'Thêm phụ lục hợp đồng số 1',
                sub: 'Giữ bản gốc để đối chiếu',
                icon: 'doc',
                tone: 'blue',
                go: 'ho-so-hop-dong',
              },
              {
                id: 't3',
                title: 'Ghi giờ ca đêm hôm qua',
                sub: 'Quên ghi 1 ngày',
                icon: 'clock',
                tone: 'teal',
                actions: [
                  addAction(ctx, 'shifts', {
                    area: 'log',
                    label: 'Ghi',
                    title: 'Ghi giờ làm hôm nay',
                    fields: shiftFields,
                  }),
                ],
              },
            ],
      },
      {
        type: 'banner',
        tone: 'blue',
        title: where(ctx, 'Mọi dữ liệu nhạy cảm ở lại trên máy bạn', 'Hồ sơ của bạn được lưu trên máy chủ'),
        text: 'Chỉ khi bạn chia sẻ thì chuyên viên mới thấy, và chỉ trong thời hạn bạn đặt.',
      },
    ];
  },
};

export const tongQuanLaoDong: Screen = {
  slug: 'tong-quan-lao-dong',
  title: 'Tổng quan người lao động',
  subtitle: 'Bức tranh nhanh về quyền lợi, giờ làm và các khoản cần kiểm tra.',
  tabs: TABS,
  build: (ctx) => {
    const slips = [...ctx.db.list('payslips')].reverse();
    const debt = ctx.db.list('loans').reduce((s, l) => s + (num(l, 'remaining') ?? 0), 0);
    const open = ctx.db.list('myCases').filter((c) => c.state !== 'Đã đóng').length;
    const housing = num(ctx.db.get('scenario', 'scenario'), 'housing');
    const last = slips.at(-1);
    const income = (num(last, 'base') ?? 0) + (num(last, 'otPay') ?? 0) + (num(last, 'meal') ?? 0);
    const spent = ctx.db.list('expenses').reduce((s, e) => s + (num(e, 'amount') ?? 0), 0);
    return [
      {
        type: 'kpis',
        items: [
          {
            label: last ? `Thu nhập ${str(last, 'period').replace('Tháng ', 'tháng ')}` : 'Thu nhập',
            value: last ? `Khoảng ${money(ctx, income)}` : 'Chưa đủ dữ liệu',
            hint: 'theo phiếu lương đã nhập',
          },
          {
            label: 'Còn lại sau chi phí',
            value: !last || housing === null ? 'Chưa đủ dữ liệu' : money(ctx, income - spent),
            hint: housing === null ? 'thiếu chi phí chỗ ở' : 'ước tính',
            go: 'mo-phong-thu-nhap',
          },
          {
            label: 'Nợ còn lại',
            value: ctx.db.list('loans').length ? money(ctx, debt) : 'Chưa ghi nhận',
            hint: 'tổng các khoản',
            go: 'no-va-gia-dinh',
          },
          { label: 'Ca hỗ trợ', value: `${open} đang mở`, hint: 'xem chi tiết', go: 'ca-ho-tro' },
        ],
      },
      {
        type: 'chart',
        title: 'Lương nhận theo kỳ',
        chart: 'line',
        // shortcut: only the last 6 months; add a range picker when older payslips need plotting.
        labels: monthTicks(new Date()),
        series: [
          {
            name: 'Đã nhận',
            // A month without a payslip stays empty: the axis is drawn, no figure is made up.
            values: monthTicks(new Date()).map((month) => {
              const paid = slips.filter((s) => str(s, 'period').replace('Tháng ', 'T') === month);
              return paid.length
                ? paid.reduce((total, s) => total + (num(s, 'base') ?? 0) + (num(s, 'otPay') ?? 0), 0)
                : null;
            }),
          },
        ],
      },
      {
        type: 'list',
        sample: true,
        id: 'attention',
        title: 'Cần chú ý',
        items: [
          {
            id: 'a1',
            title: 'Kỳ lương T11 lệch',
            sub: 'Làm thêm giờ',
            icon: 'wallet',
            tone: 'rose',
            go: 'kiem-tra-luong',
          },
          {
            id: 'a2',
            title: 'Quyền xem của chuyên viên còn 12 ngày',
            sub: 'Ca #214',
            icon: 'users',
            tone: 'amber',
            go: 'chia-se-gia-dinh',
          },
          {
            id: 'a3',
            title: 'Gói luật 2026.11 đã cập nhật',
            sub: 'Có tác động',
            icon: 'scale',
            tone: 'blue',
            go: 'luat-doi',
          },
        ],
      },
      {
        type: 'text',
        title: 'Lối tắt',
        lines: [],
        actions: [
          addAction(ctx, 'shifts', { area: 'log', label: 'Ghi giờ làm', fields: shiftFields }),
          link('Thêm chi phí', 'so-chi-phi'),
          link('Hỏi trợ lý', 'tro-ly'),
          link('Lưu bằng chứng', 'kho-bang-chung'),
        ],
      },
      {
        type: 'list',
        id: 'recent',
        title: 'Gần đây',
        items: ctx.db
          .list('activity')
          .slice(0, 5)
          .map((a) => ({ id: a.id, title: str(a, 'text'), meta: str(a, 'at'), icon: 'clock', tone: 'grey' })),
      },
    ];
  },
};

export const dieuHuong: Screen = {
  slug: 'dieu-huong',
  title: 'Điều hướng ứng dụng người lao động',
  subtitle: 'Chọn việc bạn muốn làm tiếp theo.',
  tabs: TABS,
  build: () => {
    const to = (title: string, go: string, icon: string) => ({
      id: go + title,
      title,
      go,
      icon,
      tone: 'blue' as const,
    });
    return [
      {
        type: 'banner',
        tone: 'blue',
        title: 'Ứng dụng di động dùng 4 tab và nút giữa',
        text: 'Tổng quan · Kiểm tra lương · nút + (thêm nhanh) · Bằng chứng · Tiện ích.',
      },
      {
        type: 'list',
        id: 'quick',
        title: 'Thêm nhanh',
        items: [
          to('Ghi giờ làm', 'nhat-ky-gio-lam', 'clock'),
          to('Thêm chi phí', 'so-chi-phi', 'wallet'),
          to('Thêm hợp đồng hoặc phiếu lương', 'ho-so-hop-dong', 'doc'),
          to('Lưu bằng chứng', 'kho-bang-chung', 'shield'),
          to('Hỏi trợ lý', 'tro-ly', 'chat'),
        ],
      },
      {
        type: 'list',
        id: 'more',
        title: 'Tiện ích',
        items: [
          to('La bàn pháp lý', 'la-ban-phap-ly', 'scale'),
          to('Dựng lại quyền lợi', 'dung-lai-quyen-loi', 'doc'),
          to('Nợ và gia đình', 'no-va-gia-dinh', 'users'),
          to('Chia sẻ gia đình', 'chia-se-gia-dinh', 'users'),
          to('Ra-đa lương', 'ra-da-tham-gia', 'radar'),
          to('Bảo mật', 'bao-mat', 'lock'),
          to('Cài đặt', 'cai-dat', 'gear'),
        ],
      },
      {
        type: 'banner',
        tone: 'grey',
        title: 'Khi ngoại tuyến',
        text: 'Dữ liệu trên máy vẫn mở được. Việc cần máy chủ được xếp hàng và có nhãn "Đang chờ".',
      },
    ];
  },
};

export const trangThai: Screen = {
  slug: 'trang-thai-he-thong',
  title: 'Trạng thái hệ thống và dữ liệu',
  menu: 'Trạng thái hệ thống',
  subtitle: 'Kiểm tra kết nối, dữ liệu trên máy và những việc cần xử lý.',
  group: 'Hành trình',
  icon: 'home',
  tabs: TABS,
  build: (ctx) => {
    const hours = hoursSummary(ctx.db.list('shifts'));
    const expired = ctx.db.list('grants').some((g) => g.state !== 'Đang hiệu lực');
    return [
      {
        type: 'banner',
        tone: 'teal',
        title: 'Đồng bộ',
        text: where(
          ctx,
          'Dữ liệu ở lại trên máy, không có gì phải gửi đi.',
          'Mỗi thay đổi được gửi lên máy chủ ngay khi bạn lưu.',
        ),
      },
      hours.days
        ? {
            type: 'text',
            title: 'Giờ làm',
            lines: [`Đã ghi ${hours.days} ngày, ${fmt(hours.total)} giờ.`],
            actions: [link('Xem nhật ký', 'nhat-ky-gio-lam')],
          }
        : {
            type: 'text',
            title: 'Chưa đủ dữ liệu',
            lines: ['Thêm giờ làm để xem kết quả.'],
            actions: [link('Thêm giờ làm', 'nhat-ky-gio-lam')],
          },
      {
        type: 'text',
        title: 'Quyền chia sẻ',
        lines: [
          expired
            ? 'Có quyền đã hết hạn hoặc bị thu hồi. Người nhận không còn thấy nội dung.'
            : 'Mọi quyền đã cấp đang còn hiệu lực.',
        ],
        actions: [link('Cấp quyền mới', 'chia-se-gia-dinh')],
      },
      {
        type: 'text',
        title: 'Chưa có gói luật',
        lines: [
          'Nơi làm chưa có gói luật được duyệt thì bạn vẫn xem được hướng dẫn chung và liên hệ chuyên gia.',
        ],
        actions: [link('Tìm kênh hỗ trợ', 'kenh-ho-tro')],
      },
      {
        type: 'text',
        title: 'Kết quả',
        lines: [
          settings(ctx)?.stale
            ? 'Bối cảnh việc làm vừa đổi. Tính lại để cập nhật.'
            : 'Kết quả đang khớp với bối cảnh việc làm hiện tại.',
        ],
        actions: [
          {
            id: 'recalc',
            label: 'Tính lại',
            confirm: 'Dùng bối cảnh việc làm hiện tại.',
            submitLabel: 'Tính lại',
            run: () => ({ ...setSetting(ctx, 'stale', false), toast: 'Đã tính lại' }),
          },
        ],
      },
    ];
  },
};
