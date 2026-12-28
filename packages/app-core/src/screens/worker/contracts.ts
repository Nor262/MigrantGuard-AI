import { isServerAccount } from '../../auth.js';
import { money } from '../../i18n/index.js';
import { addAction, editAction, num, removeAction, str, today } from '../../context.js';
import type { Field } from '../../model.js';
import type { Screen } from '../../screen.js';
import { columns, link, openFile, setSetting, settings, where } from '../shared.js';

const TABS = ['so-sanh-hop-dong', 'ho-so-hop-dong'];
const documentFields: Field[] = [
  { key: 'name', label: 'Tên tài liệu', required: true },
  {
    key: 'kind',
    label: 'Loại',
    type: 'select',
    options: ['Hợp đồng', 'Phụ lục', 'Phiếu lương'],
    required: true,
  },
  { key: 'file', label: 'Ảnh hoặc tệp', type: 'file', hint: 'Tệp không được tải lên' },
];
const contractFields: Field[] = [
  { key: 'base', label: 'Lương cơ bản/tháng', type: 'number', required: true },
  { key: 'hourly', label: 'Lương một giờ', type: 'number', required: true },
  { key: 'otText', label: 'Làm thêm giờ', required: true },
  { key: 'housing', label: 'Khấu trừ chỗ ở', required: true },
  { key: 'months', label: 'Thời hạn (tháng)', type: 'number', required: true },
  { key: 'file', label: 'Ảnh hợp đồng', type: 'file' },
];

export const hoSoHopDong: Screen = {
  slug: 'ho-so-hop-dong',
  title: 'Hồ sơ hợp đồng',
  group: 'Hành trình',
  icon: 'doc',
  tabs: TABS,
  build: (ctx) => {
    const contract = ctx.db.get('contracts', 'contract')!;
    return [
      {
        type: 'list',
        id: 'documents',
        title: 'Hợp đồng và phụ lục',
        search: true,
        empty: 'Chưa có tài liệu nào. Thêm hợp đồng để đối chiếu.',
        actions: [
          addAction(ctx, 'documents', {
            area: 'contract',
            label: 'Thêm tài liệu',
            fields: documentFields,
            defaults: { date: today(ctx), state: 'Cần xác nhận số liệu' },
          }),
        ],
        items: ctx.db.list('documents').map((d) => ({
          id: d.id,
          title: str(d, 'name'),
          sub: `${str(d, 'kind')} · ${str(d, 'date')}`,
          icon: 'doc',
          tone: d.state === 'Đã đọc' ? 'teal' : 'amber',
          chip: str(d, 'state'),
          chipTone: d.state === 'Đã đọc' ? 'teal' : 'amber',
          actions: [
            ...openFile(d),
            editAction(ctx, 'documents', d, {
              area: 'contract',
              title: 'Sửa tài liệu',
              fields: documentFields.slice(0, 2),
            }),
            removeAction(ctx, 'documents', d.id, {
              area: 'contract',
              label: 'Xóa tài liệu',
              confirm: 'Tài liệu và bằng chứng liên kết sẽ bị xóa khỏi máy.',
            }),
          ],
        })),
      },
      {
        type: 'table',
        id: 'terms',
        title: 'Thông tin đã trích từ hợp đồng',
        note: 'Mọi giá trị dẫn về trang gốc. Bạn sửa được trước khi dùng.',
        columns: columns('name:Điều khoản|value:Giá trị|page:Trang gốc'),
        actions: [
          editAction(ctx, 'contracts', contract, {
            area: 'contract',
            title: 'Sửa giá trị đã trích',
            fields: contractFields,
          }),
        ],
        rows: [
          ['Lương cơ bản/tháng', money(ctx, num(contract, 'base') ?? 0), 'Trang 1'],
          ['Làm thêm giờ', str(contract, 'otText'), 'Trang 2'],
          ['Khấu trừ chỗ ở', str(contract, 'housing'), 'Trang 3'],
          ['Thời hạn', `${str(contract, 'months')} tháng`, 'Trang 1'],
        ].map(([name, value, page]) => ({
          id: name!,
          // Only the device samples know which page a value came from.
          cells: { name: name!, value: value!, page: where(ctx, page!, '—') },
        })),
      },
      {
        type: 'banner',
        sample: true,
        tone: 'amber',
        title: 'Có 2 điều khoản nên hỏi lại',
        text: 'Làm thêm giờ ghi "theo thỏa thuận" và mức khấu trừ chỗ ở tăng ở phụ lục.',
        actions: [link('Xem so sánh', 'so-sanh-hop-dong')],
      },
    ];
  },
};

