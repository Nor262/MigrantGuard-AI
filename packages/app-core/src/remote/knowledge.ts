// The operator's view of the official texts the assistant is allowed to quote.
import type { Block } from '../model.js';
import type { Store } from '../store.js';
import type { Source } from './mirror.js';
import { messageOf, type Call } from './request.js';

interface LawSource {
  id: string;
  countryCode: string;
  title: string;
  authority: string;
  status: 'verified' | 'pending_review';
  passages: number;
}

export function knowledgeSource(call: Call): Source {
  return {
    collections: ['lawSources'],
    async load() {
      const { sources } = await call<{ sources: LawSource[] }>('/api/knowledge');
      return { lawSources: sources.map((s) => ({ ...s })) };
    },
    async send({ lawSources }) {
      for (const { after } of lawSources!.edited)
        await call('/api/knowledge', 'PATCH', { sourceId: after.id, action: 'approve' });
      for (const row of lawSources!.removed)
        await call('/api/knowledge', 'PATCH', { sourceId: row.id, action: 'remove' });
    },
  };
}

export function knowledgeBlocks(
  store: Store,
  call: Call,
  notify: (message: string) => void,
  refresh: () => Promise<void>,
): Block[] {
  return [
    {
      type: 'list',
      id: 'law-sources',
      title: 'Nguồn trợ lý được trích dẫn',
      empty: 'Chưa có văn bản nào. Nạp văn bản ở dưới.',
      items: store.list('lawSources').map((s) => {
        const approved = s.status === 'verified';
        return {
          id: s.id,
          title: `${String(s.countryCode)} · ${String(s.title)}`,
          sub: `${String(s.authority)} · ${String(s.passages)} đoạn`,
          meta: approved ? 'Đã duyệt' : 'Chờ duyệt',
          icon: 'scale',
          tone: approved ? 'teal' : 'amber',
          actions: [
            ...(approved
              ? []
              : [
                  {
                    id: `approve-${s.id}`,
                    label: 'Duyệt',
                    confirm:
                      'Sau khi duyệt, trợ lý được trích dẫn văn bản này. Hãy đối chiếu với bản gốc trước.',
                    run: () => (
                      store.update('lawSources', s.id, { status: 'verified' }),
                      { toast: 'Đã gửi duyệt' }
                    ),
                  },
                ]),
            {
              id: `remove-${s.id}`,
              label: 'Gỡ',
              variant: 'danger' as const,
              confirm: 'Văn bản và các đoạn đã lập chỉ mục sẽ bị xóa.',
              run: () => (store.remove('lawSources', s.id), { toast: 'Đã gỡ' }),
            },
          ],
        };
      }),
    },
    {
      type: 'form',
      id: 'ingest',
      title: 'Nạp văn bản luật chính thức',
      fields: [
        { key: 'title', label: 'Tên văn bản', required: true },
        { key: 'authority', label: 'Cơ quan ban hành', required: true },
        { key: 'countryCode', label: 'Mã quốc gia', required: true, hint: 'Ví dụ: TW' },
        { key: 'url', label: 'Địa chỉ nguồn', required: true, hint: 'https://…' },
        { key: 'text', label: 'Toàn văn (dán vào đây)', type: 'textarea', required: true },
      ],
      submit: {
        id: 'send-ingest',
        label: 'Nạp và lập chỉ mục',
        run: (values) => {
          notify('Đang xử lý văn bản…');
          call<{ passages: number }>('/api/knowledge', 'POST', { ...values }).then(
            async ({ passages }) => {
              await refresh();
              notify(`Đã tách ${passages} đoạn, chờ duyệt`);
            },
            (error: unknown) => notify(messageOf(error)),
          );
          return {};
        },
      },
    },
  ];
}
