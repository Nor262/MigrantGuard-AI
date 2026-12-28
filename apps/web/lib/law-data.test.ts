import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { lawProblem } from './law-publish';
import { invalidRows } from './portal-rows';

test('the Japan articles are accepted as they are and wait for a human review', () => {
  const rows = JSON.parse(fs.readFileSync(new URL('../data/luat-jp.json', import.meta.url), 'utf8'));
  assert.equal(invalidRows(rows), null);
  assert.equal(new Set(rows.map((r: { topic: string }) => r.topic)).size, 6);
  for (const row of rows) {
    assert.equal(lawProblem(row), null, row.id);
    assert.equal(row.status, 'Chờ duyệt');
  }
  // All 47 prefectures are listed.
  assert.equal(rows[0].summary.split('(yên/giờ): ')[1].split('. Bình quân')[0].split(', ').length, 47);
});
