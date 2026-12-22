// Works without network: entries made offline wait on the device and are sent when the network is back.
// (Owned by the offline feature. lib/api.ts hands a request here when it cannot reach the server.)
//
// How it fits together:
//  - public/sw.js keeps the app and the last copy of each screen's data on the phone (network first, saved copy when offline).
//  - lib/api.ts sends every request. A write of the kinds people make in the field (add or change an ordinary record, a photo,
//    attaching it) that cannot reach the server is handed to the outbox below instead of failing.
//  - The outbox lives in IndexedDB ('neta-offline'), so entries survive closing the app. Each entry carries an
//    Idempotency-Key (worker/offline.ts), so an entry whose first answer was lost is never applied twice.
//  - New records get a temporary id ("offline-" + 16 letters). Later entries that use it (a photo attached to that record,
//    an edit of it) wait for it, and the temporary id is replaced by the real one when it is known.
import { useSyncExternalStore } from 'react';
import { T, type L3, type Lang } from '../../shared/library/types';
import { notifyChanged } from './api';

export type QueuedItem = {
  id: string; method: string; path: string; label: string; createdAt: number; error?: string;
  /** What kind of entry: a new record, a change, a photo or file, a photo attached to a record. */
  kind: Kind;
  /** Record type, e.g. 'issues' (for 'file': 'files'; for 'attach': the record type it is attached to). */
  resource: string;
  title?: string;
  fileName?: string;
  /** Waits for another entry that was not accepted. */
  blocked?: boolean;
  /** When not accepted: the server's answer status and code (for a reason in the person's language). */
  status?: number; code?: string;
  /** Code 'changed': what the office has now and what was entered on this phone, for each field both changed. */
  clash?: { key: string; theirs: unknown; mine: unknown }[];
};
type Kind = 'create' | 'edit' | 'file' | 'attach';

type Entry = {
  id: string;          // also the Idempotency-Key
  seq: number;
  uid: string;         // who made it; only that person's entries are shown and uploaded
  officeId: string;
  method: string;
  path: string;
  body?: Record<string, unknown>;
  kind: Kind;
  resource: string;
  tempId?: string;     // temporary id of a new record / attachment, or temporary key of a file
  blob?: Blob; fileName?: string; mime?: string; stored?: string;
  title?: string;
  createdAt: number;
  error?: string; status?: number; code?: string;
  /** For a change: what the changed fields held when the person saw the record. The office's values are compared with these first. */
  base?: Record<string, unknown>;
  /** Code 'changed': the office's values now, for the fields somebody else changed meanwhile. */
  theirs?: Record<string, unknown>;
  /** Was sent at least once (the answer may have been lost): later changes become their own entry, never merged into it. */
  tried?: boolean;
};

// ---------- Words ----------
// The language chosen on this phone, else the one in the person's profile (the app shows that one too).
const ME_LANG = 'neta:me-lang';
const lang = (): Lang => {
  let l: string | null = null;
  try { l = localStorage.getItem('lang') || localStorage.getItem(ME_LANG); } catch { /* private mode */ }
  return l === 'mr' || l === 'hi' ? l : 'en';
};
/** Language for messages shown outside the app's screens (offline messages, the safety net). */
export const offlineLang = lang;
export const OFFLINE_TX = {
  needsNet: T('No network. This needs the network. Try again when you are back in range.',
    'नेटवर्क नाही. यासाठी नेटवर्क लागते. नेटवर्क आल्यावर पुन्हा प्रयत्न करा.',
    'नेटवर्क नहीं है। इसके लिए नेटवर्क चाहिए। नेटवर्क आने पर फिर से कोशिश करें।'),
  notSaved: T('No network, and this screen was not opened on this phone before. Try again when you are back in range.',
    'नेटवर्क नाही, आणि ही माहिती या फोनवर आधी उघडलेली नाही. नेटवर्क आल्यावर पुन्हा उघडा.',
    'नेटवर्क नहीं है, और यह जानकारी इस फ़ोन पर पहले नहीं खोली गई। नेटवर्क आने पर फिर से खोलें।'),
  waitingEntry: T('This entry is still waiting to upload. This part opens once it has uploaded.',
    'ही नोंद अजून अपलोड व्हायची आहे. अपलोड झाल्यावर हा भाग उघडेल.',
    'यह प्रविष्टि अभी अपलोड होनी बाकी है। अपलोड होने के बाद यह हिस्सा खुलेगा।'),
  tooBig: T('This file is larger than 15 MB even after making it smaller. Please choose a smaller file.',
    'ही फाईल लहान केल्यानंतरही 15 MB पेक्षा मोठी आहे. कृपया लहान फाईल निवडा.',
    'यह फ़ाइल छोटा करने के बाद भी 15 MB से बड़ी है। कृपया छोटी फ़ाइल चुनें।'),
  cannotKeep: T('This could not be saved on this phone. Please try again when you are back in range.',
    'हे या फोनवर जतन करता आले नाही. नेटवर्क आल्यावर पुन्हा प्रयत्न करा.',
    'यह इस फ़ोन पर सहेजा नहीं जा सका। नेटवर्क आने पर फिर से कोशिश करें।'),
};
export const offlineText = (k: keyof typeof OFFLINE_TX) => OFFLINE_TX[k][lang()];
/** Reads public/sw.js keeps a copy of (same rule as there): the person's offices' data, who is signed in, the library. */
export const keptOnPhone = (path: string) => {
  const p = path.split('?')[0];
  return (p === '/auth/me' || p.startsWith('/o/') || p === '/library' || p.startsWith('/library/')) && !p.includes('/tijori');
};

const RES: Record<string, L3> = {
  issues: T('Issue', 'तक्रार', 'शिकायत'),
  issue_updates: T('Issue update', 'तक्रारीवरील नोंद', 'शिकायत पर टिप्पणी'),
  tasks: T('Task', 'काम', 'कार्य'),
  citizens: T('Citizen', 'नागरिक', 'नागरिक'),
  events: T('Event', 'कार्यक्रम', 'कार्यक्रम'),
  karyakartas: T('Karyakarta', 'कार्यकर्ता', 'कार्यकर्ता'),
  officers: T('Officer', 'अधिकारी', 'अधिकारी'),
  works: T('Project', 'प्रकल्प', 'परियोजना'),
  project_updates: T('Project update', 'प्रकल्पावरील नोंद', 'परियोजना पर टिप्पणी'),
  departments: T('Department', 'विभाग', 'विभाग'),
  rti: T('RTI', 'माहिती अधिकार अर्ज', 'RTI आवेदन'),
  grs: T('GR', 'शासन निर्णय', 'शासन निर्णय'),
  funds: T('Fund', 'निधी', 'निधि'),
  files: T('Photo or file', 'फोटो / फाइल', 'फ़ोटो / फ़ाइल'),
  attachments: T('Photo or file', 'फोटो / फाइल', 'फ़ोटो / फ़ाइल'),
  team: T('Team member', 'टीम सदस्य', 'टीम सदस्य'),
};
export const resourceName = (r: string, l: Lang) => (RES[r] ?? T('Entry', 'नोंद', 'प्रविष्टि'))[l];

