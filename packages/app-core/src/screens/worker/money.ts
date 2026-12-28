import { monthlyTotals, monthTicks } from '../../chart.js';
import { currenciesOf, money } from '../../i18n/index.js';
import { addAction, editAction, log, num, removeAction, str, today, type Ctx } from '../../context.js';
import { simulate } from '../../logic.js';
import type { Field } from '../../model.js';
import type { Screen } from '../../screen.js';
import { columns, link, where } from '../shared.js';

const KINDS = ['Chỗ ở', 'Sinh hoạt', 'Đi lại', 'Gửi tiền', 'Phí dịch vụ', 'Khác'];

const KIND_TONES = {
  'Chỗ ở': 'blue',
  'Sinh hoạt': 'teal',
  'Đi lại': 'amber',
  'Gửi tiền': 'violet',
  'Phí dịch vụ': 'rose',
  Khác: 'grey',
} as const;

const expenseFields: Field[] = [
  { key: 'name', label: 'Khoản', required: true },
  { key: 'amount', label: 'Số tiền', type: 'number', required: true },
  {
    key: 'kind',
    label: 'Loại',
    type: 'select',
    options: KINDS,
    required: true,
  },
  { key: 'date', label: 'Ngày', type: 'date', required: true },
];
const sum = (rows: ReturnType<Ctx['db']['list']>, key: string) =>
  rows.reduce((total, row) => total + (num(row, key) ?? 0), 0);

export const soChiPhi: Screen = {
  slug: 'so-chi-phi',
  title: 'Sổ chi phí',
  group: 'Tài chính',
  icon: 'wallet',
  build: (ctx) => {
    const expenses = ctx.db.list('expenses');
    const kinds = [...new Set(expenses.map((e) => str(e, 'kind')))];
    const months = monthTicks(ctx.now());
    const entries = (rows: typeof expenses) =>
      rows.map((e) => ({ date: str(e, 'date'), amount: num(e, 'amount') ?? 0 }));
    const monthly = monthlyTotals(entries(expenses), months);
    const sentMonthly = monthlyTotals(entries(expenses.filter((e) => e.kind === 'Gửi tiền')), months);
    const [before, now] = [monthly.at(-2) ?? null, monthly.at(-1) ?? null];
    const sent = expenses.filter((e) => e.kind === 'Gửi tiền');
    const recruit = ctx.db.list('loans').filter((l) => /tuyển dụng/i.test(str(l, 'name')));
    // A line needs two months of real figures.
    const trend = (values: (number | null)[]) => {
      const known = values.filter((v): v is number => v !== null);
      return known.length > 1 ? known : undefined;
    };
    const groups = kinds.length ? kinds : KINDS;
    return [
      {
        type: 'kpis',
        items: [
          {
            label: 'Chi tháng này',
            value: now === null ? 'Chưa ghi nhận' : money(ctx, now),
            hint: before === null ? `${expenses.length} khoản` : `so với ${money(ctx, before)} tháng trước`,
            trend: trend(monthly),
          },
          {
            label: 'Gửi về nhà',
            value: sent.length ? money(ctx, sum(sent, 'amount')) : 'Chưa ghi nhận',
            hint: where(ctx, 'phí chuyển 1,8%', 'theo sổ chi phí'),
            trend: trend(sentMonthly),
          },
          {
            label: 'Chi phí tuyển dụng',
            value: recruit.length ? money(ctx, sum(recruit, 'remaining')) : 'Chưa ghi nhận',
            hint: recruit.length ? 'còn phải trả' : 'thêm khoản nợ tuyển dụng',
            tone: 'amber',
            go: 'no-va-gia-dinh',
          },
        ],
      },
      {
        type: 'chart',
        title: 'Chi phí 6 tháng',
        unit: currenciesOf(ctx.db).record,
        chart: 'bars',
        labels: months.map((m) => `T${Number(m.slice(1, 3))}`),
        series: [{ name: 'Chi phí', values: monthly }],
      },
      {
        type: 'chart',
        title: 'Theo nhóm',
        unit: currenciesOf(ctx.db).record,
        chart: 'donut',
        // An empty ledger still shows its categories in the legend.
        labels: groups,
        series: [
          {
            name: currenciesOf(ctx.db).record,
            values: groups.map((k) =>
              sum(
                expenses.filter((e) => e.kind === k),
                'amount',
              ),
            ),
          },
        ],
      },
      {
        type: 'table',
        id: 'expenses',
        title: 'Khoản chi',
        columns: columns('date:Ngày|name:Khoản|kind:Loại|amount:Số tiền').map((c) =>
          c.key === 'kind' ? { ...c, chips: KIND_TONES } : c,
        ),
        filters: ['Tất cả', ...kinds],
        actions: [addAction(ctx, 'expenses', { area: 'cost', label: 'Thêm chi phí', fields: expenseFields })],
        rows: expenses.map((e) => ({
          id: e.id,
          group: str(e, 'kind'),
          cells: {
            date: str(e, 'date'),
            name: str(e, 'name'),
            kind: str(e, 'kind'),
            amount: money(ctx, num(e, 'amount') ?? 0),
          },
          actions: [
            editAction(ctx, 'expenses', e, { area: 'cost', title: 'Sửa khoản chi', fields: expenseFields }),
            removeAction(ctx, 'expenses', e.id, {
              area: 'cost',
              label: 'Xóa khoản chi',
              confirm: 'Khoản chi sẽ bị xóa.',
            }),
          ],
        })),
      },
    ];
  },
};

