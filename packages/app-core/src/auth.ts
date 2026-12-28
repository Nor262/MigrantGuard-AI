import { sha256Hex } from '@migrantguard/domain';
import type { Role } from './model.js';
import type { Store } from './store.js';

export const ROLE_LABEL: Record<Role, string> = {
  worker: 'Người lao động',
  specialist: 'Chuyên viên',
  operator: 'Vận hành',
};

export const hashSecret = (email: string, secret: string) => sha256Hex(`${email.toLowerCase()}:${secret}`);

export interface Session {
  email: string;
  name: string;
  role: Role;
}

export type AuthResult = { ok: true; session: Session };

export function currentSession(db: Store): Session | null {
  const id = db.get('session', 'session')?.userId;
  const user = typeof id === 'string' ? db.get('users', id) : undefined;
  // Only accounts the server vouched for: a sample sign-in left on a device no longer counts.
  return user?.server
    ? { email: String(user.email), name: String(user.name), role: user.role as Role }
    : null;
}

const findUser = (db: Store, email: string) =>
  db.list('users').find((user) => String(user.email).toLowerCase() === email.trim().toLowerCase());

function start(db: Store, userId: string): AuthResult {
  db.remove('session', 'session');
  db.insert('session', { userId }, 'session');
  return { ok: true, session: currentSession(db)! };
}

/** Signs in someone the server has already authenticated. No password is kept here. */
export function adopt(db: Store, account: { email: string; name: string; role: Role }): AuthResult {
  const old = findUser(db, account.email);
  const values = { ...account, hash: '', server: true };
  const user = old ? (db.update('users', old.id, values), old) : db.insert('users', values);
  return start(db, user.id);
}

export const isServerAccount = (db: Store): boolean => {
  const session = currentSession(db);
  return Boolean(session && findUser(db, session.email)?.server);
};

export function logout(db: Store): void {
  db.remove('session', 'session');
}
