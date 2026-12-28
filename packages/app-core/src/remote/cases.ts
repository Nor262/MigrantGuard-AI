import type { Row } from '../model.js';
import type { Source } from './mirror.js';
import type { Call } from './request.js';
import { viDate } from './worker.js';

export interface ServerCase {
  id: string;
  code: string;
  topic: string;
  priority: 'high' | 'medium' | 'low';
  status: 'open' | 'in_review' | 'waiting_worker' | 'escalated' | 'closed';
  grantId: string;
  assignedSpecialistName: string | null;
  sharedSummary: string;
  sharedFields: { label: string }[];
  messages: { id: string; senderRole: string; text: string; createdAt: string }[];
}

export interface ServerGrant {
  id: string;
  recipientName: string;
  purpose: string;
  status: 'active' | 'revoked' | 'expired';
  expiresAt: string;
}

const PRIORITY = { high: 'Cao', medium: 'Trung bình', low: 'Thấp' } as const;
const priorityOf = (label: unknown) =>
  (Object.keys(PRIORITY) as (keyof typeof PRIORITY)[]).find((key) => PRIORITY[key] === label) ?? 'medium';

const STATE: Record<ServerCase['status'], string> = {
  open: 'Đang xử lý',
  in_review: 'Đang xử lý',
  waiting_worker: 'Đã trả lời',
  escalated: 'Chờ xác minh',
  closed: 'Đã đóng',
};

const daysLeft = (grant: ServerGrant | undefined, now: number) =>
  grant && grant.status === 'active'
    ? Math.max(0, Math.ceil((Date.parse(grant.expiresAt) - now) / 86_400_000))
    : 0;

export function caseRows(cases: ServerCase[], grants: ServerGrant[], now = Date.now()) {
  const code = (c: ServerCase) => c.code.replace('Ca ', '');
  return {
    cases: cases.map((c) => ({
      id: c.id,
      code: code(c),
      topic: c.topic,
      priority: PRIORITY[c.priority],
      owner: c.assignedSpecialistName ?? '',
      days: daysLeft(
        grants.find((g) => g.id === c.grantId),
        now,
      ),
      state: STATE[c.status],
      question: c.sharedSummary,
      grantedItems: c.sharedFields.map((f) => f.label).join(', ') || 'Mô tả của người dùng',
    })),
    // Newest first, the order the portal stores them in.
    caseMessages: cases.flatMap((c) =>
      c.messages
        .map((m) => ({
          id: m.id,
          code: code(c),
          from: m.senderRole === 'worker' ? 'me' : 'them',
          text: m.text,
          at: viDate(m.createdAt),
        }))
        .reverse(),
    ),
    myCases: cases.map((c) => ({
      id: c.id,
      code: code(c),
      topic: c.topic,
      state: c.status === 'waiting_worker' ? 'Chờ bạn' : STATE[c.status],
      note: c.status === 'waiting_worker' ? 'Chuyên viên đã trả lời' : 'Đã gửi',
    })),
    grants: grants.map((g) => {
      const own = cases.find((c) => c.grantId === g.id);
      return {
        id: g.id,
        who: g.recipientName,
        item: own ? `Gói hồ sơ ca ${code(own)}` : g.purpose,
        until: viDate(g.expiresAt),
        state: g.status === 'active' ? 'Đang hiệu lực' : g.status === 'revoked' ? 'Đã thu hồi' : 'Đã hết hạn',
      };
    }),
  } satisfies Record<string, Row[]>;
}

export function caseSource(
  call: Call,
  role: 'worker' | 'specialist',
  warn: (message: string) => void,
): Source {
  const patch = (caseId: string, body: Record<string, unknown>) =>
    call('/api/cases', 'PATCH', { caseId, ...body });
  return {
    collections:
      role === 'worker' ? ['myCases', 'cases', 'caseMessages', 'grants'] : ['cases', 'caseMessages'],
    async load() {
      const [{ cases }, { grants }] = await Promise.all([
        call<{ cases: ServerCase[] }>('/api/cases'),
        call<{ grants: ServerGrant[] }>('/api/grants'),
      ]);
      return caseRows(cases, grants);
    },
    async send(changes, known) {
      const { myCases, cases, caseMessages, grants } = changes;
      if (role === 'specialist') {
        if (caseMessages!.added.length) warn('Chưa gửi. Hãy trả lời ở khung có kiểm tra an toàn.');
        for (const { before, after } of cases!.edited) {
          if (after.owner !== before.owner) {
            await patch(after.id, { action: 'assign' });
            warn('Máy chủ chỉ cho tự nhận ca, nên ca được giao cho chính bạn.');
          }
          if (after.priority !== before.priority)
            await patch(after.id, { action: 'priority', priority: priorityOf(after.priority) });
          if (after.state !== before.state && after.state === 'Đã đóng')
            await patch(after.id, { action: 'close' });
          if (after.state !== before.state && after.state === 'Đã mở lại')
            await patch(after.id, { action: 'reopen' });
        }
        return;
      }
      for (const row of myCases!.added) {
        const question = String(cases!.rows.find((c) => c.code === row.code)?.question ?? '');
        // The request form carries the consent tick that this grant records.
        const { grant } = await call<{ grant: ServerGrant }>('/api/grants', 'POST', {
          explicitConsentConfirmed: true,
          purpose: row.topic,
          scopeFields: ['Mô tả vụ việc'],
          redactedFields: [],
        });
        await call('/api/cases', 'POST', { grantId: grant.id, topic: row.topic, sharedSummary: question });
      }
      for (const message of [...caseMessages!.added].reverse()) {
        const target = known.myCases?.find((c) => c.code === message.code);
        // A new case already carries its description as the first message.
        if (target) await patch(target.id, { action: 'worker-message', text: message.text });
        else if (!myCases!.added.length) warn('Hãy mở một yêu cầu hỗ trợ trước khi nhắn.');
      }
      for (const { before, after } of grants!.edited)
        if (before.state !== after.state && after.state === 'Đã thu hồi')
          await call('/api/grants', 'PATCH', { grantId: after.id, action: 'revoke' });
      if (grants!.added.length && !myCases!.added.length)
        warn('Máy chủ chỉ tạo quyền chia sẻ khi bạn mở ca.');
    },
  };
}
