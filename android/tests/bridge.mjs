// Checks assets/bridge.js against the real website, with a stand-in for the phone side (Bridge.kt).
// The browser's own printing, sharing, speech and so on are taken away first, as in Android's web view.
//   scripts/dev/serve.sh 8788 &  node scripts/dev/seed.mjs 8788 /tmp/neta-state.json
//   node android/tests/bridge.mjs http://127.0.0.1:8788 /tmp/neta-state.json
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [site = 'http://127.0.0.1:8788', stateFile = '/tmp/neta-state.json', shots = ''] = process.argv.slice(2);
const bridge = fs.readFileSync(new URL('../app/src/main/assets/bridge.js', import.meta.url), 'utf8');

const phone = () => {
  const w = window;
  for (const k of ['SpeechRecognition', 'webkitSpeechRecognition', 'speechSynthesis', 'SpeechSynthesisUtterance']) { try { delete w[k]; } catch { /* fine */ } Object.defineProperty(w, k, { value: undefined, configurable: true, writable: true }); }
  for (const k of ['share', 'canShare', 'contacts']) Object.defineProperty(Navigator.prototype, k, { value: undefined, configurable: true, writable: true });
  if (navigator.mediaDevices) navigator.mediaDevices.enumerateDevices = async () => [];
  w.calls = []; w.given = {}; w.answers = {};
  let n = 0;
  const say = (m) => setTimeout(() => w.NetaNative.onmessage({ data: JSON.stringify(m) }), 0);
  w.phoneSays = (event, data) => say({ event, data });
  w.NetaNative = {
    onmessage: null,
    postMessage(s) {
      const { id, call, args } = JSON.parse(s);
      if (call !== 'file.chunk') w.calls.push({ call, args });
      let value = null, error;
      if (call === 'file.begin') { value = 'f' + ++n; w.given[value] = { ...args, data: '' }; }
      if (call === 'file.chunk') w.given[args.token].data += atob(args.data);
      if (call === 'shared.read') value = btoa(w.sharedBytes.slice(args.at, args.at + args.length));
      if (call in w.answers) { const a = w.answers[call]; if (a && a.error) error = a.error; else value = a; }
      if (call === 'speak.voices') w.phoneSays('voices', [{ name: 'hi-in-x-hia-local', lang: 'hi-IN', localService: true, default: false }, { name: 'en-in-x-ena-local', lang: 'en-IN', localService: true, default: true }]);
      if (id) say(error ? { id, error } : { id, value });
    },
  };
  w.__NETA_ANDROID__ = { version: 'test', mic: true, listen: true, speak: true, contacts: true, pay: true, whatsapp: true };
};

