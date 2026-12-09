// Creates a test user and office on the local test server and saves the signed-in browser state for Playwright.
// Usage: node scripts/dev/seed.mjs [PORT] [STATE_FILE] [LEVEL] [POSTS]
//   POSTS (1 to 5, default 1): with 2 or more, the office gets that many posts (the LEVEL post is the main one, then a party
//   post, a minister, an other post and a corporator). Saving posts asks for the one-time code, so this waits about 45 s
//   (the gap between two codes) the first time.
//   → prints JSON { base, officeId, url, state, email, password }.  Use it in Playwright: newContext({ storageState: state }).
// Works only against scripts/dev/serve.sh (one-time codes are shown by the test server).
import { writeFileSync } from 'node:fs';

const port = process.argv[2] || '8788';
const stateFile = process.argv[3] || `/tmp/neta-state-${port}.json`;
const level = process.argv[4] || 'mla';
const postCount = Math.max(1, Math.min(5, Number(process.argv[5] || 1) || 1));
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
if (postCount > 1) {
  const info = await call('GET', `/o/${office.id}/info`);
  let profile = {};
  try { profile = JSON.parse(info.office.profile || '{}') || {}; } catch { /* none */ }
  const extra = [
    { id: 'pparty1', kind: 'party_office_bearer', title: { mr: 'जिल्हाध्यक्ष, भाजप पुणे', en: 'District President, BJP Pune', hi: 'ज़िला अध्यक्ष, भाजपा पुणे' }, area: 'पुणे जिल्हा', district: 'Pune' },
    { id: 'pminis1', kind: 'minister', title: { mr: 'मंत्री, ग्रामविकास', en: 'Minister, Rural Development', hi: 'मंत्री, ग्रामीण विकास' } },
    { id: 'pother1', kind: 'other', title: { mr: 'सभापती, कृषी उत्पन्न बाजार समिती, शिरूर', en: 'Chairman, Market Committee Shirur', hi: 'सभापति, कृषि उपज मंडी समिति, शिरूर' } },
    { id: 'pcorp01', kind: 'corporator', area: 'प्रभाग 12', district: 'Pune' },
  ];
  const posts = [{ id: 'p0', kind: level, main: true, area: 'Shirur', district: 'Pune' }, ...extra.slice(0, postCount - 1)];
  // Saving posts needs a fresh confirmation: a one-time code (the test server shows it), at most one every 45 seconds.
  for (let i = 0; ; i++) {
    try {
      const o = await call('POST', '/me/otp', { purpose: 'stepup' });
      await call('POST', '/me/stepup', { otp_id: o.otp_id, code: o.test_code });
      break;
    } catch (e) {
      if (i > 1 || !/429/.test(String(e.message))) throw e;
      await new Promise((r) => setTimeout(r, 47000));
    }
  }
  await call('PATCH', `/o/${office.id}/info`, { profile: { ...profile, positions: posts } });
}
const sid = cookie.split('=').slice(1).join('=');
writeFileSync(stateFile, JSON.stringify({ cookies: [{ name: 'neta_sid', value: sid, domain: '127.0.0.1', path: '/', expires: Math.floor(Date.now() / 1000) + 86400 * 20, httpOnly: true, secure: false, sameSite: 'Lax' }], origins: [] }));
console.log(JSON.stringify({ base: `/o/${office.id}`, officeId: office.id, url: `${origin}/o/${office.id}`, state: stateFile, email, password, phone, run: n, posts: postCount }));
