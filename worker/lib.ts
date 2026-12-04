import { MIGRATIONS } from './schema';

export type Env = {
  DB: D1Database;
  DOCS: R2Bucket;
  AI?: Ai;
  ANTHROPIC_API_KEY?: string;
  APP_NAME?: string;
};

export type User = { id: string; email: string; full_name: string; phone: string | null; lang: string };

export const ROLES = ['leader', 'pa', 'staff', 'associate', 'accountant'] as const;
export type Role = (typeof ROLES)[number];

const enc = new TextEncoder();

export function b64(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}
export function unb64(s: string): Uint8Array {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function newId(): string {
  return crypto.randomUUID();
}

export function randomToken(bytes = 32): string {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return b64(a).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function joinCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const a = new Uint8Array(8);
  crypto.getRandomValues(a);
  return Array.from(a, (x) => alphabet[x % alphabet.length]).join('');
}

export async function sha256(s: string): Promise<string> {
  return b64(await crypto.subtle.digest('SHA-256', enc.encode(s)));
}

// PBKDF2-SHA256, 100k iterations (the Workers runtime maximum).
export async function hashPassword(password: string, saltB64?: string) {
  const salt = saltB64 ? unb64(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, key, 256);
  return { hash: b64(bits), salt: b64(salt) };
}

export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

let migrated = false;
export async function ensureSchema(db: D1Database) {
  if (migrated) return;
  await db.prepare('CREATE TABLE IF NOT EXISTS _migrations (id INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)').run();
  const done = await db.prepare('SELECT id FROM _migrations').all<{ id: number }>();
  const have = new Set(done.results.map((r) => r.id));
  for (const m of MIGRATIONS) {
    if (have.has(m.id)) continue;
    const stmts = m.sql
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => db.prepare(s));
    stmts.push(db.prepare("INSERT INTO _migrations (id, applied_at) VALUES (?, datetime('now'))").bind(m.id));
    await db.batch(stmts);
  }
  migrated = true;
}
