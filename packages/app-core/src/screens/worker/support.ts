import { log, str, today, type Ctx } from '../../context.js';
import type { Field, Item } from '../../model.js';
import type { Screen } from '../../screen.js';
import { link, where } from '../shared.js';

const TABS = ['ca-ho-tro', 'an-toan'];
const caseFields: Field[] = [
  {
    key: 'topic',
    label: 'Chủ đề',
    type: 'select',
    options: ['Tiền lương', 'Khấu trừ chỗ ở', 'Hợp đồng', 'Giờ làm thêm'],
    required: true,
  },
  { key: 'question', label: 'Mô tả', type: 'textarea', required: true },
  { key: 'consent', label: 'Tôi đã xem trước và đồng ý chia sẻ mô tả này', type: 'bool', required: true },
];

/** A new request appears both in the worker's list and in the specialist queue. */
export function openCase(ctx: Ctx, topic: string, question: string): string {
  const code = `#${Math.max(0, ...ctx.db.list('cases').map((c) => Number(str(c, 'code').slice(1)))) + 1}`;
  ctx.db.insert('myCases', { code, topic, state: 'Đang xử lý', note: 'Đã gửi' });
  ctx.db.insert('cases', {
    code,
    topic,
    priority: 'Trung bình',
    owner: '',
    days: 14,
    state: 'Đang xử lý',
    question,
    grantedItems: 'Mô tả của người dùng',
  });
  ctx.db.insert('grants', {
    who: 'Tổ chức hỗ trợ A',
    item: `Gói hồ sơ ca ${code}`,
    until: '14 ngày',
    state: 'Đang hiệu lực',
  });
  log(ctx, 'case', `Tạo yêu cầu hỗ trợ ${code}`);
  return code;
}

export const caHoTro: Screen = {
  slug: 'ca-ho-tro',
  title: 'Ca hỗ trợ của tôi',
  group: 'Hỗ trợ',
  icon: 'help',
  tabs: TABS,
  actions: (ctx) => [
    {
      id: 'new-case',
      label: 'Yêu cầu hỗ trợ mới',
      confirm: 'Chọn chủ đề và mô tả. Bạn xem trước trước khi gửi.',
      fields: caseFields,
      submitLabel: 'Gửi yêu cầu',
      run: (v) => ({ toast: `Đã gửi ca ${openCase(ctx, String(v.topic), String(v.question))}` }),
    },
  ],
  build: (ctx) => {
    const cases = ctx.db.list('myCases');
    const active = cases.find((c) => c.code === ctx.db.get('settings', 'settings')?.openCase) ?? cases[0];
    const code = str(active, 'code');
    const messages = ctx.db
      .list('caseMessages')
      .filter((m) => m.code === code)
      .reverse();
    return [
      {
        type: 'list',
        id: 'cases',
        title: 'Các ca',
        search: true,
        empty: 'Bạn chưa có ca hỗ trợ nào.',
        items: cases.map((c) => ({
          id: c.id,
          title: `Ca ${str(c, 'code')} · ${str(c, 'topic')}`,
          sub: str(c, 'note'),
          chip: str(c, 'state'),
          chipTone: c.state === 'Chờ bạn' ? 'amber' : c.state === 'Đã đóng' ? 'grey' : 'teal',
          icon: 'help',
          tone: 'blue',
          actions: [
            {
              id: `open-${c.id}`,
              label: 'Mở',
              variant: 'secondary',
              run: () => (
                ctx.db.update('settings', 'settings', { openCase: str(c, 'code') }),
                { toast: `Đang xem ca ${str(c, 'code')}` }
              ),
            },
          ],
        })),
      },
      {
        type: 'chat',
        placeholder: `Trả lời ca ${code}…`,
        messages: messages.map((m) => ({
          id: m.id,
          from: m.from === 'me' ? 'me' : 'them',
          text: str(m, 'text'),
          source: str(m, 'at'),
        })),
        send: (text) => {
          if (!text.trim()) return { errors: { text: 'Nhập nội dung trả lời' } };
          ctx.db.insert('caseMessages', { code, from: 'me', text: text.trim(), at: today(ctx) });
          if (active) ctx.db.update('myCases', active.id, { state: 'Đang xử lý', note: 'Đã gửi trả lời' });
          return { toast: 'Đã gửi trả lời' };
        },
        actions: [
          link('Chọn từ kho bằng chứng', 'kho-bang-chung'),
          {
            id: 'revoke-case',
            label: 'Thu hồi quyền xem',
            variant: 'danger',
            confirm: 'Chuyên viên sẽ không thấy nội dung ca nữa.',
            submitLabel: 'Thu hồi',
            run: () => {
              for (const g of ctx.db.list('grants'))
                if (str(g, 'item').includes(code)) ctx.db.update('grants', g.id, { state: 'Đã thu hồi' });
              const own = ctx.db.list('cases').find((c) => c.code === code);
              if (own) ctx.db.update('cases', own.id, { days: 0 });
              return { toast: 'Đã thu hồi' };
            },
          },
        ],
      },
    ];
  },
};