export const soSanhHopDong: Screen = {
  slug: 'so-sanh-hop-dong',
  title: 'Hồ sơ hợp đồng · So sánh',
  tabs: TABS,
  actions: (ctx) =>
    isServerAccount(ctx.db)
      ? []
      : [
          {
            id: 'adverse',
            label: 'Điều khoản bất lợi',
            title: 'Điều khoản bất lợi',
            confirm: 'Làm thêm giờ: phụ lục bỏ hệ số, ghi "theo thỏa thuận". Nên hỏi lại trước khi ký.',
            submitLabel: 'Hỏi chuyên viên',
            variant: 'secondary',
            run: () => ({ go: 'ca-ho-tro' }),
          },
        ],
  build: (ctx) => {
    const names = ctx.db
      .list('documents')
      .filter((d) => d.kind !== 'Phiếu lương')
      .map((d) => str(d, 'name'));
    const chosen = settings(ctx)?.compareWith
      ? str(settings(ctx), 'compareWith')
      : where(ctx, 'Phụ lục 1', names[0] ?? '');
    return [
      {
        type: 'form',
        id: 'compare',
        title: 'Chọn phiên bản để so sánh',
        fields: [
          { key: 'compareWith', label: 'Bản so sánh', type: 'select', options: names, required: true },
        ],
        values: { compareWith: chosen },
        submit: {
          id: 'do-compare',
          label: 'So sánh',
          run: (v) => ({
            ...setSetting(ctx, 'compareWith', String(v.compareWith)),
            toast: 'Đã đổi bản so sánh',
          }),
        },
      },
      // Nothing compares two real documents yet, so a real account is told so.
      ...(isServerAccount(ctx.db)
        ? [
            {
              type: 'banner' as const,
              tone: 'grey' as const,
              title: 'Chưa so sánh tự động được',
              text: 'Hãy đọc hai bản và hỏi chuyên viên về điều khoản khác nhau.',
              actions: [link('Hỏi chuyên viên', 'ca-ho-tro', 'primary')],
            },
          ]
        : []),
      {
        type: 'table',
        sample: true,
        id: 'diff',
        title: `Hợp đồng gốc và ${chosen}`,
        columns: columns('term:Điều khoản|a:Bản gốc|b:Bản so sánh|change:Thay đổi', ['change']),
        rows: [
          ['Lương cơ bản', 'Ghi rõ theo tháng', 'Giữ nguyên', 'Không đổi'],
          ['Làm thêm giờ', 'Hệ số theo hợp đồng', 'Bỏ hệ số, ghi "theo thỏa thuận"', 'Bất lợi'],
          ['Khấu trừ chỗ ở', 'Có, mức cố định', 'Tăng mức khấu trừ', 'Cần hỏi lại'],
          ['Nghỉ phép', 'Chưa ghi', 'Thêm 12 ngày/năm', 'Có lợi'],
        ].map(([term, a, b, change]) => ({
          id: term!,
          cells: { term: term!, a: a!, b: b!, change: change! },
        })),
      },
      {
        type: 'form',
        id: 'before-sign',
        title: 'Trước khi ký',
        fields: [{ key: 'file', label: 'Bản hợp đồng chưa ký', type: 'file', required: true }],
        note: where(
          ctx,
          'Hợp đồng chỉ xử lý trên máy bạn.',
          'Bản web tải tệp lên máy chủ, chỉ bạn xem được.',
        ),
        submit: {
          id: 'add-draft',
          label: 'Thêm bản chưa ký',
          run: (v) => {
            ctx.db.insert('documents', {
              name: String(v.file),
              kind: 'Hợp đồng',
              date: today(ctx),
              state: 'Cần xác nhận số liệu',
            });
            return { toast: 'Đã thêm, xem trong danh sách tài liệu' };
          },
        },
      },
      {
        type: 'banner',
        tone: 'grey',
        title: 'So sánh theo quy tắc mẫu, không phải kết luận pháp lý',
        text: 'Mỗi dòng dẫn tới trang/dòng trong bản gốc và phiên bản quy tắc đã dùng.',
      },
    ];
  },
};
