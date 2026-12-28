import { CURRENCIES, LANGUAGES, langOf, setLang } from '../../i18n/index.js';
import { isServerAccount } from '../../auth.js';
import { LAW_COUNTRIES } from '../../law.js';
import { addAction, editAction, log, removeAction, setAction, str, today } from '../../context.js';
import type { Field } from '../../model.js';
import type { Screen } from '../../screen.js';
import {
  columns,
  download,
  link,
  markAllRead,
  notificationItems,
  setSetting,
  settings,
  toggle,
  where,
} from '../shared.js';

export const thongBao: Screen = {
  slug: 'thong-bao',
  title: 'Thông báo',
  group: 'Hỗ trợ',
  icon: 'bell',
  actions: (ctx) => [markAllRead(ctx, 'worker')],
  build: (ctx) => [
    {
      type: 'list',
      id: 'notifications',
      title: 'Mới nhất',
      search: true,
      filters: ['Tất cả', 'Cần làm', 'Hạn quyền chia sẻ', 'Gói luật', 'Hỗ trợ'],
      empty: 'Chưa có thông báo.',
      items: notificationItems(ctx, 'worker'),
    },
    {
      type: 'toggles',
      title: 'Cách nhận thông báo',
      note: 'Nội dung thông báo luôn ngắn gọn, không ghi số tiền hay tên tổ chức.',
      items: [
        toggle(ctx, 'notifyPay', 'Nhắc kỳ lương'),
        toggle(ctx, 'notifyShare', 'Hạn quyền chia sẻ'),
        toggle(ctx, 'notifyLaw', 'Cập nhật gói luật'),
      ],
    },
  ],
};

const profileFields: Field[] = [
  { key: 'displayName', label: 'Tên hiển thị', required: true },
  {
    key: 'uiLanguage',
    label: 'Ngôn ngữ giao diện',
    type: 'select',
    options: LANGUAGES.map((l) => l.label),
    required: true,
    hint: 'Phần chưa dịch vẫn hiện tiếng Việt',
  },
  {
    key: 'workLanguage',
    label: 'Ngôn ngữ nơi làm việc',
    type: 'select',
    options: ['Tiếng Anh', 'Tiếng Việt'],
    required: true,
  },
  {
    key: 'recordCurrency',
    label: 'Tiền tệ của số bạn nhập',
    type: 'select',
    options: CURRENCIES,
    required: true,
  },
  {
    key: 'currency',
    label: 'Hiển thị số tiền bằng',
    type: 'select',
    options: CURRENCIES,
    required: true,
    hint: 'Quy đổi theo tỷ giá trong ngày của ExchangeRate-API, chỉ để tham khảo',
  },
  { key: 'timezone', label: 'Múi giờ', type: 'select', options: ['GMT+7', 'GMT+8', 'GMT+9'], required: true },
  {
    key: 'channel',
    label: 'Kênh thông báo',
    type: 'select',
    options: ['Trong ứng dụng', 'Email'],
    required: true,
  },
];

export const caiDat: Screen = {
  slug: 'cai-dat',
  title: 'Cài đặt tài khoản',
  group: 'Hỗ trợ',
  icon: 'gear',
  build: (ctx) => [
    {
      type: 'form',
      id: 'profile',
      title: 'Hồ sơ và ngôn ngữ',
      fields: profileFields,
      values: { ...settings(ctx)!, uiLanguage: LANGUAGES.find((l) => l.code === langOf(ctx.db))!.label },
      note: 'Đổi múi giờ sẽ đánh dấu các kỳ lương đang mở là cần tính lại.',
      submit: {
        id: 'save-profile',
        label: 'Lưu thay đổi',
        run: (v) => {
          if (v.timezone !== settings(ctx)?.timezone) setSetting(ctx, 'stale', true);
          ctx.db.update('settings', 'settings', v);
          const chosen = LANGUAGES.find((l) => l.label === v.uiLanguage);
          if (chosen) setLang(ctx.db, chosen.code);
          log(ctx, 'account', 'Cập nhật hồ sơ');
          return { toast: 'Đã lưu thay đổi' };
        },
      },
    },
    {
      type: 'list',
      id: 'devices',
      title: 'Thiết bị',
      items: ctx.db.list('devices').map((d) => ({
        id: d.id,
        title: str(d, 'name'),
        sub: `Đăng nhập gần nhất ${str(d, 'last')}`,
        chip: d.current ? 'Thiết bị hiện tại' : undefined,
        chipTone: 'teal',
        icon: 'lock',
        tone: 'grey',
        actions: d.current
          ? []
          : [
              removeAction(ctx, 'devices', d.id, {
                area: 'account',
                label: 'Gỡ',
                confirm: 'Thiết bị này sẽ bị đăng xuất.',
                toast: 'Đã gỡ thiết bị',
              }),
            ],
      })),
    },
    {
      type: 'banner',
      tone: 'teal',
      title: 'Đồng bộ',
      text: where(
        ctx,
        'Dữ liệu hồ sơ ở lại trên máy. Chỉ cài đặt không nhạy cảm được đồng bộ khi bạn có tài khoản.',
        'Hồ sơ của tài khoản này được lưu trên máy chủ và đồng bộ giữa web và ứng dụng.',
      ),
    },
  ],
};

