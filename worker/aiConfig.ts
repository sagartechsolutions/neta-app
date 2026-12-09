// The platform's own AI settings, set by the platform admin in /admin › AI:
// the Claude API key (stored encrypted, never sent back to any screen), the model, web search,
// and the spending limits: a monthly budget for the whole platform, a default monthly budget and
// daily request count per office, and per-office overrides (table ai_office_limits).
// The billing work can later fill ai_office_limits from an office's plan; everything reads limits through officeLimits().
import { aiDailyLimit } from './billing';
import { type Env, b64, unb64 } from './lib';

export const AI_MODELS = {
  'claude-opus-5-5': { name: 'Claude Opus 5.5 (best answers)', inUsd: 4, outUsd: 20 },
  'claude-sonnet-5-5': { name: 'Claude Sonnet 5.5 (half the cost)', inUsd: 2, outUsd: 10 },
  'claude-haiku-5-5': { name: 'Claude Haiku 5.5 (cheapest, simpler answers)', inUsd: 0.1, outUsd: 0.5 },
} as const;
export type AiModel = keyof typeof AI_MODELS;
/** Web search is billed per search by Anthropic: $10 per 1,000 searches. */
export const SEARCH_USD = 0.01;

export type AiSettings = {
  model: AiModel;
  /** Let the assistant look up current facts (schemes, GRs, news) on the web for chat and questions. */
  webSearch: boolean;
  /** Rupees per US dollar, used to show and limit spending in rupees. */
  usdInr: number;
  /** Whole platform, per calendar month (India time). 0 = no AI at all. */
  totalMonthlyInr: number;
  /** Each office, per calendar month, unless the office has its own limit. */
  officeMonthlyInr: number;
  /** Each office, per 24 hours, unless the office has its own limit. */
  dailyRequests: number;
};

export const AI_DEFAULTS: AiSettings = {
  model: 'claude-opus-5-5', webSearch: true, usdInr: 90, totalMonthlyInr: 5000, officeMonthlyInr: 300, dailyRequests: 100,
};

const num = (v: unknown, fb: number, min: number, max: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fb;
};
/** Clean settings from anything (a saved row or an admin's form). */
export function cleanSettings(v: Partial<Record<keyof AiSettings, unknown>> | null | undefined, base: AiSettings = AI_DEFAULTS): AiSettings {
  const o = v ?? {};
  return {
    model: (typeof o.model === 'string' && o.model in AI_MODELS ? o.model : base.model) as AiModel,
    webSearch: o.webSearch === undefined ? base.webSearch : !!o.webSearch,
    usdInr: num(o.usdInr, base.usdInr, 1, 1000),
    totalMonthlyInr: num(o.totalMonthlyInr, base.totalMonthlyInr, 0, 10_000_000),
    officeMonthlyInr: num(o.officeMonthlyInr, base.officeMonthlyInr, 0, 1_000_000),
    dailyRequests: Math.round(num(o.dailyRequests, base.dailyRequests, 0, 100_000)),
  };
}

// ---------- The key, encrypted at rest ----------
// AES-GCM with a key derived from the AI_KEY_SECRET secret, or the ADMIN_SETUP_KEY secret when that is not set.
// If that secret changes, the saved key can no longer be read and the admin is asked to paste it again.
const enc = new TextEncoder();
async function aesKey(env: Env): Promise<CryptoKey | null> {
  const secret = env.AI_KEY_SECRET || env.ADMIN_SETUP_KEY;
  if (!secret) return null;
  const raw = await crypto.subtle.importKey('raw', enc.encode(secret), 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: enc.encode('neta-app ai key v1'), info: enc.encode('ai_key') },
    raw, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'],
  );
}
export async function sealKey(env: Env, plain: string): Promise<string> {
  const k = await aesKey(env);
  if (!k) throw new Error('No server secret to protect the key with. Set AI_KEY_SECRET (or ADMIN_SETUP_KEY) in Cloudflare first.');
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(plain)));
  return `${b64(iv)}.${b64(cipher)}`;
}
async function openKey(env: Env, sealed: string): Promise<string | null> {
  try {
    const k = await aesKey(env);
    if (!k) return null;
    const [iv, c] = sealed.split('.');
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, k, unb64(c)));
  } catch { return null; }
}
/** What the admin sees instead of the key: the start and the last 4 characters. */
export const keyHint = (k: string) => `${k.slice(0, 7)}…${k.slice(-4)}`;

