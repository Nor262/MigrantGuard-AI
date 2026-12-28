import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Row } from '@migrantguard/app-core';
import { forward, operatorChannels, ownVerification, type Records } from './portal-forward';

const worker = { role: 'worker', id: 'w1', name: 'Lan' };
const specialist = { role: 'specialist', id: 's1', name: 'Khoa' };
const operator = { role: 'operator', id: 'o1', name: 'Huy' };
const rows = (records: Records, key: string) => records.get(key)!.rows;

test('a specialist submission reaches operators and their decision comes back', () => {
  const records: Records = new Map();
  const forged: Row[] = [{ id: 'verification', org: 'A', state: 'Đã duyệt' }];
  assert.equal(ownVerification([], forged)[0]!.state, 'Chưa nộp');

  const approved: Row[] = [{ id: 'verification', org: 'A', state: 'Đã duyệt' }];
  assert.equal(ownVerification(approved, approved)[0]!.state, 'Đã duyệt');
  assert.equal(ownVerification(approved, [{ ...approved[0]!, org: 'B' }])[0]!.state, 'Chưa nộp');

  const sent: Row[] = [
    { id: 'verification', org: 'A', group: 'G', expires: '01/01/2030', state: 'Chờ xác minh' },
  ];
  records.set('s1/verification', { version: 1, rows: sent });
  forward(records, specialist, 'verification', [], sent);
  const applicants = rows(records, 'org:operator/applicants');
  assert.equal(applicants[0]!.name, 'Khoa');

  forward(records, operator, 'applicants', applicants, [{ ...applicants[0]!, state: 'Đã duyệt' }]);
  assert.equal(rows(records, 's1/verification')[0]!.state, 'Đã duyệt');
});

test('a reported answer arrives masked and only once', () => {
  const records: Records = new Map();
  const flag: Row[] = [{ id: 'aiFlags-1', question: 'Gọi 0912345678 được không', reason: 'Khác' }];
  forward(records, worker, 'aiFlags', [], flag);
  forward(records, worker, 'aiFlags', flag, flag);
  const reported = rows(records, 'org:operator/aiFlags');
  assert.equal(reported.length, 1);
  assert.ok(!String(reported[0]!.question).includes('0912345678'));
});

test('only verified channels reach workers', () => {
  const records: Records = new Map();
  records.set('org:operator/channels', {
    version: 1,
    rows: [
      { id: 'c1', name: 'A', state: 'Đã xác minh', kind: 'Pháp lý', language: 'vi, en' },
      { id: 'c2', name: 'B', state: 'Chờ xác minh' },
    ],
  });
  assert.deepEqual(
    operatorChannels(records).map((c) => [c.name, c.type, c.languages]),
    [['A', 'embassy', ['vi', 'en']]],
  );
});
