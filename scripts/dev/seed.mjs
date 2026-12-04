// Creates a test user and office on the local test server and saves the signed-in browser state for Playwright.
// Usage: node scripts/dev/seed.mjs [PORT] [STATE_FILE] [LEVEL]
//   → prints JSON { base, officeId, url, state, email, password }.  Use it in Playwright: newContext({ storageState: state }).
// Works only against scripts/dev/serve.sh (one-time codes are shown by the test server).
import { writeFileSync } from 'node:fs';

const port = process.argv[2] || '8788';
const stateFile = process.argv[3] || `/tmp/neta-state-${port}.json`;
const level = process.argv[4] || 'mla';
const origin = `http://127.0.0.1:${port}`;
let cookie = '';
async function call(method, path, body) {
  const r = await fetch(origin + '/api' + path, { method, headers: { 'content-type': 'application/json', origin, ...(cookie ? { cookie } : {}) }, body: body ? JSON.stringify(body) : method === 'GET' ? undefined : '{}' });
  const set = r.headers.getSetCookie?.() ?? [];
  for (const c of set) if (c.startsWith('neta_sid=')) cookie = c.split(';')[0];
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${method} ${path} → ${r.status} ${JSON.stringify(j)}`);
  return j;
}
const n = Date.now().toString().slice(-7);
const email = `admin@test.in`, password = 'secret123', phone = '98' + String(Math.floor(Math.random() * 1e8)).padStart(8, '0');
try {
  const otp = await call('POST', '/auth/otp', { phone, purpose: 'signup' });
  await call('POST', '/auth/signup', { email, password, full_name: 'Sagar Patil', phone, otp_id: otp.otp_id, code: otp.test_code });
} catch (e) {
  if (!/already|exists|registered/i.test(String(e.message))) throw e;
  await call('POST', '/auth/login', { email, password });
}
let me = await call('GET', '/auth/me');
let office = me.offices?.find((o) => o.active);
if (!office) {
  await call('POST', '/offices', { name: 'Jansampark Karyalay, Shirur', leader_name: 'Sagar Patil', level, state: 'Maharashtra', district: 'Pune', constituency: 'Shirur', party: '', phone });
  me = await call('GET', '/auth/me');
  office = me.offices.find((o) => o.active);
}
const sid = cookie.split('=').slice(1).join('=');
writeFileSync(stateFile, JSON.stringify({ cookies: [{ name: 'neta_sid', value: sid, domain: '127.0.0.1', path: '/', expires: Math.floor(Date.now() / 1000) + 86400 * 20, httpOnly: true, secure: false, sameSite: 'Lax' }], origins: [] }));
console.log(JSON.stringify({ base: `/o/${office.id}`, officeId: office.id, url: `${origin}/o/${office.id}`, state: stateFile, email, password, phone, run: n }));
