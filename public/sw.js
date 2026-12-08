// Neta App service worker (owned by the offline feature). Hand written, no library.
// What it does:
//  - keeps the app itself on the phone, so it opens without network;
//  - answers screens from the last saved copy when the network is gone, and marks such answers (X-Neta-Saved);
//  - keeps the files the person opened (a capped number);
//  - shows photos taken without network (they wait in the phone's database until they upload).
// Safety first: whatever goes wrong in here, the request falls through to the network. Never brick the live app.
// The build adds `self.__NETA_BUILD__ = { version, ocr, core, rest }` at the top of this file (see vite.config.ts).
//
// EMERGENCY SWITCH: if this worker ever misbehaves, set OFF to true below and deploy. On every phone the new worker then
// takes over at once, deletes everything it saved, unregisters itself and reloads the open app from the network; from
// then on the app runs as a plain website. Set it back to false (and deploy) to switch offline use on again.
// Never delete sw.js to switch it off: the site answers a missing file with the app page, so phones would keep the old worker.

/* global self, caches, indexedDB */
const OFF = false;
const BUILD = self.__NETA_BUILD__ || { version: 'dev', ocr: 'v1', core: [], rest: [] };
const SHELL = 'neta-shell-' + BUILD.version;    // this version of the app: page, scripts, styles, fonts
const OCR = 'neta-ocr-' + (BUILD.ocr || 'v1');  // text-reading engine and language data, saved when first used (named after their content)
const API = 'neta-api-v1';                   // saved copies of screens' data (wiped on log out)
const FILES = 'neta-files-v1';               // files the person opened (wiped on log out)
const MAX_FILES = 80;
const MAX_FILES_BYTES = 100 * 1024 * 1024; // opened files kept in all: phones are often short of space
const MAX_SAVED = 400;   // saved screen answers kept (every search is its own answer); the oldest go first
const MAX_FILE_BYTES = 15 * 1024 * 1024;
const PAGE_WAIT = 5000;  // a page load waits this long for the network before opening the saved app
const DATA_WAIT = 6000;  // a screen's data waits this long for the network before showing the saved copy
// Must match src/lib/offline.ts.
const DB_NAME = 'neta-offline', DB_VERSION = 1;
const TEMP = /^offline-[0-9a-z]{16}$/;
let wipedAt = 0; // answers asked for before a wipe are not saved after it

self.addEventListener('install', (event) => {
  if (OFF) { self.skipWaiting(); return; }
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    // The page itself and what it needs to start must all be saved, or this version is not installed.
    await Promise.all(BUILD.core.map((u) => fetchKeep(cache, u, true)));
    // The page saved must be this version's own: one from a newer deploy (published meanwhile) would name scripts this
    // version does not have, and open blank without network. Then do not install; the newer version comes next.
    const saved = BUILD.core.length ? await cache.match('/') : null;
    if (saved) {
      const named = [...(await saved.text()).matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
      if (named.some((u) => !BUILD.core.includes(u))) throw new Error('page of another version');
    }
    // The other screens' scripts and the fonts: best effort, the rest is saved when first used (or by topUp).
    await Promise.allSettled(BUILD.rest.map((u) => fetchKeep(cache, u)));
  })());
});

