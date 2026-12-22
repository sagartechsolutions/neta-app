// Runs in the page before the website's own scripts, only on the site's address (see SiteWebView.kt).
// The screens of the Android app ARE the website. Android's web view leaves out some things Chrome has (printing, speech,
// downloads, sharing files, picking a contact), so this file offers them under their standard browser names and hands the work
// to the phone (Bridge.kt). The website needs no special code for the app: it asks the browser, and the phone answers.
(function () {
  'use strict';
  const port = window.NetaNative, caps = window.__NETA_ANDROID__;
  if (!port || !caps || window.NetaAndroid || window.top !== window) return;

  // ---------- Talking to the phone ----------
  let seq = 0;
  const waiting = new Map();
  const listeners = {};
  const on = (event, fn) => { (listeners[event] ??= []).push(fn); };
  const emit = (event, data) => { for (const fn of listeners[event] ?? []) { try { fn(data); } catch (e) { console.error(e); } } };
  const send = (msg) => port.postMessage(JSON.stringify(msg));
  const tell = (name, args = {}) => send({ call: name, args });
  const ask = (name, args = {}) => new Promise((resolve, reject) => { const id = ++seq; waiting.set(id, { resolve, reject }); send({ id, call: name, args }); });
  port.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.event) { emit(m.event, m.data); return; }
    const w = waiting.get(m.id);
    if (!w) return;
    waiting.delete(m.id);
    if (m.error) w.reject(new DOMException(m.error.message || '', m.error.name || 'OperationError')); else w.resolve(m.value);
  };
  tell('hello'); // from now on the phone's events come to this page

  const put = (obj, key, value) => { try { Object.defineProperty(obj, key, { value, configurable: true, writable: true, enumerable: true }); } catch { /* keep the browser's own */ } };

  // ---------- Files to and from the phone ----------
  const CHUNK = 3 * 256 * 1024; // a multiple of 3, so the pieces of base64 join without padding
  const base64 = (blob) => new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).slice(String(r.result).indexOf(',') + 1));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
  async function giveFile(blob, name) {
    const token = await ask('file.begin', { name: name || blob.name || 'file', type: blob.type || '' });
    for (let at = 0; at < blob.size; at += CHUNK) await ask('file.chunk', { token, data: await base64(blob.slice(at, at + CHUNK)) });
    return token;
  }
  async function takeFile(f) {
    const parts = [];
    for (let at = 0; at < f.size; at += CHUNK) {
      const bin = atob(await ask('shared.read', { token: f.token, at, length: Math.min(CHUNK, f.size - at) }));
      parts.push(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
    }
    return new File(parts, f.name, { type: f.type });
  }
  const nameFrom = (res, url) => {
    const cd = res.headers.get('content-disposition') ?? '';
    const m = cd.match(/filename\*=UTF-8''([^;]+)/i), q = cd.match(/filename="?([^";]+)"?/i);
    try { if (m) return decodeURIComponent(m[1]); } catch { /* use the plain name */ }
    if (q) return q[1];
    const last = url.startsWith('blob:') || url.startsWith('data:') ? '' : new URL(url, location.href).pathname.split('/').pop();
    try { return decodeURIComponent(last || ''); } catch { return last || ''; }
  };
  /** Fetches a link (a file made on the page, or one from the server, also from the copy saved for offline use) and hands it over. */
  function handOver(url, name, then) {
    const got = fetch(url); // started at once: the page may drop its blob link right after the click
    return (async () => {
      try {
        const res = await got;
        if (!res.ok) throw new Error(String(res.status));
        const blob = await res.blob();
        await ask(then, { token: await giveFile(blob, name || nameFrom(res, url)) });
      } catch (e) { tell('file.failed', { reason: String(e && e.message || e) }); }
    })();
  }
  const saveLink = (url, name) => handOver(url, name, 'file.save');
  const openLink = (url, name) => handOver(url, name, 'file.open');
  on('save', (d) => saveLink(d.url, d.name));
  on('open', (d) => openLink(d.url));

  /** Links the web view cannot follow itself: saving a file, and opening the office's files in a new tab. */
  function takeLink(a) {
    const href = a.href;
    if (!href) return false;
    const inPage = /^(blob|data):/.test(href), here = inPage || href.startsWith(location.origin + '/');
    if (a.hasAttribute('download') && here) { saveLink(href, a.getAttribute('download')); return true; }
    if (a.target === '_blank' && (inPage || href.startsWith(location.origin + '/api/'))) { openLink(href); return true; }
    return false;
  }
  const plainClick = HTMLElement.prototype.click;
  put(HTMLAnchorElement.prototype, 'click', function () { if (!takeLink(this)) plainClick.call(this); });
  window.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button) return;
    const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
    if (a && takeLink(a)) e.preventDefault();
  });

  // ---------- Sharing and copying ----------
  const isFiles = (f) => Array.isArray(f) && f.length > 0 && f.every((x) => x instanceof File);
  put(navigator, 'canShare', (d) => !!d && (d.files ? isFiles(d.files) : !!(d.text || d.url || d.title)));
  put(navigator, 'share', async (d) => {
    if (!navigator.canShare(d)) throw new TypeError('Nothing to share');
    const tokens = [];
    for (const f of d.files ?? []) tokens.push(await giveFile(f, f.name));
    await ask('share', { tokens, title: d.title ?? '', text: [d.text, d.url].filter(Boolean).join('\n') });
  });
  const clip = navigator.clipboard ?? {};
  put(clip, 'writeText', (text) => ask('copy', { text: String(text) }).then(() => undefined));
  if (!navigator.clipboard) put(navigator, 'clipboard', clip);

  // ---------- Printing ----------
  // The page clears what it printed on 'afterprint'. The web view fires that each time it draws a preview page, long before the
  // person has printed, so its own events are held back and the page is told once, when the phone's print screen has closed.
  let ours = false;
  const fire = (type) => { ours = true; try { window.dispatchEvent(new Event(type)); } finally { ours = false; } };
  for (const type of ['beforeprint', 'afterprint']) window.addEventListener(type, (e) => { if (!ours) e.stopImmediatePropagation(); }, true);
  put(window, 'print', () => { fire('beforeprint'); ask('print', { title: document.title }).catch(() => {}).then(() => fire('afterprint')); });

  /** A blank window the page writes a receipt into and prints. Nothing opens: the phone prints what was written. */
  function paper() {
    let html = '';
    const w = {
      closed: false, opener: null, focus() {}, blur() {}, addEventListener() {}, removeEventListener() {},
      close() { w.closed = true; },
      print() { ask('print.html', { html, title: (html.match(/<title>([^<]*)<\/title>/i) || [])[1] || document.title }).catch(() => {}); },
      document: { title: '', open() { html = ''; }, write(...parts) { html += parts.join(''); }, writeln(...parts) { html += parts.join('') + '\n'; }, close() {} },
    };
    return w;
  }
  put(window, 'open', (url) => {
    if (!url || url === 'about:blank') return paper();
    const full = new URL(url, location.href).href;
    if (/^(blob|data):/.test(full) || full.startsWith(location.origin + '/api/')) openLink(full); else tell('link', { url: full });
    return null;
  });

  // ---------- Speech to text ----------
  // The phone may not tell the page about its microphone until permission is given; the page would then hide the mic button.
  const media = navigator.mediaDevices;
  if (media?.enumerateDevices && caps.mic) {
    const list = media.enumerateDevices.bind(media);
    put(media, 'enumerateDevices', async () => {
      const all = await list();
      if (all.some((d) => d.kind === 'audioinput')) return all;
      return [...all, { deviceId: '', groupId: '', kind: 'audioinput', label: '', toJSON() { return this; } }];
    });
  }
  /** `on<type>` handlers and addEventListener both work, as on browser objects. */
  class Source extends EventTarget {
    say(type, more = {}) {
      const e = Object.assign(new Event(type), more);
      try { this['on' + type]?.(e); } catch (err) { console.error(err); }
      this.dispatchEvent(e);
    }
  }
  if (caps.listen && caps.mic) {
    let hearing = null; // the recognition that is listening now
    let nth = 0;
    class SpeechRecognition extends Source {
      lang = ''; interimResults = false; continuous = false; maxAlternatives = 1;
      onstart = null; onresult = null; onerror = null; onend = null; onspeechstart = null; onspeechend = null;
      #key = 0;
      start() {
        if (this.#key) throw new DOMException('Already listening', 'InvalidStateError');
        const old = hearing;
        hearing = this;
        if (old) old.heard({ type: 'error', error: 'aborted' }, true);
        this.#key = ++nth;
        tell('listen.start', { key: this.#key, lang: this.lang || document.documentElement.lang || 'en-IN' });
      }
      stop() { if (this.#key) tell('listen.stop', { key: this.#key }); }
      abort() { if (!this.#key) return; tell('listen.cancel', { key: this.#key }); this.heard({ type: 'error', error: 'aborted' }, true); }
      get key() { return this.#key; }
      heard(d, over) {
        if (!this.#key) return;
        if (d.type === 'start') this.say('start');
        else if (d.type === 'speech') this.say('speechstart');
        else if (d.type === 'result' && (d.final || this.interimResults)) {
          const one = Object.assign([{ transcript: d.text, confidence: d.final ? 0.9 : 0 }], { isFinal: !!d.final });
          this.say('result', { resultIndex: 0, results: [one] });
        } else if (d.type === 'error') this.say('error', { error: d.error, message: '' });
        if (over || d.type === 'end') { this.#key = 0; if (hearing === this) hearing = null; this.say('end'); }
      }
    }
    on('listen', (d) => { if (hearing && hearing.key === d.key) hearing.heard(d); });
    put(window, 'SpeechRecognition', SpeechRecognition);
    put(window, 'webkitSpeechRecognition', SpeechRecognition);
  } else {
    // A phone without a recogniser: the web view's own one is there but never starts. Hidden, so that the website records a clip instead.
    put(window, 'SpeechRecognition', undefined);
    put(window, 'webkitSpeechRecognition', undefined);
  }

  // ---------- Text to speech ----------
  if (caps.speak) {
    let voices = [], nth = 0;
    const queue = new Map(); // id → utterance, in the order they are read
    class SpeechSynthesisUtterance extends Source {
      voice = null; lang = ''; rate = 1; pitch = 1; volume = 1;
      onstart = null; onend = null; onerror = null; onpause = null; onresume = null; onboundary = null; onmark = null;
      constructor(text = '') { super(); this.text = String(text); }
    }
    class Synth extends Source {
      paused = false; onvoiceschanged = null; #now = 0;
      get speaking() { return queue.size > 0; }
      get pending() { return queue.size > 1; }
      getVoices() { return voices; }
      speak(u) {
        const id = ++nth;
        queue.set(id, u);
        tell('speak', { id, text: u.text, lang: u.lang || u.voice?.lang || '', voice: u.voice?.voiceURI || '', rate: u.rate, pitch: u.pitch, volume: u.volume });
      }
      cancel() {
        if (!queue.size) return;
        const all = [...queue];
        queue.clear();
        tell('speak.cancel');
        setTimeout(() => { for (const [id, u] of all) u.say('error', { error: id === this.#now ? 'interrupted' : 'canceled' }); }, 0);
      }
      pause() {} resume() {}
      told(d) {
        const u = queue.get(d.id);
        if (!u) return;
        if (d.type === 'start') { this.#now = d.id; u.say('start', { charIndex: 0, elapsedTime: 0 }); return; }
        queue.delete(d.id);
        if (d.type === 'end') u.say('end', { charIndex: u.text.length, elapsedTime: 0 }); else u.say('error', { error: d.error || 'synthesis-failed' });
      }
    }
    const synth = new Synth();
    on('voices', (list) => { voices = list.map((v) => ({ ...v, voiceURI: v.name })); synth.say('voiceschanged'); });
    on('speak', (d) => synth.told(d));
    put(window, 'speechSynthesis', synth);
    put(window, 'SpeechSynthesisUtterance', SpeechSynthesisUtterance);
    tell('speak.voices');
  }

  // ---------- Phone contacts (the standard contact picker) ----------
  if (caps.contacts) {
    put(navigator, 'contacts', {
      getProperties: async () => ['name', 'tel'],
      select: async () => { const c = await ask('contact'); return c ? [{ name: [c.name], tel: [c.tel] }] : []; },
    });
  }

  // ---------- Payments ----------
  // Razorpay asks Android apps to use its own Android payment screen (UPI apps open properly there). It gives back the same three
  // values as the web one, and the server checks them as before. The page still loads checkout.js; it cannot replace this.
  if (caps.pay) {
    class Razorpay {
      #o; #on = {};
      constructor(options) { this.#o = options; }
      on(event, fn) { (this.#on[event] ??= []).push(fn); }
      open() {
        const { handler, modal, ...rest } = this.#o;
        ask('pay', { options: JSON.parse(JSON.stringify(rest)) }).then((r) => {
          if (r.ok) { handler?.({ razorpay_payment_id: r.payment, razorpay_order_id: r.order, razorpay_signature: r.signature }); return; }
          if (!r.cancelled) for (const fn of this.#on['payment.failed'] ?? []) fn({ error: { description: r.message || '' } });
          modal?.ondismiss?.();
        }, (e) => { for (const fn of this.#on['payment.failed'] ?? []) fn({ error: { description: e.message } }); modal?.ondismiss?.(); });
      }
      close() {}
    }
    Object.defineProperty(window, 'Razorpay', { get: () => Razorpay, set() {}, configurable: false });
  } else {
    // Play Store edition: nothing is sold in the app.
    Object.defineProperty(window, 'Razorpay', { get: () => undefined, set() {}, configurable: false });
  }

  // ---------- What the phone needs to know about the page ----------
  // Which office and screen is open, the language and the office's colour: for the status bar, reminders and the widget.
  put(navigator, 'standalone', true); // the app is installed: no "install the app" banners
  const themeColor = () => document.querySelector('meta[name="theme-color"]')?.getAttribute('content') || '';
  let last = '', timer = 0;
  const report = () => {
    timer = 0;
    let s;
    try { s = { path: location.pathname + location.search, lang: localStorage.getItem('lang') || localStorage.getItem('neta:me-lang') || 'en', office: localStorage.getItem('neta:office') || '', uid: localStorage.getItem('neta:uid') || '', color: themeColor(), waiting: Number(localStorage.getItem('neta:waiting')) || 0, stuck: Number(localStorage.getItem('neta:stuck')) || 0 }; } catch { return; }
    const text = JSON.stringify(s);
    if (text !== last) { last = text; tell('state', s); }
  };
  const soon = () => { if (!timer) timer = setTimeout(report, 60); };
  for (const m of ['pushState', 'replaceState']) { const was = history[m]; history[m] = function (...a) { const r = was.apply(this, a); soon(); return r; }; }
  window.addEventListener('popstate', soon);
  document.addEventListener('visibilitychange', () => { last = ''; soon(); });
  for (const m of ['setItem', 'removeItem', 'clear']) { const was = Storage.prototype[m]; Storage.prototype[m] = function (...a) { const r = was.apply(this, a); if (this === window.localStorage) soon(); return r; }; }
  document.addEventListener('DOMContentLoaded', () => {
    new MutationObserver(soon).observe(document.head, { subtree: true, childList: true, attributes: true, attributeFilter: ['content'] });
    soon();
    // The start screen goes away when the page has drawn something.
    const root = document.getElementById('root');
    const drawn = () => { if (root && !root.childElementCount) return false; requestAnimationFrame(() => requestAnimationFrame(() => tell('ready'))); return true; };
    if (!drawn()) { const o = new MutationObserver(() => { if (drawn()) o.disconnect(); }); o.observe(root, { childList: true }); }
  });

  // ---------- Files shared into the app from WhatsApp, the gallery and other apps ----------
  // They are put into the page's own file box, as if the person had chosen them there.
  on('shared', async ({ files, to }) => {
    const box = to === 'scan' ? 'input[type="file"][multiple][accept^="image"]' : '#rf-file';
    const until = Date.now() + 15000;
    let input = null;
    while (!(input = document.querySelector(box)) && Date.now() < until) await new Promise((r) => setTimeout(r, 150));
    if (!input) { tell('shared.done', { ok: false }); return; }
    try {
      const dt = new DataTransfer();
      for (const f of files) dt.items.add(await takeFile(f));
      input.files = dt.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      tell('shared.done', { ok: true });
    } catch { tell('shared.done', { ok: false }); }
  });

  // ---------- Extras the website can use when it runs in the app ----------
  window.NetaAndroid = Object.freeze({
    version: caps.version,
    /** Opens the app's own settings: reminders, app lock. */
    settings: () => tell('settings'),
    /** Sends a file with a message straight to one WhatsApp chat. */
    whatsapp: async ({ phone, text, file }) => { await ask('whatsapp', { phone, text: text ?? '', token: await giveFile(file, file.name) }); },
    hasWhatsapp: !!caps.whatsapp,
    /** False in the Play Store edition: the website then shows no plans, prices or payment. */
    plans: !!caps.pay,
  });
})();
