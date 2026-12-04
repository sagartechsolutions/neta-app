import type { Context } from 'hono';
import type { Env, Role, User } from './lib';
import { allowed } from './resources';

export type Vars = { user: User; office: { id: string; role: Role } };
export type C = Context<{ Bindings: Env; Variables: Vars }>;

export class HttpError extends Error {
  constructor(public status: number, message: string, public code?: string) { super(message); }
}

/** Profile and letterhead changes need a fresh check (SMS code, or password while SMS is not set up). */
export function needStepup(c: C) {
  const u = c.get('user');
  if (!u.stepup_until || u.stepup_until < sqlNow()) throw new HttpError(428, 'Please confirm it is you before changing this.', 'stepup');
}
export const bad = (msg: string) => new HttpError(400, msg);

export async function body(c: C): Promise<Record<string, unknown>> {
  try { return (await c.req.json()) as Record<string, unknown>; } catch { throw bad('Invalid JSON'); }
}

export function str(v: unknown, max = 2000): string | null {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  if (!s) return null;
  return s.slice(0, max);
}

export function need(c: C, roles: Role[] | 'all') {
  if (!allowed(roles, c.get('office').role)) throw new HttpError(403, 'Your role cannot do this');
}

// India time (IST) date, YYYY-MM-DD.
export const istToday = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
export const sqlNow = () => new Date().toISOString().replace('T', ' ').slice(0, 19);

export async function logActivity(c: C, action: string, resource: string | null, recordId: string | null, summary: string | null) {
  try {
    await c.env.DB.prepare('INSERT INTO activity_log (id, office_id, user_id, action, resource, record_id, summary) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(crypto.randomUUID(), c.get('office')?.id ?? null, c.get('user')?.id ?? null, action, resource, recordId, summary?.slice(0, 200) ?? null).run();
  } catch { /* logging must never break the request */ }
}

// Next number in a per-office counter, e.g. outward letters per year. Atomic in D1.
export async function nextNumber(db: D1Database, officeId: string, name: string, period: string): Promise<number> {
  const r = await db.prepare(
    `INSERT INTO counters (office_id, name, period, n) VALUES (?, ?, ?, 1)
     ON CONFLICT(office_id, name, period) DO UPDATE SET n = n + 1 RETURNING n`,
  ).bind(officeId, name, period).first<{ n: number }>();
  return r?.n ?? 1;
}
