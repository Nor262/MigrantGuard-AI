import test from 'node:test';
import assert from 'node:assert/strict';
import {
  diffLawPacksSynthetic,
  evaluateRcnTimeline,
  queryLawRulesBitemporal,
} from './legal';
import { INITIAL_LAW_PACKS, INITIAL_RCN_MILESTONES } from './seed-data';

test('bitemporal query returns approved jurisdiction pack and blocks unsupported countries', () => {
  const tw = queryLawRulesBitemporal({
    lawPacks: INITIAL_LAW_PACKS,
    countryCode: 'TW',
    asOfDate: '2026-11-15',
  });
  assert.equal(tw.supported, true);
  assert.equal(tw.lawPack?.version, '2026.11');
  assert.ok(tw.rules.length >= 3);

  // Saudi Arabia has no approved pack -> MUST return unsupported, never substitute TW/KR
  const sa = queryLawRulesBitemporal({
    lawPacks: INITIAL_LAW_PACKS,
    countryCode: 'SA',
    asOfDate: '2026-11-15',
  });
  assert.equal(sa.supported, false);
  assert.equal(sa.lawPack, null);
  assert.equal(sa.rules.length, 0);

  // Japan draft pack is pending_review -> MUST NOT be returned as approved
  const jp = queryLawRulesBitemporal({
    lawPacks: INITIAL_LAW_PACKS,
    countryCode: 'JP',
    asOfDate: '2026-12-15',
  });
  assert.equal(jp.supported, false);
});

test('RCN timeline evaluator finds notice-period violation and produces counterexample', () => {
  const res = evaluateRcnTimeline(INITIAL_RCN_MILESTONES);
  assert.equal(res.feasible, false);
  assert.equal(res.violations.length, 1);
  assert.equal(res.violations[0].milestoneId, 'rcn-1');
  assert.match(res.violations[0].counterexample, /Phản ví dụ/);
});

test('Legal Impact Lab diffs two versions on synthetic fixtures', () => {
  const v1 = INITIAL_LAW_PACKS.find((p) => p.id === 'lp-tw-2026-11')!;
  const v2 = INITIAL_LAW_PACKS.find((p) => p.id === 'lp-tw-2026-12-rc1')!;
  const diff = diffLawPacksSynthetic(v1, v2);
  const otRow = diff.find((d) => d.topic === 'overtime');
  assert.ok(otRow);
  assert.equal(otRow.impact, 'favorable');
});
