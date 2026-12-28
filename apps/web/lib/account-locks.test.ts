import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyLocks } from './account-locks';
import type { StoredAccount } from './server-store';

const account = (contact: string, role: string) => ({ contact, role }) as StoredAccount;

test('a lock row suspends the account and removing it restores it', () => {
  const accounts = [account('a@x.test', 'worker'), account('boss@x.test', 'admin')];
  const row = { id: 'l1', account: ' A@x.test ' };
  assert.equal(applyLocks(accounts, [], [row]), null);
  assert.equal(accounts[0]!.suspended, true);
  assert.equal(applyLocks(accounts, [row], []), null);
  assert.equal(accounts[0]!.suspended, false);
});

test('unknown and operator accounts are refused without changes', () => {
  const accounts = [account('a@x.test', 'worker'), account('boss@x.test', 'admin')];
  const lock = (contact: string) => ({ id: contact, account: contact });
  assert.match(applyLocks(accounts, [], [lock('a@x.test'), lock('no@x.test')])!, /Không có tài khoản/);
  assert.match(applyLocks(accounts, [], [lock('boss@x.test')])!, /vận hành/);
  assert.equal(accounts[0]!.suspended, undefined);
});