// ---------- Which writes can wait on the phone ----------
// Numbers people write on paper straight away (letters, inward/outward register, Darbar tokens, cash book vouchers) need the
// server, so those never wait. Settings, AI, deleting, login and Tijori are not handed here at all.
const NO_OFFLINE = new Set(['letters', 'letter_templates', 'documents', 'ledger', 'visitors']);
type Rule = { kind: Kind; resource: string; officeId: string };

export function queueRule(method: string, path: string, body?: unknown): Rule | null {
  const p = path.split('?')[0];
  let m: RegExpMatchArray | null;
  if (method === 'POST' && (m = p.match(/^\/o\/([^/]+)\/r\/([\w-]+)$/)) && !NO_OFFLINE.has(m[2])) return { kind: 'create', resource: m[2], officeId: m[1] };
  if (method === 'PATCH' && (m = p.match(/^\/o\/([^/]+)\/r\/([\w-]+)\/[^/]+$/)) && !NO_OFFLINE.has(m[2])) return { kind: 'edit', resource: m[2], officeId: m[1] };
  if (method === 'POST' && body instanceof FormData && (m = p.match(/^\/o\/([^/]+)\/files$/))) return { kind: 'file', resource: 'files', officeId: m[1] };
  if (method === 'POST' && (m = p.match(/^\/o\/([^/]+)\/attachments$/))) {
    const r = String((body as { resource?: unknown } | undefined)?.resource ?? '');
    if (r && r !== 'office') return { kind: 'attach', resource: r, officeId: m[1] };
  }
  if (method === 'PATCH' && (m = p.match(/^\/o\/([^/]+)\/attachments\/[^/]+$/))) return { kind: 'edit', resource: 'attachments', officeId: m[1] };
  return null;
}

// ---------- Temporary ids ----------
const TEMP_ONE = /offline-[0-9a-z]{16}/;
const TEMP_ALL = /offline-[0-9a-z]{16}/g;
export const isTemp = (s: unknown) => typeof s === 'string' && /^offline-[0-9a-z]{16}$/.test(s);
const tempId = () => 'offline-' + Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => (b % 36).toString(36)).join('');
export const newKey = () => (typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : tempId().slice(8) + Date.now().toString(36));
const ids = new Map<string, string>(); // temporary → real, for entries already uploaded

/** Puts real ids in place of temporary ones that are known by now (a screen may still hold the temporary one). */
export function rewritePath(path: string) {
  return TEMP_ONE.test(path) ? path.replace(TEMP_ALL, (t) => (ids.has(t) ? encodeURIComponent(ids.get(t)!) : t)) : path;
}
export function rewriteBody<B>(b: B): B {
  if (b === null || b === undefined || b instanceof FormData || b instanceof Blob) return b;
  const s = JSON.stringify(b);
  if (!s || !TEMP_ONE.test(s)) return b;
  return JSON.parse(s.replace(TEMP_ALL, (t) => (ids.has(t) ? JSON.stringify(ids.get(t)).slice(1, -1) : t))) as B;
}
const tokensIn = (s: string) => [...new Set(s.match(TEMP_ALL) ?? [])];
/** Temporary ids an entry uses that are not uploaded yet (other than its own). */
const needs = (e: Entry) => tokensIn(e.path + JSON.stringify(e.body ?? {})).filter((t) => t !== e.tempId && !ids.has(t));
export const hasWaitingId = (path: string, body?: unknown) =>
  tokensIn(path + (body && !(body instanceof FormData) ? JSON.stringify(body) : '')).some((t) => !ids.has(t));