const browser = await chromium.launch();
const ctx = await browser.newContext({ storageState: stateFile, viewport: { width: 393, height: 780 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
await ctx.addInitScript(phone);
await ctx.addInitScript({ content: bridge });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
let failed = 0;
const ok = (name, pass, seen) => { if (!pass) failed++; console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${pass ? '' : ' ' + JSON.stringify(seen)}`); };
const calls = (name) => page.evaluate((n) => window.calls.filter((c) => c.call === n).map((c) => c.args), name);
const until = async (name, n = 1) => { await page.waitForFunction(([c, k]) => window.calls.filter((x) => x.call === c).length >= k, [name, n], { timeout: 8000 }).catch(() => {}); return calls(name); };
const given = (t) => page.evaluate((k) => window.given[k], t);

const office = await (await ctx.request.get(site + '/api/auth/me')).json().then((m) => m.offices[0].id);
const o = `${site}/o/${office}`;
await page.goto(o);
await page.waitForSelector('text=/./');
await until('ready');
await page.waitForTimeout(800);
const st = (await calls('state')).at(-1);
ok('tells the phone when the page is drawn', (await calls('ready')).length === 1);
ok('tells the phone the office, language and colour', st?.office === office && !!st.uid && st.lang === 'en' && /^#/.test(st.color), st);
await page.evaluate(() => localStorage.setItem('neta:waiting', '2')); await page.waitForTimeout(300);
ok('tells the phone how many entries wait to upload', st?.waiting === 0 && (await calls('state')).at(-1)?.waiting === 2);
await page.evaluate(() => localStorage.removeItem('neta:waiting'));
ok('counts as installed', await page.evaluate(() => navigator.standalone === true));

// Saving and opening files
await page.evaluate(() => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['नमस्कार'], { type: 'text/plain' })); a.download = 'यादी.csv'; a.click(); URL.revokeObjectURL(a.href); });
let [save] = await until('file.save');
let f = save && await given(save.token);
ok('saves a file whose link is dropped at once', f?.name === 'यादी.csv' && Buffer.from(f.data, 'latin1').toString() === 'नमस्कार', f);
await page.evaluate(() => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([new Uint8Array(2_000_001).fill(65)], { type: 'application/pdf' })); a.download = 'big.pdf'; document.body.append(a); a.click(); a.remove(); });
save = (await until('file.save', 2))[1];
f = save && await given(save.token);
ok('saves a big file whole', f?.data.length === 2_000_001 && f.type === 'application/pdf', f?.data.length);
await page.evaluate(() => { const a = document.createElement('a'); a.href = '/api/auth/me'; a.target = '_blank'; a.textContent = 'x'; document.body.append(a); a.click(); a.remove(); });
const [opened] = await until('file.open');
ok('opens an office file that would open in a new tab', opened && (await given(opened.token)).data.includes('"user"'), opened);
await page.evaluate(() => { const a = document.createElement('a'); a.href = '/api/none/such'; a.download = 'x.pdf'; a.click(); });
ok('says when a file could not be fetched', (await until('file.failed')).length === 1);

// Sharing, copying, links
await page.evaluate(async () => { window.r1 = await navigator.share({ files: [new File(['pdf'], 'Letter.pdf', { type: 'application/pdf' })], text: 'Hello' }).then(() => 'done', (e) => e.name); });
let [sh] = await calls('share');
ok('shares a file with its message', (await page.evaluate(() => window.r1)) === 'done' && sh?.text === 'Hello' && (await given(sh.tokens[0])).name === 'Letter.pdf', sh);
await page.evaluate(() => { window.answers.share = { error: { name: 'AbortError', message: '' } }; });
ok('a closed share list is an AbortError', (await page.evaluate(() => navigator.share({ text: 'x' }).then(() => 'done', (e) => e.name))) === 'AbortError');
await page.evaluate(() => navigator.clipboard.writeText('कॉपी'));
ok('copies text', (await calls('copy'))[0]?.text === 'कॉपी');
await page.evaluate(() => window.open('https://wa.me/919800000000?text=hi', '_blank', 'noopener'));
ok('hands WhatsApp links to the phone', (await calls('link'))[0]?.url.startsWith('https://wa.me/91'));

// Printing a list from the Issues screen: the page must keep the printout until the phone is done
await page.goto(`${o}/issues?tab=all`);
await page.evaluate(() => { const was = window.NetaNative.postMessage; window.NetaNative.postMessage = (s) => { const m = JSON.parse(s); if (m.call === 'print') { window.calls.push({ call: 'print', args: m.args }); window.finishPrint = () => window.NetaNative.onmessage({ data: JSON.stringify({ id: m.id, value: null }) }); } else was(s); }; });
await page.locator('button[title="Print list"]').first().click().catch((e) => errors.push(String(e)));
await until('print');
const there = () => page.evaluate(() => document.querySelectorAll('.print-only').length);
const before = await there();
await page.evaluate(() => { window.dispatchEvent(new Event('beforeprint')); window.dispatchEvent(new Event('afterprint')); });
await page.waitForTimeout(100);
const during = await there();
await page.evaluate(() => window.finishPrint?.());
await page.waitForTimeout(200);
ok('keeps the printout until the phone has finished', before === 1 && during === 1 && (await there()) === 0, { before, during, after: await there() });
await page.evaluate(() => { const w = window.open('', '_blank', 'width=800'); w.document.write('<html><head><title>R-1</title></head><body>receipt</body></html>'); w.document.close(); w.focus(); w.print(); });
ok('prints a receipt written to a blank window', (await until('print.html'))[0]?.title === 'R-1');

// Speech, through the website's own voice box
await page.goto(`${o}/issues`);
await page.waitForTimeout(500);
const heard = await page.evaluate(async () => {
  const r = new window.webkitSpeechRecognition(), log = [];
  r.lang = 'mr-IN'; r.interimResults = true;
  r.onstart = () => log.push('start'); r.onresult = (e) => log.push(e.results[0][0].transcript + (e.results[0].isFinal ? '!' : '')); r.onerror = (e) => log.push(e.error); r.onend = () => log.push('end');
  r.start();
  const { key } = window.calls.filter((c) => c.call === 'listen.start').at(-1).args;
  for (const d of [{ type: 'start' }, { type: 'result', text: 'पाणी' }, { type: 'result', text: 'पाणी नाही', final: true }, { type: 'end' }, { type: 'result', text: 'late' }]) window.phoneSays('listen', { key, ...d });
  await new Promise((s) => setTimeout(s, 100));
  r.start(); r.abort();
  return log;
});
ok('listens', heard.join(' ') === 'start पाणी पाणी नाही! end aborted end', heard);
const spoken = await page.evaluate(async () => {
  const log = [], s = window.speechSynthesis;
  const mk = (t) => { const u = new SpeechSynthesisUtterance(t); u.voice = s.getVoices()[0]; u.onend = () => log.push(t + ' end'); u.onerror = (e) => log.push(t + ' ' + e.error); return u; };
  s.speak(mk('a')); s.speak(mk('b'));
  const ids = window.calls.filter((c) => c.call === 'speak').map((c) => c.args.id);
  window.phoneSays('speak', { id: ids[0], type: 'start' }); window.phoneSays('speak', { id: ids[0], type: 'end' });
  await new Promise((r) => setTimeout(r, 50));
  const mid = s.speaking; s.cancel();
  await new Promise((r) => setTimeout(r, 50));
  return [...log, mid, s.speaking, s.getVoices().length];
});
ok('reads aloud', JSON.stringify(spoken) === JSON.stringify(['a end', 'b canceled', true, false, 2]), spoken);
ok('keeps the mic when the browser hides it', (await page.evaluate(async () => (await navigator.mediaDevices.enumerateDevices()).some((d) => d.kind === 'audioinput'))));

// Contacts and payment
await page.evaluate(() => { window.answers.contact = { name: 'Asha', tel: '+91 98000 00000' }; });
ok('picks a contact', (await page.evaluate(() => navigator.contacts.select(['name', 'tel'])))[0]?.name[0] === 'Asha');
const paid = await page.evaluate(async () => {
  const go = (answer) => new Promise((res) => {
    window.answers.pay = answer; const log = [];
    window.Razorpay = class Fake {}; // what checkout.js does when it loads
    const r = new window.Razorpay({ key: 'k', order_id: 'o1', handler: (x) => { log.push(x); res(log); }, modal: { ondismiss: () => { log.push('closed'); res(log); } } });
    r.on('payment.failed', (x) => log.push(x.error.description)); r.open();
  });
  return [await go({ ok: true, payment: 'p1', order: 'o1', signature: 's1' }), await go({ ok: false, message: 'Bank said no' }), await go({ ok: false, cancelled: true })];
});
ok('pays with the phone’s payment screen', JSON.stringify(paid) === JSON.stringify([[{ razorpay_payment_id: 'p1', razorpay_order_id: 'o1', razorpay_signature: 's1' }], ['Bank said no', 'closed'], ['closed']]), paid);

// Files shared into the app land in the scan screen and in the register form
const png = await page.screenshot({ type: 'png' });
await page.goto(`${o}/scan`);
await page.evaluate((b) => { window.sharedBytes = atob(b); window.phoneSays('shared', { to: 'scan', files: [{ token: 's', name: 'a.png', type: 'image/png', size: window.sharedBytes.length }] }); }, png.toString('base64'));
ok('a shared photo reaches the scan screen', (await until('shared.done'))[0]?.ok === true && await page.locator('canvas').first().waitFor({ timeout: 8000 }).then(() => true, () => false));
if (shots) await page.screenshot({ path: `${shots}/shared-scan.png` });
await page.goto(`${o}/documents?new=1`);
await page.evaluate(() => { window.sharedBytes = '%PDF-1.4 test'; window.phoneSays('shared', { to: 'inward', files: [{ token: 's', name: 'Letter.pdf', type: 'application/pdf', size: 13 }] }); });
await until('shared.done');
ok('a shared PDF reaches the register form', (await page.evaluate(() => document.querySelector('#rf-file')?.files?.[0]?.name)) === 'Letter.pdf');
// The website's own extras for the app
await page.goto(`${o}/issues?new=1`);
await page.evaluate(() => { window.answers.contact = { name: 'Asha Patil', tel: '+91 98000-00000' }; });
await page.locator('[aria-label="Choose from the phone\'s contacts"]').first().click();
await page.waitForTimeout(200);
ok('a contact fills the number and the empty name', (await page.inputValue('#rf-citizen_phone')) === '9800000000' && (await page.inputValue('#rf-citizen_name')) === 'Asha Patil');
if (shots) await page.screenshot({ path: `${shots}/contact.png` });
await page.goto(`${o}/settings?tab=device`);
await page.getByRole('button', { name: 'Reminders, app lock and widget' }).click();
ok('opens the app’s own settings', (await until('settings')).length === 1);
if (shots) await page.screenshot({ path: `${shots}/device.png` });

ok('no page errors', errors.length === 0, errors);
await browser.close();
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
