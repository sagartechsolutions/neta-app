// Small personal settings that follow the person: pinned shortcuts, voice choices and the like.
// (Owned by the profiles feature.) They are kept on this phone for instant use and saved with the account shortly after,
// so they follow the person to another phone. Keys in use: 'shortcuts' (phone layout), 'voice' (voice), 'text' (text size,
// lib/textSize.ts), 'ai_lang' (last language used with AI and voice, lib/aiLang.ts); only keys listed in
// ACCOUNT_KEYS go to the account, any other stays on this phone. Keep values small: the account keeps at most 8 KB in all,
// and keys are lower-case letters and "_" only.
import { api, ApiError } from './api';

const KEY = 'neta_prefs';
/** Keys changed on this phone that the account does not have yet. */
const DIRTY = 'neta_prefs_dirty';
/** Whose settings are on this phone. */
const OWNER = 'neta_prefs_user';
/** Keys chosen while nobody was signed in (the text size on the log-in page): they go with whoever signs in next. */
const LOOSE = 'neta_prefs_loose';
const EVENT = 'neta:prefs';
const KEY_OK = /^[a-z_]{1,24}$/;
/**
 * The settings that follow the person to their account. Any other key stays on this phone only. Add a key here only for a
 * plain choice (a list of shortcuts, a speaking speed): never anything secret, never Tijori, never a code or a password.
 */
const ACCOUNT_KEYS = new Set(['shortcuts', 'voice', 'text', 'ai_lang']);
const follows = (k: string) => KEY_OK.test(k) && ACCOUNT_KEYS.has(k);
/** Only the settings that may follow the account, from any object. */
const accountPart = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([k]) => follows(k)));
const phonePart = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([k]) => !follows(k)));

const parse = <T,>(k: string, fb: T): T => { try { const v = JSON.parse(localStorage.getItem(k) || 'null') as T | null; return v ?? fb; } catch { return fb; } };
const read = (): Record<string, unknown> => { const v = parse<Record<string, unknown>>(KEY, {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
const list = (k: string): string[] => { const v = parse<string[]>(k, []); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; };
const dirty = () => list(DIRTY);
const store = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or switched off: the setting lasts until the page closes */ } };
const announce = (key: string) => window.dispatchEvent(new CustomEvent(EVENT, { detail: { key } }));

export function getPref<T>(key: string, fallback: T): T {
  const v = read()[key];
  return v === undefined ? fallback : (v as T);
}

/** Changes a setting at once on this phone; it is saved with the account a moment later (quietly, and again later if there is no network). */
export function setPref(key: string, value: unknown) {
  const all = read();
  if (value === undefined) delete all[key]; else all[key] = value;
  store(KEY, all);
  if (follows(key)) {
    if (!user) store(LOOSE, [...new Set([...list(LOOSE), key])]);
    store(DIRTY, [...new Set([...dirty(), key])]);
    schedule();
  }
  announce(key);
}

// ---------- Saving to the account ----------
let user: string | null = null;
let timer = 0;
let sending = false;
/** When each key was last saved: an account answer fetched just before that is older than this phone. */
const saved = new Map<string, number>();
// Wait a few seconds so a burst of changes (e.g. counting which screens are used) goes as one save.
function schedule(ms = 5000) {
  if (!user || typeof window === 'undefined') return;
  window.clearTimeout(timer);
  timer = window.setTimeout(push, ms);
}
async function push() {
  timer = 0;
  if (!user || sending || navigator.onLine === false) return;
  sending = true;
  const who = user;
  try {
    store(DIRTY, dirty().filter(follows));
    for (const key of dirty()) {
      if (user !== who) return;
      const value = read()[key];
      try {
        await api.patch('/me/prefs', { key, value: value === undefined ? null : value });
      } catch (e) {
        // Refused for good (too big, bad key): stop trying this one. No network or a server hiccup: try again later.
        if (e instanceof ApiError && e.status >= 400 && e.status < 500 && e.status !== 408 && e.status !== 429) { /* drop it */ } else return;
      }
      // Saved (or dropped). If it changed again meanwhile, it stays marked and goes in the next round.
      saved.set(key, Date.now());
      if (JSON.stringify(read()[key]) === JSON.stringify(value)) store(DIRTY, dirty().filter((k) => k !== key));
    }
  } finally {
    sending = false;
    if (dirty().length && user === who && !timer) schedule(30_000);
  }
}
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => schedule(500));
  // Leaving the app or switching away: save now (after other parts have written their last changes). Anything not sent goes at the next start.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && timer) window.setTimeout(push, 0); });
}

/**
 * Called when the account is loaded (lib/session.tsx). The account's settings replace those on this phone, except ones
 * changed here and not saved yet. Settings kept on this phone from before (or from another person) are handled too.
 */
export function loadAccountPrefs(userId: string | null, server: Record<string, unknown> | null | undefined) {
  user = userId;
  if (!userId) return;
  const srv = accountPart(server && typeof server === 'object' && !Array.isArray(server) ? server : {});
  const local = read();
  const mine = phonePart(local);
  let next: Record<string, unknown>;
  let pending: string[];
  if (localStorage.getItem(OWNER) !== JSON.stringify(userId)) {
    // Another person used this phone before, or the first sign-in since settings followed the account.
    const first = localStorage.getItem(OWNER) === null;
    next = first ? { ...mine, ...srv } : { ...srv };
    pending = [];
    if (first) for (const [k, v] of Object.entries(accountPart(local))) if (!(k in srv)) { next[k] = v; pending.push(k); }
    store(OWNER, userId);
  } else if (navigator.onLine === false) {
    // Without network the account answer is the copy saved on this phone, older than the settings here: keep these.
    next = local;
    pending = dirty().filter(follows);
  } else {
    pending = dirty().filter(follows);
    next = { ...mine, ...srv };
    const keep = [...pending, ...[...saved].filter(([, t]) => Date.now() - t < 20_000).map(([k]) => k)];
    for (const k of keep) { if (k in local) next[k] = local[k]; else delete next[k]; }
    // Kept here but never saved to the account (e.g. made while signed out): save it now.
    for (const [k, v] of Object.entries(accountPart(local))) if (!(k in srv) && !pending.includes(k)) { next[k] = v; pending.push(k); }
  }
  // Chosen on this phone just before signing in (e.g. a bigger text size on the log-in page): the person at the phone wants it.
  for (const k of list(LOOSE).filter(follows)) if (k in local) { next[k] = local[k]; if (!pending.includes(k)) pending.push(k); }
  store(LOOSE, []);
  store(KEY, next);
  store(DIRTY, pending);
  for (const k of new Set([...Object.keys(local), ...Object.keys(next)])) if (JSON.stringify(local[k]) !== JSON.stringify(next[k])) announce(k);
  if (pending.length) schedule(2000);
}