self.addEventListener('activate', (event) => {
  if (OFF) { event.waitUntil(switchOff()); return; }
  event.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if (k.startsWith('neta-shell-') && k !== SHELL) await caches.delete(k);
      if ((k.startsWith('neta-api-') && k !== API) || (k.startsWith('neta-files-') && k !== FILES) || (k.startsWith('neta-ocr-') && k !== OCR)) await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

// The emergency switch (OFF above): forget everything, step aside, reload the open app from the network.
async function switchOff() {
  try { for (const k of await caches.keys()) if (k.startsWith('neta-')) await caches.delete(k); } catch { /* nothing saved */ }
  try { await self.registration.unregister(); } catch { /* already gone */ }
  try {
    // Only pages this worker was looking after; a page that opens later is not looked after, so this never loops.
    for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
  } catch { /* pages reload by themselves next time */ }
}

self.addEventListener('message', (event) => {
  const d = event.data || {};
  const reply = (v) => { try { if (event.ports && event.ports[0]) event.ports[0].postMessage(v); } catch { /* page gone */ } };
  if (d.type === 'SKIP_WAITING') self.skipWaiting();
  else if (d.type === 'WIPE') {
    // Log out, or another person signed in on this phone: forget saved screens and files.
    wipedAt = Date.now();
    event.waitUntil(Promise.all([caches.delete(API), caches.delete(FILES)]).then(() => reply({ ok: true }), () => reply({ ok: false })));
  } else if (d.type === 'VERSION') reply({ version: BUILD.version, core: BUILD.core, off: OFF });
});

self.addEventListener('fetch', (event) => {
  if (OFF) return;
  let work = null;
  try { work = route(event); } catch { work = null; }
  if (!work) return; // not ours: the browser handles it as if there were no service worker
  event.respondWith(work.catch(() => fetch(event.request)));
});

function route(event) {
  const req = event.request;
  if (req.method !== 'GET') return null;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return null;
  if (req.headers.has('range')) return null;
  const p = url.pathname;
  if (p.startsWith('/api/')) return apiRoute(event, url);
  if (req.mode === 'navigate') return page(event);
  if (p.startsWith('/assets/')) return cacheFirst(event, SHELL);
  if (p.startsWith('/ocr/')) return cacheFirst(event, OCR);
  if (BUILD.core.includes(p) || BUILD.rest.includes(p)) return cacheFirst(event, SHELL);
  return null;
}

// ---------- The app itself ----------
// Network first, so a new version is picked up whenever there is network; the saved app when there is none.
async function page(event) {
  const saved = await caches.match('/', { cacheName: SHELL });
  if (!saved) return fetch(event.request);
  try {
    const res = await withTimeout(fetch(event.request), PAGE_WAIT);
    if (res) {
      if (res.ok) event.waitUntil(topUp());
      return res;
    }
  } catch { /* no network */ }
  return saved;
}

// Screens' scripts that could not be saved when this version was installed (weak network): save them now, once, while
// there is network, so every screen opens later without network.
let toppedUp = false;
async function topUp() {
  if (toppedUp) return;
  toppedUp = true;
  try {
    const cache = await caches.open(SHELL);
    for (const u of BUILD.rest) if (!(await cache.match(u))) await fetchKeep(cache, u).catch(() => {});
  } catch { /* try again next time the worker starts */ toppedUp = false; }
}

// Saves one file of this version. The site answers a file that is gone (a newer version is live) with the app page:
// never keep that in place of a script. `must`: throw, so a version that cannot be saved whole is not installed.
async function fetchKeep(cache, u, must = false) {
  // Files without a content hash in their name (the page, manifest, icons) are asked fresh, never from the browser's own store.
  const res = await fetch(new Request(u, { cache: u.startsWith('/assets/') ? 'default' : 'no-cache' }));
  const html = (res.headers.get('content-type') || '').includes('text/html');
  if (res.ok && res.status === 200 && (u === '/' || !html)) return cache.put(u, res);
  if (must) throw new Error('not saved: ' + u);
}

async function cacheFirst(event, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(event.request, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(event.request);
  // A missing file is answered with the app page (Pages' fallback): never keep that in place of a script.
  const html = (res.headers.get('content-type') || '').includes('text/html');
  if (res.ok && res.status === 200 && res.type === 'basic' && !html) event.waitUntil(cache.put(event.request, res.clone()).catch(() => {}));
  return res;
}

// ---------- Screens' data ----------
function apiRoute(event, url) {
  const p = url.pathname;
  if (/^\/api\/o\/[^/]+\/files\//.test(p)) return file(event, url);
  if (event.request.mode === 'navigate') return null;
  // Saved: the person's offices' data, who is signed in, and the ready library. Never: other sign-in calls, admin,
  // Tijori, personal security settings.
  const ok = p === '/api/auth/me' || p.startsWith('/api/o/') || p === '/api/library' || p.startsWith('/api/library/');
  if (!ok || p.includes('/tijori') || p.startsWith('/api/admin')) return null;
  return networkFirst(event);
}

async function networkFirst(event) {
  const req = event.request;
  const asked = Date.now();
  let saving = null;
  const net = fetch(req).then((res) => {
    if (res.ok && res.status === 200 && res.type === 'basic' && !res.headers.has('set-cookie') && (res.headers.get('content-type') || '').includes('application/json')) {
      saving = save(req, res.clone(), asked);
    }
    return res;
  });
  // Stay alive until the answer is in and saved, also when the page already got the saved copy (a slow answer still
  // refreshes it). Called before any await, while the event is being dispatched.
  event.waitUntil(net.then(() => saving, () => {}));
  const saved = await caches.match(req, { cacheName: API });
  if (!saved) return net; // nothing saved yet: wait for the network (fails when there is none)
  // The page asks for a fresh answer (just after a change): wait for the network however slow; the saved copy only without one.
  const fresh = req.cache === 'no-cache' || req.cache === 'reload' || req.cache === 'no-store';
  try {
    const res = await (fresh ? net : withTimeout(net, DATA_WAIT));
    if (res) return res;
  } catch { return marked(saved, 'offline'); }
  return marked(saved, 'slow');
}

async function save(req, res, asked) {
  try {
    if (asked < wipedAt) return;
    const cache = await caches.open(API); // opened again: a wipe may have removed the earlier one
    const h = new Headers(res.headers);
    h.set('X-Neta-Saved-At', String(Date.now()));
    await cache.put(req, new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: h }));
    if (++saves % 25 === 0) {
      // Keep the newest answers only (who is signed in always stays).
      const keys = (await cache.keys()).filter((k) => !k.url.endsWith('/api/auth/me'));
      for (let i = 0; i < keys.length - MAX_SAVED; i++) await cache.delete(keys[i]);
    }
  } catch { /* storage full or similar: just not saved */ }
}
let saves = 0;

// why: 'offline' (the network failed) or 'slow' (no answer in time), so the app knows whether the network is there.
function marked(saved, why) {
  const h = new Headers(saved.headers);
  h.set('X-Neta-Saved', h.get('X-Neta-Saved-At') || '1');
  h.set('X-Neta-Saved-Why', why);
  return new Response(saved.body, { status: saved.status, statusText: saved.statusText, headers: h });
}

// ---------- Files ----------
async function file(event, url) {
  const key = decodeURIComponent(url.pathname.split('/files/')[1] || '');
  if (TEMP.test(key)) return waitingFile(key, url);
  const cache = await caches.open(FILES);
  const hit = await cache.match(event.request);
  if (hit) return hit;
  const asked = Date.now();
  const res = await fetch(event.request);
  const size = Number(res.headers.get('content-length') || 0);
  if (res.ok && res.status === 200 && res.type === 'basic' && size <= MAX_FILE_BYTES) {
    const copy = res.clone();
    event.waitUntil((async () => {
      const blob = await copy.blob(); // the size is not always told up front: check it before keeping the file
      if (asked < wipedAt || blob.size > MAX_FILE_BYTES) return;
      const h = new Headers(copy.headers);
      h.delete('content-encoding'); h.delete('content-length');
      h.set('X-Neta-Size', String(blob.size));
      const c = await caches.open(FILES);
      await c.put(event.request, new Response(blob, { status: 200, statusText: copy.statusText, headers: h }));
      await trim(c);
    })().catch(() => {}));
  }
  return res;
}

// Keeps the newest opened files: at most MAX_FILES of them and MAX_FILES_BYTES in all.
async function trim(cache) {
  const keys = await cache.keys();
  let bytes = 0;
  for (let i = keys.length - 1, n = 1; i >= 0; i--, n++) {
    const r = await cache.match(keys[i]);
    bytes += Number((r && r.headers.get('X-Neta-Size')) || 0);
    if (n > MAX_FILES || bytes > MAX_FILES_BYTES) await cache.delete(keys[i]);
  }
}

// A photo or file added without network: still on the phone, or already uploaded under its real name.
async function waitingFile(token, url) {
  const db = await openDb();
  try {
    const items = await all(db, 'outbox');
    const it = items.find((x) => x.kind === 'file' && x.tempId === token && x.blob);
    if (it) return new Response(it.stored === 'gzip' ? it.blob.stream().pipeThrough(new DecompressionStream('gzip')) : it.blob, { headers: { 'Content-Type': it.mime || it.blob.type || 'application/octet-stream', 'Cache-Control': 'no-store' } });
    const map = (await all(db, 'ids')).find((x) => x.temp === token);
    if (map) return fetch(url.pathname.replace(/\/files\/.*$/, '/files/' + encodeURIComponent(map.real)) + url.search, { credentials: 'same-origin' });
  } finally { db.close(); }
  return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: { 'Content-Type': 'application/json' } });
}

function openDb() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB_NAME, DB_VERSION);
    r.onupgradeneeded = () => upgrade(r.result);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.onblocked = () => reject(new Error('blocked'));
  });
}
// Same stores as src/lib/offline.ts creates.
function upgrade(db) {
  if (!db.objectStoreNames.contains('outbox')) db.createObjectStore('outbox', { keyPath: 'id' });
  if (!db.objectStoreNames.contains('ids')) db.createObjectStore('ids', { keyPath: 'temp' });
}
function all(db, store) {
  return new Promise((resolve, reject) => {
    const r = db.transaction(store, 'readonly').objectStore(store).getAll();
    r.onsuccess = () => resolve(r.result || []);
    r.onerror = () => reject(r.error);
  });
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => resolve(null), ms);
    promise.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}