// ---------- Reading the settings (cached briefly in this worker) ----------
export type AiConfig = AiSettings & { apiKey: string | null; keySource: 'admin' | 'env' | 'none'; keyHint: string | null; keyUnreadable: boolean };
let cache: { at: number; v: AiConfig } | null = null;
export const forgetAiConfig = () => { cache = null; };

export async function getSetting<T>(db: D1Database, key: string): Promise<T | null> {
  const r = await db.prepare('SELECT value FROM platform_settings WHERE key = ?').bind(key).first<{ value: string }>();
  if (!r) return null;
  try { return JSON.parse(r.value) as T; } catch { return null; }
}
export async function putSetting(db: D1Database, key: string, value: unknown, by: string | null) {
  await db.prepare(`INSERT INTO platform_settings (key, value, updated_by, updated_at) VALUES (?, ?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_by = excluded.updated_by, updated_at = excluded.updated_at`)
    .bind(key, JSON.stringify(value), by).run();
  forgetAiConfig();
}

export async function aiConfig(env: Env): Promise<AiConfig> {
  if (cache && Date.now() - cache.at < 30_000) return cache.v;
  const [s, k] = await Promise.all([getSetting<Partial<AiSettings>>(env.DB, 'ai'), getSetting<{ sealed: string; hint: string }>(env.DB, 'ai_key')]);
  const settings = cleanSettings(s);
  let apiKey: string | null = null; let keySource: AiConfig['keySource'] = 'none'; let hint: string | null = null; let unreadable = false;
  if (k?.sealed) {
    apiKey = await openKey(env, k.sealed);
    hint = k.hint;
    if (apiKey) keySource = 'admin'; else unreadable = true;
  }
  if (!apiKey && env.ANTHROPIC_API_KEY) { apiKey = env.ANTHROPIC_API_KEY; keySource = 'env'; hint = keyHint(env.ANTHROPIC_API_KEY); }
  const v: AiConfig = { ...settings, apiKey, keySource, keyHint: hint, keyUnreadable: unreadable };
  cache = { at: Date.now(), v };
  return v;
}

// ---------- Spending ----------
/** What one request cost, filled in by complete() and saved by logAiUse(). */
export type Meter = { model: string; input: number; output: number; searches: number; usd: number };
export const newMeter = (): Meter => ({ model: '', input: 0, output: 0, searches: 0, usd: 0 });

type Usage = { input_tokens?: number | null; output_tokens?: number | null; cache_creation_input_tokens?: number | null; cache_read_input_tokens?: number | null; server_tool_use?: { web_search_requests?: number | null } | null };
/** Adds one Claude response's usage to the meter. */
export function addUsage(m: Meter, model: string, u: Usage | undefined) {
  const p = AI_MODELS[model as AiModel] ?? AI_MODELS['claude-opus-5-5'];
  const inp = (u?.input_tokens ?? 0) + (u?.cache_creation_input_tokens ?? 0) * 1.25 + (u?.cache_read_input_tokens ?? 0) * 0.1;
  const out = u?.output_tokens ?? 0;
  const s = u?.server_tool_use?.web_search_requests ?? 0;
  m.model = model;
  m.input += Math.round(inp); m.output += out; m.searches += s;
  m.usd += (inp * p.inUsd + out * p.outUsd) / 1e6 + s * SEARCH_USD;
}

/** Start of this calendar month in India time, as a UTC "YYYY-MM-DD HH:MM:SS" string like created_at. */
export function monthStartUtc(now = Date.now()): string {
  const ist = new Date(now + 5.5 * 3600e3);
  const start = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), 1) - 5.5 * 3600e3;
  return new Date(start).toISOString().replace('T', ' ').slice(0, 19);
}

export type OfficeLimits = { monthlyInr: number; dailyRequests: number; custom: boolean };
/** The limits for one office: its own row in ai_office_limits where set, otherwise the platform defaults. */
export async function officeLimits(db: D1Database, officeId: string, s: AiSettings): Promise<OfficeLimits> {
  const r = await db.prepare('SELECT monthly_budget_inr, daily_requests FROM ai_office_limits WHERE office_id = ?').bind(officeId)
    .first<{ monthly_budget_inr: number | null; daily_requests: number | null }>();
  return {
    monthlyInr: r?.monthly_budget_inr ?? s.officeMonthlyInr,
    // An office's own limit set in admin wins; otherwise its plan's AI uses a day (worker/billing.ts).
    dailyRequests: r?.daily_requests ?? await aiDailyLimit(db, officeId).catch(() => s.dailyRequests),
    custom: !!r && (r.monthly_budget_inr !== null || r.daily_requests !== null),
  };
}
