// Plans and billing. Offices buy a plan for a month or a year through Razorpay (the Sagar Tech Solutions account; its keys
// are Cloudflare secrets RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET / RAZORPAY_WEBHOOK_SECRET, or typed once in admin > Billing).
// Neta App keeps all its billing data in its own database; nothing is written to any STS system.
//
// Flow: the Plan page asks for a quote, then an order (a billing_payments row + a Razorpay order). Razorpay Checkout opens
// on the phone; its answer is checked by signature (verify) and, as a backup, by the webhook or a "check payment" call.
// A paid row moves the office's plan_until forward. Nothing is charged automatically: renewing is paying again.
// Limits a plan sets: team logins (seats, the leader counts) and AI uses a day. After the grace days an unpaid office can
// still open and read everything, but cannot add or change anything until it renews (guard in worker/app.ts).
import type { Hono } from 'hono';
import type { Env } from './lib';
import { newId } from './lib';
import { type Vars, type C, HttpError, bad, body, str, istToday, sqlNow, logActivity } from './http';
import { DEFAULT_GRACE_DAYS, daysBetween, planForLevel, planState, type PlanState } from '../shared/billing';
import { DEMO_OFFICE_ID } from './demo/seed';
import { FEATURES, FEATURE_IDS, PLAN_LIMITS, PLAN_ORDER, featurePlan, readExtras, unlocks, type FeatureId, type PlanExtras, type PlanLimits } from '../shared/features';

type App = Hono<{ Bindings: Env; Variables: Vars }>;
export type Plan = { id: string; name: string; who: string | null; price_month: number; price_year: number; seats: number; ai_daily: number; sort: number; active: number };
type Payment = {
  id: string; office_id: string; user_id: string | null; plan_id: string; period: string; extra_seats: number; base: number; credit: number; discount: number; gst: number;
  amount: number; coupon: string | null; status: string; method: string; rz_order_id: string | null; rz_payment_id: string | null; note: string | null;
  receipt_no: string | null; starts: string | null; ends: string | null; created_at: string; paid_at: string | null;
};

// ---------- Settings (admin > Billing), read at most once a minute ----------
export type BillingSettings = {
  trial_days: number; grace_days: number; extra_price: number; gst_percent: number; free_ai_daily: number;
  seller_name: string; seller_gstin: string; seller_address: string;
  razorpay_key_id: string; razorpay_key_secret: string; razorpay_webhook_secret: string;
  /** Admin's changes to shared/features.ts: the plan each feature opens from, and posts and storage of each plan (JSON). */
  feature_plans: string; plan_limits: string;
};
const DEFAULTS: BillingSettings = {
  trial_days: 30, grace_days: DEFAULT_GRACE_DAYS, extra_price: 199, gst_percent: 0, free_ai_daily: 100,
  seller_name: 'Sagar Tech Solutions', seller_gstin: '', seller_address: '',
  razorpay_key_id: '', razorpay_key_secret: '', razorpay_webhook_secret: '', feature_plans: '', plan_limits: '',
};
const NUM_KEYS = ['trial_days', 'grace_days', 'extra_price', 'gst_percent', 'free_ai_daily'] as const;
const TEXT_KEYS = ['seller_name', 'seller_gstin', 'seller_address', 'razorpay_key_id', 'razorpay_key_secret', 'razorpay_webhook_secret', 'feature_plans', 'plan_limits'] as const;
const SECRET_KEYS = new Set(['razorpay_key_secret', 'razorpay_webhook_secret']);
let cache: { at: number; s: BillingSettings } | null = null;
export async function settings(db: D1Database): Promise<BillingSettings> {
  if (cache && Date.now() - cache.at < 60e3) return cache.s;
  const r = await db.prepare('SELECT k, v FROM billing_settings').all<{ k: string; v: string }>();
  const s: BillingSettings = { ...DEFAULTS };
  for (const { k, v } of r.results) {
    if ((NUM_KEYS as readonly string[]).includes(k)) { const n = Number(v); if (Number.isFinite(n)) (s as Record<string, unknown>)[k] = n; }
    else if ((TEXT_KEYS as readonly string[]).includes(k)) (s as Record<string, unknown>)[k] = v ?? '';
  }
  cache = { at: Date.now(), s };
  return s;
}
/** Razorpay keys: the Cloudflare secrets win; otherwise what was typed in admin. */
function keys(env: Env, s: BillingSettings) {
  const e = env as Env & { RAZORPAY_KEY_ID?: string; RAZORPAY_KEY_SECRET?: string; RAZORPAY_WEBHOOK_SECRET?: string };
  const id = (e.RAZORPAY_KEY_ID || s.razorpay_key_id || '').trim();
  const secret = (e.RAZORPAY_KEY_SECRET || s.razorpay_key_secret || '').trim();
  const webhook = (e.RAZORPAY_WEBHOOK_SECRET || s.razorpay_webhook_secret || '').trim();
  return { id, secret, webhook, ready: !!(id && secret), from: e.RAZORPAY_KEY_ID ? 'cloudflare' : s.razorpay_key_id ? 'admin' : null, live: id.startsWith('rzp_live_') };
}