export const anToan: Screen = {
  slug: 'an-toan',
  title: 'Bạn có đang an toàn không?',
  tabs: TABS,
  actions: (ctx) => [
    {
      id: 'call',
      label: 'Gọi đường dây khẩn',
      variant: 'danger',
      confirm: 'Cuộc gọi dùng ứng dụng gọi của máy, ứng dụng không ghi lại.',
      submitLabel: 'Gọi',
      run: () => ({ openUrl: `tel:${str(ctx.db.list('channels')[0], 'contact')}` }),
    },
  ],
  build: (ctx) => [
    {
      type: 'banner',
      tone: 'rose',
      title: 'Nếu bạn đang gặp nguy hiểm ngay lúc này',
      text: 'Hãy gọi số khẩn cấp của địa phương trước. Ứng dụng này không thay thế sự trợ giúp trực tiếp.',
    },
    {
      type: 'form',
      id: 'signs',
      title: 'Bạn có gặp điều nào dưới đây không?',
      fields: [
        { key: 'passport', label: 'Người sử dụng lao động giữ hộ chiếu hoặc giấy tờ của tôi', type: 'bool' },
        { key: 'threat', label: 'Tôi bị đe dọa nếu muốn nghỉ việc hoặc liên hệ người khác', type: 'bool' },
        { key: 'locked', label: 'Tôi bị cấm đi lại hoặc bị khóa nơi ở', type: 'bool' },
        { key: 'penalty', label: 'Tôi bị cắt lương hoặc bị phạt sau khi đòi quyền lợi', type: 'bool' },
      ],
      note: 'Câu trả lời không được lưu hay gửi đi.',
      submit: {
        id: 'check-safety',
        label: 'Xem việc nên làm',
        run: (v) => ({
          go: Object.values(v).some(Boolean) ? 'kenh-ho-tro' : undefined,
          toast: Object.values(v).some(Boolean)
            ? 'Đây là dấu hiệu nghiêm trọng. Liên hệ kênh hỗ trợ.'
            : 'Chưa thấy dấu hiệu nào. Bạn vẫn có thể liên hệ kênh hỗ trợ.',
        }),
      },
    },
    {
      type: 'list',
      id: 'now',
      title: 'Bạn có thể làm gì ngay',
      items: [
        { id: 'n1', title: 'Liên hệ kênh khẩn đã xác minh', icon: 'help', tone: 'rose', go: 'kenh-ho-tro' },
        {
          id: 'n2',
          title: 'Lưu bằng chứng an toàn',
          sub: where(ctx, 'Chỉ lưu trên máy của bạn', 'Niêm phong để giữ nguyên bản'),
          icon: 'shield',
          tone: 'teal',
          go: 'kho-bang-chung',
        },
        {
          id: 'n3',
          title: 'Gửi cho chuyên viên',
          sub: 'Bạn xem trước và xác nhận từng mục',
          icon: 'users',
          tone: 'blue',
          go: 'ca-ho-tro',
        },
      ],
    },
  ],
};

export const kenhHoTro: Screen = {
  slug: 'kenh-ho-tro',
  title: 'Tìm kênh hỗ trợ',
  group: 'Hỗ trợ',
  icon: 'help',
  build: (ctx) => [
    {
      type: 'list',
      id: 'channels',
      title: 'Tổ chức và kênh đã xác minh',
      search: true,
      filters: ['Tất cả', 'Tiền lương', 'Đời sống', 'Pháp lý'],
      empty: 'Không tìm thấy kênh phù hợp.',
      items: ctx.db
        .list('channels')
        .filter((c) => c.state === 'Đã xác minh')
        .map((c): Item => ({
          id: c.id,
          title: str(c, 'name'),
          sub: `${str(c, 'country')} · ${str(c, 'language')} · ${str(c, 'hours')}`,
          group: str(c, 'kind'),
          chip: 'Đã xác minh',
          chipTone: 'teal',
          icon: 'help',
          tone: 'blue',
          actions: [
            {
              id: `call-${c.id}`,
              label: 'Gọi',
              variant: 'secondary',
              run: () => ({ openUrl: `tel:${str(c, 'contact')}` }),
            },
            {
              id: `send-${c.id}`,
              label: 'Gửi yêu cầu',
              confirm: 'Bạn xem trước nội dung gửi. Hạn xem mặc định 14 ngày.',
              fields: caseFields,
              submitLabel: 'Gửi yêu cầu',
              run: (v) => ({
                toast: `Đã gửi ca ${openCase(ctx, String(v.topic), String(v.question))}`,
                go: 'ca-ho-tro',
              }),
            },
          ],
        })),
    },
    {
      type: 'banner',
      tone: 'blue',
      title: 'Chỉ hiển thị kênh đã được xác minh',
      text: 'Danh bạ được lưu sẵn để dùng khi ngoại tuyến.',
      actions: [link('Chuẩn bị với Trợ lý', 'tro-ly')],
    },
  ],
};
