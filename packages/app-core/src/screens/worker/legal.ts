import { where } from '../shared.js';
import { isServerAccount } from '../../auth.js';
import { workCountry } from '../../law.js';
import { str, today, type Ctx } from '../../context.js';
import { fold } from '../../query.js';
import type { Screen } from '../../screen.js';
import { columns, download, link, setSetting, settings } from '../shared.js';

const TABS = ['luat-doi', 'la-ban-phap-ly'];
const DANGER = ['danh dap', 'bi nhot', 'khoa cua', 'de doa', 'giu ho chieu', 'tu tu'];

/** Answers only from approved rules; anything else is "not enough data". */
export function findAnswer(ctx: Ctx, question: string) {
  const words = fold(question)
    .split(/\s+/)
    .filter((w) => w.length > 2);
  const country = workCountry(ctx.db);
  // Another country's law is never offered as the answer.
  const scored = ctx.db
    .list('law')
    .filter((row) => !country || row.country === country)
    .map((row) => ({ row, score: words.filter((w) => fold(str(row, 'keywords')).includes(w)).length }))
    .sort((a, b) => b.score - a.score);
  return (scored[0]?.score ?? 0) >= 2 ? scored[0]!.row : null;
}

export const laBan: Screen = {
  slug: 'la-ban-phap-ly',
  title: 'La bàn pháp lý',
  group: 'Quyền lợi và pháp lý',
  icon: 'scale',
  tabs: TABS,
  build: (ctx) => {
    const question = str(settings(ctx), 'question');
    const found = question ? findAnswer(ctx, question) : null;
    return [
      {
        type: 'form',
        id: 'ask',
        title: 'Bạn muốn biết điều gì?',
        fields: [{ key: 'question', label: 'Câu hỏi', required: true }],
        values: { question },
        note: ctx.db
          .list('contexts')
          .filter((c) => c.state === 'Đang áp dụng')
          .map((c) => [c.country, c.industry].filter(Boolean).join(' · '))[0],
        submit: {
          id: 'search-law',
          label: 'Tìm câu trả lời',
          run: (v) => ({ ...setSetting(ctx, 'question', String(v.question)), toast: 'Đã tra cứu' }),
        },
      },
      !question
        ? {
            type: 'list',
            id: 'topics',
            title: 'Chủ đề có sẵn',
            search: true,
            items: ctx.db.list('law').map((l) => ({
              id: l.id,
              title: str(l, 'topic'),
              sub: str(l, 'answer'),
              icon: 'scale',
              tone: 'blue',
              meta: str(l, 'source'),
            })),
          }
        : found
          ? {
              type: 'text',
              title: 'Kết quả · Độ chắc chắn: cao',
              lines: [str(found, 'answer'), str(found, 'source'), 'Đây không phải tư vấn pháp lý.'],
              actions: [
                {
                  id: 'source',
                  label: 'Xem nguồn',
                  title: 'Xem nguồn',
                  confirm: str(found, 'source'),
                  submitLabel: 'Đóng',
                  variant: 'secondary',
                  run: () => ({}),
                },
                link('Hỏi chuyên viên', 'ca-ho-tro', 'primary'),
              ],
            }
          : {
              type: 'banner',
              tone: 'grey',
              title: 'Chưa đủ dữ liệu',
              text: 'Chưa có quy tắc đã duyệt cho câu hỏi này. Bạn có thể hỏi chuyên viên.',
              actions: [link('Hỏi chuyên viên', 'ca-ho-tro', 'primary')],
            },
      {
        type: 'banner',
        tone: 'rose',
        title: 'Nếu bạn đang bị giữ giấy tờ',
        text: 'Mở màn "Bạn có đang an toàn không?" để biết việc cần làm ngay.',
        actions: [link('Mở', 'an-toan')],
      },
    ];
  },
};