const loanFields: Field[] = [
  { key: 'name', label: 'Khoản', required: true },
  { key: 'remaining', label: 'Còn lại', type: 'number', required: true },
  { key: 'monthly', label: 'Trả mỗi tháng', type: 'number', required: true },
  { key: 'note', label: 'Ghi chú' },
];

export const noVaGiaDinh: Screen = {
  slug: 'no-va-gia-dinh',
  title: 'Nợ và gia đình',
  group: 'Tài chính',
  icon: 'users',
  build: (ctx) => [
    {
      type: 'list',
      id: 'loans',
      title: 'Khoản nợ',
      empty: 'Không có khoản nợ nào.',
      actions: [addAction(ctx, 'loans', { area: 'debt', label: 'Thêm khoản nợ', fields: loanFields })],
      items: ctx.db.list('loans').map((l) => ({
        id: l.id,
        title: str(l, 'name'),
        sub: `Còn ${money(ctx, num(l, 'remaining') ?? 0)} · trả ${money(ctx, num(l, 'monthly') ?? 0)}/tháng`,
        meta: str(l, 'note'),
        icon: 'wallet',
        tone: 'amber',
        actions: [
          editAction(ctx, 'loans', l, { area: 'debt', title: 'Sửa khoản nợ', fields: loanFields }),
          removeAction(ctx, 'loans', l.id, { area: 'debt', confirm: 'Xóa khoản nợ này?' }),
        ],
      })),
    },
    {
      type: 'form',
      id: 'remit',
      title: 'Kế hoạch gửi tiền',
      fields: [{ key: 'remit', label: 'Gửi về hằng tháng', type: 'number', required: true }],
      values: { remit: num(ctx.db.get('settings', 'settings'), 'remit') },
      note: 'Người thân chỉ thấy mục bạn cấp quyền xem.',
      submit: {
        id: 'save-remit',
        label: 'Lưu kế hoạch',
        run: (v) => (
          ctx.db.update('settings', 'settings', v),
          log(ctx, 'debt', 'Cập nhật kế hoạch gửi tiền'),
          { toast: 'Đã lưu' }
        ),
      },
      actions: [link('Cấp quyền cho người thân', 'chia-se-gia-dinh')],
    },
  ],
};

const simFields: Field[] = [
  { key: 'base', label: 'Lương cơ bản/tháng', type: 'number' },
  { key: 'otHours', label: 'Giờ làm thêm/tháng', type: 'number' },
  { key: 'hourly', label: 'Lương một giờ', type: 'number' },
  { key: 'housing', label: 'Chi phí chỗ ở', type: 'number' },
  { key: 'debt', label: 'Chi phí tuyển dụng còn nợ', type: 'number' },
  { key: 'remit', label: 'Gửi về nhà/tháng', type: 'number' },
];
const TABS = ['so-sanh-loi-de-nghi', 'mo-phong-thu-nhap'];