// ---------- Storage on the phone (IndexedDB) ----------
const DB_NAME = 'neta-offline', DB_VERSION = 1; // keep in step with public/sw.js
let dbp: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  dbp ??= new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open(DB_NAME, DB_VERSION);
    r.onupgradeneeded = () => {
      const d = r.result;
      if (!d.objectStoreNames.contains('outbox')) d.createObjectStore('outbox', { keyPath: 'id' });
      if (!d.objectStoreNames.contains('ids')) d.createObjectStore('ids', { keyPath: 'temp' });
    };
    r.onsuccess = () => { const d = r.result; d.onversionchange = () => { d.close(); dbp = null; }; resolve(d); };
    r.onerror = () => reject(r.error);
  }).catch((e) => { dbp = null; throw e; });
  return dbp;
}
async function idb<R>(name: 'outbox' | 'ids', mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest | void): Promise<R> {
  const d = await db();
  return new Promise<R>((resolve, reject) => {
    const tx = d.transaction(name, mode);
    const r = fn(tx.objectStore(name));
    tx.oncomplete = () => resolve((r ? r.result : undefined) as R);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}
let writes = 0; // how often this window changed what waits
const put = (e: Entry) => { writes++; return idb<void>('outbox', 'readwrite', (s) => s.put(e)); };

// ---------- State ----------
let entries: Entry[] = [];
let loaded: Promise<void> | null = null;
let uid: string | null = null;
let syncing = false;
let reachable = true;
let savedAt: number | null = null;
let settled = false; // who is signed in and what waits are both known
const inFlight = new Set<string>();
const bySeq = (a: Entry, b: Entry) => a.seq - b.seq;

/** Loads waiting entries and known ids once. Every request waits for this (a few milliseconds, once). */
export function ready(): Promise<void> {
  // Never hold the app up for long if the phone's storage is slow or broken: after 1.5 s carry on without it.
  loaded ??= Promise.race([load(), new Promise<void>((r) => setTimeout(r, 1500))]);
  return loaded;
}
async function load() {
  try {
    entries = (await idb<Entry[]>('outbox', 'readonly', (s) => s.getAll())).sort(bySeq);
    const old = Date.now() - 30 * 864e5;
    for (const m of await idb<{ temp: string; real: string; at: number }[]>('ids', 'readonly', (s) => s.getAll())) {
      if (m.at > old) ids.set(m.temp, m.real); else idb('ids', 'readwrite', (s) => s.delete(m.temp)).catch(() => {});
    }
  } catch { /* no storage on this browser: offline entries are not possible, everything else works */ }
  emit();
}
/**
 * The same person can have the app open twice: two tabs, or the Android app uploading while its screen is put away. Reads again
 * what waits, so nothing shows as waiting that has gone, and a new change is not put into an entry that was sent already.
 */
async function reread() {
  const at = writes;
  try {
    const saved = (await idb<Entry[]>('outbox', 'readonly', (s) => s.getAll())).sort(bySeq);
    const known = await idb<{ temp: string; real: string }[]>('ids', 'readonly', (s) => s.getAll());
    if (writes !== at || syncing || inFlight.size) return; // something was saved here meanwhile: what this window knows is newer
    for (const m of known) ids.set(m.temp, m.real);
    const gone = new Set(entries.filter((e) => e.resource && !saved.some((x) => x.id === e.id)).map((e) => e.resource));
    entries = saved;
    emit();
    for (const r of gone) notifyChanged(r);
    if (gone.size) lookAgain(0);
  } catch { /* as it was */ }
}

// ---------- Live view for screens ----------
type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
type Snap = {
  online: boolean; items: QueuedItem[]; syncing: boolean;
  /** When the screen's data came from the copy saved on this phone: when that copy was saved. */
  savedAt: number | null;
  canInstall: boolean; installed: boolean; updateReady: boolean;
};
// (All state used by makeSnap() is declared here, above the first call: module start-up order matters.)
let bip: BIPEvent | null = null;
let installedNow = false;
let waitingSw: ServiceWorker | null = null;
let reloading = false;
const subs = new Set<() => void>();
let snap: Snap = makeSnap();
function isOnline() { return (typeof navigator === 'undefined' || navigator.onLine !== false) && reachable; }
function makeSnap(): Snap {
  return {
    online: isOnline(), items: visible(), syncing, savedAt,
    canInstall: !!bip, installed: installedNow || isStandalone(), updateReady: !!waitingSw && !reloading,
  };
}
/**
 * How many of the person's entries can go up by themselves, and how many need the person (refused, or changed in the office too).
 * The Android app reads both: it uploads when the app is closed, and tells the person when something is left to do.
 */
const WAITING_KEY = 'neta:waiting', STUCK_KEY = 'neta:stuck';
function noteWaiting() {
  if (!settled) return;
  const mine = uid ? entries.filter((e) => e.uid === uid) : [], stuck = mine.filter((e) => e.error).length;
  try {
    for (const [k, n] of [[STUCK_KEY, stuck], [WAITING_KEY, mine.length - stuck]] as const) if ((localStorage.getItem(k) ?? '0') !== String(n)) localStorage.setItem(k, String(n));
  } catch { /* private mode */ }
}
function emit() { snap = makeSnap(); subs.forEach((f) => f()); noteWaiting(); }
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export function useOfflineState(): Snap { return useSyncExternalStore(subscribe, () => snap, () => snap); }

function visible(): QueuedItem[] {
  if (!uid) return [];
  return entries.filter((e) => e.uid === uid).map((e) => {
    const n = needs(e);
    return {
      id: e.id, method: e.method, path: e.path, createdAt: e.createdAt, error: e.error, status: e.status, code: e.code, clash: e.theirs && Object.entries(e.theirs).map(([key, theirs]) => ({ key, theirs, mine: e.body?.[key] })), kind: e.kind, resource: e.resource, title: e.title, fileName: e.fileName,
      label: `${resourceName(e.kind === 'file' ? 'files' : e.kind === 'attach' ? 'attachments' : e.resource, 'en')}${e.title ? ': ' + e.title : ''}`,
      blocked: n.some((t) => { const o = entries.find((x) => x.tempId === t); return !o || !!o.error; }),
    };
  });
}

/** Live view of what is waiting to upload. */
export function useOutbox(): { online: boolean; items: QueuedItem[]; syncing: boolean; flush: () => void; discard: (id: string) => void } {
  const s = useOfflineState();
  return { online: s.online, items: s.items, syncing: s.syncing, flush: () => { flush(); }, discard: (id) => { discard(id); } };
}

// ---------- Network state ----------
// Right after a change reached the server, screens wait for the server's answer instead of showing the saved copy just
// because the network is slow (public/sw.js), so a new entry never seems missing and is not added twice.
let freshUntil = 0;
export const changedNow = () => { freshUntil = Date.now() + 60e3; };
export const wantFresh = () => Date.now() < freshUntil;
export function reach(ok: boolean) {
  if (reachable === ok) return;
  reachable = ok;
  if (ok) refreshSaved();
  emit();
  if (ok) schedule(200);
}
// Record lists that were filled from the saved copy: they load again when the network is back.
const staleLists = new Set<string>();
function refreshSaved() {
  savedAt = null;
  for (const r of staleLists) notifyChanged(r);
  staleLists.clear();
  setTimeout(() => lookAgain(0), 400);
}

/** "Look again": screens reload what they show (lib/refresh.ts), so what others did on the portal appears by itself. */
export const REFRESH_EVENT = 'neta:refresh';
let looked = Date.now();
function lookAgain(atLeast: number) {
  if (document.visibilityState !== 'visible' || navigator.onLine === false || Date.now() - looked < atLeast) return;
  looked = Date.now();
  window.dispatchEvent(new Event(REFRESH_EVENT));
  const o = localStorage.getItem(OFFICE_KEY);
  if (o && uid) warmUp(o);
}
let meSaved = false;
/** Was the last answer of /auth/me the copy saved on this phone (not the server's)? */
export const meWasSaved = () => meSaved;
export function sawData(path: string, saved: string | null) {
  if (path === '/auth/me') meSaved = !!saved;
  const list = path.match(/^\/o\/[^/]+\/r\/([\w-]+)(?:\?|$)/);
  if (saved && list) staleLists.add(list[1]);
  const v = saved ? Number(saved) || Date.now() : null;
  if (v === savedAt) return;
  if (!path.startsWith('/o/')) return; // only office screens count, not who is signed in
  savedAt = v;
  emit();
}

// ---------- Who is signed in ----------
const UID_KEY = 'neta:uid', OFFICE_KEY = 'neta:office', STAMP_KEY = 'neta:stamps';
/** Called with every answer of /auth/me. A different person on this phone: forget the saved screens and files first. */
export async function sawUser(id: string | null, userLang?: string | null) {
  if (userLang && localStorage.getItem(ME_LANG) !== userLang) localStorage.setItem(ME_LANG, userLang);
  // The server says nobody is signed in (log-in ended, for example on being taken out of an office): what was saved is wiped.
  if (!id && !meSaved && localStorage.getItem(UID_KEY)) { await signedOut(); return; }
  if (id) {
    const before = localStorage.getItem(UID_KEY);
    if (before && before !== id) { forgetPlaces(); await wipeSaved(); }
    if (before !== id) localStorage.setItem(UID_KEY, id);
  }
  settled = true;
  if (uid === id) return;
  uid = id;
  emit();
  if (id) schedule(500);
}
/** After a successful log out (or sign in): saved screens and files of this phone are wiped. Waiting entries stay with their owner. */
export async function signedOut() {
  localStorage.removeItem(UID_KEY);
  localStorage.removeItem(ME_LANG);
  forgetPlaces();
  uid = null;
  savedAt = null;
  await wipeSaved();
  emit();
}
export async function signedIn() { await wipeSaved(); }
/** The last used office (home-screen shortcuts), the warm-up times and this window's own notes belong to the person who used them. */
function forgetPlaces() {
  localStorage.removeItem(OFFICE_KEY);
  for (const k of Object.keys(localStorage)) if (k.startsWith('neta:warm:')) localStorage.removeItem(k);
  localStorage.removeItem(STAMP_KEY);
  warmed.clear();
  // What this window kept for the person (the assistant's conversation, a letter being filled in) is theirs alone.
  try { sessionStorage.clear(); } catch { /* nothing kept */ }
}

export async function wipeSaved() {
  try {
    const sw = navigator.serviceWorker?.controller;
    if (sw) {
      await new Promise<void>((resolve) => {
        const ch = new MessageChannel();
        const t = setTimeout(resolve, 1500);
        ch.port1.onmessage = () => { clearTimeout(t); resolve(); };
        sw.postMessage({ type: 'WIPE' }, [ch.port2]);
      });
    }
    // Also directly, in case the service worker is not running (same cache names as public/sw.js).
    if ('caches' in window) await Promise.all([caches.delete('neta-api-v1'), caches.delete('neta-files-v1')]);
  } catch { /* nothing saved */ }
}

/** Wipes the screens and files saved on this phone for one office (taken out of it, or what the person may see changed). */
export async function wipeOffice(officeId: string) {
  localStorage.removeItem('neta:warm:' + officeId);
  warmed.delete(officeId);
  if (localStorage.getItem(OFFICE_KEY) === officeId) localStorage.removeItem(OFFICE_KEY);
  try {
    if (!('caches' in window)) return;
    const mine = (u: string) => new URL(u).pathname.startsWith(`/api/o/${officeId}/`);
    for (const name of ['neta-api-v1', 'neta-files-v1']) {
      const c = await caches.open(name);
      await Promise.all((await c.keys()).filter((r) => mine(r.url)).map((r) => c.delete(r)));
    }
  } catch { /* nothing saved */ }
}
/**
 * Called with a fresh answer of /auth/me. Each office has a stamp that changes when this person's role, access or staff type
 * there changes: then (and when the office is gone from the list) that office's saved screens are wiped. Returns the offices wiped.
 */
export async function checkStamps(offices: { id: string; active: number; access_stamp?: string }[]): Promise<string[]> {
  let before: Record<string, string> = {};
  try { before = JSON.parse(localStorage.getItem(STAMP_KEY) || '{}') || {}; } catch { /* start again */ }
  const now: Record<string, string> = {};
  for (const o of offices) if (o.active && o.access_stamp) now[o.id] = o.access_stamp;
  const gone = Object.keys(before).filter((id) => before[id] !== now[id]);
  for (const id of gone) await wipeOffice(id);
  localStorage.setItem(STAMP_KEY, JSON.stringify(now));
  return gone;
}

/** The office last used, for the home-screen shortcuts ("New issue" opens that office's issues). */
export function rememberOffice(path: string) {
  const m = path.match(/^\/o\/([\w-]+)/);
  if (!m) return;
  if (localStorage.getItem(OFFICE_KEY) !== m[1]) localStorage.setItem(OFFICE_KEY, m[1]);
  warmUp(m[1]);
}
// The main screens are fetched a few times a day while there is network (the service worker saves the answers), so they open
// without network even if the person never opened them on this phone. Together about as much data as one photo.
const warmed = new Set<string>();
const WARM_HOURS = 6;
function warmUp(officeId: string) {
  if (warmed.has(officeId) || !navigator.serviceWorker?.controller || navigator.onLine === false) return;
  const k = 'neta:warm:' + officeId;
  if (Date.now() - Number(localStorage.getItem(k) || 0) < WARM_HOURS * 3600e3) return;
  warmed.add(officeId); // one run at a time
  setTimeout(async () => {
    const base = `/o/${officeId}`;
    const get = async (p: string) => {
      const r = await fetch('/api' + base + p, { credentials: 'same-origin' });
      if (r.headers.get('X-Neta-Saved')) throw new Error('no network');
      return (await r.json().catch(() => null)) as { items?: { id: string }[] } | null; // a list this person may not read is left out
    };
    try {
      const me = uid;
      const slow = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
      const small = !!slow.connection?.saveData || /2g/.test(slow.connection?.effectiveType ?? '');
      const { warmPaths, WARM_BASICS } = await import('./warm');
      for (const p of small ? WARM_BASICS : warmPaths()) {
        if (uid !== me || document.visibilityState !== 'visible') return; // another person, or the app was put away: next time
        const d = await get(p);
        // The open complaints and projects themselves: their notes and stages are not part of the lists.
        if (p.startsWith('/r/issues?open=1')) for (const i of (d?.items ?? []).slice(0, 25)) await get(`/r/issue_updates?issue_id=${i.id}&limit=500`);
        if (p.startsWith('/r/works?side=ours')) for (const w of (d?.items ?? []).slice(0, 25)) await get(`/projects/${w.id}/full`);
      }
      localStorage.setItem(k, String(Date.now()));
    } catch { /* no network: next time */ } finally { warmed.delete(officeId); }
  }, 4000);
}
/** Home-screen shortcuts open /?go=<where>; send them to the right screen of the last used office before the app starts. */
export function openShortcut() {
  try {
    const go = new URLSearchParams(location.search).get('go');
    if (location.pathname !== '/' || !go) return;
    const to: Record<string, string> = { 'issues-new': 'issues?new=1', darbar: 'darbar', tasks: 'tasks', scan: 'scan' };
    const office = localStorage.getItem(OFFICE_KEY);
    history.replaceState(null, '', office && to[go] ? `/o/${office}/${to[go]}` : '/');
  } catch { /* stay on the home page */ }
}

// ---------- What an edit changes ----------
const plain = (v: unknown) => {
  if (v === undefined || v === null) return '';
  const t = typeof v === 'boolean' ? String(Number(v)) : typeof v === 'object' ? JSON.stringify(v) : String(v).trim();
  return /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(t) && !isNaN(Date.parse(t)) ? String(Date.parse(t)) : t;
};
const alike = (a: unknown, b: unknown) => plain(a) === plain(b);
/**
 * The fields of `next` that differ from the record as the person saw it. A form holds every field; sending them all would
 * put back old values over what somebody else changed in the meantime.
 */
export function changesOf(row: Record<string, unknown>, next: Record<string, unknown>) {
  const body: Record<string, unknown> = {}, base: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(next)) if (!alike(row[k], v)) { body[k] = v; base[k] = row[k] ?? null; }
  return { body, seen: { base, title: titleOf(row) } };
}
/** What a change was made on: the changed fields as they were, and what the record is called. */
export type Seen = ReturnType<typeof changesOf>['seen'];

// ---------- Putting writes in the outbox ----------
export const QUEUED_EVENT = 'neta:queued';
export const UPLOADED_EVENT = 'neta:uploaded';
const sqlTime = (ms: number) => new Date(ms).toISOString().replace('T', ' ').slice(0, 19);
const titleOf = (b?: Record<string, unknown>) => {
  const v = b?.title ?? b?.name ?? b?.subject ?? b?.note ?? b?.file_name ?? b?.caption;
  return typeof v === 'string' && v.trim() ? v.trim().slice(0, 80) : undefined;
};
let lastSeq = 0;
const nextSeq = () => (lastSeq = Math.max(Date.now(), lastSeq + 1, ...entries.map((e) => e.seq + 1)));

class KeepError extends Error {}
/**
 * Keeps a write on this phone and answers at once, as the server would (with a temporary id and `_queued: true`).
 * `tried`: it was already sent once and the answer did not come back (it may have arrived).
 */
export async function enqueue(rule: Rule, method: string, path: string, body: unknown, key: string, tried = false, seen?: Seen): Promise<unknown> {
  await ready();
  if (!uid) throw new KeepError(offlineText('needsNet'));
  const b = body && !(body instanceof FormData) ? { ...(body as Record<string, unknown>) } : undefined;
  if (rule.kind === 'edit' && !tried) {
    // A second change to the same thing while the first still waits (and was never sent): one entry with both changes.
    const same = entries.find((e) => e.kind === 'edit' && e.uid === uid && e.path === path && !e.error && !e.tried && !inFlight.has(e.id));
    // (What the fields held before the first change stays: that is what the office's values are compared with.)
    if (same) { same.body = { ...same.body, ...b }; if (same.base || seen) same.base = { ...seen?.base, ...same.base }; await keep(same, true); return { ok: true, _queued: true }; }
  }
  const e: Entry = { id: key, seq: nextSeq(), uid, officeId: rule.officeId, method, path, kind: rule.kind, resource: rule.resource, createdAt: Date.now(), tried };
  if (rule.kind === 'file' && body instanceof FormData) {
    const f = body.get('file');
    if (!(f instanceof Blob)) throw new KeepError(offlineText('cannotKeep'));
    e.tempId = tempId();
    e.blob = f;
    e.fileName = (f as File).name || 'file';
    e.mime = String(body.get('mime') || f.type || '');
    if (body.get('stored')) e.stored = String(body.get('stored'));
    e.title = e.fileName;
    await keep(e);
    return { file_key: e.tempId, file_name: e.fileName, _queued: true };
  }
  e.body = b ?? {};
  e.title = titleOf(e.body);
  if (rule.kind === 'edit' && seen) { e.base = seen.base; e.title ??= seen.title; }
  if (rule.kind === 'create' || rule.kind === 'attach') e.tempId = tempId();
  await keep(e);
  if (rule.kind === 'create') return { ...e.body, id: e.tempId, _queued: true };
  if (rule.kind === 'attach') return { id: e.tempId, _queued: true };
  return { ok: true, _queued: true };
}
let askedKeep = false;
async function keep(e: Entry, existing = false) {
  try { await put(e); } catch { throw new KeepError(offlineText('cannotKeep')); }
  if (!existing) entries.push(e);
  if (!askedKeep) {
    // Ask the phone not to clear the waiting entries when space runs low. Chrome decides quietly; some other browsers
    // would ask the person a puzzling question, so only Chrome-like browsers ask.
    askedKeep = true;
    try { if ('userAgentData' in navigator) navigator.storage?.persist?.().catch(() => false); } catch { /* fine without */ }
  }
  emit();
  window.dispatchEvent(new CustomEvent(QUEUED_EVENT, { detail: { kind: e.kind, resource: e.resource } }));
  schedule(1500);
}
export const isKeepError = (e: unknown) => e instanceof KeepError;

/**
 * A change or delete of something that exists only on this phone so far (temporary id). Changes go into the waiting entry,
 * a delete discards it. Returns undefined when the path is not about such an entry.
 */
export async function tempWrite(method: string, path: string, body: unknown): Promise<unknown> {
  const last = path.split('?')[0].split('/').pop() ?? '';
  if (!isTemp(last) || (method !== 'PATCH' && method !== 'DELETE')) return undefined;
  await ready();
  const owner = entries.find((e) => e.tempId === last);
  if (method === 'DELETE') { if (owner) await discard(owner.id); return { ok: true }; }
  if (owner && !owner.tried && !inFlight.has(owner.id) && body && !(body instanceof FormData)) {
    owner.body = { ...owner.body, ...(body as Record<string, unknown>) };
    owner.title = titleOf(owner.body) ?? owner.title;
    if (owner.error) { owner.error = undefined; owner.status = undefined; owner.code = undefined; } // changed after it was refused: try again
    await keep(owner, true);
    return { ok: true, _queued: true };
  }
  return undefined; // sent before or being sent now: the change becomes its own entry that follows it (see api.ts)
}

// ---------- Answering reads from the outbox ----------
// Numbers the server gives (issue and project numbers) come after upload; until then they are empty, not "undefined".
const NUMBERED: Record<string, string> = { issues: 'ref_no', works: 'ref_no', rti: 'ref_no' };
const rowOf = (e: Entry): Record<string, unknown> => applyEdits({
  ...(NUMBERED[e.resource] ? { [NUMBERED[e.resource]]: '' } : {}),
  ...e.body, id: e.tempId, created_at: sqlTime(e.createdAt), updated_at: sqlTime(e.createdAt), created_by: e.uid, _queued: true, ...(e.error ? { _error: e.error } : {}),
}, e.officeId, e.resource);
function applyEdits(row: Record<string, unknown>, officeId: string, resource: string) {
  const tail = `/o/${officeId}/r/${resource}/${row.id}`;
  let out = row;
  for (const e of entries) {
    if (e.uid !== uid || e.kind !== 'edit') continue;
    if (rewritePath(e.path) !== tail && e.path !== tail) continue;
    // Changed in the office too: the office's value shows until the person has chosen (Waiting to upload).
    out = { ...out, ...(e.code === 'changed' ? {} : rewriteBody(e.body)), _queued: true, ...(e.error ? { _error: e.error, _code: e.code } : {}) };
  }
  return out;
}

/** For reads that name an entry still waiting on this phone: answer here, the server does not know it yet. */
export function localAnswer(path: string): { data: unknown } | { error: string; status: number } | null {
  if (!TEMP_ONE.test(path) || !uid) return null;
  const p = path.split('?')[0];
  const m = p.match(/^\/o\/([^/]+)\/r\/([\w-]+)\/([^/]+)$/);
  if (m && isTemp(m[3])) {
    const e = entries.find((x) => x.tempId === m![3] && x.kind === 'create');
    return e ? { data: { item: rowOf(e) } } : { error: 'Not found', status: 404 };
  }
  if (/^\/o\/[^/]+\/r\/[\w-]+$/.test(p) || /^\/o\/[^/]+\/attachments$/.test(p)) return { data: { items: [], total: 0 } };
  return { error: offlineText('waitingEntry'), status: 409 };
}

const OPEN_ISSUE = ['new', 'in_progress', 'with_department'];
const DONE_WORK = ['completed', 'handed_over', 'done'];
function matches(row: Record<string, unknown>, params: URLSearchParams, resource: string) {
  const today = sqlTime(Date.now() + 5.5 * 3600e3).slice(0, 10);
  const st = String(row.status ?? '');
  for (const [k, v] of params) {
    if (v === '' || ['limit', 'offset', 'from', 'to', 'sort'].includes(k)) continue;
    if (k === 'q') {
      const s = v.toLowerCase();
      if (!Object.values(row).some((x) => typeof x === 'string' && x.toLowerCase().includes(s))) return false;
      continue;
    }
    if (k === 'open' && v === '1') {
      if (resource === 'issues' && st && !OPEN_ISSUE.includes(st)) return false;
      if (resource === 'works' && [...DONE_WORK, 'cancelled'].includes(st)) return false;
      if (resource === 'rti' && st === 'closed') return false;
      continue;
    }
    if (k === 'overdue' && v === '1') { if ((st && !OPEN_ISSUE.includes(st)) || !row.due_date || String(row.due_date) >= today) return false; continue; }
    if (k === 'closed' && v === '1') { if (!DONE_WORK.includes(st)) return false; continue; }
    if (k === 'due' && v === '1') { if (!row.next_followup || String(row.next_followup) > today) return false; continue; }
    if (k === 'linked' && v === '1') { if (!row.link_resource) return false; continue; }
    if (!(k in row)) continue; // not set on this entry: the server would fill a default; keep it in view
    if (v === '__none') { if (row[k] !== null && row[k] !== undefined && row[k] !== '') return false; continue; }
    const have = row[k];
    if (String(typeof have === 'boolean' ? Number(have) : have ?? '') !== v) return false;
  }
  return true;
}
type ListAnswer = { items: Record<string, unknown>[]; total?: number };
const isList = (d: unknown): d is ListAnswer => !!d && Array.isArray((d as ListAnswer).items);

/** Adds entries waiting on this phone to a list or record the server (or the saved copy) answered with. */
export function mergeAnswer(path: string, data: unknown): unknown {
  if (!uid || !entries.length || !data || typeof data !== 'object') return data;
  const [p, qs] = path.split('?');
  const params = new URLSearchParams(qs ?? '');
  let m = p.match(/^\/o\/([^/]+)\/r\/([\w-]+)$/);
  if (m && isList(data)) {
    const [, office, res] = m;
    const mine = entries.filter((e) => e.uid === uid && e.officeId === office && e.resource === res);
    if (!mine.length) return data;
    let items = data.items.map((r) => applyEdits(r, office, res));
    if (Number(params.get('offset') || 0) > 0) return { ...data, items };
    const adds = mine.filter((e) => e.kind === 'create').map(rowOf).filter((r) => matches(r, params, res)).reverse();
    items = [...adds, ...items.filter((r) => !adds.some((a) => a.id === r.id))];
    return { ...data, items, total: (data.total ?? data.items.length) + adds.length };
  }
  m = p.match(/^\/o\/([^/]+)\/r\/([\w-]+)\/([^/]+)$/);
  if (m && (data as { item?: Record<string, unknown> }).item) {
    const item = (data as { item: Record<string, unknown> }).item;
    return { ...data, item: applyEdits(item, m[1], m[2]) };
  }
  m = p.match(/^\/o\/([^/]+)\/attachments$/);
  if (m && isList(data)) {
    const res = params.get('resource'), rec = params.get('record_id');
    const adds = entries
      .filter((e) => e.uid === uid && e.officeId === m![1] && e.kind === 'attach')
      .map((e) => ({ e, b: rewriteBody(e.body ?? {}) }))
      .filter(({ b }) => b.resource === res && String(b.record_id) === rec)
      .map(({ e, b }) => ({ ...b, id: e.tempId, created_at: sqlTime(e.createdAt), _queued: true, ...(e.error ? { _error: e.error } : {}) }));
    return adds.length ? { ...data, items: [...data.items, ...adds] } : data;
  }
  return data;
}

// ---------- Answers put together from the lists saved on this phone ----------
const CACHE = 'neta-api-v1'; // same name as in public/sw.js
/** Lists that only make sense beside their record: "nothing saved" must not read as "there are none". */
const PART_OF = new Set(['issue_updates', 'project_updates', 'inquiries', 'letter_templates']);
const PLAIN = ['limit', 'offset', 'q', 'open', 'overdue', 'closed', 'due', 'linked', 'side'];
/**
 * Without network, a list or record that was never asked for in exactly these words (a search, another tab, a complaint not
 * opened before): found among the rows of all lists of that kind saved on this phone. null: cannot be answered well this way.
 */
export async function savedAnswer(path: string): Promise<{ data: unknown; at: number } | null> {
  const m = path.split('?')[0].match(/^\/o\/([^/]+)\/r\/([\w-]+)(?:\/([^/]+))?$/);
  if (!m || !('caches' in window) || (PART_OF.has(m[2]) && !m[3])) return null;
  const [, office, res, id] = m, params = new URLSearchParams(path.split('?')[1] ?? '');
  const rows = new Map<string, { row: Record<string, unknown>; at: number }>();
  let oldest = Infinity, lists = 0;
  try {
    const cache = await caches.open(CACHE), at = `/api/o/${office}/r/${res}`;
    for (const req of await cache.keys()) {
      const p = new URL(req.url).pathname;
      if (p !== at && !p.startsWith(at + '/')) continue;
      const kept = await cache.match(req);
      const d = (await kept?.json().catch(() => null)) as { items?: Record<string, unknown>[]; item?: Record<string, unknown> } | null;
      if (!kept || !d) continue;
      const when = Number(kept.headers.get('X-Neta-Saved-At')) || 0;
      if (d.items) { lists++; oldest = Math.min(oldest, when); }
      for (const row of d.items ?? (d.item ? [d.item] : [])) if ((rows.get(String(row.id))?.at ?? -1) < when) rows.set(String(row.id), { row, at: when });
    }
  } catch { return null; }
  if (id) { const hit = rows.get(id); return hit ? { data: { item: hit.row }, at: hit.at } : null; }
  if (!lists) return null;
  let list = [...rows.values()].map((x) => x.row);
  const from = params.get('from'), to = params.get('to');
  if (from || to) {
    if (res !== 'events') return null;
    list = list.filter((r) => { const d = String(r.starts_at ?? ''); return (!from || d >= from) && (!to || d <= (to.length === 10 ? to + ' 23:59:59' : to)); })
      .sort((a, b) => String(a.starts_at).localeCompare(String(b.starts_at)));
  }
  for (const k of params.keys()) if (!PLAIN.includes(k) && k !== 'from' && k !== 'to' && (/_id$/.test(k) || !list.some((r) => k in r))) return null;
  const side = params.get('side');
  if (side) list = list.filter((r) => (r.whose === 'others' ? 'others' : 'ours') === side);
  list = list.filter((r) => matches(r, params, res));
  const off = Number(params.get('offset') || 0);
  return { data: { items: list.slice(off, off + Number(params.get('limit') || 100)), total: list.length }, at: oldest };
}

// ---------- Uploading ----------
let flushing: Promise<number> | null = null;
let timer = 0;
function schedule(ms: number) {
  clearTimeout(timer);
  timer = window.setTimeout(() => { flush(); }, ms);
}
/** Sends waiting entries in order. Safe to call any time; one run at a time, also over several windows. Returns how many uploaded. */
export function flush(): Promise<number> {
  flushing ??= (navigator.locks ? navigator.locks.request('neta-outbox', { ifAvailable: true }, (free) => (free ? run() : 0)) : run()).finally(() => { flushing = null; });
  return flushing;
}
async function run(): Promise<number> {
  await ready();
  if (!uid || (typeof navigator !== 'undefined' && navigator.onLine === false)) return 0;
  await reread();
  const me = uid;
  const todo = entries.filter((e) => e.uid === me && !e.error).sort(bySeq);
  if (!todo.length) return 0;
  syncing = true;
  emit();
  let sent = 0;
  const changed = new Set<string>();
  const held = new Set<string>(); // records whose change could not go now: later changes to them wait as well (order kept)
  try {
    for (const e of todo) {
      if (!entries.includes(e) || e.error || uid !== me) continue; // discarded meanwhile, or signed out
      if (needs(e).length) continue; // waits for the entry it belongs to
      const target = rewritePath(e.path).split('?')[0];
      if (held.has(target)) continue;
      if (e.kind === 'edit' && e.base) {
        const go = await settle(e, target).catch(() => 'later' as const);
        if (go === 'later') { reachable = false; break; }
        if (go === 'clash') { changed.add(e.resource); continue; }
      }
      let res: Response;
      inFlight.add(e.id);
      // Marked as sent before it goes: if the app is closed before the answer comes, the office may have it already, so a
      // later change becomes its own entry and is never merged into this one (the office would answer "already have it").
      // (Photos and files are never merged into: no need to write them again.)
      if (!e.tried && e.kind !== 'file') { e.tried = true; await put(e).catch(() => {}); }
      try { res = await send(e); } catch {
        reachable = false;
        break;
      } finally { inFlight.delete(e.id); }
      reachable = true;
      if (res.ok) {
        const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
        const real = e.kind === 'file' ? data.file_key : data.id;
        if (e.tempId && real) await mapId(e.tempId, String(real));
        changedNow();
        await drop(e.id);
        sent++;
        changed.add(e.kind === 'attach' ? e.resource : e.kind === 'file' ? '' : e.resource);
        if (e.resource === 'issue_updates') changed.add('issues');
        continue;
      }
      // Not now for any entry (signed out, office paused, too busy, phone number needed, someone else signed in): stop, try later.
      // Not now for this one (server trouble, still being saved): it waits, entries that do not depend on it go on.
      // Anything else (a full photo place, a wrong field, no permission): the server refused this one; the rest go on.
      const d = (await res.json().catch(() => ({}))) as { error?: string; code?: string; existing?: { id?: string } };
      // A citizen saved on the phone who is already in the office (worker/citizens.ts): nothing to add, use the saved entry.
      if (res.status === 409 && d.code === 'citizen_exists') {
        if (e.tempId && d.existing?.id) await mapId(e.tempId, String(d.existing.id));
        await drop(e.id);
        changed.add(e.resource);
        continue;
      }
      if ([401, 423, 429].includes(res.status) || (res.status === 409 && d.code === 'other_user') || (res.status === 428 && d.code === 'phone')) break;
      if ([408, 425].includes(res.status) || res.status >= 500 || (res.status === 409 && d.code === 'in_progress')) {
        if (e.kind === 'edit') held.add(target);
        continue;
      }
      e.error = d.error || `Not accepted (${res.status})`;
      e.status = res.status;
      e.code = d.code;
      e.tried = false; // the office did not take it and forgot its key: a correction may go into this entry and be sent again
      await put(e).catch(() => {});
      changed.add(e.kind === 'file' ? '' : e.resource); // lists show it as not accepted
    }
  } finally {
    syncing = false;
    emit();
  }
  for (const r of changed) if (r) notifyChanged(r);
  if (changed.size) lookAgain(0); // an open record too, not only the lists
  if (sent) {
    window.dispatchEvent(new CustomEvent(UPLOADED_EVENT, { detail: { count: sent } }));
    // Entries added while this run was going: send them too.
    if (entries.some((e) => e.uid === me && !e.error && !needs(e).length)) schedule(300);
  }
  return sent;
}

/**
 * Before a change made on this phone goes: did somebody in the office change the same fields meanwhile? Those wait for the
 * person to choose (code 'changed'), everything else goes. 'clash': nothing is left to send. Throws without network.
 */
async function settle(e: Entry, target: string): Promise<'send' | 'clash'> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 30e3);
  let now: Record<string, unknown>;
  try {
    const res = await fetch('/api' + target, { credentials: 'same-origin', cache: 'no-store', signal: ctl.signal });
    if (res.headers.get('X-Neta-Saved')) throw new Error('no network');
    if (!res.ok) return 'send'; // gone, or no longer allowed: the change itself gets the office's answer
    now = ((await res.json()) as { item?: Record<string, unknown> }).item ?? {};
  } finally { clearTimeout(t); }
  const mine = rewriteBody(e.body ?? {}), theirs: Record<string, unknown> = {};
  for (const [k, was] of Object.entries(e.base ?? {})) if (k in mine && k in now && !alike(now[k], was) && !alike(now[k], mine[k])) theirs[k] = now[k];
  const keys = Object.keys(theirs);
  if (!keys.length) return 'send';
  const pick = (o: Record<string, unknown> | undefined, yes: boolean) => Object.fromEntries(Object.entries(o ?? {}).filter(([k]) => (k in theirs) === yes));
  const rest = pick(e.body, false);
  const held: Entry = { ...e, body: pick(e.body, true), base: pick(e.base, true), theirs, error: 'Somebody in the office changed this too.', code: 'changed', tried: false };
  if (!Object.keys(rest).length) { Object.assign(e, held); await put(e).catch(() => {}); return 'clash'; }
  // The fields only this person changed go now; the others become an entry of their own.
  const own: Entry = { ...held, id: newKey(), seq: nextSeq() };
  await put(own).catch(() => {});
  entries.push(own);
  e.body = rest;
  e.base = pick(e.base, false);
  await put(e).catch(() => {});
  return 'send';
}
/** The person chose their own value over the office's: it goes up, unless the office changes it once more. */
export async function keepMine(id: string) {
  const e = entries.find((x) => x.id === id);
  if (!e?.theirs) return;
  e.base = { ...e.base, ...e.theirs };
  e.theirs = undefined; e.error = undefined; e.code = undefined; e.status = undefined;
  await put(e).catch(() => {});
  notifyChanged(e.resource);
  emit();
  schedule(100);
}