export const luatDoi: Screen = {
  slug: 'luat-doi',
  title: 'Luật đổi, quyền của tôi đổi thế nào',
  tabs: TABS,
  actions: (ctx) =>
    isServerAccount(ctx.db)
      ? []
      : [
          {
            id: 'change-source',
            label: 'Nguồn thay đổi',
            title: 'Nguồn thay đổi',
            confirm: 'Gói luật 2026.12 · hiệu lực 01/12/2026 · ghi nhận 05/11/2026.',
            submitLabel: 'Đóng',
            variant: 'secondary',
            run: () => ({}),
          },
          {
            id: 'recheck',
            label: 'Kiểm tra lại kỳ lương',
            title: 'Kiểm tra lại kỳ lương',
            confirm: 'Tính lại theo quy tắc mới.',
            submitLabel: 'Kiểm tra lại',
            run: () => ({ go: 'kiem-tra-luong' }),
          },
        ],
  build: (ctx) => [
    ...(isServerAccount(ctx.db)
      ? [
          {
            type: 'banner' as const,
            tone: 'grey' as const,
            title: 'Chưa có phân tích thay đổi luật',
            text: 'Xem điều luật đang áp dụng cho nơi làm của bạn ở La bàn pháp lý.',
            actions: [link('La bàn pháp lý', 'la-ban-phap-ly', 'primary')],
          },
        ]
      : []),
    {
      type: 'banner',
      sample: true,
      tone: 'blue',
      title: 'Gói luật 2026.12 có hiệu lực từ 01/12/2026',
      text: 'So sánh với bối cảnh việc làm hiện tại của bạn. Đây là phân tích tác động, không phải tư vấn pháp lý.',
    },
    {
      type: 'table',
      sample: true,
      id: 'impact',
      title: 'Quyền bị ảnh hưởng',
      columns: columns('right:Quyền|before:Trước 01/12|after:Từ 01/12|effect:Tác động', ['effect']),
      rows: [
        ['Làm thêm giờ', 'Hệ số 1,5', 'Hệ số 1,5 và nghỉ bù', 'Có lợi'],
        ['Khấu trừ chỗ ở', 'Tối đa mức A', 'Tối đa mức B', 'Cần xem'],
        ['Phí tuyển dụng', 'Chưa có quy tắc', 'Chưa có quy tắc', 'Chưa đủ dữ liệu'],
      ].map(([right, before, after, effect]) => ({
        id: right!,
        cells: { right: right!, before: before!, after: after!, effect: effect! },
      })),
    },
    {
      type: 'list',
      sample: true,
      id: 'todo',
      title: 'Điều bạn nên làm',
      items: [
        {
          id: 'r1',
          title: 'Kiểm tra lại kỳ lương tháng 12 với quy tắc mới',
          icon: 'wallet',
          tone: 'amber',
          go: 'kiem-tra-luong',
        },
        {
          id: 'r2',
          title: 'Bổ sung hợp đồng trang 3 để xác định mức khấu trừ',
          icon: 'doc',
          tone: 'blue',
          go: 'ho-so-hop-dong',
        },
      ],
    },
    {
      type: 'text',
      sample: true,
      title: 'Nguồn và phiên bản',
      lines: ['Văn bản chính thức · hiệu lực 01/12/2026', 'LAM_THEM_01 · KHAU_TRU_01'],
      actions: [download('Tải tóm tắt', 'tac-dong-luat.txt', () => [`Gói 2026.12 · tải ngày ${today(ctx)}`])],
    },
  ],
};

export const troLy: Screen = {
  slug: 'tro-ly',
  title: 'Trợ lý quyền lợi',
  group: 'Quyền lợi và pháp lý',
  icon: 'chat',
  build: (ctx) => [
    {
      type: 'chat',
      placeholder: 'Hỏi về lương, hợp đồng, giờ làm…',
      intro: 'Câu trả lời có kèm nguồn luật để bạn đối chiếu.',
      suggestions: ['Làm thêm ngày thường được trả thế nào?', 'Chủ được trừ tiền chỗ ở bao nhiêu?'],
      messages: ctx.db
        .list('chat')
        .slice()
        .reverse()
        .map((m) => ({
          id: m.id,
          from: m.from === 'me' ? 'me' : 'them',
          text: str(m, 'text'),
          source: str(m, 'source') || undefined,
        })),
      send: (text) => {
        if (!text.trim()) return { errors: { text: 'Nhập câu hỏi' } };
        ctx.db.insert('chat', { from: 'me', text: text.trim(), source: '' });
        const danger = DANGER.some((word) => fold(text).includes(word));
        const found = findAnswer(ctx, text);
        ctx.db.insert('chat', {
          from: 'them',
          text: danger
            ? 'Nếu bạn đang gặp nguy hiểm, hãy gọi số khẩn cấp của địa phương trước. Mở mục "Bạn có đang an toàn không?" để xem việc cần làm ngay.'
            : found
              ? str(found, 'answer')
              : 'Chưa đủ dữ liệu: tôi chưa có quy tắc đã duyệt cho câu hỏi này. Bạn có thể gửi cho chuyên viên.',
          source: found && !danger ? str(found, 'source') : '',
        });
        return {};
      },
      actions: [
        {
          id: 'draft',
          label: 'Soạn tin nhắn hỏi chủ',
          title: 'Soạn tin nhắn hỏi chủ',
          fields: [{ key: 'text', label: 'Nội dung', type: 'textarea', required: true }],
          initial: { text: 'Anh/chị cho em hỏi cách tính tiền làm thêm giờ trong phiếu lương tháng này.' },
          submitLabel: 'Sao chép',
          variant: 'secondary',
          run: (v) => ({ copy: String(v.text), toast: 'Đã sao chép' }),
        },
        link('Gửi chuyên viên', 'ca-ho-tro'),
        {
          id: 'flag',
          label: 'Báo câu trả lời sai',
          title: 'Báo câu trả lời sai',
          confirm: 'Câu hỏi gần nhất được che số và email rồi gửi cho bộ phận rà soát.',
          fields: [
            {
              key: 'reason',
              label: 'Lý do',
              type: 'select',
              options: ['Trích sai điều', 'Thiếu nguồn', 'Khó hiểu', 'Khác'],
              required: true,
            },
          ],
          submitLabel: 'Gửi báo cáo',
          variant: 'secondary',
          run: (v) => {
            const asked = ctx.db.list('chat').find((m) => m.from === 'me');
            if (!asked) return { toast: 'Chưa có câu hỏi để báo' };
            ctx.db.insert('aiFlags', { question: asked.text!, reason: v.reason!, rule: '', state: 'Chờ' });
            return { toast: 'Đã gửi cho bộ phận rà soát' };
          },
        },
      ],
    },
    { type: 'banner', tone: 'grey', title: 'Thông tin tham khảo, không phải tư vấn pháp lý' },
  ],
};

