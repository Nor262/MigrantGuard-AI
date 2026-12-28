import { log, removeAction, str, today, type Ctx } from '../../context.js';
import { hashSecret } from '../../auth.js';
import type { Action, Field, Values } from '../../model.js';
import type { Screen } from '../../screen.js';
import { columns, download, link, where, openFile } from '../shared.js';

const KINDS = ['Hợp đồng', 'Phiếu lương', 'Ảnh', 'Tin nhắn'];
const evidenceFields: Field[] = [
  { key: 'name', label: 'Tên', required: true },
  { key: 'kind', label: 'Loại', type: 'select', options: KINDS, required: true },
  { key: 'file', label: 'Ảnh, tệp hoặc ghi chú', type: 'file' },
];

export function saveEvidence(ctx: Ctx, values: Values): void {
  const stamp = ctx.now().getTime();
  ctx.db.insert('evidence', {
    name: String(values.name),
    kind: String(values.kind),
    date: today(ctx),
    hash: hashSecret('evidence', `${values.name}|${values.file ?? ''}|${stamp}`).slice(0, 8),
    state: 'Đã niêm phong',
  });
  log(ctx, 'evidence', `Lưu bằng chứng: ${String(values.name)}`);
}

export const khoBangChung: Screen = {
  slug: 'kho-bang-chung',
  title: 'Kho bằng chứng',
  group: 'Bằng chứng và riêng tư',
  icon: 'shield',
  tabs: ['dinh-chinh-bang-chung', 'kho-bang-chung'],
  build: (ctx) => [
    {
      type: 'table',
      id: 'evidence',
      title: `Bằng chứng đã lưu (${ctx.db.list('evidence').length})`,
      columns: columns('name:Tên|kind:Loại|date:Ngày|hash:Mã băm|state:Trạng thái', ['state']),
      filters: ['Tất cả', ...KINDS],
      actions: [
        {
          id: 'add-evidence',
          label: 'Thêm bằng chứng',
          fields: evidenceFields,
          submitLabel: 'Lưu',
          run: (v) => (saveEvidence(ctx, v), { toast: 'Đã niêm phong' }),
        },
        link('Chia sẻ có thời hạn', 'chia-se-gia-dinh'),
      ],
      rows: ctx.db.list('evidence').map((e) => ({
        id: e.id,
        group: str(e, 'kind'),
        cells: {
          name: str(e, 'name'),
          kind: str(e, 'kind'),
          date: str(e, 'date'),
          hash: str(e, 'hash'),
          state: str(e, 'state'),
        },
        actions: [
          ...openFile(e),
          download('Tải về', `${str(e, 'name')}.txt`, () => [
            str(e, 'name'),
            `Loại: ${str(e, 'kind')}`,
            `Ngày: ${str(e, 'date')}`,
            `Mã băm: ${str(e, 'hash')}`,
          ]),
          removeAction(ctx, 'evidence', e.id, {
            area: 'evidence',
            label: 'Xóa bằng chứng',
            confirm: 'Không thể khôi phục.',
          }),
        ],
      })),
    },
    {
      type: 'text',
      title: 'Chuỗi bằng chứng',
      lines: ['Mỗi mục có mã băm và thời gian lưu. Sửa đổi chỉ thêm bản mới, không ghi đè.'],
      actions: [link('Đính chính', 'dinh-chinh-bang-chung')],
    },
    {
      type: 'banner',
      tone: 'blue',
      title: where(ctx, 'Chỉ trên máy bạn', 'Được niêm phong trên máy chủ'),
      text: 'Bạn chọn từng mục khi cần gửi.',
    },
  ],
};

export const dinhChinh: Screen = {
  slug: 'dinh-chinh-bang-chung',
  title: 'Đính chính bằng chứng',
  tabs: ['dinh-chinh-bang-chung', 'kho-bang-chung'],
  build: (ctx) => [
    {
      type: 'banner',
      tone: 'blue',
      title: 'Bằng chứng gốc không bị sửa',
      text: 'Đính chính được thêm như một bản ghi mới, cả hai đều nằm trong chuỗi và xem được.',
    },
    {
      type: 'form',
      id: 'amend',
      title: 'Đính chính',
      fields: [
        {
          key: 'item',
          label: 'Bằng chứng gốc',
          type: 'select',
          options: ctx.db.list('evidence').map((e) => str(e, 'name')),
          required: true,
        },
        { key: 'field', label: 'Điều cần đính chính', required: true },
        { key: 'value', label: 'Giá trị đúng', required: true },
        { key: 'reason', label: 'Lý do', required: true },
        { key: 'file', label: 'Ảnh mới', type: 'file' },
      ],
      submit: {
        id: 'add-amendment',
        label: 'Thêm đính chính',
        run: (v) => {
          ctx.db.insert('amendments', { ...v, date: today(ctx) });
          const source = ctx.db.list('evidence').find((e) => e.name === v.item);
          if (source) ctx.db.update('evidence', source.id, { state: 'Có đính chính' });
          if (v.file) saveEvidence(ctx, { name: String(v.file), kind: 'Ảnh' });
          return { toast: 'Đã thêm đính chính' };
        },
      },
    },
    {
      type: 'list',
      id: 'chain',
      title: 'Chuỗi đính chính',
      empty: 'Chưa có đính chính.',
      items: ctx.db.list('amendments').map((a) => ({
        id: a.id,
        title: `${str(a, 'item')} · ${str(a, 'field')}: ${str(a, 'value')}`,
        sub: str(a, 'reason'),
        meta: str(a, 'date'),
        icon: 'doc',
        tone: 'amber',
        actions: [
          removeAction(ctx, 'amendments', a.id, {
            area: 'evidence',
            label: 'Hủy đính chính',
            confirm: 'Đính chính sẽ bị bỏ.',
            toast: 'Đã hủy',
          }),
        ],
      })),
    },
  ],
};

