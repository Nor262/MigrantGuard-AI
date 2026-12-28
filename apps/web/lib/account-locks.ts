// The operator's "Khóa tài khoản": each row added or removed in `accountLocks` suspends or restores an account.
import type { Row } from '@migrantguard/app-core';
import type { StoredAccount } from './server-store';

/** A problem refuses the whole save; nothing is changed then. */
export function applyLocks(accounts: StoredAccount[], before: Row[], after: Row[]): string | null {
  const contactOf = (row: Row) =>
    String(row.account ?? '')
      .trim()
      .toLowerCase();
  const find = (contact: string) => accounts.filter((a) => a.contact.toLowerCase() === contact);
  const known = new Set(before.map((row) => row.id));
  const added = after.filter((row) => !known.has(row.id)).map(contactOf);
  for (const contact of added) {
    const matches = find(contact);
    if (!matches.length) return `Không có tài khoản nào dùng ${contact || 'liên hệ này'}.`;
    // Locking an operator could leave nobody able to undo it.
    if (matches.some((a) => a.role === 'admin')) return 'Không khóa được tài khoản vận hành từ đây.';
  }
  const locked = new Set(after.map(contactOf));
  for (const contact of [...added, ...before.map(contactOf)])
    for (const account of find(contact)) account.suspended = locked.has(contact);
  return null;
}
