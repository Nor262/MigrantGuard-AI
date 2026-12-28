import assert from 'node:assert/strict';
import { test } from 'node:test';
import { govern } from './portal-rules';

const huy = { id: 'u-huy', name: 'Huy' };
const mai = { id: 'u-mai', name: 'Mai' };
const an = { id: 'u-an', name: 'An' };
const pack = { id: 'c1', country: 'Nước B', pack: 'rc1', state: 'Đang kiểm thử' };
const approve = (rows: ReturnType<typeof govern>['rows']) => rows.map((r) => ({ ...r, state: 'Đã duyệt' }));

test('a law pack needs two approvers, neither of them the author', () => {
  const written = govern('countries', [], [pack], huy).rows;
  assert.equal(written[0]!.authorId, 'u-huy');
  assert.ok(govern('countries', written, approve(written), huy).problem);

  const first = govern('countries', written, approve(written), mai);
  assert.equal(first.rows[0]!.state, 'Đang kiểm thử');
  assert.ok(first.notice);
  assert.ok(govern('countries', first.rows, approve(first.rows), mai).problem);

  const second = govern('countries', first.rows, approve(first.rows), an);
  assert.equal(second.rows[0]!.state, 'Đã duyệt');
  assert.equal(second.problem, undefined);
});

test('signatures cannot be forged or carried over an edit', () => {
  assert.ok(govern('countries', [], [{ ...pack, state: 'Đã duyệt' }], huy).problem);
  const forged = govern('countries', [pack], [{ ...pack, approver1: 'u-x', state: 'Đã duyệt' }], huy);
  assert.equal(forged.rows[0]!.state, 'Đang kiểm thử');

  const signed = govern('countries', [pack], [{ ...pack, state: 'Đã duyệt' }], mai).rows;
  const edited = govern('countries', signed, [{ ...signed[0]!, pack: 'rc2' }], an).rows;
  assert.equal(edited[0]!.approver1, undefined);
});

test('radar policy keeps k and epsilon inside their bounds', () => {
  const policy = { id: 'radarPolicy', k: 20, epsilon: 'Theo chính sách đã duyệt', state: 'Đang áp dụng' };
  const save = (patch: object) =>
    govern('radarPolicy', [policy], [{ ...policy, state: 'Bản nháp', ...patch }], huy);
  assert.equal(save({ k: 10, epsilon: '1,5' }).problem, undefined);
  assert.ok(save({ k: 4 }).problem);
  assert.ok(save({ epsilon: '9' }).problem);
  assert.ok(save({ epsilon: 'tùy ý' }).problem);
});

test('verification is blocked while papers are missing or expired', () => {
  const now = new Date(2026, 11, 24);
  const applicant = {
    id: 'a1',
    org: 'Tổ chức A',
    group: 'Chuyên viên',
    expires: '30/06/2027',
    state: 'Chờ xác minh',
  };
  const decide = (row: typeof applicant) =>
    govern('applicants', [row], [{ ...row, state: 'Đã duyệt' }], huy, now).problem;
  assert.equal(decide(applicant), undefined);
  assert.ok(decide({ ...applicant, expires: '01/10/2026' }));
  assert.ok(decide({ ...applicant, expires: '' }));
  assert.ok(decide({ ...applicant, state: 'Cần bổ sung' }));
});

test('logs only grow and carry the real actor', () => {
  const line = { id: 'l1', text: 'Tiếp nhận', by: 'Security' };
  assert.ok(govern('incidentLog', [line], [], huy).problem);
  assert.ok(govern('incidentLog', [line], [{ ...line, text: 'khác' }], huy).problem);
  const added = govern('incidentLog', [line], [{ id: 'l2', text: 'Mới', by: 'ai đó' }, line], mai);
  assert.equal(added.rows[0]!.by, 'Mai');
});