export const moPhong: Screen = {
  slug: 'mo-phong-thu-nhap',
  title: 'Mô phỏng thu nhập',
  group: 'Tài chính',
  icon: 'chart',
  tabs: TABS,
  actions: (ctx) => [
    {
      id: 'reset-sim',
      label: 'Đặt lại giả định',
      confirm: 'Xóa tất cả ô đã nhập.',
      variant: 'secondary',
      submitLabel: 'Đặt lại',
      run: () => (
        ctx.db.update('scenario', 'scenario', Object.fromEntries(simFields.map((f) => [f.key, null]))),
        { toast: 'Đã đặt lại' }
      ),
    },
  ],
  build: (ctx) => {
    const input = ctx.db.get('scenario', 'scenario')!;
    const values = Object.fromEntries(simFields.map((f) => [f.key, num(input, f.key)]));
    const result = simulate(values);
    const missing = simFields.filter((f) => values[f.key] === null).map((f) => f.label.toLowerCase());
    return [
      {
        type: 'form',
        id: 'assumptions',
        title: 'Giả định',
        fields: simFields,
        values,
        submit: {
          id: 'run-sim',
          label: 'Chạy mô phỏng',
          run: (v) => (
            ctx.db.update('scenario', 'scenario', v),
            log(ctx, 'sim', `Mô phỏng ${today(ctx)}`),
            { toast: 'Đã tính lại' }
          ),
        },
      },
      result
        ? {
            type: 'chart',
            title: 'Kết quả (12 tháng)',
            chart: 'bars',
            labels: result.map((r) => r.label),
            series: [{ name: 'Còn lại', values: result.map((r) => r.value) }],
          }
        : {
            type: 'banner',
            tone: 'grey',
            title: 'Chưa đủ dữ liệu',
            text: `Thiếu ${missing.join(', ')}. Chưa đủ dữ liệu không có nghĩa là 0.`,
          },
      { type: 'banner', tone: 'blue', title: 'Mô phỏng chỉ để tham khảo' },
    ];
  },
};

const offerFields: Field[] = [
  { key: 'name', label: 'Tên đề nghị', required: true },
  { key: 'country', label: 'Quốc gia', required: true },
  { key: 'base', label: 'Lương/tháng', type: 'number', required: true },
  { key: 'recruit', label: 'Chi phí tuyển dụng', type: 'number', hint: 'Để trống nếu chưa biết' },
  { key: 'housing', label: 'Chỗ ở', type: 'select', options: ['Công ty lo', 'Tự thuê'], required: true },
];

export const loiDeNghi: Screen = {
  slug: 'so-sanh-loi-de-nghi',
  title: 'So sánh lời đề nghị việc làm',
  tabs: TABS,
  build: (ctx) => [
    {
      type: 'table',
      id: 'offers',
      title: 'Lời đề nghị',
      columns: columns(
        'name:Đề nghị|country:Quốc gia|base:Lương/tháng|recruit:Phí tuyển dụng|housing:Chỗ ở|pack:Quyền theo gói luật',
      ),
      actions: [
        addAction(ctx, 'offers', {
          area: 'offer',
          label: 'Thêm lời đề nghị',
          fields: offerFields,
          defaults: { pack: 'Chưa có gói' },
        }),
      ],
      rows: ctx.db.list('offers').map((o) => ({
        id: o.id,
        cells: {
          name: str(o, 'name'),
          country: str(o, 'country'),
          base: money(ctx, num(o, 'base') ?? 0),
          recruit: num(o, 'recruit') === null ? 'Chưa biết' : money(ctx, num(o, 'recruit')!),
          housing: str(o, 'housing'),
          pack: str(o, 'pack'),
        },
        actions: [
          editAction(ctx, 'offers', o, { area: 'offer', title: 'Sửa lời đề nghị', fields: offerFields }),
          removeAction(ctx, 'offers', o.id, { area: 'offer', confirm: 'Xóa lời đề nghị này?' }),
        ],
      })),
    },
    {
      type: 'banner',
      tone: 'grey',
      title: 'Hệ thống không nói nơi nào an toàn hơn',
      text: 'Ô "Chưa biết" là thông tin còn thiếu, không phải bằng 0.',
    },
    {
      type: 'text',
      title: 'Việc cần làm trước khi quyết định',
      lines: ['Hỏi nhà tuyển dụng về chi phí tuyển dụng và người chịu phí.'],
      actions: [link('Mô phỏng thu nhập', 'mo-phong-thu-nhap')],
    },
  ],
};
