// Checks that a phone and the portal stay in step, with real screens and a second person working in the same office.
//   scripts/dev/serve.sh 8788 &   node scripts/dev/check-sync.mjs [http://127.0.0.1:8788] [only this check]
// Works on the demo office of a local copy only. Entries it makes start with "SYNC" and are deleted at the end.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [B = 'http://127.0.0.1:8788', only = ''] = process.argv.slice(2);
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(B)) throw new Error('Only on a local copy');
const browser = await chromium.launch();
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
const tag = `SYNC ${String(Date.now()).slice(-6)}`;
let O = '', failed = 0;

const signIn = (c, email) => c.request.post(B + '/api/auth/login', { data: { email, password: 'Demo@1234' } });
const portal = await browser.newContext();
await signIn(portal, 'pa@demo.neta');
O = (await (await portal.request.get(B + '/api/auth/me')).json()).offices[0].id;
const P = async (method, path, data) => { const r = await portal.request.fetch(`${B}/api/o/${O}${path}`, { method, data }); return r.json(); };
const item = async (res, id) => (await P('GET', `/r/${res}/${id}`)).item;
const find = async (res, text) => (await P('GET', `/r/${res}?limit=500`)).items.filter((x) => JSON.stringify(x).includes(text));

async function phone({ warm = true } = {}) {
  const c = await browser.newContext({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });
  await signIn(c, 'mla@demo.neta');
  const p = await c.newPage();
  p.on('dialog', (d) => d.accept());
  await p.goto(B + '/'); await p.waitForURL(/\/o\//);
  await p.evaluate(() => { localStorage.setItem('lang', 'en'); localStorage.setItem('neta:install-dismissed', String(Date.now())); });
  await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 20000 });
  await p.reload();
  if (warm) await p.waitForFunction(() => Object.keys(localStorage).some((k) => k.startsWith('neta:warm:')), null, { timeout: 60000 });
  const go = async (path) => { await p.goto(`${B}/o/${O}${path}`); await p.waitForFunction(() => document.querySelector('main')?.innerText.length > 20 && !document.querySelector('main .animate-spin'), null, { timeout: 15000 }).catch(() => {}); };
  const waiting = () => p.evaluate(() => Number(localStorage.getItem('neta:waiting') || 0));
  const settled = () => p.waitForFunction(() => Number(localStorage.getItem('neta:waiting') || 0) === 0, null, { timeout: 45000 });
  const text = () => p.evaluate(() => document.body.innerText);
  const dlg = () => p.locator('[role=dialog]').last();
  /** Opens a record of a list, presses Edit, runs `fill`, saves. */
  const edit = async (list, title, fill) => {
    await go(list); await p.locator('main').getByText(title).filter({ visible: true }).first().click();
    await p.getByRole('button', { name: /^edit$/i }).first().click(); await fill(dlg()); await dlg().getByRole('button', { name: /^save$/i }).click(); await nap(500);
  };
  return { c, p, go, waiting, settled, text, dlg, edit, off: () => c.setOffline(true), on: () => c.setOffline(false), end: () => c.close() };
}
const ok = (yes, what) => { if (!yes) throw new Error(what); };
async function check(name, fn) {
  if (only && !name.includes(only)) return;
  const t = Date.now();
  try { await fn(); console.log(`ok    ${name} (${Math.round((Date.now() - t) / 1000)}s)`); } catch (e) { failed++; console.log(`FAIL  ${name}\n      ${String(e.message).split('\n').slice(0, 3).join(' ')}`); }
}
const newIssue = async (n, more = {}) => ({ title: `${tag} ${n}`, id: (await P('POST', '/r/issues', { title: `${tag} ${n}`, citizen_name: 'Sync Test', citizen_phone: '9812345678', priority: 'normal', status: 'new', description: 'first text', ...more })).id });

