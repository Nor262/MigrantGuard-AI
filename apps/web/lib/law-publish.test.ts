import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inForce, lawProblem, publishLaw } from './law-publish';
import { queryLawRulesBitemporal } from './legal';
import { INITIAL_LAW_PACKS } from './seed-data';

const row = {
  id: 'a1',
  country: 'Đài Loan',
  topic: 'Làm thêm giờ',
  title: 'Mức mới',
  summary: 'Tính 1.5×.',
  source: 'Điều 99',
  effective: '01/06/2026',
  status: 'Đang dùng',
};
const ask = (packs: typeof INITIAL_LAW_PACKS, day: string) =>
  queryLawRulesBitemporal({ lawPacks: packs, countryCode: 'TW', asOfDate: day, topic: 'overtime' }).rules;

test('an approved article replaces the shipped one only once it is in force', () => {
  const packs = publishLaw(INITIAL_LAW_PACKS, [row], '2026-02-01');
  assert.deepEqual(ask(packs, '2026-07-01').map((r) => r.title), ['Mức mới']);
  assert.deepEqual(ask(packs, '2026-03-01'), ask(INITIAL_LAW_PACKS, '2026-03-01'));
  const shown = inForce(packs, '2026-07-01').flatMap((p) => p.rules);
  assert.equal(shown.filter((r) => r.jurisdiction === 'TW' && r.topic === 'overtime').length, 1);
});

test('a draft is not published, and withdrawing restores the shipped law', () => {
  const drafted = publishLaw(INITIAL_LAW_PACKS, [{ ...row, status: 'Chờ duyệt' }], '2026-02-01');
  assert.deepEqual(drafted, INITIAL_LAW_PACKS);
  const withdrawn = publishLaw(publishLaw(INITIAL_LAW_PACKS, [row], '2026-02-01'), [], '2026-02-02');
  assert.deepEqual(withdrawn, INITIAL_LAW_PACKS);
});

test('a country with no shipped pack gets the operator one', () => {
  const packs = publishLaw(INITIAL_LAW_PACKS, [{ ...row, country: 'Úc' }], '2026-07-01');
  const found = queryLawRulesBitemporal({ lawPacks: packs, countryCode: 'AU', asOfDate: '2026-07-01' });
  assert.equal(found.rules.length, 1);
});

test('incomplete or unknown articles are refused', () => {
  assert.equal(lawProblem(row), null);
  assert.ok(lawProblem({ ...row, country: 'toString' }));
  assert.ok(lawProblem({ ...row, source: ' ' }));
  assert.ok(lawProblem({ ...row, effective: '31/02/2026' }));
});
