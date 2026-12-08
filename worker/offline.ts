// Safe re-sending of entries made offline (owned by the offline feature).
// The app sends an "Idempotency-Key" header with entries it may have to send again. If the same key arrives again
// (the first reply was lost on a weak network), the saved reply is returned instead of creating a second record.
// Only successful writes are remembered (14 days). A refused write is forgotten, so a corrected retry can go through.
import type { Next } from 'hono';
import type { C } from './http';
import { HttpError } from './http';

const KEEP_DAYS = 14;
const MAX_SAVED = 64 * 1024;      // a stored reply larger than this is not kept (record replies are tiny)
const STALE_MS = 2 * 60 * 1000;   // a request still "in progress" after this long has died; let a retry run

const sqlTime = (ms: number) => new Date(ms).toISOString().replace('T', ' ').slice(0, 19);

export async function idempotency(c: C, next: Next) {
  const raw = c.req.header('idempotency-key');
  const m = c.req.method;
  if (!raw || m === 'GET' || m === 'HEAD' || m === 'OPTIONS') return next();
  if (!/^[\w-]{8,80}$/.test(raw)) throw new HttpError(400, 'Invalid Idempotency-Key');
  const db = c.env.DB;
  const officeId = c.get('office').id, userId = c.get('user').id;
  // An entry made on this phone by someone else (another window signed in a different person since): never save it
  // under this person's name. The app keeps it and tries again when its maker is signed in.
  const maker = c.req.header('x-neta-user');
  if (maker && maker !== userId) throw new HttpError(409, 'This entry was made by someone else on this phone.', 'other_user');
  // One key space per person and office, so two people (or offices) can never see each other's replies.
  const key = `${officeId}:${userId}:${raw}`;

  // Claim the key. status 0 = being handled right now.
  const claimed = await db.prepare('INSERT OR IGNORE INTO idempotency (key, office_id, user_id, status, response) VALUES (?, ?, ?, 0, NULL)')
    .bind(key, officeId, userId).run();
  if (!claimed.meta.changes) {
    const row = await db.prepare('SELECT status, response, created_at FROM idempotency WHERE key = ? AND office_id = ? AND user_id = ?')
      .bind(key, officeId, userId).first<{ status: number; response: string | null; created_at: string }>();
    if (row && row.status > 0) {
      return new Response(row.response ?? '{}', { status: row.status, headers: { 'Content-Type': 'application/json; charset=UTF-8', 'Idempotent-Replay': 'true' } });
    }
    if (row && row.created_at > sqlTime(Date.now() - STALE_MS)) {
      throw new HttpError(409, 'This entry is still being saved. Please try again in a minute.', 'in_progress');
    }
    // The earlier attempt never finished: take the key over and run the request now (only one retry can take it over).
    const took = await db.prepare("UPDATE idempotency SET created_at = datetime('now') WHERE key = ? AND office_id = ? AND user_id = ? AND status = 0 AND created_at = ?")
      .bind(key, officeId, userId, row?.created_at ?? '').run();
    if (!took.meta.changes) throw new HttpError(409, 'This entry is still being saved. Please try again in a minute.', 'in_progress');
  }

  let stored = false;
  try {
    await next();
    const res = c.res;
    if (res.status >= 200 && res.status < 300 && (res.headers.get('content-type') ?? '').includes('application/json')) {
      const text = await res.clone().text();
      if (text.length <= MAX_SAVED) {
        await db.prepare('UPDATE idempotency SET status = ?, response = ? WHERE key = ? AND office_id = ? AND user_id = ?')
          .bind(res.status, text, key, officeId, userId).run();
        stored = true;
      }
    }
  } finally {
    // Refused or failed: forget the key so the person can fix the entry and send it again.
    if (!stored) await db.prepare('DELETE FROM idempotency WHERE key = ? AND office_id = ? AND user_id = ?').bind(key, officeId, userId).run().catch(() => {});
  }

  // Now and then, clear out this office's old keys.
  if (Math.random() < 0.02) {
    await db.prepare('DELETE FROM idempotency WHERE office_id = ? AND created_at < ?').bind(officeId, sqlTime(Date.now() - KEEP_DAYS * 864e5)).run().catch(() => {});
  }
}
