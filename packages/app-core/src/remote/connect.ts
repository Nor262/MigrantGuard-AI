// What a signed-in server account gets on both web and app.
import { payContext } from '../assistant.js';
import { workCountry } from '../law.js';
import type { Ctx } from '../context.js';
import { langOf } from '../i18n/index.js';
import type { Block, Role } from '../model.js';
import { currentSession } from '../auth.js';
import type { Store } from '../store.js';
import type { Remote } from './account.js';
import { caseSource } from './cases.js';
import { API_BACKED, blankRows, recordCollections } from './collections.js';
import { knowledgeBlocks, knowledgeSource } from './knowledge.js';
import { mirror, type Mirror } from './mirror.js';
import { recordSource } from './records.js';
import { messageOf } from './request.js';
import { workerSource } from './worker.js';

/**
 * Loads the account's data and keeps it in step. Call `stop`, then `store.reset()`, on sign out.
 */
export function startServerSync(
  store: Store,
  remote: Remote,
  role: Role,
  accountName: string,
  warn: (message: string) => void,
) {
  // Sample records go before anything is fetched, so a failed load shows an empty account.
  for (const name of [...recordCollections(role), ...API_BACKED[role]])
    store.replace(name, API_BACKED[role].includes(name as never) ? [] : blankRows(name, accountName));
  const sources = [recordSource(remote.call, role, accountName)];
  if (role === 'worker') sources.push(workerSource(remote.call));
  if (role === 'operator') sources.push(knowledgeSource(remote.call));
  else sources.push(caseSource(remote.call, role, warn));
  const mirrors: Mirror[] = [];
  let stopped = false;
  let failed = false;
  // Once this person is no longer signed in, nothing in the store is theirs to send.
  const owner = currentSession(store)?.email;
  const active = () => currentSession(store)?.email === owner;
  const ready = Promise.all(
    sources.map((source) =>
      mirror(store, source, warn, active).then(
        (m) => {
          if (stopped) m.stop();
          else mirrors.push(m);
        },
        (error: unknown) => {
          failed = true;
          warn(`Không tải được dữ liệu: ${messageOf(error)}`);
        },
      ),
    ),
  ).then(() => !failed);
  return {
    ready,
    idle: async () => {
      await ready;
      for (const m of mirrors) await m.idle();
    },
    refresh: async () => {
      await Promise.all(mirrors.map((m) => m.refresh()));
    },
    stop: () => {
      stopped = true;
      for (const m of mirrors) m.stop();
    },
  };
}

const CHECKS = [
  ['noLegalConclusion', 'Không đưa ra kết luận pháp lý'],
  ['sourcesCited', 'Đã dẫn nguồn'],
  ['safetyChecked', 'Đã kiểm tra dấu hiệu nguy hiểm'],
  ['noPiiLeak', 'Không lộ thông tin cá nhân'],
  ['plainLanguage', 'Viết dễ hiểu'],
  ['nextStepClear', 'Nêu rõ bước tiếp theo'],
] as const;

/** Stores with a question on its way to the assistant. */
const asking = new WeakSet<object>();

/** Adjusts a screen's blocks for a server account: real assistant, real replies, no sample figures. */
export function connectBlocks(
  blocks: Block[],
  options: {
    slug: string;
    role: Role;
    ctx: Ctx;
    remote: Remote;
    notify: (message: string) => void;
    /** Re-reads server data after a reply. */
    refresh: () => Promise<void>;
  },
): Block[] {
  const { slug, role, ctx, remote, notify, refresh } = options;
  const failed = (error: unknown) => notify(messageOf(error));
  const real = blocks
    .filter((block) => !block.sample)
    // The sample verification results must not sit next to a real person's case.
    .filter((block) => !('id' in block && block.id === 'verify' && role === 'specialist'))
    .map((block) =>
      block.type === 'kpis' ? { ...block, items: block.items.filter((item) => !item.sample) } : block,
    );

  if (slug === 'nguon-luat' && role === 'operator')
    return [
      // The sample source table is replaced by the real one.
      ...real.filter((block) => !('title' in block && block.title === 'Nguồn chính thức')),
      ...knowledgeBlocks(ctx.db, remote.call, notify, refresh),
    ];

  if (slug === 'tro-ly')
    return real.map((block) =>
      block.type !== 'chat'
        ? block
        : {
            ...block,
            send: (question: string) => {
              if (!question.trim()) return { errors: { text: 'Nhập câu hỏi' } };
              // One question at a time: a second send would only spend the rate limit.
              if (asking.has(ctx.db)) return { errors: { text: 'Đang trả lời câu trước, chờ một chút.' } };
              asking.add(ctx.db);
              ctx.db.insert('chat', { from: 'me', text: question.trim(), source: '' });
              const reply = ctx.db.insert('chat', { from: 'them', text: 'Đang tra cứu nguồn…', source: '' });
              const country = workCountry(ctx.db);
              remote
                .ask(
                  question.trim(),
                  langOf(ctx.db),
                  country,
                  payContext(
                    ctx.db.get('contracts', 'contract'),
                    String(ctx.db.get('settings', 'settings')?.recordCurrency || 'VND'),
                  ),
                )
                .then(
                  (answer) => {
                    const text = answer.text.trim() || 'Trợ lý chưa trả về nội dung. Hãy hỏi lại.';
                    ctx.db.update('chat', reply.id, {
                      ...answer,
                      text: country
                        ? text
                        : `${text}\nHãy thêm nơi làm ở màn Bối cảnh việc làm để hỏi đúng luật nước đó.`,
                    });
                  },
                  (error: unknown) => {
                    ctx.db.update('chat', reply.id, { text: `Chưa trả lời được: ${messageOf(error)}` });
                    failed(error);
                  },
                )
                .finally(() => asking.delete(ctx.db));
              return {};
            },
          },
    );
  if (role !== 'specialist') return real;

  return real.flatMap((block): Block[] => {
    if (block.type !== 'chat') return [block];
    const code = ctx.db.get('settings', 'settings')?.staffCase;
    const open = ctx.db.list('cases').filter((c) => c.state !== 'Đã đóng');
    const target = open.find((c) => c.code === code) ?? open[0];
    const history: Block = {
      type: 'list',
      id: 'messages',
      title: target ? `Trao đổi ca ${String(target.code)}` : 'Trao đổi',
      empty: 'Chưa có tin nhắn.',
      items: block.messages.map((m) => ({
        id: m.id,
        title: m.text,
        sub: m.from === 'me' ? 'Bạn' : 'Người lao động',
        meta: m.source,
        icon: 'chat',
        tone: m.from === 'me' ? 'blue' : 'grey',
      })),
    };
    if (!target) return [history];
    return [
      history,
      {
        type: 'form',
        id: `reply-${target.id}`,
        title: 'Trả lời người dùng',
        fields: [
          { key: 'text', label: 'Nội dung trả lời', type: 'textarea', required: true },
          ...CHECKS.map(([key, label]) => ({ key, label, type: 'bool' as const, required: true })),
        ],
        submit: {
          id: 'send-reply',
          label: 'Gửi trả lời',
          run: (values) => {
            remote
              .call('/api/cases', 'PATCH', {
                caseId: target.id,
                action: 'reply',
                text: String(values.text),
                // The server refuses a reply unless all six are confirmed.
                checklist: Object.fromEntries(CHECKS.map(([key]) => [key, values[key] === true])),
              })
              .then(async () => {
                await refresh();
                notify('Đã gửi cho người dùng');
              }, failed);
            return {};
          },
        },
      },
    ];
  });
}
