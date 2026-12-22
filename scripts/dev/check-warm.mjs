// Checks that the phone keeps every main screen beforehand: what each screen asks for when it opens must be among what
// src/lib/warm.ts fetched (or be found in the lists it fetched). Run it after changing what a screen loads first.
//   scripts/dev/serve.sh 8788 &   node scripts/dev/check-warm.mjs [http://127.0.0.1:8788]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const B = process.argv[2] ?? 'http://127.0.0.1:8788';
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(B)) throw new Error('Only on a local copy');
const MODULES = ['donations', 'payroll', 'vehicles', 'election-expenses', 'booths', 'surveys', 'schemes', 'camps', 'media', 'hoardings', 'assembly', 'party', 'legal', 'relief', 'archive', 'family'];
const SCREENS = ['', '/issues', '/citizens', '/projects', '/departments', '/pending', '/rti', '/grs', '/documents', '/letters', '/tasks', '/events', '/karyakartas', '/officers', '/ledger', '/scan', ...MODULES.map((x) => '/m/' + x)];
const browser = await chromium.launch();
const c = await browser.newContext({ viewport: { width: 390, height: 800 } });
await c.request.post(B + '/api/auth/login', { data: { email: 'mla@demo.neta', password: 'Demo@1234' } });
const p = await c.newPage();
await p.goto(B + '/'); await p.waitForURL(/\/o\//);
const O = p.url().match(/\/o\/[^/?]+/)[0];
await p.waitForFunction(() => navigator.serviceWorker.controller); await p.reload();
await p.waitForFunction(() => Object.keys(localStorage).some((k) => k.startsWith('neta:warm:')), null, { timeout: 60000 });
const kept = new Set(await p.evaluate(async () => (await (await caches.open('neta-api-v1')).keys()).map((r) => new URL(r.url).pathname + new URL(r.url).search)));
console.log(`${kept.size} answers kept on the phone`);
let missing = 0;
const asked = new Set();
p.on('request', (r) => { const u = new URL(r.url()); if (u.pathname.startsWith('/api' + O) && r.method() === 'GET') asked.add(u.pathname + u.search); });
for (const s of SCREENS) {
  asked.clear(); await p.goto(B + O + s); await p.waitForTimeout(900);
  const not = [...asked].filter((a) => !kept.has(a) && !/\/files\//.test(a));
  if (not.length) { missing += not.length; console.log(`${s || '/'} asks for something not kept: ${not.map((a) => a.replace('/api' + O, '')).join('  ')}`); }
}
console.log(missing ? `${missing} missing` : `all ${SCREENS.length} screens are kept`);
await browser.close();
process.exit(missing ? 1 : 0);
