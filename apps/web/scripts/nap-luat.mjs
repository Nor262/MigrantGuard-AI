// Adds law articles from a file as drafts waiting for review; a second operator approves them in the app.
// node --env-file=.env.local scripts/nap-luat.mjs data/luat-jp.json [http://localhost:3000]
import fs from 'node:fs';

const [file, base = 'http://localhost:3000'] = process.argv.slice(2);
const passcode = process.env.ADMIN_SETUP_CODE;
if (!file || !passcode) throw new Error('Cần đường dẫn tệp luật và ADMIN_SETUP_CODE.');
const host = new URL(base).hostname;
if (!base.startsWith('https:') && host !== 'localhost' && host !== '127.0.0.1')
  throw new Error('Máy chủ ở xa phải dùng https.');

async function call(path, method = 'GET', body, token) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`${res.status} ${data.error ?? path}`);
  return data;
}

const { token } = await call('/api/auth', 'POST', { action: 'privileged-login', role: 'admin', passcode });
const set = (await call('/api/portal', 'GET', undefined, token)).sets.lawRules;
const have = set?.rows ?? [];
// Rows already there are left as the operators made them.
const added = JSON.parse(fs.readFileSync(file, 'utf8')).filter((row) => !have.some((r) => r.id === row.id));
if (added.length)
  await call('/api/portal', 'PATCH', { collection: 'lawRules', version: set?.version ?? 0, rows: [...added, ...have] }, token);
console.log(`Đã thêm ${added.length} điều chờ duyệt.`);
