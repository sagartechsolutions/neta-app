import { prepareUpload, type PrepareOpts } from './compress';

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// When the server asks the user to confirm it is them (profile and letterhead changes), the app shows the
// confirm box, then repeats the request once. The box is registered by <StepupHost/>.
let stepupHandler: ((msg: string) => Promise<boolean>) | null = null;
export const setStepupHandler = (h: typeof stepupHandler) => { stepupHandler = h; };

async function request<T>(method: string, path: string, body?: unknown, retried = false): Promise<T> {
  const init: RequestInit = { method, credentials: 'same-origin', headers: {} };
  if (body instanceof FormData) {
    init.body = body;
  } else if (body !== undefined) {
    init.body = JSON.stringify(body);
    (init.headers as Record<string, string>)['Content-Type'] = 'application/json';
  } else if (method !== 'GET') {
    init.body = '{}';
    (init.headers as Record<string, string>)['Content-Type'] = 'application/json';
  }
  const res = await fetch('/api' + path, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = data as { error?: string; code?: string };
    if (res.status === 428 && d.code === 'stepup' && !retried && stepupHandler && await stepupHandler(d.error || '')) return request<T>(method, path, body, true);
    if (res.status === 428 && d.code === 'phone') window.dispatchEvent(new Event('neta:phone-required'));
    throw new ApiError(res.status, d.error || `Request failed (${res.status})`, d.code);
  }
  return data as T;
}

export const api = {
  get: <T,>(p: string) => request<T>('GET', p),
  post: <T,>(p: string, b?: unknown) => request<T>('POST', p, b),
  patch: <T,>(p: string, b?: unknown) => request<T>('PATCH', p, b),
  put: <T,>(p: string, b?: unknown) => request<T>('PUT', p, b),
  del: <T,>(p: string) => request<T>('DELETE', p),
};

export type Role = 'leader' | 'pa' | 'staff' | 'associate' | 'accountant';
export type OfficeRef = {
  id: string; name: string; leader_name: string; level: string; verification_status: string; role: Role; active: number;
  profile?: string | null; suspended?: number; plan?: string; plan_until?: string | null;
  constituency?: string | null; district?: string | null; state?: string | null; party?: string | null; phone?: string | null;
};
export type Me = {
  user: {
    id: string; email: string; full_name: string; phone: string | null; lang: string; is_admin?: number; phone_verified?: number;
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

/** Uploads a file. Photos and PDFs are made smaller first (see lib/compress.ts); pass `keep` for files that must not change. */
export async function uploadFile(base: string, file: File | Blob, name?: string, opts: PrepareOpts = {}) {
  const p = await prepareUpload(file, name, opts);
  const fd = new FormData();
  fd.append('file', p.file, p.name);
  if (p.stored) { fd.append('stored', p.stored); fd.append('mime', p.mime ?? ''); }
  const r = await api.post<{ file_key: string; file_name: string }>(`${base}/files`, fd);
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
