import { MAX_UPLOAD, prepareUpload, type PrepareOpts } from './compress';
import type { Access, StaffType } from '../../shared/access';
import {
  changedNow, changesOf, enqueue, hasWaitingId, isKeepError, keptOnPhone, localAnswer, mergeAnswer, newKey, offlineLang, offlineText, queueRule, reach, ready, rememberOffice,
  rewriteBody, rewritePath, savedAnswer, sawData, sawUser, sendWait, signedIn, signedOut, tempWrite, wantFresh, type Seen,
} from './offline';
import { said } from './codeWords';
import { plansShown } from './phone';
import { T } from '../../shared/library/types';

// Said in the Play Store edition instead of the server's words about plans.
const NOT_IN_PLAN = T('This is not part of your office’s plan. Everything saved so far stays safe.', 'हे तुमच्या कार्यालयाच्या प्लॅनमध्ये नाही. आतापर्यंत जतन केलेले सर्व सुरक्षित आहे.', 'यह आपके कार्यालय के प्लान में नहीं है. अब तक सहेजा सब सुरक्षित है.');

export class ApiError extends Error {
  status: number;
  code?: string;
  /** The rest of the server's answer (e.g. `existing` for code citizen_exists). */
  data?: Record<string, unknown>;
  constructor(status: number, message: string, code?: string, data?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

// When the server asks the user to confirm it is them (profile and letterhead changes), the app shows the
// confirm box, then repeats the request once. The box is registered by <StepupHost/>.
let stepupHandler: ((msg: string) => Promise<boolean>) | null = null;
export const setStepupHandler = (h: typeof stepupHandler) => { stepupHandler = h; };

/** Error for a request that needed the network and had none (code 'offline'). */
const noNetwork = (what: 'needsNet' | 'notSaved') => new ApiError(0, offlineText(what), 'offline');

async function request<T>(method: string, path: string, body?: unknown, retried = false, key?: string, seen?: Seen): Promise<T> {
  // Without network: entries people make in the field wait on this phone (lib/offline.ts) and upload later.
  await ready();
  path = rewritePath(path);
  if (body !== undefined) body = rewriteBody(body);
  rememberOffice(path);
  if (method === 'GET') {
    const local = localAnswer(path);
    if (local) {
      if ('error' in local) throw new ApiError(local.status, local.error);
      return mergeAnswer(path, local.data) as T;
    }
  } else {
    const t = await tempWrite(method, path, body);
    if (t !== undefined) return t as T;
  }
  const rule = method === 'GET' ? null : queueRule(method, path, body);
  if (rule) key ??= newKey();
  const keepHere = async (tried = false) => {
    try { return (await enqueue(rule!, method, path, body, key!, tried, seen)) as T; } catch (e) { throw isKeepError(e) ? new ApiError(0, (e as Error).message, 'offline') : e; }
  };
  if (method !== 'GET') {
    // Uses an entry that is still waiting on this phone: it has to wait for it.
    if (hasWaitingId(path, body)) {
      if (rule) return keepHere();
      throw new ApiError(409, offlineText('waitingEntry'), 'waiting');
    }
    if (navigator.onLine === false) {
      if (rule) return keepHere();
      throw noNetwork('needsNet');
    }
  }

  const init: RequestInit = { method, credentials: 'same-origin', headers: {} };
  // Just after a change: wait for the server's answer, never the saved copy because the network is slow (public/sw.js).
  if (method === 'GET' && wantFresh()) init.cache = 'no-cache';
  const headers = init.headers as Record<string, string>;
  if (body instanceof FormData) {
    init.body = body;
  } else if (body !== undefined) {
    init.body = JSON.stringify(body);
    headers['Content-Type'] = 'application/json';
  } else if (method !== 'GET') {
    init.body = '{}';
    headers['Content-Type'] = 'application/json';
  }
  // A write that may be sent again later carries a key, so the server never applies it twice (worker/offline.ts).
  if (key) headers['Idempotency-Key'] = key;
  let res: Response;
  try {
    res = await send('/api' + path, init, rule ? sendWait(body) : 0);
  } catch {
    reach(false);
    if (rule) return keepHere(true);
    // Never asked exactly like this before (a search, another tab, a record not opened yet): answer from the lists saved on this phone.
    const kept = method === 'GET' ? await savedAnswer(path) : null;
    if (kept) { sawData(path, String(kept.at)); return mergeAnswer(path, kept.data) as T; }
    // A screen never opened here before, or one never kept on the phone at all (Tijori, sign-in, admin): it needs the network.
    throw noNetwork(method === 'GET' && keptOnPhone(path) ? 'notSaved' : 'needsNet');
  }
  // An answer from the copy saved on this phone (public/sw.js) says nothing about the network being back.
  const why = res.headers.get('X-Neta-Saved-Why');
  if (why === 'offline') reach(false); else if (!why) reach(true);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = data as { error?: string; code?: string };
    if (res.status === 428 && d.code === 'stepup' && !retried && stepupHandler && await stepupHandler(d.error || '')) return request<T>(method, path, body, true, key, seen);
    if (res.status === 428 && d.code === 'phone') window.dispatchEvent(new Event('neta:phone-required'));
    // Taken out of this office (removed, or charge handed over): the app wipes what it saved for the office (lib/session.tsx).
    if (res.status === 403 && d.code === 'not_member') {
      const officeId = /^\/o\/([^/?]+)/.exec(path)?.[1];
      if (officeId) window.dispatchEvent(new CustomEvent('neta:office-lost', { detail: { officeId } }));
    }
    // Refused although the screen offered it: what this person may do may have changed since the app loaded.
    if (res.status === 403 && d.code === 'no_access') window.dispatchEvent(new Event('neta:refused'));
    // A refusal is said in the person's language on whichever screen shows it (lib/codeWords.ts).
    // The server's words about plans name prices and the billing page; the Play Store edition may not.
    const msg = res.status === 402 && !plansShown() ? NOT_IN_PLAN[offlineLang()] : d.code === 'no_access' && d.error ? said(new Error(d.error), offlineLang()) : d.error;
    throw new ApiError(res.status, msg || `Request failed (${res.status})`, d.code, data as Record<string, unknown>);
  }
  if (method === 'GET') {
    // "Showing saved data" when the answer came from the copy saved on this phone (public/sw.js marks it).
    sawData(path, res.headers.get('X-Neta-Saved'));
    if (path === '/auth/me') await sawUser((data as Me).user?.id ?? null, (data as Me).user?.lang);
    return mergeAnswer(path, data) as T;
  }
  changedNow();
  // Log out, or someone signs in: what was saved on this phone for the earlier person is wiped.
  if (path === '/auth/logout' || path === '/me/delete') await signedOut();
  if (path === '/auth/login' || path === '/auth/signup') await signedIn();
  return data as T;
}

/** fetch, given up after `ms` (0: no limit). A write given up on is kept on the phone and sent again with the same key. */
async function send(url: string, init: RequestInit, ms: number) {
  if (!ms) return fetch(url, init);
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try { return await fetch(url, { ...init, signal: ctl.signal }); } finally { clearTimeout(t); }
}

export const api = {
  get: <T,>(p: string) => request<T>('GET', p),
  post: <T,>(p: string, b?: unknown) => request<T>('POST', p, b),
  patch: <T,>(p: string, b?: unknown) => request<T>('PATCH', p, b),
  /** Saves a form over a record: only what differs from `row`, as the person saw it, is sent. */
  edit: <T,>(p: string, row: Record<string, unknown>, form: Record<string, unknown>) => {
    const { body, seen } = changesOf(row, form);
    return Object.keys(body).length ? request<T>('PATCH', p, body, false, undefined, seen) : Promise.resolve({ ok: true } as T);
  },
  put: <T,>(p: string, b?: unknown) => request<T>('PUT', p, b),
  del: <T,>(p: string) => request<T>('DELETE', p),
};

export type Role = 'leader' | 'pa' | 'staff' | 'associate' | 'accountant';
export type OfficeRef = {
  id: string; name: string; leader_name: string; level: string; verification_status: string; role: Role; active: number;
  profile?: string | null; suspended?: number; plan?: string; plan_until?: string | null;
  /** Where the office's plan stands (shared/billing.ts) and the days left in it (or in the grace days). */
  plan_state?: 'free' | 'trial' | 'active' | 'grace' | 'expired'; plan_days_left?: number | null;
  /** Features the plan keeps closed (shared/features.ts): shown with a lock; new entries there are refused. */
  locked?: string[];
  constituency?: string | null; district?: string | null; state?: string | null; party?: string | null; phone?: string | null;
  /** This person's post in the office, their staff type, own access (null: as the role), and a stamp that changes when any of these change. */
  designation?: string | null; staff_type?: StaffType | null; access?: Access | null; access_bad?: boolean; access_stamp?: string;
};
export type Me = {
  user: {
    /** null for an account made from an invitation with a mobile number only. */
    id: string; email: string | null; full_name: string; phone: string | null; lang: string; is_admin?: number; phone_verified?: number;
    /** Own profile photo as a small data URL, when set. */
    avatar?: string | null;
    /** Small personal settings kept with the account (see lib/prefs.ts). */
    prefs?: Record<string, unknown>;
  } | null;
  offices?: OfficeRef[]; appName?: string; canClaimAdmin?: boolean; sms?: boolean;
};

export const fileUrl = (base: string, key: unknown, inline = false) => `/api${base}/files/${encodeURIComponent(String(key))}${inline ? '?inline=1' : ''}`;

/** Tell open lists that records of this kind changed (e.g. after a voice entry is saved, or an offline entry is uploaded), so they reload. */
export const CHANGED_EVENT = 'neta:changed';
export const notifyChanged = (resource: string) => window.dispatchEvent(new CustomEvent(CHANGED_EVENT, { detail: { resource } }));

/**
 * Uploads a file. Photos and PDFs are made smaller first (see lib/compress.ts); pass `keep` for files that must not change.
 * Without network the file waits on this phone: the answer then has a temporary `file_key` and `_queued: true`
 * (the photo still shows on screen, and the key is replaced by the real one when it uploads).
 */
export async function uploadFile(base: string, file: File | Blob, name?: string, opts: PrepareOpts = {}) {
  const p = await prepareUpload(file, name, opts);
  // The office takes at most 15 MB (after making it smaller): say so now, instead of keeping on this phone a file that the
  // server would refuse later (status 400 and "15 MB" as the server's own answer, so lib/uploads.ts words it the same way).
  if (p.file.size > MAX_UPLOAD) throw new ApiError(400, offlineText('tooBig'));
  const fd = new FormData();
  fd.append('file', p.file, p.name);
  if (p.stored) { fd.append('stored', p.stored); fd.append('mime', p.mime ?? ''); }
  const r = await api.post<{ file_key: string; file_name: string; _queued?: boolean }>(`${base}/files`, fd);
  return { ...r, size: p.after, saved: p.before - p.after, mime: p.mime ?? p.file.type };
}
export type Row = Record<string, unknown> & { id: string };

export const inr = (n: unknown) => {
  const v = Number(n || 0);
  return (v < 0 ? '−₹' : '₹') + Math.abs(v).toLocaleString('en-IN', { maximumFractionDigits: 2 });
};

export const fmtDate = (s: unknown) => {
  if (!s) return '';
  const d = new Date(String(s).length <= 10 ? String(s) + 'T00:00:00' : String(s).replace(' ', 'T') + (String(s).includes('T') || String(s).includes('Z') ? '' : 'Z'));
  if (isNaN(d.getTime())) return String(s);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const fmtDateTime = (s: unknown) => {
  if (!s) return '';
  const d = new Date(String(s));
  if (isNaN(d.getTime())) return String(s);
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
};

export const today = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const UPPER: Record<string, string> = { mla: 'MLA', mlc: 'MLC', mp: 'MP', ai: 'AI', ocr: 'OCR', gr: 'GR', pa: 'PA', bdo: 'BDO', pwd: 'PWD', msedcl: 'MSEDCL' };
export const label = (s: unknown) => {
  const v = String(s ?? '');
  if (UPPER[v]) return UPPER[v];
  return v.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
};
