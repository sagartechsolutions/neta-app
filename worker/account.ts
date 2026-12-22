// Deleting your own account (Settings > My profile, and the public page /delete-account), as Google Play asks of every app
// where people make an account.
//   GET    /me/delete-check   what goes with the account: offices that would close because no other active leader is in them
//   POST   /me/delete             needs a fresh "it is you" check, and the word DELETE; { confirm: 'DELETE', offices: [ids closing] }
// The person's row stays as an empty shell without name, number, email or password, because offices and their history point to
// it. An office without another active leader is deleted with everything in it, its files too. Payment receipts stay (tax law),
// without the person.
import type { Hono } from 'hono';
import type { Env } from './lib';
import { hashPassword, newId, randomToken } from './lib';
import { type C, type Vars, HttpError, bad, body, needStepup, sqlNow } from './http';
import { placeholderEmail } from './team';
import { DEMO_OFFICE_ID } from './demo/seed';

type App = Hono<{ Bindings: Env; Variables: Vars }>;
export type Closing = { id: string; name: string; others: number };

/** Offices where this person is an active leader and nobody else is: they close with the account. */
async function closing(db: D1Database, userId: string): Promise<Closing[]> {
  const r = await db.prepare(`SELECT o.id, o.name, (SELECT COUNT(*) FROM office_members x WHERE x.office_id = o.id AND x.user_id <> ?1 AND x.active = 1) others
    FROM office_members m JOIN offices o ON o.id = m.office_id
    WHERE m.user_id = ?1 AND m.role = 'leader' AND m.active = 1
      AND NOT EXISTS (SELECT 1 FROM office_members l WHERE l.office_id = o.id AND l.role = 'leader' AND l.active = 1 AND l.user_id <> ?1)
    ORDER BY o.created_at`).bind(userId).all<Closing>();
  return r.results;
}

/** Tables with an office_id that the database does not clear by itself when the office goes. */
const LOOSE = ['ai_requests', 'ai_reports', 'public_submissions', 'counters', 'activity_log', 'letter_revisions', 'idempotency', 'finder_misses', 'ai_office_limits'];

async function refuse(c: C) {
  const u = c.get('user');
  if (u.is_admin) throw new HttpError(403, 'A platform admin account cannot be deleted here.');
  const demo = await c.env.DB.prepare('SELECT 1 FROM office_members WHERE office_id = ? AND user_id = ?').bind(DEMO_OFFICE_ID, u.id).first();
  if (demo) throw new HttpError(403, 'A demo account cannot be deleted.');
}

async function deleteFiles(env: Env, officeId: string) {
  if (!env.DOCS) return;
  let cursor: string | undefined;
  do {
    const page = await env.DOCS.list({ prefix: officeId + '/', cursor });
    if (page.objects.length) await env.DOCS.delete(page.objects.map((o) => o.key));
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
}

export function registerAccount(app: App, signedOut: (c: C) => void) {
  app.get('/me/delete-check', async (c) => {
    await refuse(c);
    return c.json({ offices: await closing(c.env.DB, c.get('user').id) });
  });

  app.post('/me/delete', async (c) => {
    const b = await body(c);
    const db = c.env.DB, u = c.get('user');
    await refuse(c);
    if (b.confirm !== 'DELETE') throw bad('Type DELETE to confirm');
    needStepup(c);
    const going = await closing(db, u.id);
    // Only what the person was shown may go: if a leader left an office meanwhile, they see the new list first.
    const agreed = new Set(Array.isArray(b.offices) ? b.offices.map(String) : []);
    if (going.some((o) => !agreed.has(o.id))) throw new HttpError(409, 'Your offices have changed. Please look at the list again.', 'offices_changed');

    // Files first: if that fails nothing else is gone yet, and the person can try again.
    for (const o of going) await deleteFiles(c.env, o.id);
    const { hash, salt } = await hashPassword(randomToken());
    const day = sqlNow().slice(0, 10);
    await db.batch([
      ...going.flatMap((o) => [
        ...LOOSE.map((t) => db.prepare(`DELETE FROM ${t} WHERE office_id = ?`).bind(o.id)),
        db.prepare('DELETE FROM offices WHERE id = ?').bind(o.id),
      ]),
      // Offices that go on keep their register of former members, without this person's name.
      db.prepare(`INSERT INTO member_history (id, office_id, user_id, full_name, designation, staff_type, role, from_at, to_at, reason, by_user)
        SELECT ? || office_id, office_id, user_id, 'Deleted account', designation, staff_type, role, created_at, ?, 'removed', user_id FROM office_members WHERE user_id = ?`).bind(newId(), day, u.id),
      db.prepare("UPDATE member_history SET full_name = 'Deleted account' WHERE user_id = ?").bind(u.id),
      db.prepare('DELETE FROM office_members WHERE user_id = ?').bind(u.id),
      db.prepare('DELETE FROM member_invites WHERE user_id = ? OR (phone = ? AND used_at IS NULL)').bind(u.id, u.phone ?? ''),
      db.prepare('DELETE FROM tijori_entries WHERE user_id = ?').bind(u.id),
      db.prepare('DELETE FROM tijori_vaults WHERE user_id = ?').bind(u.id),
      db.prepare('DELETE FROM otp_codes WHERE user_id = ? OR (phone = ? AND created_at < datetime(\'now\', \'-1 day\'))').bind(u.id, u.phone ?? ''),
      db.prepare('DELETE FROM admin_claims WHERE user_id = ?').bind(u.id),
      db.prepare('DELETE FROM idempotency WHERE user_id = ?').bind(u.id),
      db.prepare('UPDATE ai_requests SET user_id = NULL WHERE user_id = ?').bind(u.id),
      db.prepare('UPDATE ai_reports SET user_id = NULL WHERE user_id = ?').bind(u.id),
      db.prepare('UPDATE billing_payments SET user_id = NULL WHERE user_id = ?').bind(u.id),
      db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id),
      db.prepare(`UPDATE users SET email = ?, full_name = 'Deleted account', phone = NULL, phone_verified = 0, avatar = NULL, prefs = NULL, added_by = NULL,
        last_login_at = NULL, pw_hash = ?, pw_salt = ?, disabled = 1 WHERE id = ?`).bind(placeholderEmail(), hash, salt, u.id),
    ]);
    signedOut(c);
    return c.json({ ok: true });
  });
}