/**
 * How long a write may take before it is given up on (and kept / tried again). Photos and files get time for their size
 * on a slow village network (about 8 KB a second), so a big file is never cut off and retried forever.
 */
export function sendWait(body: unknown): number {
  if (!(body instanceof FormData)) return 25e3;
  let bytes = 0;
  body.forEach((v) => { if (v instanceof Blob) bytes += v.size; });
  return fileWait(bytes);
}
const fileWait = (bytes: number) => 90e3 + bytes / 8;

async function send(e: Entry): Promise<Response> {
  // X-Neta-User: the server refuses ("later") an entry made by someone other than who is signed in now (another window
  // may have signed in someone else), so one person's entries are never saved under another person's name.
  const headers: Record<string, string> = { 'Idempotency-Key': e.id, 'X-Neta-User': e.uid };
  let body: BodyInit;
  if (e.kind === 'file' && e.blob) {
    const fd = new FormData();
    fd.append('file', e.blob, e.fileName || 'file');
    if (e.stored) { fd.append('stored', e.stored); fd.append('mime', e.mime ?? ''); }
    body = fd;
  } else {
    body = JSON.stringify(rewriteBody(e.body ?? {}));
    headers['Content-Type'] = 'application/json';
  }
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), e.kind === 'file' ? fileWait(e.blob?.size ?? 0) : 30e3);
  try {
    return await fetch('/api' + rewritePath(e.path), { method: e.method, credentials: 'same-origin', headers, body, signal: ctl.signal });
  } finally { clearTimeout(t); }
}