export const baoMat: Screen = {
  slug: 'bao-mat',
  title: 'Bảo mật và chia sẻ',
  group: 'Bằng chứng và riêng tư',
  icon: 'lock',
  build: (ctx) => {
    const devices = ctx.db.list('devices');
    const active = ctx.db.list('grants').filter((g) => g.state === 'Đang hiệu lực').length;
    return [
      {
        type: 'kpis',
        items: [
          { sample: true, label: 'Mã hóa trên máy', value: 'Đang bật', hint: 'khóa nằm trên thiết bị' },
          {
            label: 'Thiết bị',
            value: String(devices.length),
            hint: where(ctx, '1 là thiết bị hiện tại', 'đã ghi trong hồ sơ'),
            go: 'cai-dat',
          },
          { label: 'Quyền chia sẻ', value: String(active), hint: 'đang hiệu lực', go: 'chia-se-gia-dinh' },
        ],
      },
      // A server account's recovery words come from the server, once, at sign-up.
      ...(isServerAccount(ctx.db)
        ? [
            {
              type: 'text' as const,
              title: 'Khôi phục',
              lines: [
                'Mã khôi phục 12 từ được cấp khi tạo tài khoản và chỉ hiện một lần.',
                'Quên mật khẩu thì nhập mã đó ở trang Quên mật khẩu.',
              ],
            },
          ]
        : []),
      {
        type: 'text',
        sample: true,
        title: 'Khôi phục',
        lines: [`Mã khôi phục tạo ${str(settings(ctx), 'recoveryCreated')}. Hãy cất ở nơi an toàn.`],
        actions: [
          {
            id: 'new-code',
            label: 'Tạo mã mới',
            title: 'Tạo mã khôi phục mới',
            confirm: 'Mã cũ sẽ vô hiệu. Mã mới chỉ hiện một lần.',
            submitLabel: 'Tạo mã mới',
            run: () => (
              setSetting(ctx, 'recoveryCreated', today(ctx)),
              { go: 'bat-dau-khoi-phuc', toast: 'Đã tạo mã mới' }
            ),
          },
          // Wiping resets to the samples, which a server account would then upload over its records.
          ...(isServerAccount(ctx.db)
            ? []
            : [
                {
                  id: 'wipe',
                  label: 'Xóa dữ liệu trên máy',
                  variant: 'danger' as const,
                  confirm: 'Không thể khôi phục nếu mất mã.',
                  fields: [
                    {
                      key: 'word',
                      label: 'Gõ XOA để xác nhận',
                      type: 'select' as const,
                      options: ['XOA'],
                      required: true,
                    },
                  ],
                  submitLabel: 'Xóa dữ liệu',
                  run: () => (ctx.db.reset(), { toast: 'Đã xóa dữ liệu trên máy' }),
                },
              ]),
          download('Xuất toàn bộ dữ liệu', 'du-lieu-cua-toi.json', () => [
            JSON.stringify(
              Object.fromEntries(
                [
                  'contracts',
                  'documents',
                  'payslips',
                  'shifts',
                  'evidence',
                  'expenses',
                  'loans',
                  'grants',
                ].map((c) => [c, ctx.db.list(c)]),
              ),
              null,
              2,
            ),
          ]),
        ],
      },
      {
        type: 'banner',
        tone: 'blue',
        title: 'Ứng dụng không tự thu thập bằng chứng',
        text: 'Chỉ những gì bạn chọn lưu mới nằm trong kho.',
      },
    ];
  },
};

const CODE_WORDS = 'nắng suối cầu đèn mây bến lúa trăng đồi sông lá thuyền'.split(' ');

