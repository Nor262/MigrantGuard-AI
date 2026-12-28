// Checks this environment's variables and really connects to each configured service.
//   node scripts/check-env.mjs [development|test|production]
import fs from 'node:fs';
import pg from 'pg';

const mode = process.argv[2] ?? 'development';
// The first file that sets a variable wins. Only development reads .env.local, so another mode never passes on its values.
for (const file of [`.env.${mode}.local`, mode === 'development' ? '.env.local' : '', `.env.${mode}`, '.env']) {
  if (file && fs.existsSync(file)) process.loadEnvFile(file);
}
const env = process.env;
let failed = false;
const report = (ok, name, detail) => {
  failed ||= ok === false;
  console.log(`${ok === null ? 'off ' : ok ? 'ok  ' : 'FAIL'} ${name}${detail ? `: ${detail}` : ''}`);
};
const required = (name, min = 1) =>
  report((env[name]?.trim().length ?? 0) >= min, name, env[name] ? 'set' : 'missing');

required('SESSION_SECRET', 16);
required('ADMIN_SETUP_CODE', 12);
required('SPECIALIST_ACCESS_CODE', 12);
if (mode === 'production') {
  required('FILES_KEY', 32);
  required('RESEND_API_KEY');
  required('MAIL_FROM');
}

if (env.DATABASE_URL) {
  const client = new pg.Client({ connectionString: env.DATABASE_URL, connectionTimeoutMillis: 5000 });
  try {
    await client.connect();
    await client.query('select 1');
    report(true, 'PostgreSQL', 'connected');
  } catch (error) {
    report(false, 'PostgreSQL', error.message || error.code);
  } finally {
    await client.end().catch(() => {});
  }
} else report(mode === 'production' ? false : null, 'PostgreSQL', 'DATABASE_URL is not set');

async function service(name, key, url, init) {
  if (!key) return report(null, name, 'no key');
  try {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(8000) });
    report(res.ok, name, `HTTP ${res.status}`);
  } catch (error) {
    report(false, name, error.message);
  }
}
await service('Exchange rates', 'public', 'https://open.er-api.com/v6/latest/USD');
await service('Gemini', env.GEMINI_API_KEY, 'https://generativelanguage.googleapis.com/v1beta/models', {
  headers: { 'x-goog-api-key': env.GEMINI_API_KEY ?? '' },
});
const cloudinary = /^cloudinary:\/\/(\d+):([\w-]+)@([\w-]+)$/.exec(env.CLOUDINARY_URL?.trim() ?? '');
if (env.CLOUDINARY_URL && !cloudinary) report(false, 'Cloudinary', 'CLOUDINARY_URL is not cloudinary://key:secret@cloud');
else
  await service('Cloudinary', cloudinary, `https://api.cloudinary.com/v1_1/${cloudinary?.[3]}/ping`, {
    headers: { authorization: `Basic ${Buffer.from(`${cloudinary?.[1]}:${cloudinary?.[2]}`).toString('base64')}` },
  });
// A sending-only key may not list anything: Resend then answers "restricted_api_key", which proves it is real.
if (!env.RESEND_API_KEY) report(null, 'Resend email', 'no key');
else
  try {
    const res = await fetch('https://api.resend.com/domains', {
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}` },
      signal: AbortSignal.timeout(8000),
    });
    const restricted = !res.ok && (await res.text()).includes('restricted_api_key');
    report(res.ok || restricted, 'Resend email', restricted ? 'sending-only key' : `HTTP ${res.status}`);
  } catch (error) {
    report(false, 'Resend email', error.message);
  }
if (env.AI_SEARCH_URL) await service('AI search (ml/serve.py)', 'local', `${env.AI_SEARCH_URL}/health`);
else report(null, 'AI search', 'AI_SEARCH_URL is not set');
process.exitCode = failed ? 1 : 0;
