// Permission checks (Round 5): every check names a record type or an action from shared/access.ts, never a role list.
//   needRes(c, resource, op)   throws 403 unless the person may read / write / remove that record type
//   needDo(c, action)          throws 403 unless the person may do that action (ACTIONS in shared/access.ts)
//   mayResC(c, resource, op)   the same answer as true / false (for leaving out parts of an answer)
//   mayDoC(c, action)          the same answer as true / false
//   whoOf(c)                   the person as shared/access.ts sees them (role, their own access, staff type)
// The names end in C ("with the request context") so they never clash with mayRes / mayDo of shared/access.ts, which take a Who.
// need(c, roles) is old and kept for one round only; do not use it in new code.
import type { Context } from 'hono';
import type { Env, Role, User } from './lib';
import { allowed } from './resources';
import { mayDo, mayRes, type Access, type ActionId, type Op, type StaffType, type Who } from '../shared/access';

/**
 * The office of an `/o/:officeId/...` request, as the membership guard (worker/app.ts) found it: the person's role, their
 * own access (null: the role's rules), staff type and post in words. `readOnly` when their stored access could not be read.
 */
export type OfficeVars = { id: string; role: Role; access?: Access | null; staff_type?: StaffType | null; designation?: string | null; readOnly?: boolean };
export type Vars = { user: User; office: OfficeVars };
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

/** @deprecated old, use needRes/needDo */
export function need(c: C, roles: Role[] | 'all') {
  if (!allowed(roles, c.get('office').role)) throw forbidden();
}

/** The refusal every permission check gives (the same words and status as before Round 5; code no_access for the app's words). */
export const forbidden = () => new HttpError(403, 'Your role cannot do this', 'no_access');
export const whoOf = (c: C): Who => {
  const o = c.get('office');
  return { role: o.role, access: o.access ?? null, staff_type: o.staff_type ?? null, readOnly: o.readOnly };
};
export const mayResC = (c: C, resource: string, op: Op) => mayRes(whoOf(c), resource, op);
export const mayDoC = (c: C, action: ActionId) => mayDo(whoOf(c), action);
export function needRes(c: C, resource: string, op: Op) {
  if (!mayResC(c, resource, op)) throw forbidden();
}
export function needDo(c: C, action: ActionId) {
  if (!mayDoC(c, action)) throw forbidden();
}

// India time (IST) date, YYYY-MM-DD.
export const istToday = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
export const sqlNow = () => new Date().toISOString().replace('T', ' ').slice(0, 19);

/**
 * Statements that record failed tries (log-in, invitation links: table auth_fails, counted for an hour) and clear rows
 * older than that hour, oldest first and a few at a time, so the table never grows.
 */
export function failRows(db: D1Database, keys: string[]) {
  const hourAgo = new Date(Date.now() - 3600e3).toISOString().replace('T', ' ').slice(0, 19);
  return [
    ...keys.map((k) => db.prepare('INSERT INTO auth_fails (key) VALUES (?)').bind(k)),
    db.prepare('DELETE FROM auth_fails WHERE rowid IN (SELECT rowid FROM auth_fails ORDER BY rowid LIMIT 50) AND created_at < ?').bind(hourAgo),
  ];
}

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
