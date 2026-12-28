// The signed-in account's documents: upload one (and read what is on it), or fetch it back.
import { jsonResponse } from '@/lib/api-helpers';
import { portalRecords } from '@/lib/db/portal-records';
import { formValues } from '@/lib/document-fields';
import { fileType, loadFile, MAX_FILE_BYTES, saveFile } from '@/lib/files';
import { ApiError, defineRoute, readJson } from '@/lib/http/route';
import { checkRateLimit } from '@/lib/server-store';

const SIGNED_IN = { signIn: 'Cần đăng nhập để xem tệp.' } as const;

/** Empty when the reader is off or fails: the person then types the figures. */
async function read(data: Buffer, type: string): Promise<Record<string, string>> {
  const base = process.env.AI_SEARCH_URL;
  if (!base) return {};
  try {
    const res = await fetch(`${base}/read`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ image: data.toString('base64'), type }),
      signal: AbortSignal.timeout(90_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return formValues(((await res.json()) as { fields: [string, string][] }).fields);
  } catch (error) {
    console.warn('Document reader unavailable:', error instanceof Error ? error.message : error);
    return {};
  }
}

export const POST = defineRoute(SIGNED_IN, async ({ req, session }) => {
  if (!checkRateLimit(`files:${session.sub}`, 20, 60_000).allowed)
    throw new ApiError(429, 'Bạn tải tệp quá nhanh. Thử lại sau một phút.');
  const body = await readJson(req, 6 * 1024 * 1024);
  const data = Buffer.from(String(body.data ?? ''), 'base64');
  const type = fileType(data);
  if (!type || data.length > MAX_FILE_BYTES)
    throw new ApiError(400, 'Chọn ảnh JPEG, PNG, WebP hoặc tệp PDF dưới 4 MB.');
  const name = String(body.name ?? '').slice(0, 120) || 'tep';
  const id = await saveFile(session.sub, { name, type, data });
  if (!id) throw new ApiError(409, 'Tài khoản đã đạt số tệp tối đa.');
  return jsonResponse({ id, fields: await read(data, type) });
});

export const GET = defineRoute(SIGNED_IN, async ({ req, session }) => {
  const id = new URL(req.url).searchParams.get('id') ?? '';
  let file = await loadFile(session.sub, id);
  if (!file && session.role === 'admin') {
    // Operators may open only the papers a specialist sent them to review.
    const sent = portalRecords()
      .get('org:operator/applicants')
      ?.rows.find((row) => row.fileId === id && row.id.startsWith('app-'));
    if (sent) file = await loadFile(sent.id.slice('app-'.length), id);
  }
  if (!file) throw new ApiError(404, 'Không tìm thấy tệp.');
  return jsonResponse({ name: file.name, type: file.type, data: file.data.toString('base64') });
});