async function mapId(temp: string, real: string) {
  ids.set(temp, real);
  await idb('ids', 'readwrite', (s) => s.put({ temp, real, at: Date.now() })).catch(() => {});
}
async function drop(id: string) {
  writes++;
  entries = entries.filter((e) => e.id !== id);
  await idb('outbox', 'readwrite', (s) => s.delete(id)).catch(() => {});
  emit();
}

/**
 * Removes a waiting entry, and the entries that belong to it (a photo attached to a record that is discarded).
 * A photo or file that is let go does not take the record it was put on with it (a karyakarta's photo, a record's file):
 * that record still uploads, without the photo.
 */
export async function discard(id: string) {
  const e = entries.find((x) => x.id === id);
  if (!e) return;
  await drop(id);
  if (e.kind !== 'file') notifyChanged(e.resource);
  const t = e.tempId;
  if (!t || ids.has(t)) return;
  for (const d of entries.filter((x) => x.uid === e.uid && tokensIn(x.path + JSON.stringify(x.body ?? {})).includes(t))) {
    if (e.kind === 'file' && d.kind !== 'attach' && !d.path.includes(t) && d.body) {
      const b: Record<string, unknown> = { ...d.body };
      // Left out (not emptied): a change of a record keeps the photo it had, a new record simply has none.
      for (const [k, v] of Object.entries(b)) {
        if (v !== t) continue;
        delete b[k];
        const name = k.replace(/_key$/, '_name');
        if (name !== k) delete b[name];
      }
      if (!JSON.stringify(b).includes(t)) {
        d.body = b;
        await put(d).catch(() => {});
        notifyChanged(d.resource);
        emit();
        schedule(1000);
        continue;
      }
    }
    await discard(d.id);
  }
}