export const batDau: Screen = {
  slug: 'bat-dau-khoi-phuc',
  title: 'Bắt đầu với MigrantGuard',
  menu: 'Bắt đầu sử dụng',
  group: 'Hỗ trợ',
  icon: 'key',
  build: (ctx) => {
    const seed = str(settings(ctx), 'recoveryCreated').replace(/\D/g, '');
    const code = CODE_WORDS.map(
      (_, i) => CODE_WORDS[(i * 5 + Number(seed[i % seed.length] ?? 0)) % CODE_WORDS.length],
    ).join('-');
    const saved = settings(ctx)?.recoverySaved === true;
    // Words made up here would look like the real recovery phrase and open nothing.
    if (isServerAccount(ctx.db))
      return [
        {
          type: 'text',
          title: 'Mã khôi phục của bạn',
          lines: [
            'Mã khôi phục 12 từ được cấp khi tạo tài khoản và chỉ hiện một lần.',
            'Quên mật khẩu thì nhập mã đó ở trang Quên mật khẩu.',
          ],
          actions: [link('Bối cảnh việc làm', 'hanh-trinh-cua-toi')],
        },
      ];
    return [
      {
        type: 'steps',
        title: 'Thiết lập lần đầu',
        steps: ['Chọn ngôn ngữ', 'Tạo khóa và mã khôi phục', 'Bối cảnh việc làm'],
        current: saved ? 2 : 1,
      },
      {
        type: 'text',
        title: 'Mã khôi phục của bạn',
        mono: true,
        lines: [code],
        actions: [
          {
            id: 'copy-code',
            label: 'Sao chép',
            variant: 'secondary',
            run: () => ({ copy: code, toast: 'Đã sao chép mã' }),
          },
          download('Lưu thành tệp', 'ma-khoi-phuc.txt', () => [code]),
          {
            id: 'saved',
            label: 'Đã lưu mã, tiếp tục',
            confirm:
              'Bạn đã cất mã khôi phục ở nơi an toàn chưa? Mất mã và thiết bị thì không lấy lại được dữ liệu.',
            submitLabel: 'Tôi đã lưu mã',
            run: () => (setSetting(ctx, 'recoverySaved', true), { go: 'hanh-trinh-cua-toi' }),
          },
        ],
      },
      {
        type: 'banner',
        tone: 'amber',
        title: 'Hãy cất mã ở nơi an toàn',
        text: 'Nếu mất thiết bị và mã khôi phục, dữ liệu trên máy không lấy lại được.',
      },
    ];
  },
};

const contextFields: Field[] = [
  {
    key: 'country',
    label: 'Quốc gia nơi làm',
    type: 'select',
    options: Object.keys(LAW_COUNTRIES),
    required: true,
  },
  { key: 'region', label: 'Vùng' },
  {
    key: 'industry',
    label: 'Ngành',
    type: 'select',
    options: ['Sản xuất', 'Xây dựng', 'Dịch vụ'],
    required: true,
  },
  { key: 'residence', label: 'Tư cách cư trú' },
  { key: 'from', label: 'Bắt đầu hiệu lực', type: 'month', required: true },
  { key: 'to', label: 'Kết thúc', type: 'month' },
];

export const hanhTrinh: Screen = {
  slug: 'hanh-trinh-cua-toi',
  title: 'Bối cảnh việc làm',
  group: 'Hành trình',
  icon: 'compass',
  build: (ctx) => {
    const contexts = ctx.db.list('contexts');
    const overlap = contexts.filter((c) => c.state === 'Đang áp dụng').length > 1;
    return [
      overlap
        ? {
            type: 'banner',
            tone: 'rose',
            title: 'Hai bối cảnh đang cùng áp dụng',
            text: 'Kết thúc bối cảnh cũ để kết quả kiểm tra lương dùng đúng bối cảnh.',
          }
        : {
            type: 'banner',
            tone: 'blue',
            title: 'Đổi bối cảnh sẽ đánh dấu các kết quả liên quan là cần tính lại',
          },
      {
        type: 'table',
        id: 'contexts',
        title: 'Lịch sử bối cảnh',
        columns: columns('country:Nơi làm|industry:Ngành|residence:Cư trú|from:Từ|to:Đến|state:Trạng thái', [
          'state',
        ]),
        actions: [
          addAction(ctx, 'contexts', {
            area: 'context',
            label: 'Thêm bối cảnh',
            fields: contextFields,
            defaults: { state: 'Đang áp dụng' },
          }),
        ],
        rows: contexts.map((c) => ({
          id: c.id,
          cells: {
            country: str(c, 'country'),
            industry: str(c, 'industry') || '—',
            residence: str(c, 'residence') || '—',
            from: str(c, 'from'),
            to: str(c, 'to') || 'Hiện tại',
            state: str(c, 'state'),
          },
          actions: [
            editAction(ctx, 'contexts', c, { area: 'context', title: 'Sửa bối cảnh', fields: contextFields }),
            ...(c.state === 'Đang áp dụng'
              ? [
                  setAction(
                    ctx,
                    'contexts',
                    c.id,
                    { state: 'Đã kết thúc' },
                    {
                      area: 'context',
                      label: 'Kết thúc bối cảnh',
                      confirm: 'Đặt ngày kết thúc cho bối cảnh đang áp dụng.',
                      fields: [{ key: 'to', label: 'Ngày kết thúc', type: 'month', required: true }],
                    },
                  ),
                ]
              : []),
          ],
        })),
      },
      {
        type: 'text',
        title: 'Tiếp theo',
        lines: ['Sau khi có bối cảnh, kiểm tra hợp đồng và giờ làm.'],
        actions: [link('Hồ sơ hợp đồng', 'ho-so-hop-dong'), link('Nhật ký giờ làm', 'nhat-ky-gio-lam')],
      },
    ];
  },
};