// ---------- Where an office stands ----------
export async function plans(db: D1Database, all = false): Promise<Plan[]> {
  const r = await db.prepare(`SELECT * FROM billing_plans ${all ? '' : 'WHERE active = 1'} ORDER BY sort, price_month`).all<Plan>();
  return r.results;
}
type OfficeBill = { id: string; level: string | null; plan: string | null; plan_until: string | null; extra_seats: number | null; plan_extras?: string | null };
export type Standing = {
  state: PlanState; daysLeft: number | null; planId: string | null; planName: string; until: string | null; extraSeats: number;
  seats: number | null; aiDaily: number; suggested: string;
  /** Features closed for this office, posts and storage it may use, and what admin gave it (shared/features.ts). */
  locked: FeatureId[]; limits: PlanLimits; extras: PlanExtras;
};
const json = (v: string) => { try { const x = JSON.parse(v || '{}'); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch { return {}; } };
export const featurePlansOf = (s: BillingSettings) => json(s.feature_plans) as Record<string, string>;
export const planLimitsOf = (s: BillingSettings) => json(s.plan_limits) as Record<string, Partial<PlanLimits>>;
/** Features and limits: the trial, a free plan and the demo office open everything; a paid plan its own. */
function unlocksFor(s: BillingSettings, state: PlanState, planId: string | null, extras: PlanExtras) {
  const u = unlocks(state === 'free' || state === 'trial' ? null : planId, featurePlansOf(s), planLimitsOf(s), extras);
  return { locked: u.locked, limits: u.limits };
}
async function officeRow(db: D1Database, officeId: string) {
  const o = await db.prepare('SELECT id, level, plan, plan_until, extra_seats, plan_extras FROM offices WHERE id = ?').bind(officeId).first<OfficeBill>();
  if (!o) throw new HttpError(404, 'Office not found');
  return o;
}
export async function standing(db: D1Database, officeId: string, row?: OfficeBill): Promise<Standing> {
  const o = row ?? await officeRow(db, officeId);
  const s = await settings(db);
  const suggested = planForLevel(o.level);
  const extras = o.id === DEMO_OFFICE_ID ? {} : readExtras(o.plan_extras, istToday());
  if (o.id === DEMO_OFFICE_ID) return { state: 'free', daysLeft: null, planId: 'free', planName: 'Demo (free)', until: null, extraSeats: 0, seats: null, aiDaily: s.free_ai_daily, suggested, extras, ...unlocksFor(s, 'free', null, extras) };
  const { state, daysLeft } = planState(o.plan, o.plan_until, istToday(), s.grace_days);
  const list = await plans(db, true);
  const extra = Math.max(0, o.extra_seats ?? 0);
  if (state === 'free') return { state, daysLeft, planId: 'free', planName: 'Free', until: null, extraSeats: extra, seats: null, aiDaily: extras.ai_daily ?? s.free_ai_daily, suggested, extras, ...unlocksFor(s, state, null, extras) };
  const p = list.find((x) => x.id === (o.plan === 'trial' ? suggested : o.plan)) ?? list.find((x) => x.id === suggested) ?? list[0];
  const u = unlocksFor(s, state, p?.id ?? null, extras);
  return {
    state, daysLeft, planId: o.plan === 'trial' ? 'trial' : p?.id ?? o.plan, planName: o.plan === 'trial' ? 'Free trial' : p?.name ?? String(o.plan),
    until: o.plan_until, extraSeats: extra, seats: (p?.seats ?? 5) + extra, aiDaily: state === 'expired' ? 0 : Math.max(p?.ai_daily ?? 50, extras.ai_daily ?? 0), suggested,
    extras, locked: u.locked, limits: u.limits,
  };
}
/** AI uses a day for this office's plan (worker/ai.ts). */
export async function aiDailyLimit(db: D1Database, officeId: string): Promise<number> {
  try { return (await standing(db, officeId)).aiDaily; } catch { return 50; }
}
/** People who use a login of the office: active members plus open invitations. */
async function seatsUsed(db: D1Database, officeId: string): Promise<number> {
  const r = await db.prepare(`SELECT (SELECT COUNT(*) FROM office_members WHERE office_id = ?1 AND active = 1)
    + (SELECT COUNT(*) FROM member_invites WHERE office_id = ?1 AND used_at IS NULL AND cancelled_at IS NULL AND from_user IS NULL AND expires_at > datetime('now')) n`).bind(officeId).first<{ n: number }>();
  return r?.n ?? 0;
}
/** Before an office adds a person: refuses when every login of the plan is taken (code seat_limit). */
export async function checkSeat(db: D1Database, officeId: string) {
  const st = await standing(db, officeId);
  if (st.seats === null) return;
  const used = await seatsUsed(db, officeId);
  if (used >= st.seats) throw new HttpError(402, `All ${st.seats} team logins of your plan are in use. Add extra logins or a bigger plan on the Plan and billing page.`, 'seat_limit');
}
// ---------- Features each plan opens (shared/features.ts) ----------
const rupees = (n: number) => '₹' + n.toLocaleString('en-IN');
/** The message when a feature is closed: which plan opens it and its price; staff are asked to tell the leader. */
async function lockedMessage(c: C, what: string, id: string) {
  const s = await settings(c.env.DB);
  const planId = featurePlan(id, featurePlansOf(s));
  const p = (await plans(c.env.DB, true)).find((x) => x.id === planId);
  const role = c.get('office')?.role;
  const who = role === 'leader' || role === 'pa' ? 'Upgrade on the Plan and billing page.' : 'Ask your leader to upgrade.';
  return `${what} is in the ${p?.name ?? planId} plan${p ? ` (${rupees(p.price_month)}/month)` : ''}. ${who} Everything saved so far stays safe.`;
}
/** Refuses (402 feature_locked) when the office's plan does not open this feature. */
export async function needFeature(c: C, id: FeatureId) {
  const st = await standing(c.env.DB, c.get('office').id);
  if (!st.locked.includes(id)) return;
  const f = FEATURES.find((x) => x.id === id)!;
  throw new HttpError(402, await lockedMessage(c, id === 'letter_formats' ? 'This letter format' : f.label.en, id), 'feature_locked');
}
/** Posts an office may keep: refuses a save that adds a post beyond the plan (never one that keeps what is there). */
export async function checkPosts(c: C, before: number, after: number) {
  if (after <= before) return;
  const st = await standing(c.env.DB, c.get('office').id);
  if (after <= st.limits.posts) return;
  const s = await settings(c.env.DB), lim = planLimitsOf(s);
  const next = PLAN_ORDER.find((pid) => ({ ...PLAN_LIMITS[pid], ...(lim[pid] ?? {}) }).posts >= after) ?? 'mla';
  const p = (await plans(c.env.DB, true)).find((x) => x.id === next);
  throw new HttpError(402, `Your plan has ${st.limits.posts} post${st.limits.posts === 1 ? '' : 's'}. ${after} posts are in the ${p?.name ?? next} plan${p ? ` (${rupees(p.price_month)}/month)` : ''}. Upgrade on the Plan and billing page.`, 'feature_locked');
}
// Storage: the office's files in R2 (key prefix "<office id>/"), counted at most every 10 minutes and added to on upload.
const used = new Map<string, { at: number; bytes: number }>();
export async function storageUsed(env: Env, officeId: string): Promise<number> {
  const k = used.get(officeId);
  if (k && Date.now() - k.at < 10 * 60e3) return k.bytes;
  let bytes = 0;
  if (env.DOCS) {
    let cursor: string | undefined;
    for (let i = 0; i < 200; i++) {
      const r = await env.DOCS.list({ prefix: officeId + '/', cursor, limit: 1000 });
      for (const o of r.objects) bytes += o.size;
      if (!r.truncated) break;
      cursor = r.cursor;
    }
  }
  used.set(officeId, { at: Date.now(), bytes });
  return bytes;
}
/** Before an upload: refuses when the plan's storage is full. */
export async function checkStorage(c: C, size: number) {
  const officeId = c.get('office').id;
  const st = await standing(c.env.DB, officeId);
  const have = await storageUsed(c.env, officeId), cap = st.limits.storage_gb * 1024 ** 3;
  if (have + size > cap) {
    const gb = (n: number) => (n / 1024 ** 3).toFixed(n < 10 * 1024 ** 3 ? 1 : 0);
    throw new HttpError(402, `You've used ${gb(have)} of ${st.limits.storage_gb} GB of file storage. Upgrade on the Plan and billing page, or delete old files.`, 'storage_full');
  }
}
export function addStorage(officeId: string, size: number) { const k = used.get(officeId); if (k) k.bytes += size; }

/** For the office guard: true when the office may not add or change anything (plan expired after the grace days). */
export async function isExpired(db: D1Database, officeId: string, plan: string | null, until: string | null): Promise<boolean> {
  if (officeId === DEMO_OFFICE_ID) return false;
  const s = await settings(db);
  return planState(plan, until, istToday(), s.grace_days).state === 'expired';
}

/** Features with the plan each opens from, and posts and storage of each plan, after admin's changes. */
function featureTable(s: BillingSettings) {
  const fp = featurePlansOf(s), lim = planLimitsOf(s);
  return {
    features: FEATURES.map((f) => ({ id: f.id, label: f.label, plan: featurePlan(f.id, fp), defaultPlan: f.plan })),
    limits: Object.fromEntries(PLAN_ORDER.map((pid) => [pid, { ...PLAN_LIMITS[pid], ...(lim[pid] ?? {}) }])),
  };
}

// ---------- Prices ----------
const addDays = (d: string, n: number) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
function addMonths(d: string, n: number) {
  const x = new Date(d + 'T00:00:00Z');
  const day = x.getUTCDate();
  x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() + n);
  const last = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate();
  x.setUTCDate(Math.min(day, last));
  return x.toISOString().slice(0, 10);
}
const cleanCode = (v: unknown) => String(v ?? '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 30);

type Quote = {
  plan: Plan; period: 'month' | 'year'; extraSeats: number; base: number; credit: number; discount: number; gst: number; amount: number;
  coupon: string | null; couponNote: string | null; starts: string; ends: string; kind: 'new' | 'renew' | 'change';
};
async function quote(db: D1Database, officeId: string, b: Record<string, unknown>): Promise<Quote> {
  const s = await settings(db);
  const plan = (await plans(db)).find((p) => p.id === String(b.plan_id ?? ''));
  if (!plan) throw bad('Choose a plan');
  const period = b.period === 'year' ? 'year' : 'month';
  const extraSeats = Math.max(0, Math.min(200, Math.floor(Number(b.extra_seats) || 0)));
  const months = period === 'year' ? 12 : 1;
  const yearSeatMonths = plan.price_month > 0 ? Math.round((plan.price_year / plan.price_month) * 100) / 100 : 10;
  const base = period === 'year' ? plan.price_year + Math.round(extraSeats * s.extra_price * yearSeatMonths) : plan.price_month + extraSeats * s.extra_price;

  // When the new period starts, and what is left of the plan being replaced.
  const o = await officeRow(db, officeId);
  const today = istToday();
  const st = planState(o.plan, o.plan_until, today, s.grace_days);
  let starts = today, credit = 0;
  let kind: Quote['kind'] = 'new';
  if (st.state === 'trial' && o.plan_until) starts = addDays(o.plan_until, 1); // the free days are kept
  else if (st.state === 'active' && o.plan_until) {
    if (o.plan === plan.id && (o.extra_seats ?? 0) === extraSeats) { starts = addDays(o.plan_until, 1); kind = 'renew'; }
    else {
      kind = 'change';
      // The unused part of the last paid period comes off the price.
      const last = await db.prepare("SELECT amount, starts, ends FROM billing_payments WHERE office_id = ? AND status = 'paid' AND ends >= ? ORDER BY paid_at DESC LIMIT 1")
        .bind(officeId, today).first<{ amount: number; starts: string; ends: string }>();
      if (last?.starts && last.ends && last.amount > 0) {
        const total = daysBetween(last.starts, last.ends) + 1;
        const left = Math.min(total, daysBetween(today, last.ends) + 1);
        credit = Math.max(0, Math.floor((last.amount * left) / Math.max(1, total)));
      }
    }
  } else if (st.state === 'grace' && o.plan === plan.id) kind = 'renew'; // starts today: the grace days are not charged
  const ends = addDays(addMonths(starts, months), -1);

  let discount = 0, coupon: string | null = null, couponNote: string | null = null;
  const code = cleanCode(b.coupon);
  if (code) {
    const cp = await db.prepare('SELECT * FROM billing_coupons WHERE code = ?').bind(code).first<{ code: string; kind: string; value: number; plan_ids: string | null; max_uses: number | null; used: number; valid_until: string | null; active: number; note: string | null }>();
    if (!cp || !cp.active) throw new HttpError(400, 'This coupon code is not valid', 'coupon');
    if (cp.valid_until && cp.valid_until < today) throw new HttpError(400, 'This coupon has expired', 'coupon');
    if (cp.max_uses && cp.used >= cp.max_uses) throw new HttpError(400, 'This coupon has been fully used', 'coupon');
    if (cp.plan_ids && !cp.plan_ids.split(',').includes(plan.id)) throw new HttpError(400, 'This coupon is not for this plan', 'coupon');
    discount = cp.kind === 'flat' ? Math.min(base, cp.value) : Math.round((base * Math.min(100, cp.value)) / 100);
    coupon = cp.code;
    couponNote = cp.kind === 'flat' ? `₹${cp.value} off` : `${cp.value}% off`;
  }
  const net = Math.max(0, base - discount - credit);
  const gst = Math.round((net * s.gst_percent) / 100);
  return { plan, period, extraSeats, base, credit: Math.min(credit, base - discount), discount, gst, amount: net + gst, coupon, couponNote, starts, ends, kind };
}
const quoteJson = (q: Quote) => ({
  plan_id: q.plan.id, plan_name: q.plan.name, period: q.period, extra_seats: q.extraSeats, base: q.base, credit: q.credit, discount: q.discount,
  gst: q.gst, amount: q.amount, coupon: q.coupon, coupon_note: q.couponNote, starts: q.starts, ends: q.ends, kind: q.kind,
});

// ---------- Paying ----------
async function nextReceipt(db: D1Database) {
  const r = await db.prepare("INSERT INTO billing_settings (k, v) VALUES ('receipt_seq', '1') ON CONFLICT(k) DO UPDATE SET v = CAST(v AS INTEGER) + 1 RETURNING v").first<{ v: string }>();
  return `NETA-${istToday().slice(0, 4)}-${String(r?.v ?? '1').padStart(5, '0')}`;
}
/** Marks a payment paid (once) and moves the office's plan forward. Safe to call again for the same payment. */
async function markPaid(db: D1Database, p: Payment, rzPaymentId: string | null) {
  const receipt = await nextReceipt(db);
  const r = await db.prepare("UPDATE billing_payments SET status = 'paid', paid_at = ?, rz_payment_id = COALESCE(?, rz_payment_id), receipt_no = ? WHERE id = ? AND status != 'paid'")
    .bind(sqlNow(), rzPaymentId, receipt, p.id).run();
  if (!r.meta.changes) return false;
  const stmts = [db.prepare('UPDATE offices SET plan = ?, plan_until = ?, extra_seats = ? WHERE id = ?').bind(p.plan_id, p.ends, p.extra_seats, p.office_id)];
  if (p.coupon) stmts.push(db.prepare('UPDATE billing_coupons SET used = used + 1 WHERE code = ?').bind(p.coupon));
  stmts.push(db.prepare('INSERT INTO activity_log (id, office_id, user_id, action, resource, record_id, summary) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(newId(), p.office_id, p.user_id, 'plan_paid', 'billing', p.id, `Plan ${p.plan_id} till ${p.ends}, ₹${p.amount} (${receipt})`));
  await db.batch(stmts);
  return true;
}

async function rz(k: { id: string; secret: string }, method: string, path: string, payload?: unknown) {
  const res = await fetch('https://api.razorpay.com/v1' + path, {
    method, headers: { Authorization: 'Basic ' + btoa(`${k.id}:${k.secret}`), ...(payload ? { 'Content-Type': 'application/json' } : {}) },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  const j = (await res.json().catch(() => ({}))) as Record<string, unknown> & { error?: { description?: string } };
  if (!res.ok) { console.error('razorpay', path, res.status, j.error?.description); throw new HttpError(502, 'The payment service did not answer. Please try again in a minute.'); }
  return j;
}
async function hmacHex(secret: string, data: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
}
const sameHex = (a: string, b: string) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };

/** Asks Razorpay whether an order has a captured payment (captures an authorised one) and marks ours paid. */
async function settleOrder(env: Env, p: Payment): Promise<boolean> {
  if (p.status === 'paid') return true;
  if (!p.rz_order_id) return false;
  const k = keys(env, await settings(env.DB));
  if (!k.ready) return false;
  const r = (await rz(k, 'GET', `/orders/${p.rz_order_id}/payments`)) as { items?: { id: string; status: string; amount: number }[] };
  for (const it of r.items ?? []) {
    if (it.amount !== p.amount * 100) continue;
    if (it.status === 'authorized') {
      try { await rz(k, 'POST', `/payments/${it.id}/capture`, { amount: it.amount, currency: 'INR' }); it.status = 'captured'; } catch { /* captured later by Razorpay */ }
    }
    if (it.status === 'captured') { await markPaid(env.DB, p, it.id); return true; }
  }
  return false;
}

const canPay = (c: C) => ['leader', 'pa'].includes(c.get('office').role);
const payRow = (db: D1Database, id: string, officeId: string) => db.prepare('SELECT * FROM billing_payments WHERE id = ? AND office_id = ?').bind(id, officeId).first<Payment>();

export function registerBilling(app: App) {
  // ---------- Razorpay webhook (no login): payment.captured / order.paid for our orders only ----------
  // The STS Razorpay account serves other products too: events for orders we did not make are ignored.
  app.post('/public/razorpay-webhook', async (c) => {
    const raw = await c.req.text();
    const k = keys(c.env, await settings(c.env.DB));
    if (!k.webhook) return c.json({ ok: false, error: 'webhook secret not set' }, 400);
    const sig = c.req.header('x-razorpay-signature') ?? '';
    if (!sameHex(await hmacHex(k.webhook, raw), sig)) return c.json({ ok: false }, 401);
    let ev: { event?: string; payload?: { payment?: { entity?: { id: string; order_id: string; amount: number; status: string } } } };
    try { ev = JSON.parse(raw); } catch { return c.json({ ok: false }, 400); }
    const pay = ev.payload?.payment?.entity;
    if ((ev.event === 'payment.captured' || ev.event === 'order.paid') && pay?.order_id) {
      const p = await c.env.DB.prepare('SELECT * FROM billing_payments WHERE rz_order_id = ?').bind(pay.order_id).first<Payment>();
      if (p && pay.amount === p.amount * 100 && pay.status === 'captured') await markPaid(c.env.DB, p, pay.id);
    }
    return c.json({ ok: true });
  });

  // ---------- Office: Plan and billing page ----------
  app.get('/o/:officeId/billing', async (c) => {
    const officeId = c.get('office').id;
    const s = await settings(c.env.DB);
    const st = await standing(c.env.DB, officeId);
    const pays = await c.env.DB.prepare("SELECT id, plan_id, period, extra_seats, amount, status, method, receipt_no, starts, ends, created_at, paid_at FROM billing_payments WHERE office_id = ? AND status = 'paid' ORDER BY paid_at DESC LIMIT 50")
      .bind(officeId).all();
    const k = keys(c.env, s);
    return c.json({
      ...st, seatsUsed: await seatsUsed(c.env.DB, officeId), graceDays: s.grace_days,
      plans: (await plans(c.env.DB)).map(({ id, name, who, price_month, price_year, seats, ai_daily }) => ({ id, name, who, price_month, price_year, seats, ai_daily })),
      extraPrice: s.extra_price, gstPercent: s.gst_percent, online: k.ready, canPay: canPay(c), payments: pays.results,
      storageUsed: await storageUsed(c.env, officeId), features: featureTable(s),
    });
  });

  app.post('/o/:officeId/billing/quote', async (c) => c.json(quoteJson(await quote(c.env.DB, c.get('office').id, await body(c)))));

  app.post('/o/:officeId/billing/order', async (c) => {
    if (!canPay(c)) throw new HttpError(403, 'Only the leader or PA can pay for the plan', 'no_access');
    if (c.get('office').id === DEMO_OFFICE_ID) throw bad('The demo office is free. Create your own office to buy a plan.');
    const officeId = c.get('office').id;
    const q = await quote(c.env.DB, officeId, await body(c));
    const id = newId();
    const u = c.get('user');
    const row = [id, officeId, u.id, q.plan.id, q.period, q.extraSeats, q.base, q.credit, q.discount, q.gst, q.amount, q.coupon] as const;
    const ins = (status: string, method: string, order: string | null) => c.env.DB.prepare(`INSERT INTO billing_payments (id, office_id, user_id, plan_id, period, extra_seats, base, credit, discount, gst, amount, coupon, status, method, rz_order_id, starts, ends)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(...row, status, method, order, q.starts, q.ends).run();
    if (q.amount === 0) {
      // Fully covered by a coupon or by what is left of the current plan: no payment needed.
      await ins('created', q.coupon ? 'coupon' : 'credit', null);
      await markPaid(c.env.DB, (await payRow(c.env.DB, id, officeId))!, null);
      return c.json({ paid: true, payment_id: id });
    }
    const k = keys(c.env, await settings(c.env.DB));
    if (!k.ready) throw new HttpError(503, 'Online payment is not switched on yet. Please contact Neta App support to pay.', 'pay_off');
    const office = await c.env.DB.prepare('SELECT name FROM offices WHERE id = ?').bind(officeId).first<{ name: string }>();
    const order = (await rz(k, 'POST', '/orders', {
      amount: q.amount * 100, currency: 'INR', receipt: 'neta_' + id.slice(0, 30),
      notes: { app: 'neta-app', office_id: officeId, payment_id: id, plan: q.plan.id, period: q.period },
    })) as { id: string };
    await ins('created', 'razorpay', order.id);
    await logActivity(c, 'plan_order', 'billing', id, `${q.plan.name} (${q.period}) ₹${q.amount}`);
    return c.json({
      paid: false, payment_id: id, order_id: order.id, key_id: k.id, amount: q.amount * 100, currency: 'INR',
      name: c.env.APP_NAME || 'Neta App', description: `${q.plan.name} plan, ${q.period === 'year' ? '1 year' : '1 month'}`,
      prefill: { name: u.full_name, contact: u.phone ? '+91' + u.phone.replace(/\D/g, '').slice(-10) : undefined, email: u.email && !u.email.includes('@invite.') ? u.email : undefined },
      office_name: office?.name ?? '',
    });
  });

  app.post('/o/:officeId/billing/verify', async (c) => {
    const officeId = c.get('office').id;
    const b = await body(c);
    const p = await payRow(c.env.DB, String(b.payment_id ?? ''), officeId);
    if (!p || !p.rz_order_id) throw new HttpError(404, 'Payment not found');
    if (p.status === 'paid') return c.json({ paid: true });
    const k = keys(c.env, await settings(c.env.DB));
    const orderId = String(b.razorpay_order_id ?? ''), payId = String(b.razorpay_payment_id ?? ''), sig = String(b.razorpay_signature ?? '');
    if (orderId !== p.rz_order_id || !payId || !sameHex(await hmacHex(k.secret, `${orderId}|${payId}`), sig)) throw new HttpError(400, 'This payment could not be confirmed. If money was taken, tap "Check payment" or contact support.');
    // The signature proves Razorpay took the payment; settleOrder captures it if the account does not capture by itself.
    let settled = false;
    try { settled = await settleOrder(c.env, p); } catch { /* Razorpay busy: the signature is enough */ }
    if (!settled) await markPaid(c.env.DB, p, payId);
    return c.json({ paid: true });
  });

  /** "Check payment": for a window closed before Razorpay answered. */
  app.post('/o/:officeId/billing/check/:pid', async (c) => {
    const p = await payRow(c.env.DB, c.req.param('pid'), c.get('office').id);
    if (!p) throw new HttpError(404, 'Payment not found');
    return c.json({ paid: await settleOrder(c.env, p) });
  });

  app.get('/o/:officeId/billing/receipt/:pid', async (c) => {
    const p = await payRow(c.env.DB, c.req.param('pid'), c.get('office').id);
    if (!p || p.status !== 'paid') throw new HttpError(404, 'Receipt not found');
    const s = await settings(c.env.DB);
    const o = await c.env.DB.prepare('SELECT name, leader_name, constituency, district, state, phone FROM offices WHERE id = ?').bind(p.office_id).first();
    const plan = await c.env.DB.prepare('SELECT name FROM billing_plans WHERE id = ?').bind(p.plan_id).first<{ name: string }>();
    return c.json({ payment: { ...p, plan_name: plan?.name ?? p.plan_id }, office: o, seller: { name: s.seller_name, gstin: s.seller_gstin, address: s.seller_address }, gstPercent: s.gst_percent });
  });

  // ---------- Platform admin: Billing tab ----------
  const adminLog = (c: C, action: string, recordId: string, summary: string) =>
    c.env.DB.prepare('INSERT INTO activity_log (id, office_id, user_id, action, resource, record_id, summary) VALUES (?, NULL, ?, ?, ?, ?, ?)')
      .bind(newId(), c.get('user').id, 'admin:' + action, 'admin', recordId, summary.slice(0, 200)).run();

  app.get('/admin/billing', async (c) => {
    const s = await settings(c.env.DB);
    const k = keys(c.env, s);
    const d30 = new Date(Date.now() - 30 * 864e5).toISOString().replace('T', ' ').slice(0, 19);
    const today = istToday();
    const [money, byPlan, coupons, soon] = await c.env.DB.batch([
      c.env.DB.prepare(`SELECT COALESCE(SUM(amount),0) total, COUNT(*) n, COALESCE(SUM(CASE WHEN paid_at > ?1 THEN amount END),0) last30, COUNT(CASE WHEN paid_at > ?1 THEN 1 END) n30
        FROM billing_payments WHERE status = 'paid'`).bind(d30),
      c.env.DB.prepare('SELECT plan k, COUNT(*) n FROM offices GROUP BY plan ORDER BY n DESC'),
      c.env.DB.prepare('SELECT * FROM billing_coupons ORDER BY created_at DESC LIMIT 200'),
      c.env.DB.prepare("SELECT COUNT(*) n FROM offices WHERE plan_until IS NOT NULL AND plan_until BETWEEN ? AND date(?, '+7 days')").bind(today, today),
    ]);
    const masked: Record<string, unknown> = {};
    for (const key of [...NUM_KEYS, ...TEXT_KEYS]) {
      const v = s[key];
      masked[key] = SECRET_KEYS.has(key) ? (v ? '••••' + String(v).slice(-4) : '') : v;
    }
    return c.json({
      settings: masked, plans: await plans(c.env.DB, true), coupons: coupons.results, money: money.results[0], byPlan: byPlan.results, endingIn7Days: (soon.results[0] as { n: number })?.n ?? 0,
      razorpay: { ready: k.ready, from: k.from, live: k.live, webhook: !!k.webhook, webhookUrl: new URL('/api/public/razorpay-webhook', c.req.url).toString() },
    });
  });

  app.patch('/admin/billing/settings', async (c) => {
    const b = await body(c);
    const stmts = [];
    for (const key of NUM_KEYS) {
      if (b[key] === undefined) continue;
      const n = Number(b[key]);
      if (!Number.isFinite(n) || n < 0 || n > 100000) throw bad(`Check the number for ${key.replace(/_/g, ' ')}`);
      stmts.push(c.env.DB.prepare('INSERT INTO billing_settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(key, String(Math.round(n))));
    }
    for (const key of TEXT_KEYS) {
      if (b[key] === undefined || key === 'feature_plans' || key === 'plan_limits') continue; // PUT /admin/billing/features
      const v = String(b[key] ?? '').trim().slice(0, 400);
      if (SECRET_KEYS.has(key) && v.startsWith('••••')) continue; // the masked value came back unchanged
      if (key === 'razorpay_key_id' && v && !/^rzp_(live|test)_[A-Za-z0-9]+$/.test(v)) throw bad('The Key ID starts with rzp_live_ or rzp_test_');
      stmts.push(c.env.DB.prepare('INSERT INTO billing_settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(key, v));
    }
    if (stmts.length) await c.env.DB.batch(stmts);
    cache = null;
    await adminLog(c, 'billing_settings', 'settings', Object.keys(b).join(', '));
    return c.json({ ok: true });
  });

  /** Checks the Razorpay keys by asking for one order (no money moves). */
  app.post('/admin/billing/test-keys', async (c) => {
    const k = keys(c.env, await settings(c.env.DB));
    if (!k.ready) throw bad('Add the Key ID and Key Secret first');
    await rz(k, 'GET', '/orders?count=1');
    return c.json({ ok: true, live: k.live });
  });

  const readPlan = (b: Record<string, unknown>) => {
    const n = (k: string) => { const v = Math.floor(Number(b[k])); if (!Number.isFinite(v) || v < 0 || v > 10000000) throw bad(`Check ${k.replace(/_/g, ' ')}`); return v; };
    const name = str(b.name, 60);
    if (!name) throw bad('Enter the plan name');
    return { name, who: str(b.who, 300), price_month: n('price_month'), price_year: n('price_year'), seats: Math.max(1, n('seats')), ai_daily: n('ai_daily'), sort: Math.floor(Number(b.sort) || 0), active: b.active === false || b.active === 0 ? 0 : 1 };
  };
  app.post('/admin/billing/plans', async (c) => {
    const b = await body(c);
    const p = readPlan(b);
    const id = String(b.id ?? p.name).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 30);
    if (!id || ['trial', 'free', 'pilot'].includes(id)) throw bad('Choose another short name');
    if (await c.env.DB.prepare('SELECT 1 FROM billing_plans WHERE id = ?').bind(id).first()) throw bad('A plan with this short name exists');
    await c.env.DB.prepare('INSERT INTO billing_plans (id, name, who, price_month, price_year, seats, ai_daily, sort, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, p.name, p.who, p.price_month, p.price_year, p.seats, p.ai_daily, p.sort, p.active).run();
    await adminLog(c, 'plan_add', id, `${p.name} ₹${p.price_month}/month`);
    return c.json({ id });
  });
  app.patch('/admin/billing/plans/:id', async (c) => {
    const p = readPlan(await body(c));
    const r = await c.env.DB.prepare("UPDATE billing_plans SET name = ?, who = ?, price_month = ?, price_year = ?, seats = ?, ai_daily = ?, sort = ?, active = ?, updated_at = datetime('now') WHERE id = ?")
      .bind(p.name, p.who, p.price_month, p.price_year, p.seats, p.ai_daily, p.sort, p.active, c.req.param('id')).run();
    if (!r.meta.changes) throw new HttpError(404, 'Plan not found');
    await adminLog(c, 'plan_edit', c.req.param('id'), `${p.name} ₹${p.price_month}/month, ₹${p.price_year}/year, ${p.seats} logins`);
    return c.json({ ok: true });
  });

  app.post('/admin/billing/coupons', async (c) => {
    const b = await body(c);
    const code = cleanCode(b.code);
    if (code.length < 3) throw bad('The code needs at least 3 letters or numbers');
    const kind = b.kind === 'flat' ? 'flat' : 'percent';
    const value = Math.floor(Number(b.value));
    if (!(value > 0) || (kind === 'percent' && value > 100)) throw bad(kind === 'percent' ? 'Enter a discount from 1 to 100 %' : 'Enter the rupees off');
    const planIds = Array.isArray(b.plan_ids) ? b.plan_ids.map(String).filter(Boolean).join(',') || null : null;
    const maxUses = b.max_uses ? Math.max(1, Math.floor(Number(b.max_uses))) : null;
    const until = str(b.valid_until, 10);
    if (await c.env.DB.prepare('SELECT 1 FROM billing_coupons WHERE code = ?').bind(code).first()) throw bad('This code already exists');
    await c.env.DB.prepare('INSERT INTO billing_coupons (code, kind, value, plan_ids, max_uses, valid_until, note, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(code, kind, value, planIds, maxUses, until, str(b.note, 200), c.get('user').id).run();
    await adminLog(c, 'coupon_add', code, `${code}: ${kind === 'flat' ? '₹' + value : value + '%'} off`);
    return c.json({ code });
  });
  app.patch('/admin/billing/coupons/:code', async (c) => {
    const b = await body(c);
    const sets: string[] = [], p: unknown[] = [];
    if (b.active !== undefined) { sets.push('active = ?'); p.push(b.active ? 1 : 0); }
    if (b.valid_until !== undefined) { sets.push('valid_until = ?'); p.push(str(b.valid_until, 10)); }
    if (b.max_uses !== undefined) { sets.push('max_uses = ?'); p.push(b.max_uses ? Math.max(1, Math.floor(Number(b.max_uses))) : null); }
    if (!sets.length) return c.json({ ok: true });
    await c.env.DB.prepare(`UPDATE billing_coupons SET ${sets.join(', ')} WHERE code = ?`).bind(...p, c.req.param('code')).run();
    await adminLog(c, 'coupon_edit', c.req.param('code'), JSON.stringify(b));
    return c.json({ ok: true });
  });

  app.get('/admin/billing/payments', async (c) => {
    const where = ['1=1'], p: unknown[] = [];
    const status = c.req.query('status');
    if (status) { where.push('b.status = ?'); p.push(status); }
    const q = c.req.query('q')?.trim();
    if (q) { where.push('(o.name LIKE ? OR o.leader_name LIKE ? OR b.receipt_no LIKE ? OR b.rz_payment_id LIKE ? OR b.coupon LIKE ?)'); p.push(...Array(5).fill(`%${q}%`)); }
    const r = await c.env.DB.prepare(`SELECT b.*, o.name office_name, o.leader_name, u.full_name paid_by FROM billing_payments b LEFT JOIN offices o ON o.id = b.office_id LEFT JOIN users u ON u.id = b.user_id
      WHERE ${where.join(' AND ')} ORDER BY b.created_at DESC LIMIT 300`).bind(...p).all();
    return c.json({ items: r.results });
  });

  /** "Check with Razorpay" for one payment that shows as not paid. */
  app.post('/admin/billing/payments/:id/check', async (c) => {
    const p = await c.env.DB.prepare('SELECT * FROM billing_payments WHERE id = ?').bind(c.req.param('id')).first<Payment>();
    if (!p) throw new HttpError(404, 'Payment not found');
    return c.json({ paid: await settleOrder(c.env, p) });
  });

  /** The features table: which plan each feature opens from, and posts and storage of each plan. */
  app.get('/admin/billing/features', async (c) => c.json(featureTable(await settings(c.env.DB))));
  app.put('/admin/billing/features', async (c) => {
    const b = await body(c);
    const fp: Record<string, string> = {}, pl: Record<string, PlanLimits> = {};
    const fin = (b.feature_plans ?? {}) as Record<string, unknown>, lin = (b.plan_limits ?? {}) as Record<string, Record<string, unknown>>;
    for (const f of FEATURES) { const v = String(fin[f.id] ?? f.plan); if (!(PLAN_ORDER as readonly string[]).includes(v)) throw bad('Choose a plan for every feature'); if (v !== f.plan) fp[f.id] = v; }
    for (const pid of PLAN_ORDER) {
      const x = lin[pid] ?? {}, posts = Math.floor(Number(x.posts ?? PLAN_LIMITS[pid].posts)), gb = Math.floor(Number(x.storage_gb ?? PLAN_LIMITS[pid].storage_gb));
      if (!(posts >= 1 && posts <= 5) || !(gb >= 1 && gb <= 10000)) throw bad('Posts are 1 to 5; storage 1 to 10000 GB');
      if (posts !== PLAN_LIMITS[pid].posts || gb !== PLAN_LIMITS[pid].storage_gb) pl[pid] = { posts, storage_gb: gb };
    }
    const up = 'INSERT INTO billing_settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v';
    await c.env.DB.batch([c.env.DB.prepare(up).bind('feature_plans', JSON.stringify(fp)), c.env.DB.prepare(up).bind('plan_limits', JSON.stringify(pl))]);
    cache = null;
    await adminLog(c, 'billing_features', 'features', `${Object.keys(fp).length} feature(s), ${Object.keys(pl).length} plan limit(s) changed from the defaults`);
    return c.json({ ok: true });
  });
  /** Extras for one office: features, posts, storage and AI uses a day above its plan, till an optional date. */
  app.put('/admin/offices/:id/extras', async (c) => {
    const id = c.req.param('id');
    await officeRow(c.env.DB, id);
    const b = await body(c);
    const n = (v: unknown, max: number) => { const x = Math.floor(Number(v)); return Number.isFinite(x) && x > 0 ? Math.min(x, max) : undefined; };
    const until = str(b.until, 10);
    if (until && !/^\d{4}-\d{2}-\d{2}$/.test(until)) throw bad('Check the date');
    const x: PlanExtras = {
      features: Array.isArray(b.features) ? (b.features as unknown[]).map(String).filter((f) => (FEATURE_IDS as string[]).includes(f)) : [],
      posts: n(b.posts, 5), storage_gb: n(b.storage_gb, 10000), ai_daily: n(b.ai_daily, 5000), until: until || null, note: str(b.note, 200) ?? undefined,
    };
    const empty = !x.features?.length && !x.posts && !x.storage_gb && !x.ai_daily;
    await c.env.DB.prepare('UPDATE offices SET plan_extras = ? WHERE id = ?').bind(empty ? null : JSON.stringify(x), id).run();
    await adminLog(c, 'office_extras', id, empty ? 'extras removed' : `features: ${x.features?.join(', ') || '-'}; posts ${x.posts ?? '-'}, storage ${x.storage_gb ?? '-'} GB, AI ${x.ai_daily ?? '-'}/day${x.until ? ' till ' + x.until : ''}`.slice(0, 200));
    return c.json({ ok: true });
  });

  /** One office's plan, as admin sees and changes it. */
  app.get('/admin/offices/:id/billing', async (c) => {
    const id = c.req.param('id');
    const st = await standing(c.env.DB, id);
    const pays = await c.env.DB.prepare('SELECT * FROM billing_payments WHERE office_id = ? ORDER BY created_at DESC LIMIT 30').bind(id).all();
    return c.json({ ...st, seatsUsed: await seatsUsed(c.env.DB, id), payments: pays.results, plans: await plans(c.env.DB, true), storageUsed: await storageUsed(c.env, id), features: featureTable(await settings(c.env.DB)) });
  });

  /**
   * Admin sets an office's plan by hand: give or extend a plan (free, trial or any plan) till a date, set extra logins, and,
   * when the office paid by cash, bank or UPI outside the app, record that payment with a receipt.
   */
  app.post('/admin/offices/:id/plan', async (c) => {
    const id = c.req.param('id');
    const o = await officeRow(c.env.DB, id);
    const b = await body(c);
    const planId = String(b.plan_id ?? '');
    const list = await plans(c.env.DB, true);
    if (!['free', 'trial'].includes(planId) && !list.some((p) => p.id === planId)) throw bad('Choose a plan');
    const until = planId === 'free' ? (str(b.until, 10) || null) : str(b.until, 10);
    if (planId !== 'free' && !until) throw bad('Choose the date the plan is valid till');
    if (until && !/^\d{4}-\d{2}-\d{2}$/.test(until)) throw bad('Check the date');
    const extra = b.extra_seats === undefined ? o.extra_seats ?? 0 : Math.max(0, Math.min(500, Math.floor(Number(b.extra_seats) || 0)));
    const amount = Math.max(0, Math.floor(Number(b.amount) || 0));
    const method = ['cash', 'bank', 'upi', 'cheque', 'free'].includes(String(b.method)) ? String(b.method) : 'free';
    await c.env.DB.prepare('UPDATE offices SET plan = ?, plan_until = ?, extra_seats = ? WHERE id = ?').bind(planId, until, extra, id).run();
    if (amount > 0 || b.record) {
      const pid = newId();
      await c.env.DB.prepare(`INSERT INTO billing_payments (id, office_id, user_id, plan_id, period, extra_seats, base, amount, status, method, note, starts, ends, paid_at, receipt_no)
        VALUES (?, ?, NULL, ?, 'manual', ?, ?, ?, 'paid', ?, ?, ?, ?, ?, ?)`)
        .bind(pid, id, planId, extra, amount, amount, 'admin_' + method, str(b.note, 300), istToday(), until, sqlNow(), amount > 0 ? await nextReceipt(c.env.DB) : null).run();
    }
    await c.env.DB.prepare('INSERT INTO activity_log (id, office_id, user_id, action, resource, record_id, summary) VALUES (?, ?, NULL, ?, ?, ?, ?)')
      .bind(newId(), id, 'plan_set', 'billing', id, `Neta App support set the plan: ${planId}${until ? ' till ' + until : ''}${amount ? `, ₹${amount} received (${method})` : ''}`.slice(0, 200)).run();
    await adminLog(c, 'office_plan', id, `${planId} till ${until ?? 'no end'}, +${extra} logins${amount ? `, ₹${amount} ${method}` : ''}`);
    return c.json({ ok: true });
  });
}