await check('different fields changed on phone and portal: both stay', async () => {
  const x = await newIssue('merge'); const f = await phone({ warm: false }); await f.go('/issues'); await f.go(`/issues/${x.id}`); await f.off();
  await f.edit('/issues', x.title, (d) => d.locator('textarea').first().fill('written on the phone'));
  ok(await f.waiting() === 1, 'the change does not wait on the phone');
  await P('PATCH', `/r/issues/${x.id}`, { priority: 'urgent', status: 'in_progress' });
  await f.on(); await f.settled(); const now = await item('issues', x.id);
  ok(now.description === 'written on the phone' && now.priority === 'urgent' && now.status === 'in_progress', JSON.stringify([now.description, now.priority, now.status])); await f.end();
});
for (const mine of [false, true]) await check(`the same field changed by both: the person is asked, ${mine ? 'own value kept' : "office's value kept"}`, async () => {
  const x = await newIssue('clash' + mine); const f = await phone({ warm: false }); await f.go('/issues'); await f.go(`/issues/${x.id}`); await f.off();
  await f.edit('/issues', x.title, async (d) => { await d.locator('textarea').first().fill('text from the phone'); await d.getByLabel(/priority/i).selectOption('high'); });
  await P('PATCH', `/r/issues/${x.id}`, { priority: 'low' });
  await f.on(); await f.p.getByRole('button', { name: 'Choose', exact: true }).click({ timeout: 45000 }); await nap(1500);
  let now = await item('issues', x.id); ok(now.priority === 'low', 'overwritten without asking'); ok(now.description === 'text from the phone', 'the other change did not go');
  const t = await f.dlg().innerText(); ok(/In the office:\s*Low/.test(t) && /Yours:\s*High/.test(t), t.replace(/\n/g, ' / '));
  if (mine) await f.p.screenshot({ path: '/tmp/clash.png' });
  await f.dlg().getByRole('button', { name: mine ? 'Use mine' : /Keep the office/ }).click(); await f.settled(); await nap(1500); now = await item('issues', x.id);
  ok(now.priority === (mine ? 'high' : 'low'), 'chosen value is not there: ' + now.priority); ok(/Nothing is waiting/.test(await f.text()), 'the list is not empty'); await f.end();
});
await check('changed on the phone, deleted on the portal: said plainly, nothing comes back', async () => {
  const x = await newIssue('gone'); const f = await phone({ warm: false }); await f.go('/issues'); await f.go(`/issues/${x.id}`); await f.off();
  await f.edit('/issues', x.title, (d) => d.locator('textarea').first().fill('too late')); await P('DELETE', `/r/issues/${x.id}`); await f.on(); await f.settled();
  await f.go('/settings?tab=device'); await f.p.getByRole('button', { name: 'See the list' }).click(); ok(/no longer in the office/.test(await f.dlg().innerText()), 'the reason is missing'); await f.end();
});
await check('a new entry on the portal shows when the person comes back to the app, and while it stays open', async () => {
  const f = await phone({ warm: false }); await f.go('/citizens'); await nap(15500); const name = `${tag} portal`; await P('POST', '/r/citizens', { name, phone: '9' + String(Date.now()).slice(-9), village_ward: 'Test' });
  ok(!(await f.text()).includes(name), 'already there?'); await f.p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await f.p.getByText(name).filter({ visible: true }).first().waitFor({ timeout: 8000 }); await f.end();
});
await check('main screens open without network although never opened on this phone', async () => {
  const f = await phone(); await f.off(); const bad = [];
  const M = ['donations', 'payroll', 'vehicles', 'election-expenses', 'booths', 'surveys', 'schemes', 'camps', 'media', 'hoardings', 'assembly', 'party', 'legal', 'relief', 'archive', 'family'].map((x) => '/m/' + x);
  for (const x of ['', '/issues', '/citizens', '/projects', '/departments', '/pending', '/rti', '/grs', '/documents', '/letters', '/tasks', '/events', '/karyakartas', '/officers', '/ledger', '/scan', ...M]) {
    await f.go(x); const t = await f.text(); if (/not opened on this phone|has not been opened|needs the network/.test(t)) bad.push(x || '/');
  }
  ok(!bad.length, bad.join(' ')); await f.end();
});
await check('without network: search, another tab, and a complaint never opened before', async () => {
  const x = await newIssue('unopened'); const y = await newIssue('solved', { status: 'resolved' }); await P('POST', '/r/issue_updates', { issue_id: x.id, note: `${tag} note from the office` });
  const f = await phone(); await f.off(); await f.go('/issues'); await f.p.getByPlaceholder(/search/i).first().fill('unopened'); await nap(900);
  ok((await f.text()).includes(x.title), 'search finds nothing'); await f.p.locator('main').getByText(x.title).filter({ visible: true }).first().click(); await nap(900); ok((await f.text()).includes('note from the office'), 'the complaint has no notes');
  await f.go('/issues'); await f.p.getByRole('button', { name: /^resolved$/i }).first().click(); await nap(900); ok((await f.text()).includes(y.title), 'the Resolved tab is empty'); await f.end();
});
await check('without network: a complaint with a photo and a note arrives once, with the photo', async () => {
  const f = await phone({ warm: false }); await f.go('/issues'); await f.off(); await f.p.getByRole('button', { name: /add issue/i }).first().click(); const title = `${tag} photo`;
  await f.dlg().getByLabel(/title|issue|subject/i).first().fill(title); await f.dlg().getByLabel(/mobile|phone/i).first().fill('9812345679'); await f.dlg().getByRole('button', { name: /^save$/i }).click(); await nap(800);
  if (!/issues\/offline-/.test(f.p.url())) await f.p.locator('main').getByText(title).filter({ visible: true }).first().click(); await nap(800);
  const png = Buffer.from(await f.p.evaluate(async () => { const c = document.createElement('canvas'); c.width = 900; c.height = 700; const g = c.getContext('2d'); for (let i = 0; i < 300; i++) { g.fillStyle = `hsl(${i * 7},70%,50%)`; g.fillRect((i * 53) % 900, (i * 31) % 700, 90, 70); } return c.toDataURL('image/jpeg', 0.9).split(',')[1]; }), 'base64');
  await f.p.locator('main input[type=file]').last().setInputFiles({ name: 'road.jpg', mimeType: 'image/jpeg', buffer: png }); await nap(2500);
  await f.p.locator('main textarea').last().fill('seen on site'); await f.p.getByRole('button', { name: /add update/i }).click(); await nap(700); const n = await f.waiting(); ok(n === 4, `${n} wait, expected 4`);
  await f.on(); await f.settled(); const all = await find('issues', title); ok(all.length === 1, `${all.length} complaints`); const att = (await P('GET', `/attachments?resource=issues&record_id=${all[0].id}`)).items; ok(att.length === 1, `${att.length} photos`);
  const r = await portal.request.get(`${B}/api/o/${O}/files/${encodeURIComponent(att[0].file_key)}`); ok(r.ok() && (await r.body()).length > 5000, 'the photo does not open on the portal');
  const up = (await P('GET', `/r/issue_updates?issue_id=${all[0].id}&limit=50`)).items; ok(up.filter((u) => u.note === 'seen on site').length === 1, 'the note is missing or double'); await f.end();
});
await check('the answer of the server is lost on the way: nothing is entered twice', async () => {
  const f = await phone({ warm: false }); await f.go('/tasks'); let cut = 0; const title = `${tag} once`;
  await f.c.route(/\/r\/tasks$/, async (r) => { if (r.request().method() === 'POST' && cut++ < 2) { await r.fetch(); await r.abort('connectionreset'); } else await r.fallback(); });
  await f.p.getByRole('button', { name: /add task/i }).first().click(); await f.dlg().getByLabel(/task|title/i).first().fill(title); await f.dlg().getByRole('button', { name: /^save$/i }).click(); await nap(1500);
  await f.settled(); const n = (await find('tasks', title)).length; ok(cut >= 2 && n === 1, `${n} tasks after ${cut} tries`); await f.end();
});
await check('the log-in ends while entries wait: they go up after the next log-in, under the same name', async () => {
  const f = await phone({ warm: false }); await f.go('/tasks'); await f.off(); const title = `${tag} expired`;
  await f.p.getByRole('button', { name: /add task/i }).first().click(); await f.dlg().getByLabel(/task|title/i).first().fill(title); await f.dlg().getByRole('button', { name: /^save$/i }).click(); await nap(700); ok(await f.waiting() === 1, 'does not wait');
  await f.c.clearCookies(); await f.on(); await nap(3000); ok((await find('tasks', title)).length === 0, 'went up without a log-in?'); await f.p.goto(B + '/'); await nap(1500); ok(/log ?in|sign ?in/i.test(await f.text()), 'no log-in page');
  await signIn(f.c, 'mla@demo.neta'); await f.p.goto(B + '/'); await f.p.waitForURL(/\/o\//); const end = Date.now() + 30000; let got = []; while (!got.length && Date.now() < end) { await nap(1000); got = await find('tasks', title); } ok(got.length === 1, `${got.length} arrived`); await f.end();
});
await check('the app is closed while entries wait: opened out of sight, everything goes up', async () => {
  const f = await phone({ warm: false }); await f.go('/tasks'); await f.off(); const title = `${tag} closed`;
  await f.p.getByRole('button', { name: /add task/i }).first().click(); await f.dlg().getByLabel(/task|title/i).first().fill(title); await f.dlg().getByRole('button', { name: /^save$/i }).click(); await nap(700); await f.p.close(); await f.on();
  const q = await f.c.newPage(); await q.goto(B + '/?sync=1'); await q.waitForFunction(() => localStorage.getItem('neta:waiting') === '0', null, { timeout: 30000 }); ok((await find('tasks', title)).length === 1, 'not there'); await f.end();
});

await check('uploaded out of sight while the app was put away: the app knows, and a later change is not lost', async () => {
  const f = await phone({ warm: false }); await f.go('/tasks'); await f.off(); const title = `${tag} away`;
  await f.p.getByRole('button', { name: /add task/i }).first().click(); await f.dlg().getByLabel(/task|title/i).first().fill(title); await f.dlg().getByRole('button', { name: /^save$/i }).click(); await nap(700);
  // The app's own page hears nothing of the network, as when Android has frozen it.
  await f.p.evaluate(() => { Object.defineProperty(navigator, 'onLine', { get: () => false, configurable: true }); }); await f.on();
  const q = await f.c.newPage(); await q.goto(B + '/?sync=1'); await q.waitForFunction(() => localStorage.getItem('neta:waiting') === '0', null, { timeout: 30000 }); await q.close();
  await f.p.evaluate(() => { delete navigator.onLine; document.dispatchEvent(new Event('visibilitychange')); }); await nap(2500); ok(!(await f.p.getByText('Waiting to upload').count()), 'still shown as waiting');
  await f.off(); await f.p.locator('main').getByText(title).filter({ visible: true }).first().click(); await f.p.getByRole('button', { name: /^edit$/i }).first().click(); await f.dlg().getByLabel(/task|title/i).first().fill(title + ' changed'); await f.dlg().getByRole('button', { name: /^save$/i }).click(); await nap(600);
  await f.on(); await f.settled(); const got = await find('tasks', title); ok(got.length === 1 && got[0].title === title + ' changed', JSON.stringify(got.map((x) => x.title))); await f.end();
});

for (const r of ['issues', 'tasks', 'citizens']) for (const x of await find(r, tag)) await P('DELETE', `/r/${r}/${x.id}`);
console.log(failed ? `${failed} failed` : 'all in step');
await browser.close();
process.exit(failed ? 1 : 0);
