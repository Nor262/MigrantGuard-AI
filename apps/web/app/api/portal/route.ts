// Screen data with no dedicated API: per worker, or shared by a staff team.
import { blankRows, recordCollections, type Role, type Row } from '@migrantguard/app-core';
import { jsonResponse } from '@/lib/api-helpers';
import { portalRecords } from '@/lib/db/portal-records';
import { persistState } from '@/lib/db/postgres';
import { ApiError, defineRoute, readJson } from '@/lib/http/route';
import type { SignedSessionPayload } from '@/lib/server-auth';
import { invalidRows } from '@/lib/portal-rows';
import { applyLocks } from '@/lib/account-locks';
import { publishLaw } from '@/lib/law-publish';
import { forward, ownVerification } from '@/lib/portal-forward';
import { APPEND_ONLY, govern } from '@/lib/portal-rules';
import { recordAudit } from '@/lib/server-store';

const ROLE: Record<SignedSessionPayload['role'], Role> = {
  worker: 'worker',
  specialist: 'specialist',
  admin: 'operator',
};

/** Records of one person even among staff, who otherwise share theirs. */
const PERSONAL = ['verification'];

/** Workers own their records; staff of one kind share theirs. Nobody can name another owner. */
function scope(session: SignedSessionPayload) {
  const role = ROLE[session.role];
  const allowed = recordCollections(role).filter((name) => role !== 'worker' || name !== 'rules');
  const ownerOf = (name: string) =>
    role === 'worker' || PERSONAL.includes(name) ? session.sub : `org:${role}`;
  return { role, ownerOf, allowed };
}

export const GET = defineRoute({ signIn: 'Cần đăng nhập để xem hồ sơ.' }, ({ session }) => {
  const { role, ownerOf, allowed } = scope(session);
  const sets = Object.fromEntries(
    allowed.flatMap((name) => {
      const set = portalRecords().get(`${ownerOf(name)}/${name}`);
      return set ? [[name, set]] : [];
    }),
  );
  if (role === 'worker') {
    const approved = portalRecords().get('org:operator/rules');
    sets.rules = { version: 0, rows: approved?.rows.filter((rule) => rule.status === 'Đang dùng') ?? [] };
  }
  return jsonResponse({ sets });
});

export const PATCH = defineRoute(
  { signIn: 'Cần đăng nhập để lưu hồ sơ.' },
  async ({ req, store, session }) => {
    const body = await readJson(req, 512 * 1024);
    const { role, ownerOf, allowed } = scope(session);
    const collection = String(body.collection ?? '');
    if (!allowed.includes(collection)) throw new ApiError(403, 'Vai trò này không được ghi mục dữ liệu đó.');
    // shortcut: logs share the body limit; give them their own table before they reach it.
    const problem = invalidRows(body.rows, APPEND_ONLY.includes(collection) ? 5000 : 500);
    if (problem) throw new ApiError(400, problem);

    const key = `${ownerOf(collection)}/${collection}`;
    const saved = portalRecords().get(key);
    const current = saved?.version ?? 0;
    if (body.version !== current) throw new ApiError(409, 'Dữ liệu đã thay đổi ở nơi khác.');

    const before = saved?.rows ?? blankRows(collection, session.displayName);
    let rows = body.rows as Row[];
    if (role === 'specialist' && collection === 'verification') rows = ownVerification(before, rows);
    let notice: string | undefined;
    if (role === 'operator') {
      const actor = { id: session.sub, name: session.displayName };
      const ruling = govern(collection, before, rows, actor);
      const audit = (action: string, outcome: 'allowed' | 'denied') =>
        recordAudit(store, {
          actorId: actor.id,
          actorRole: 'admin',
          action,
          target: collection,
          outcome,
          detail: actor.name,
        });
      if (ruling.problem) {
        audit(ruling.problem, 'denied');
        await persistState();
        throw new ApiError(403, ruling.problem);
      }
      ruling.events.forEach((event) => audit(event, 'allowed'));
      ({ rows, notice } = ruling);
    }
    if (role === 'operator' && collection === 'accountLocks') {
      const refused = applyLocks(store.accounts, before, rows);
      if (refused) throw new ApiError(400, refused);
    }
    if (role === 'operator' && collection === 'lawRules') {
      store.lawPacks = publishLaw(store.lawPacks, rows, new Date().toISOString().slice(0, 10));
    }
    portalRecords().set(key, { version: current + 1, rows });
    const from = { role, id: session.sub, name: session.displayName };
    forward(portalRecords(), from, collection, before, rows);
    return jsonResponse({ version: current + 1, notice });
  },
);
