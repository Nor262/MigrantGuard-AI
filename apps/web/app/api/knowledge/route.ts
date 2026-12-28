// Ingesting official texts (admin) and searching the approved ones (anyone signed in).
import crypto from 'node:crypto';
import { findEvidence } from '@/lib/ai/evidence';
import { buildPassages } from '@/lib/ai/passages';
import { jsonResponse } from '@/lib/api-helpers';
import { lawPassages } from '@/lib/db/law-passages';
import { ApiError, defineRoute, readJson } from '@/lib/http/route';
import { isSafeUrl, sanitizePlainText } from '@/lib/security';
import { recordAudit } from '@/lib/server-store';

const ADMIN = {
  signIn: 'Cần đăng nhập quản trị.',
  only: { role: 'admin', message: 'Chỉ quản trị viên.' },
} as const;

export const GET = defineRoute({ signIn: 'Cần đăng nhập để tra cứu.' }, async ({ req, store, session }) => {
  const query = req.nextUrl.searchParams.get('q')?.slice(0, 1600);
  if (query) {
    const country = req.nextUrl.searchParams.get('country') ?? 'TW';
    return jsonResponse({ results: await findEvidence(query, country) });
  }
  if (session.role !== 'admin') throw new ApiError(403, 'Chỉ quản trị viên xem được danh sách nguồn.');
  const counts = new Map<string, number>();
  for (const p of lawPassages()) counts.set(p.sourceId, (counts.get(p.sourceId) ?? 0) + 1);
  return jsonResponse({
    sources: store.knowledgeSources.map((s) => ({ ...s, passages: counts.get(s.id) ?? 0 })),
  });
});

export const POST = defineRoute(ADMIN, async ({ req, store, session }) => {
  const body = await readJson(req, 600 * 1024);
  const title = sanitizePlainText(String(body.title ?? ''), 140);
  const authority = sanitizePlainText(String(body.authority ?? ''), 120);
  const countryCode = String(body.countryCode ?? '')
    .trim()
    .toUpperCase();
  const url = String(body.url ?? '').trim();
  const text = String(body.text ?? '');
  if (!title || !authority || !/^[A-Z]{2,3}$/.test(countryCode))
    throw new ApiError(400, 'Nhập tên văn bản, cơ quan ban hành và mã quốc gia (ví dụ TW).');
  if (!isSafeUrl(url) || !/^https?:\/\//.test(url)) throw new ApiError(400, 'Nhập địa chỉ nguồn http(s).');
  if (text.length > 400_000) throw new ApiError(400, 'Văn bản quá dài, hãy chia theo chương.');

  const id = `ks-${countryCode.toLowerCase()}-${crypto.randomBytes(4).toString('hex')}`;
  const passages = buildPassages(id, countryCode, text);
  if (!passages.length) throw new ApiError(400, 'Không trích được đoạn nào từ văn bản.');
  lawPassages().push(...passages);
  store.knowledgeSources.unshift({
    id,
    countryCode,
    title,
    authority,
    url,
    lastSyncedAt: new Date().toISOString().slice(0, 10),
    status: 'pending_review',
    rulesIndexed: passages.length,
  });
  recordAudit(store, {
    actorId: session.sub,
    actorRole: 'admin',
    action: 'Nạp văn bản luật',
    target: `${countryCode} · ${title}`,
    outcome: 'allowed',
    detail: `${passages.length} đoạn, chờ duyệt.`,
  });
  return jsonResponse({ id, passages: passages.length, preview: passages.slice(0, 3) }, 201);
});

export const PATCH = defineRoute(ADMIN, async ({ req, store, session }) => {
  const body = await readJson(req, 4 * 1024);
  const source = store.knowledgeSources.find((s) => s.id === body.sourceId);
  if (!source) throw new ApiError(404, 'Không tìm thấy nguồn.');
  if (body.action === 'approve') source.status = 'verified';
  else if (body.action === 'remove') {
    store.knowledgeSources = store.knowledgeSources.filter((s) => s !== source);
    const rest = lawPassages().filter((p) => p.sourceId !== source.id);
    lawPassages().splice(0, lawPassages().length, ...rest);
  } else throw new ApiError(400, 'Hành động không hợp lệ.');
  recordAudit(store, {
    actorId: session.sub,
    actorRole: 'admin',
    action: body.action === 'approve' ? 'Duyệt nguồn luật' : 'Gỡ nguồn luật',
    target: `${source.countryCode} · ${source.title}`,
    outcome: 'allowed',
    detail: '',
  });
  return jsonResponse({ ok: true });
});
