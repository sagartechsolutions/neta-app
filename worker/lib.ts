import { MIGRATIONS } from './schema';
import { MODULES, columnsOf } from '../shared/modules';

export type Env = {
  DB: D1Database;
  DOCS?: R2Bucket;
  AI?: Ai;
  ANTHROPIC_API_KEY?: string;
  /** Optional secret that protects the AI key the admin saves (falls back to ADMIN_SETUP_KEY). */
  AI_KEY_SECRET?: string;
  APP_NAME?: string;
  // Comma-separated emails allowed to claim platform admin, plus the secret one-time setup key.
  ADMIN_EMAILS?: string;
  ADMIN_SETUP_KEY?: string;
  // SMS codes through Message Central VerifyNow. Set both as secrets in Cloudflare to turn on SMS codes.
  MC_CUSTOMER_ID?: string;
  MC_PASSWORD?: string; MC_AUTH_TOKEN?: string;
  WA_TOKEN?: string; WA_PHONE_ID?: string; WA_TEMPLATE?: string; WA_TEMPLATE_LANG?: string; WA_TEMPLATE_LANGS?: string; WA_API_VERSION?: string;
  // Only for a local dev server: '1' shows the code on screen instead of sending an SMS.
  OTP_TEST_MODE?: string;
  /** '1' turns off loading the demo office (the local demo builder, scripts/demo). */
  DEMO_OFF?: string;
};

export type User = { id: string; email: string; full_name: string; phone: string | null; lang: string; is_admin?: number; phone_verified?: number; stepup_until?: string | null; sid?: string };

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
/** The salt of every account made from an office link to this mobile number: one hash then finds, among any number of
 *  accounts on the number, the one whose password was typed (worker/team.ts phoneAccounts). */
export async function mobileSalt(phone: string) {
  return b64(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode('mobile-login:' + phone))).slice(0, 16));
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
    try {
      await db.batch(stmts);
    } catch (e) {
      // Another request may have applied it at the same moment.
      const again = await db.prepare('SELECT 1 FROM _migrations WHERE id = ?').bind(m.id).first();
      if (!again) throw e;
    }
  }
  await syncModuleTables(db);
  migrated = true;
}

// Creates tables for config-driven modules and adds any new columns. Never drops anything.
async function syncModuleTables(db: D1Database) {
  const signature = await sha256(JSON.stringify(MODULES.map((m) => [m.table, columnsOf(m)])));
  await db.prepare('CREATE TABLE IF NOT EXISTS _meta (k TEXT PRIMARY KEY, v TEXT)').run();
  const prev = await db.prepare("SELECT v FROM _meta WHERE k = 'modules'").first<{ v: string }>();
  if (prev?.v === signature) return;
  const existing = await db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'm\\_%' ESCAPE '\\'").all<{ name: string }>();
  const have = new Set(existing.results.map((r) => r.name));
  for (const m of MODULES) {
    const cols = columnsOf(m);
    if (!have.has(m.table)) {
      await db.batch([
        db.prepare(`CREATE TABLE IF NOT EXISTS ${m.table} (
          id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
          ${cols.map((c) => `${c.name} ${c.type}`).join(', ')},
          created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT)`),
        db.prepare(`CREATE INDEX IF NOT EXISTS ${m.table}_office ON ${m.table}(office_id)`),
      ]);
      continue;
    }
    const info = await db.prepare(`PRAGMA table_info(${m.table})`).all<{ name: string }>();
    const present = new Set(info.results.map((r) => r.name));
    for (const c of cols) {
      if (!present.has(c.name)) await db.prepare(`ALTER TABLE ${m.table} ADD COLUMN ${c.name} ${c.type}`).run();
    }
  }
  await db.prepare("INSERT INTO _meta (k, v) VALUES ('modules', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(signature).run();
}
