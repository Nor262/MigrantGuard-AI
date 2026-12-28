// End-to-end checks of the API against a running server with a database.
//   node scripts/e2e-backend.mjs                 create accounts and records
//   node scripts/e2e-backend.mjs --after-restart check they survived a restart
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASE = process.env.E2E_URL ?? 'http://localhost:3124';
const SPEC_CODE = process.env.SPECIALIST_ACCESS_CODE ?? 'local-test-spec-code';
const STATE = path.join(os.tmpdir(), 'mg-e2e-state.json');
const password = 'MatKhauThu12345';

async function call(pathname, { method = 'GET', token, body, cookie, status = 200 } = {}) {
  const res = await fetch(BASE + pathname, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(cookie && { Cookie: cookie }),
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  assert.equal(
    res.status,
    status,
    `${method} ${pathname} ${body?.action ?? ''} -> ${res.status} ${data.error ?? ''}`,
  );
  return { data, cookie: res.headers.get('set-cookie')?.split(';')[0] };
}
const auth = (body, extra) => call('/api/auth', { method: 'POST', body, ...extra });
const step = (name) => console.log(`ok  ${name}`);

if (process.argv.includes('--after-restart')) {
  const saved = JSON.parse(fs.readFileSync(STATE, 'utf8'));
  const { data } = await auth({ action: 'login', contact: saved.contact, password });
  const token = data.token;
  const records = (await call('/api/portal', { token })).data.sets;
  assert.equal(records.loans.rows[0].name, 'Vay thử');
  const worker = (await call('/api/worker', { token })).data.workspace;
  assert.equal(worker.workLogs.length, 1);
  assert.equal(worker.workLogs[0].endTime, '19:00');
  const cases = (await call('/api/cases', { token })).data.cases;
  assert.equal(cases[0].messages.length, 2);
  step('account, records, shift and case survived the restart');
  process.exit(0);
}

const contact = `e2e-${Date.now()}@example.test`;
const signup = await auth(
  { action: 'signup', contact, password, displayName: 'E2E', acceptedTerms: true },
  { status: 201 },
);
const worker = signup.data.token;
await call('/api/portal', { token: worker, status: 401 });
await auth({ action: 'login', contact, password }, { status: 403 });
await auth({ action: 'verify-otp', contact, code: signup.data.otpPreviewCode });
assert.ok(signup.cookie?.startsWith('mg_session='));
const restored = await auth({ action: 'restore' }, { cookie: signup.cookie });
assert.equal(restored.data.user.contact, contact);
assert.equal((await auth({ action: 'restore' })).data.user, null);
step('sign up, session cookie restores only with the cookie');

await call('/api/portal', { status: 401 });
const { rules: _approved, ...mine } = (await call('/api/portal', { token: worker })).data.sets;
assert.deepEqual(mine, {});
const row = { id: 'loans-1', name: 'Vay thử', remaining: 100, monthly: 10, note: '' };
const write = (version, extra = {}) =>
  call('/api/portal', {
    method: 'PATCH',
    token: worker,
    body: { collection: 'loans', version, rows: [row] },
    ...extra,
  });
assert.equal((await write(0)).data.version, 1);
await write(0, { status: 409 });
await call('/api/portal', {
  method: 'PATCH',
  token: worker,
  body: { collection: 'shifts', version: 0, rows: [] },
  status: 403,
});
await call('/api/portal', {
  method: 'PATCH',
  token: worker,
  body: { collection: 'loans', version: 1, rows: [{ id: 'x', nested: {} }] },
  status: 400,
});
step('portal records: sign in required, stale writes, foreign collections and bad rows refused');

const patch = (body, status) => call('/api/worker', { method: 'PATCH', token: worker, body, status });
const added = await patch({
  action: 'add-shift',
  date: '2026-12-20',
  startTime: '08:00',
  endTime: '17:00',
  breakMinutes: 60,
});
const shiftId = added.data.workspace.workLogs[0].id;
await patch({ action: 'update-shift', shiftId, date: '2026-12-20', startTime: '08:00', endTime: '19:00' });
const second = await patch({
  action: 'add-shift',
  date: '2026-12-21',
  startTime: '08:00',
  endTime: '17:00',
  breakMinutes: 60,
});
const other = second.data.workspace.workLogs.find((w) => w.id !== shiftId).id;
await patch({ action: 'delete-shift', shiftId: other });
const cost = await patch({
  action: 'add-cost',
  label: 'Vé',
  amountMinor: 500,
  kind: 'Đi lại',
  date: '2026-12-01',
});
assert.equal(cost.data.workspace.costLedger[0].kind, 'Đi lại');
assert.equal(cost.data.workspace.costLedger[0].date, '2026-12-01');
const costId = cost.data.workspace.costLedger[0].id;
await patch({ action: 'update-cost', costId, label: 'Vé xe', amountMinor: 600 });
await patch({ action: 'delete-cost', costId });
await patch({ action: 'delete-cost', costId }, 404);
step('shifts and costs can be edited and removed');

const grant = (
  await call('/api/grants', {
    method: 'POST',
    token: worker,
    body: { explicitConsentConfirmed: true, purpose: 'Tiền lương', redactedFields: [] },
    status: 201,
  })
).data.grant;
const supportCase = (
  await call('/api/cases', {
    method: 'POST',
    token: worker,
    body: { grantId: grant.id, topic: 'Tiền lương', sharedSummary: 'Chủ chưa trả lương' },
    status: 201,
  })
).data.supportCase;
const status = (await call('/api/auth')).data.privilegedStatus.specialist;
const staff = await auth({
  action: status.claimed || status.configuredByEnv ? 'privileged-login' : 'claim-privileged',
  role: 'specialist',
  passcode: SPEC_CODE,
});
const specialist = staff.data.token;
const reply = { caseId: supportCase.id, action: 'reply', text: 'Đã nhận' };
const act = (body, token, expected) => call('/api/cases', { method: 'PATCH', token, body, status: expected });
await act(reply, specialist, 400);
await act(
  {
    ...reply,
    checklist: Object.fromEntries(
      [
        'noLegalConclusion',
        'sourcesCited',
        'safetyChecked',
        'noPiiLeak',
        'plainLanguage',
        'nextStepClear',
      ].map((k) => [k, true]),
    ),
  },
  specialist,
);
step('case: a reply needs the six safety checks');

const strangerSignup = await auth(
  { action: 'signup', contact: `x-${contact}`, password, displayName: 'X', acceptedTerms: true },
  { status: 201 },
);
await auth({ action: 'verify-otp', contact: `x-${contact}`, code: strangerSignup.data.otpPreviewCode });
const stranger = strangerSignup.data.token;
// Approved rules are shared with every worker; nothing else of anyone's is.
const { rules: _shared, ...others } = (await call('/api/portal', { token: stranger })).data.sets;
assert.deepEqual(others, {});
assert.equal((await call('/api/cases', { token: stranger })).data.cases.length, 0);
await act({ caseId: supportCase.id, action: 'worker-message', text: 'chen ngang' }, stranger, 403);
assert.equal((await call('/api/portal', { token: specialist })).data.sets.loans, undefined);
step('one account cannot read or write another');

const adminStatus = (await call('/api/auth')).data.privilegedStatus.admin;
const admin = (
  await auth({
    action: adminStatus.claimed || adminStatus.configuredByEnv ? 'privileged-login' : 'claim-privileged',
    role: 'admin',
    passcode: process.env.ADMIN_SETUP_CODE ?? 'local-test-admin-code',
  })
).data.token;
// A made-up article with a made-up word, so earlier runs cannot satisfy the question.
const marker = `thunghiem${Date.now()}`;
const source = {
  title: 'Văn bản thử',
  authority: 'Cơ quan thử',
  countryCode: 'TW',
  url: 'https://example.test/law',
  text: `Điều 1. Phụ cấp ${marker}\nNgười lao động được nhận phụ cấp ${marker} mỗi tháng một lần theo hợp đồng.`,
};
await call('/api/knowledge', { method: 'POST', token: worker, body: source, status: 403 });
const ingested = (await call('/api/knowledge', { method: 'POST', token: admin, body: source, status: 201 }))
  .data;
const question = `Phụ cấp ${marker} nhận khi nào?`;
const search = async () =>
  (await call(`/api/knowledge?q=${encodeURIComponent(question)}&country=TW`, { token: worker })).data.results;
assert.equal((await search()).length, 0);
await call('/api/knowledge', {
  method: 'PATCH',
  token: admin,
  body: { sourceId: ingested.id, action: 'approve' },
});
assert.equal((await search())[0].quote.includes(marker), true);
const ask = (q) =>
  call('/api/agent', { method: 'POST', token: worker, body: { question: q, countryCode: 'TW', lang: 'vi' } });
const answered = (await ask(question)).data;
assert.ok(answered.answer.includes(marker) && answered.citations[0].includes('Văn bản thử'), answered.answer);
const refused = (await ask('Cách nấu phở bò ngon?')).data;
assert.ok(refused.answer.includes('Chưa tìm thấy căn cứ'), refused.answer);
assert.equal(refused.citations.length, 0);
await call('/api/knowledge', {
  method: 'PATCH',
  token: admin,
  body: { sourceId: ingested.id, action: 'remove' },
});
assert.equal((await search()).length, 0);
step('knowledge: admin only, searchable after approval, quoted with its source, refusal without evidence');

const reviewer = (
  await auth({
    action: 'privileged-login',
    role: 'admin',
    passcode: process.env.ADMIN_REVIEWER_CODE ?? 'local-test-review-code',
  })
).data.token;
const save = async (token, collection, change, status = 200) => {
  const set = (await call('/api/portal', { token })).data.sets[collection];
  const body = { collection, version: set?.version ?? 0, rows: change(set?.rows ?? []) };
  return (await call('/api/portal', { method: 'PATCH', token, body, status })).data;
};
const ruleId = `r${Date.now()}`;
const draft = { id: ruleId, code: 'OT', name: 'Thử', version: '0.1', value: 1, status: 'Chờ duyệt' };
const inUse = (rows) => rows.map((r) => (r.id === ruleId ? { ...r, status: 'Đang dùng' } : r));
await save(admin, 'rules', (rows) => [draft, ...rows]);
await save(admin, 'rules', inUse, 403);
await save(reviewer, 'rules', inUse);
const seen = (await call('/api/portal', { token: worker })).data.sets.rules.rows;
assert.ok(seen.some((r) => r.id === ruleId));
await call('/api/portal', {
  method: 'PATCH',
  token: worker,
  body: { collection: 'rules', version: 0, rows: [] },
  status: 403,
});
await save(admin, 'activity', (rows) => [{ id: `a${Date.now()}`, text: 'x' }, ...rows]);
await save(admin, 'activity', () => [], 403);
step(
  'operator rules: no self-approval, a second operator approves, workers read it, the log cannot be erased',
);

const lawId = `law${Date.now()}`;
const article = {
  id: lawId,
  country: 'Úc',
  topic: 'Phí môi giới',
  title: lawId,
  summary: 'Không thu phí của người lao động.',
  source: 'Điều 1',
  effective: '01/01/2026',
  status: 'Chờ duyệt',
};
const approveLaw = (rows) => rows.map((r) => (r.id === lawId ? { ...r, status: 'Đang dùng' } : r));
const readsLaw = async () =>
  (await call('/api/worker', { token: worker })).data.lawPacks.some((pack) =>
    pack.status === 'approved' && pack.rules.some((rule) => rule.title === lawId),
  );
await save(admin, 'lawRules', (rows) => [article, ...rows]);
await save(admin, 'lawRules', approveLaw, 403);
assert.equal(await readsLaw(), false);
await save(reviewer, 'lawRules', approveLaw);
assert.equal(await readsLaw(), true);
const lawIn = async (countryCode) =>
  JSON.stringify(
    (
      await call('/api/agent', {
        method: 'POST',
        token: worker,
        body: { question: `Phí môi giới ${lawId}?`, countryCode, lang: 'vi' },
      })
    ).data,
  );
assert.ok((await lawIn('AU')).includes(lawId), 'assistant cites the article of that country');
assert.ok(!(await lawIn('TW')).includes(lawId), 'another country never gets it');
await save(admin, 'lawRules', (rows) => rows.filter((r) => r.id !== lawId));
assert.equal(await readsLaw(), false);
step('law: written by one operator, approved by another, read by workers and assistant until withdrawn');

// What one role sends another.
const records = async (token) => (await call('/api/portal', { token })).data.sets;
await save(worker, 'aiFlags', (rows) => [
  { id: 'aiFlags-1', question: 'Gọi 0912345678', reason: 'Khác' },
  ...rows,
]);
const [flag] = (await records(admin)).aiFlags.rows;
assert.ok(flag.question.startsWith('Gọi') && !flag.question.includes('0912345678'));
const papers = { id: 'verification', org: `A-${Date.now()}`, group: 'Legal Expert', expires: '01/01/2030' };
await save(specialist, 'verification', () => [{ ...papers, state: 'Đã duyệt' }]);
assert.notEqual((await records(specialist)).verification.rows[0].state, 'Đã duyệt');
await save(specialist, 'verification', () => [{ ...papers, state: 'Chờ xác minh' }]);
await save(admin, 'applicants', (rows) =>
  rows.map((row) => (row.state === 'Chờ xác minh' ? { ...row, state: 'Đã duyệt' } : row)),
);
assert.equal((await records(specialist)).verification.rows[0].state, 'Đã duyệt');
const channel = { id: `c${Date.now()}`, name: 'Kênh e2e', country: 'A', language: 'vi', kind: 'Pháp lý' };
await save(admin, 'channels', (rows) => [
  { ...channel, contact: '+1', hours: '24/7', state: 'Đã xác minh' },
  ...rows,
]);
const directory = (await call('/api/worker', { token: worker })).data.verifiedChannels;
assert.ok(directory.some((entry) => entry.name === 'Kênh e2e'));
step('reports, specialist papers and verified channels reach the other role');

const pdf = Buffer.from('%PDF-1.7 e2e').toString('base64');
const upload = (token, data, status) =>
  call('/api/files', { method: 'POST', token, body: { name: 'a.pdf', data }, status });
await upload(undefined, pdf, 401);
await upload(worker, Buffer.from('<html>').toString('base64'), 400);
const fileId = (await upload(worker, pdf)).data.id;
assert.equal((await call(`/api/files?id=${fileId}`, { token: worker })).data.data, pdf);
await call(`/api/files?id=${fileId}`, { token: stranger, status: 404 });
await call(`/api/files?id=${fileId}`, { token: admin, status: 404 });
const sealed = await patch({
  action: 'seal-evidence',
  title: 'Có tệp',
  summary: 'Có tệp',
  category: 'payslip',
  fileId,
});
const entry = sealed.data.workspace.evidenceChain.at(-1);
assert.ok(entry.fileId === fileId && entry.summary.includes('sha256'));
step('files: type checked, owner only, fingerprint sealed with the evidence');

const lock = { id: `l${Date.now()}`, account: `x-${contact}`, at: '25/12' };
await save(admin, 'accountLocks', (rows) => [lock, ...rows]);
await call('/api/portal', { token: stranger, status: 401 });
await auth({ action: 'login', contact: lock.account, password }, { status: 403 });
await save(admin, 'accountLocks', (rows) => rows.filter((row) => row.id !== lock.id));
await call('/api/portal', { token: stranger });
step('a locked account loses its session and cannot sign in until unlocked');

const out = await auth({ action: 'logout' }, { token: stranger });
assert.ok(out.cookie === 'mg_session=');
await call('/api/portal', { token: stranger, status: 401 });
step('sign out revokes the token and clears the cookie');

fs.writeFileSync(STATE, JSON.stringify({ contact }));