export const bangChungChuDong: Screen = {
  slug: 'bang-chung-chu-dong',
  title: 'Bằng chứng chủ động',
  tabs: ['dung-lai-quyen-loi', 'bang-chung-chu-dong'],
  build: (ctx) => {
    const skipped = String(ctx.db.get('settings', 'settings')?.skipped ?? '');
    const suggestions = [
      ['s1', 'Phiếu lương kỳ gần nhất', 'Còn thiếu để đối chiếu', 'Phiếu lương'],
      ['s2', 'Ảnh bảng chấm công tuần này', 'Giúp chứng minh giờ làm', 'Ảnh'],
      ['s3', 'Tin nhắn về giờ làm thêm', 'Nếu có', 'Tin nhắn'],
    ].filter(([id]) => !skipped.includes(id!));
    const quick = (label: string, kind: string): Action => ({
      id: `quick-${kind}-${label}`,
      label,
      fields: [
        { key: 'name', label: 'Tên', required: true },
        { key: 'file', label: 'Tệp', type: 'file' },
      ],
      submitLabel: 'Lưu',
      run: (v) => (saveEvidence(ctx, { ...v, kind }), { toast: 'Đã lưu vào kho' }),
    });
    return [
      {
        type: 'banner',
        tone: 'blue',
        title: 'Bạn chủ động lưu, hệ thống không tự ghi',
        text: 'Các gợi ý dưới đây chỉ nhắc, bạn quyết định có lưu hay không.',
      },
      {
        type: 'list',
        id: 'suggest',
        title: 'Nên lưu thêm',
        empty: 'Không còn gợi ý.',
        items: suggestions.map(([id, title, sub, kind]) => ({
          id: id!,
          title: title!,
          sub,
          icon: 'shield',
          tone: 'teal',
          actions: [
            { ...quick('Lưu', kind!), initial: { name: title! } },
            {
              id: `skip-${id}`,
              label: 'Bỏ qua',
              variant: 'secondary' as const,
              confirm: 'Gợi ý sẽ ẩn.',
              submitLabel: 'Bỏ qua',
              run: () => (
                ctx.db.update('settings', 'settings', { skipped: `${skipped} ${id}` }),
                { toast: 'Đã ẩn gợi ý' }
              ),
            },
          ],
        })),
      },
      {
        type: 'text',
        title: 'Lưu nhanh',
        lines: [],
        actions: [quick('Chụp ảnh', 'Ảnh'), quick('Ghi chú', 'Tin nhắn'), quick('Chọn tệp', 'Hợp đồng')],
      },
    ];
  },
};

export const dungLai: Screen = {
  slug: 'dung-lai-quyen-loi',
  title: 'Dựng lại quyền lợi',
  group: 'Quyền lợi và pháp lý',
  icon: 'doc',
  tabs: ['dung-lai-quyen-loi', 'bang-chung-chu-dong'],
  build: (ctx) => [
    {
      type: 'banner',
      tone: 'blue',
      title: 'Dựng lại từ chứng cứ bạn có',
      text: 'Hệ thống xếp các sự kiện theo thời gian và tính khoản có thể bị thiếu. Kết quả là phạm vi ước tính.',
    },
    {
      type: 'table',
      sample: true,
      id: 'owed',
      title: 'Khoản có thể được trả thêm (phạm vi)',
      columns: columns('item:Khoản|from:Từ|to:Đến|basis:Căn cứ'),
      actions: [link('Thêm chứng cứ', 'kho-bang-chung')],
      rows: [
        ['Làm thêm giờ chưa tính', '150', '190', 'OT_01 · 6 kỳ'],
        ['Khấu trừ chỗ ở vượt mức', '60', '90', 'KHAU_TRU_01'],
        ['Tiền nghỉ phép', 'Chưa đủ dữ liệu', '—', 'Thiếu số ngày phép'],
      ].map(([item, from, to, basis]) => ({
        id: item!,
        cells: { item: item!, from: from!, to: to!, basis: basis! },
      })),
    },
    {
      type: 'steps',
      sample: true,
      title: 'Chuỗi sự kiện',
      steps: ['Ký hợp đồng', 'Phụ lục 1', 'Kỳ lương T10', 'Kỳ lương T11'],
      current: 3,
    },
    {
      type: 'form',
      id: 'pack',
      title: 'Xuất hồ sơ kiểm chứng',
      fields: KINDS.map((kind) => ({ key: kind, label: `Kèm ${kind.toLowerCase()}`, type: 'bool' as const })),
      values: { 'Hợp đồng': true, 'Phiếu lương': true },
      note: 'Hồ sơ chỉ chứa mục bạn chọn.',
      submit: {
        id: 'build-pack',
        label: 'Tạo hồ sơ kiểm chứng',
        run: (v) => {
          const items = ctx.db.list('evidence').filter((e) => v[String(e.kind)] === true);
          if (!items.length) return { toast: 'Chọn ít nhất một loại có bằng chứng' };
          return {
            download: {
              name: 'ho-so-kiem-chung.txt',
              content: items
                .map((e) => `${str(e, 'name')} · ${str(e, 'date')} · ${str(e, 'hash')}`)
                .join('\n'),
            },
            toast: `Đã tạo hồ sơ gồm ${items.length} mục`,
          };
        },
      },
    },
  ],
};