/** How many entries of the signed-in person wait. */
export const waitingCount = () => (uid ? entries.filter((e) => e.uid === uid).length : 0);

// ---------- Install as an app ----------
export function isStandalone() {
  try { return matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true; } catch { return false; }
}
export function isIos() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
/** Shows the phone's own "Install app" question. Returns true when the person said yes. */
export async function promptInstall(): Promise<boolean> {
  const e = bip;
  if (!e) return false;
  bip = null;
  emit();
  try { await e.prompt(); return (await e.userChoice).outcome === 'accepted'; } catch { return false; }
}

// ---------- New version of the app ----------
/**
 * Switches to the new version now: the page reloads once the new version has taken over. `silent` (at start-up): if it
 * does not take over quickly, nothing reloads and the "new version" strip is shown instead.
 */
export function applyUpdate(silent = false) {
  // Already took over (another window switched): just reload.
  if (!waitingSw || waitingSw.state === 'activated' || waitingSw.state === 'redundant') { location.reload(); return; }
  reloading = true;
  waitingSw.postMessage({ type: 'SKIP_WAITING' });
  setTimeout(() => {
    if (!silent) location.reload(); // the switch was not announced: reload anyway
    else { reloading = false; emit(); }
  }, silent ? 10000 : 8000);
}