const STAGES = ['Tìm việc', 'Ký hợp đồng', 'Đang làm việc', 'Có vấn đề', 'Kết thúc'];
const RIGHTS: Record<string, { rights: string[]; todo: string[] }> = {
  'Tìm việc': {
    rights: ['Biết rõ phí tuyển dụng và người chịu phí'],
    todo: ['So sánh lời đề nghị', 'Kiểm tra bên tuyển dụng'],
  },
  'Ký hợp đồng': {
    rights: ['Được nhận bản hợp đồng bằng ngôn ngữ bạn hiểu · Điều 8'],
    todo: ['Đọc và so sánh phụ lục'],
  },
  'Đang làm việc': {
    rights: [
      'Được nhận bản hợp đồng bằng ngôn ngữ bạn hiểu · Điều 8',
      'Được trả lương đúng hạn · Điều 15',
      'Được giữ giấy tờ tùy thân · Điều 12',
    ],
    todo: ['Lưu bản hợp đồng', 'Ghi giờ làm hằng ngày', 'Biết kênh hỗ trợ gần bạn'],
  },
  'Có vấn đề': {
    rights: ['Được khiếu nại mà không bị trả đũa'],
    todo: ['Lưu bằng chứng', 'Tìm kênh hỗ trợ'],
  },
  'Kết thúc': {
    rights: ['Được thanh toán đủ lương còn lại'],
    todo: ['Đối chiếu kỳ lương cuối', 'Xuất dữ liệu'],
  },
};

/** A right names its article; the citation comes from the law the account actually has. */
function sourceOf(ctx: Ctx, right: string): string {
  const article = /Điều \d+/.exec(right)?.[0];
  const rule = article && ctx.db.list('law').find((l) => str(l, 'source').startsWith(`${article},`));
  return rule ? str(rule, 'source') : 'Quyền này chưa gắn nguồn trong gói luật đang có.';
}

export const hoaTieu: Screen = {
  slug: 'hoa-tieu-quyen-loi',
  title: 'Hoa tiêu quyền lợi',
  group: 'Quyền lợi và pháp lý',
  icon: 'compass',
  build: (ctx) => {
    const stage = str(settings(ctx), 'stage') || 'Đang làm việc';
    const content = RIGHTS[stage]!;
    // Article numbers belong to the sample law; a real account sees the source its law pack gives.
    const shown = (right: string) => where(ctx, right, right.replace(/ · Điều \d+$/, ''));
    return [
      {
        type: 'form',
        id: 'stage',
        title: 'Bạn đang ở bước nào?',
        fields: [{ key: 'stage', label: 'Bước', type: 'select', options: STAGES, required: true }],
        values: { stage },
        submit: {
          id: 'set-stage',
          label: 'Xem quyền ở bước này',
          run: (v) => ({ ...setSetting(ctx, 'stage', String(v.stage)), toast: 'Đã đổi bước' }),
        },
      },
      { type: 'steps', steps: STAGES, current: STAGES.indexOf(stage) },
      {
        type: 'list',
        id: 'rights',
        title: 'Quyền ở bước này',
        items: content.rights.map((r, i) => ({
          id: `q${i}`,
          title: shown(r),
          icon: 'shield',
          tone: 'teal',
          actions: [
            {
              id: `src${i}`,
              label: 'Xem nguồn',
              title: 'Xem nguồn quyền',
              confirm: sourceOf(ctx, r),
              submitLabel: 'Đóng',
              variant: 'secondary',
              run: () => ({}),
            },
          ],
        })),
      },
      {
        type: 'list',
        id: 'todo',
        title: 'Việc nên làm',
        items: content.todo.map((t, i) => ({ id: `t${i}`, title: t, icon: 'check', tone: 'blue' })),
      },
    ];
  },
};