/** The page's own main script (/assets/index-....js): which version of the app this page runs. */
function pageScript() {
  try { const s = document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/"]'); return s ? new URL(s.src).pathname : ''; } catch { return ''; }
}
/** Does this page already run the waiting new version's code? (It was opened with network after that version went live.) */
function sameCode(w: ServiceWorker): Promise<boolean> {
  return new Promise((resolve) => {
    const mine = pageScript();
    if (!mine) { resolve(false); return; }
    const ch = new MessageChannel();
    const t = setTimeout(() => resolve(false), 3000);
    ch.port1.onmessage = (e) => { clearTimeout(t); const core = (e.data as { core?: unknown } | null)?.core; resolve(Array.isArray(core) && core.includes(mine)); };
    try { w.postMessage({ type: 'VERSION' }, [ch.port2]); } catch { clearTimeout(t); resolve(false); }
  });
}

let firstWarm = false;
/** Registers public/sw.js (production builds only, see main.tsx). Never lets a failure here stop the app. */
export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  // Has the person started using the page? Then the page is never reloaded under their fingers.
  let touched = false;
  for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, () => { touched = true; }, { capture: true, once: true, passive: true });
  const firstTime = !navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) { location.reload(); return; }
    // First visit on this phone: what loaded before the worker took over was not saved. Ask again for who is signed in
    // and the office details, so the app opens without network next time (not on the log-in page).
    if (firstTime && !firstWarm) {
      firstWarm = true;
      const ask = (u: string) => { fetch(u, { credentials: 'same-origin' }).then((r) => r.arrayBuffer()).catch(() => {}); };
      ask('/api/auth/me');
      const o = localStorage.getItem(OFFICE_KEY);
      if (o) {
        warmUp(o);
        for (const p of ['summary', 'followups']) ask(`/api/o/${o}/${p}`); // the home screen
      }
    }
  });
  const start = async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' });
      const waiting = async (w: ServiceWorker | null, atStart = false) => {
        if (!w || !navigator.serviceWorker.controller) return;
        // This page already runs the new version: switch quietly, nothing on screen changes, nothing to reload.
        if (await sameCode(w)) { w.postMessage({ type: 'SKIP_WAITING' }); return; }
        // The page came from the copy saved on this phone (older version). Downloaded during an earlier visit: switch now,
        // silently, as the app starts, if the person has not touched anything yet. Otherwise offer it on the strip.
        if (atStart && !touched && performance.now() < 15000 && !sessionStorage.getItem('neta:sw-switched')) {
          sessionStorage.setItem('neta:sw-switched', '1');
          waitingSw = w;
          applyUpdate(true);
          return;
        }
        waitingSw = w;
        emit();
      };
      waiting(reg.waiting, true);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w?.addEventListener('statechange', () => { if (w.state === 'installed') waiting(w); });
      });
      let lastCheck = Date.now();
      const check = () => { if (Date.now() - lastCheck > 10 * 60e3) { lastCheck = Date.now(); reg.update().catch(() => {}); } };
      window.addEventListener('online', () => { lastCheck = 0; check(); });
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
      setInterval(check, 30 * 60e3);
    } catch { /* the app works without it, only not offline */ }
  };
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
}

// ---------- Start-up wiring (runs once, when api.ts first loads this file) ----------
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); bip = e as BIPEvent; emit(); });
  window.addEventListener('appinstalled', () => { bip = null; installedNow = true; emit(); });
  // Network back: entries upload, open lists reload (notifyChanged), and "showing saved data" no longer applies.
  window.addEventListener('online', () => { reachable = true; refreshSaved(); emit(); schedule(800); });
  window.addEventListener('offline', () => emit());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (waitingCount()) { schedule(1000); if (!syncing) reread(); }
    lookAgain(15e3); // back in the app: show what changed on the portal meanwhile
  });
  window.addEventListener('storage', (e) => { if (e.key === WAITING_KEY && !syncing) reread(); }); // another window uploaded or added something
  // Left open (a computer on the office desk): every three minutes.
  setInterval(() => lookAgain(175e3), 60e3);
  // Every 30 seconds: upload what waits; after a failed request, check whether the server can be reached again.
  setInterval(() => {
    if (navigator.onLine === false) return;
    if (waitingCount() && !syncing) flush();
    else if (!reachable) fetch('/sw.js', { method: 'HEAD', cache: 'no-store' }).then(() => reach(true), () => {});
  }, 30e3);
  ready();
}
