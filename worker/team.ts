// The office team (Round 5): members, invitation links, access per person, hand over charge, former members, and joining
// from a link. Registered by worker/app.ts after the membership guard (`/o/:officeId/*`); the `/auth/invite/*` routes work
// without a session (the link's token decides the office).
//
// Safety rules (design review, section 3):
// - Adding someone never looks an account up by mobile number: it makes an invitation, and the answer is the same for every
//   number. The person opens /join#<token> (32 random bytes, kept only as a hash, single use, 7 days) and makes an account,
//   or logs in and joins. An existing account joins at once only when its verified mobile is the invited one; otherwise
//   the office approves it first. At most 30 invitations per office per day.
// - Nobody changes themselves; the leader is never changed here; others may change only staff and field associates and
//   never give more than they have (mayChange in shared/access.ts: the member before and after the change).
// - Removing or handing over deletes the membership row (as before) and writes a line in member_history; the person's
//   sessions end when they belong to no other office; their open work moves to whoever is chosen (or to the new person
//   when they join, for a handover).
// - Phone numbers and emails of members go only to people who may manage the team. Activity lines name people, never numbers.
import { checkSeat } from './billing';
import type { Hono } from 'hono';
import { needFeature } from './billing';
import { type Env, type Role, type User, ROLES, hashPassword, mobileSalt, newId, randomToken, sha256, timingSafeEqual } from './lib';
import { type C, type Vars, HttpError, bad, body, str, needDo, mayDoC, whoOf, logActivity, istToday, sqlNow, failRows } from './http';
import { ACCESS_PARTS, STAFF_TYPES, canManage, mayChange, levelOf, readAccess, startAccess, storedAccess, type Access, type StaffType, type Who } from '../shared/access';
import { checkOtp, phone10, sendOtp, smsMode, validMobile } from './otp';

type App = Hono<{ Bindings: Env; Variables: Vars }>;
const INVITE_DAYS = 7;
const INVITES_PER_DAY = 30;

/** Accounts made from an invitation get an address that can never receive mail (".invalid" is reserved); never shown. */
export const isPlaceholder = (email: unknown) => /\.invalid$/i.test(String(email ?? '').trim());
export function placeholderEmail() {
  const a = crypto.getRandomValues(new Uint8Array(12));
  return 'u-' + Array.from(a, (x) => 'abcdefghijklmnopqrstuvwxyz234567'[x % 32]).join('') + '@mobile.invalid';
}

const ago = (ms: number) => new Date(Date.now() - ms).toISOString().replace('T', ' ').slice(0, 19);
const later = (ms: number) => new Date(Date.now() + ms).toISOString().replace('T', ' ').slice(0, 19);

// ---------- Log-in by mobile number (/auth/login, and making an account from a link) ----------
// An account logs in by a mobile number when a code confirmed the number (phone_verified) or when it was made from an office
// link to it (users.added_by). While codes cannot be sent nobody proves a number, and anyone can send a link from an office of
// their own, so one number may hold several accounts: each logs in with its own password, and an account nobody proved never
// stops the number's owner making theirs from their office's link. Accounts made from a link use one salt per number
// (mobileSalt), so one hash finds the right one among any number of them; the others (confirmed by a code, so few) are tried
// one by one. Tries count per number: wrong ones always, and every one when the number has several accounts, so an account of
// one's own on the number cannot be used to test another's password. 10 an hour, then the number is held back.
export const PHONE_TRIES = 10;
const ON_PHONE = 'phone = ? AND disabled = 0 AND (phone_verified = 1 OR added_by IS NOT NULL)';
export type PhoneAccount = { id: string; pw_hash: string; pw_salt: string; disabled: number };
export async function phoneAccounts(db: D1Database, phone: string) {
  const salt = await mobileSalt(phone);
  const [count, recent, rest] = await db.batch([
    db.prepare(`SELECT COUNT(*) n, COALESCE(SUM(pw_salt = ?), 0) k, MIN(id) id FROM users WHERE ${ON_PHONE}`).bind(salt, phone),
    db.prepare(`SELECT id, pw_hash, pw_salt, disabled FROM users WHERE ${ON_PHONE} ORDER BY last_login_at DESC LIMIT 5`).bind(phone),
    db.prepare(`SELECT id, pw_hash, pw_salt, disabled FROM users WHERE ${ON_PHONE} AND pw_salt != ? ORDER BY phone_verified DESC, last_login_at DESC LIMIT 5`).bind(phone, salt),
  ]);
  const c = count.results[0] as { n: number; k: number; id: string | null };
  const others = rest.results as PhoneAccount[];
  const only = c.n === 1 ? c.id : null;
  // Wrong tries on the number count together whichever account they were meant for (and on the account when it is the only one).
  const keys = ['n:' + (await sha256('phone:' + phone)), ...(only ? ['a:' + only] : [])];
  const tries = await db.batch(keys.map((k) => db.prepare('SELECT COUNT(*) n FROM auth_fails WHERE key = ? AND created_at > ?').bind(k, ago(3600e3))));
  return {
    count: c.n, keys, shared: c.n > 1,
    held: tries.some((r) => ((r.results[0] as { n: number })?.n ?? 0) >= PHONE_TRIES),
    /** Accounts this phone may have logged in to before (its marks are checked against these). */
    seen: [...(recent.results as PhoneAccount[]), ...others],
    /** The accounts on the number whose password this is. */
    async match(password: string) {
      const out: PhoneAccount[] = [];
      if (c.k || !c.n) {
        const { hash } = await hashPassword(password, salt);
        if (c.k) out.push(...(await db.prepare(`SELECT id, pw_hash, pw_salt, disabled FROM users WHERE ${ON_PHONE} AND pw_salt = ? AND pw_hash = ? LIMIT 5`).bind(phone, salt, hash).all<PhoneAccount>()).results);
      }
      for (const r of others) if (timingSafeEqual((await hashPassword(password, r.pw_salt)).hash, r.pw_hash)) out.push(r);
      return out;
    },
  };
}
const OPEN_ISSUE = "status IN ('new','in_progress','with_department')";
const OPEN_WORK = "COALESCE(status, '') NOT IN ('completed','handed_over','done','cancelled')";

type MemberRow = { user_id: string; role: Role; access: string | null; staff_type: string | null; designation: string | null; area: string | null; active: number; created_at: string; full_name: string; phone: string | null };
const whoOfRow = (r: { role: Role; access: string | null }): Who => { const s = storedAccess(r.access); return { role: r.role, access: s.access, readOnly: s.readOnly }; };

/** Checked input for a new member or a change: the post in words, staff type, role and access. */
function readMemberInput(b: Record<string, unknown>, cur?: { role: Role; staff_type: string | null; access: string | null }) {
  const role = (b.role === undefined && cur ? cur.role : String(b.role ?? '')) as Role;
  if (!ROLES.includes(role) || role === 'leader') throw bad('Choose a role');
  let staffType: StaffType | null = cur ? (cur.staff_type as StaffType | null) : null;
  if (b.staff_type !== undefined) {
    if (b.staff_type === null || b.staff_type === '') staffType = null;
    else if ((STAFF_TYPES as readonly string[]).includes(String(b.staff_type))) staffType = b.staff_type as StaffType;
    else throw bad('Choose a staff type');
  }
  let access: Access | null;
  if (b.access !== undefined) {
    const a = readAccess(b.access);
    if (a === 'bad') throw bad('Unknown access');
    access = a;
  } else if (!cur || role !== cur.role || staffType !== cur.staff_type) access = startAccess(role, staffType);
  else {
    const s = storedAccess(cur.access);
    // Unreadable stored access stays as it is (it keeps failing closed) unless the office sets it again.
    access = s.readOnly ? null : s.access;
    if (s.readOnly) return { role, staffType, access, keepRaw: true as const };
  }
  return { role, staffType, access, keepRaw: false as const };
}
const designationOf = (v: unknown) => str(v, 60);

/** Open work assigned to a person in an office. */
async function openWork(db: D1Database, officeId: string, userId: string) {
  const [i, w, t] = await db.batch([
    db.prepare(`SELECT COUNT(*) n FROM issues WHERE office_id = ? AND assigned_to = ? AND ${OPEN_ISSUE}`).bind(officeId, userId),
    db.prepare(`SELECT COUNT(*) n FROM works WHERE office_id = ? AND assigned_to = ? AND ${OPEN_WORK}`).bind(officeId, userId),
    db.prepare('SELECT COUNT(*) n FROM tasks WHERE office_id = ? AND assigned_to = ? AND done = 0').bind(officeId, userId),
  ]);
  const n = (r: D1Result) => (r.results[0] as { n: number })?.n ?? 0;
  return { issues: n(i), works: n(w), tasks: n(t) };
}
/** Statements that give a person's open work to someone else (or to nobody). Closed work keeps their name. */
function moveWork(db: D1Database, officeId: string, from: string, to: string | null) {
  return [
    db.prepare(`UPDATE issues SET assigned_to = ?, updated_at = datetime('now') WHERE office_id = ? AND assigned_to = ? AND ${OPEN_ISSUE}`).bind(to, officeId, from),
    db.prepare(`UPDATE works SET assigned_to = ?, updated_at = datetime('now') WHERE office_id = ? AND assigned_to = ? AND ${OPEN_WORK}`).bind(to, officeId, from),
    db.prepare("UPDATE tasks SET assigned_to = ?, updated_at = datetime('now') WHERE office_id = ? AND assigned_to = ? AND done = 0").bind(to, officeId, from),
  ];
}
/** Ends a person's sessions when they belong to no other office and are not a platform admin (removal, hand over). */
async function endSessionsIfNoOffice(db: D1Database, userId: string) {
  const other = await db.prepare('SELECT 1 FROM office_members WHERE user_id = ? AND active = 1 LIMIT 1').bind(userId).first();
  const admin = await db.prepare('SELECT is_admin FROM users WHERE id = ?').bind(userId).first<{ is_admin: number }>();
  if (!other && !admin?.is_admin) await db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(userId).run();
}
async function memberRow(db: D1Database, officeId: string, userId: string) {
  return db.prepare(`SELECT m.user_id, m.role, m.access, m.staff_type, m.designation, m.area, m.active, m.created_at, u.full_name, u.phone
    FROM office_members m JOIN users u ON u.id = m.user_id WHERE m.office_id = ? AND m.user_id = ?`).bind(officeId, userId).first<MemberRow>();
}
const officeLog = (db: D1Database, officeId: string, userId: string | null, action: string, recordId: string | null, summary: string) =>
  db.prepare('INSERT INTO activity_log (id, office_id, user_id, action, resource, record_id, summary) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(newId(), officeId, userId, action, 'team', recordId, summary.slice(0, 200));

/** A dated handover or removal day: YYYY-MM-DD from 2000 up to tomorrow (India time); default today. */
function dayOf(v: unknown): string {
  if (v === undefined || v === null || v === '') return istToday();
  const s = String(v);
  const tomorrow = new Date(Date.now() + 5.5 * 3600e3 + 864e5).toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || isNaN(Date.parse(s)) || s < '2000-01-01' || s > tomorrow) throw bad('Choose a valid date');
  return s;
}

type InviteInput = { full_name: string; phone: string; designation: string | null; staff_type: StaffType | null; role: Role; access: Access | null; area: string | null };
/** Makes an invitation. Returns its id and (unless made by the platform admin, which waits for the office) the link's token. */
export async function makeInvite(db: D1Database, officeId: string, by: { userId: string; admin: boolean }, x: InviteInput, handover?: { from_user: string; from_name: string; date: string; note: string | null }) {
  const today = await db.prepare('SELECT COUNT(*) n FROM member_invites WHERE office_id = ? AND created_at > ?').bind(officeId, ago(864e5)).first<{ n: number }>();
  if ((today?.n ?? 0) >= INVITES_PER_DAY) throw new HttpError(429, 'Too many people added today. Please try again tomorrow.', 'invite_limit');
  const id = newId();
  const token = by.admin ? null : randomToken(32);
  const stmts = [];
  // A new link for the same number replaces an older one of this office that was not used (hand overs keep theirs).
  if (!handover) stmts.push(db.prepare("UPDATE member_invites SET cancelled_at = datetime('now') WHERE office_id = ? AND phone = ? AND used_at IS NULL AND cancelled_at IS NULL AND from_user IS NULL").bind(officeId, x.phone));
  stmts.push(db.prepare(`INSERT INTO member_invites (id, office_id, token_hash, phone, full_name, designation, staff_type, role, access, area, from_user, from_name, handover_date, order_note, by_admin, approved_at, created_by, expires_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(id, officeId, token ? await sha256(token) : null, x.phone, x.full_name, x.designation, x.staff_type, x.role,
    x.access ? JSON.stringify(x.access) : null, x.area, handover?.from_user ?? null, handover?.from_name ?? null, handover?.date ?? null, handover?.note ?? null,
    by.admin ? 1 : 0, by.admin ? null : sqlNow(), by.admin ? 'admin:' + by.userId : by.userId, later(INVITE_DAYS * 864e5)));
  await db.batch(stmts);
  return { id, token };
}

/** Checked name, mobile and post of a person being invited (office or admin). */
function readPerson(b: Record<string, unknown>) {
  const full_name = str(b.full_name, 120);
  if (!full_name) throw bad('Enter the name');
  const phone = phone10(b.phone);
  if (!validMobile(phone)) throw bad('Enter a valid 10-digit mobile number');
  return { full_name, phone, designation: designationOf(b.designation), area: str(b.area, 120) };
}

/**
 * Hand over charge: the old person is out at once (row deleted, history line, sessions end when no other office); the post,
 * role, access and area go to an invitation for the new person; their open work moves when the new person joins.
 */
export async function handOver(db: D1Database, officeId: string, old: MemberRow, by: { userId: string; admin: boolean }, b: Record<string, unknown>) {
  const p = readPerson(b);
  if (old.phone && phone10(old.phone) === p.phone) throw bad('This is the mobile number of the person handing over. Enter the new person\'s number.');
  const date = dayOf(b.date);
  const note = str(b.note, 200);
  const s = storedAccess(old.access);
  const inv = await makeInvite(db, officeId, by, {
    full_name: p.full_name, phone: p.phone, designation: old.designation, staff_type: old.staff_type as StaffType | null, role: old.role,
    access: s.readOnly ? null : s.access, area: old.area,
  }, { from_user: old.user_id, from_name: old.full_name, date, note });
  await db.batch([
    db.prepare('DELETE FROM office_members WHERE office_id = ? AND user_id = ?').bind(officeId, old.user_id),
    db.prepare(`INSERT INTO member_history (id, office_id, user_id, full_name, designation, staff_type, role, from_at, to_at, reason, handed_to_name, order_note, by_user)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'handed_over', ?, ?, ?)`).bind(newId(), officeId, old.user_id, old.full_name, old.designation, old.staff_type, old.role, old.created_at, date, p.full_name, note, by.admin ? 'admin:' + by.userId : by.userId),
    officeLog(db, officeId, by.admin ? null : by.userId, 'handover', inv.id, `${by.admin ? 'Neta App support: ' : ''}${old.full_name} → ${p.full_name}${old.designation ? ` (${old.designation})` : ''}`),
  ]);
  await endSessionsIfNoOffice(db, old.user_id);
  return { invite_id: inv.id, token: inv.token, open: await openWork(db, officeId, old.user_id) };
}

/** Remove a member: row deleted, history line, open work to `to` (an active member) or to nobody, sessions end when no other office. */
export async function removeMember(db: D1Database, officeId: string, old: MemberRow, by: { userId: string; admin: boolean }, to: string | null) {
  await db.batch([
    db.prepare('DELETE FROM office_members WHERE office_id = ? AND user_id = ?').bind(officeId, old.user_id),
    db.prepare(`INSERT INTO member_history (id, office_id, user_id, full_name, designation, staff_type, role, from_at, to_at, reason, by_user)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'removed', ?)`).bind(newId(), officeId, old.user_id, old.full_name, old.designation, old.staff_type, old.role, old.created_at, istToday(), by.admin ? 'admin:' + by.userId : by.userId),
    ...moveWork(db, officeId, old.user_id, to),
    officeLog(db, officeId, by.admin ? null : by.userId, 'member_remove', old.user_id, `${by.admin ? 'Neta App support: ' : ''}${old.full_name}${old.designation ? ` (${old.designation})` : ''}`),
  ]);
  await endSessionsIfNoOffice(db, old.user_id);
}
export { memberRow };

/** Open invitations of an office, without their links (a link is shown once, when made; "Send the link again" makes a new one). */
async function openInvites(db: D1Database, officeId: string) {
  const r = await db.prepare(`SELECT id, full_name, phone, designation, staff_type, role, area, access, by_admin, approved_at, from_name, created_at, expires_at
    FROM member_invites WHERE office_id = ? AND used_at IS NULL AND cancelled_at IS NULL ORDER BY created_at DESC LIMIT 100`).bind(officeId).all<Record<string, unknown>>();
  const now = sqlNow();
  return r.results.map((x) => ({ ...x, access: storedAccess(x.access).access, expired: String(x.expires_at) < now ? 1 : 0, waiting_office: x.by_admin && !x.approved_at ? 1 : 0 }));
}

export function registerTeam(app: App, auth: { currentUser: (c: C) => Promise<User | null>; startSession: (c: C, userId: string) => Promise<void>; clientIp: (c: C) => string }) {
  // ---------- Members ----------
  app.get('/o/:officeId/members', async (c) => {
    const officeId = c.get('office').id;
    const manage = mayDoC(c, 'team.manage');
    const me = c.get('user').id;
    if (c.req.query('former') === '1') {
      needDo(c, 'team.manage');
      const r = await c.env.DB.prepare(`SELECT id, user_id, full_name, designation, staff_type, role, from_at, to_at, reason, handed_to_name, order_note FROM member_history
        WHERE office_id = ? ORDER BY to_at DESC, created_at DESC LIMIT 200`).bind(officeId).all();
      return c.json({ items: r.results });
    }
    const r = await c.env.DB.prepare(
      `SELECT m.user_id, u.full_name, u.email, u.phone, u.avatar, u.last_login_at, m.role, m.area, m.active, m.designation, m.staff_type, m.access, m.added_by, m.created_at,
        (SELECT i.full_name FROM member_invites i WHERE i.office_id = m.office_id AND i.user_id = m.user_id ORDER BY i.used_at DESC LIMIT 1) invite_name
       FROM office_members m JOIN users u ON u.id = m.user_id
       WHERE m.office_id = ? ${manage ? '' : 'AND m.active = 1'}
       ORDER BY m.active DESC, CASE m.role WHEN 'leader' THEN 0 WHEN 'pa' THEN 1 WHEN 'staff' THEN 2 WHEN 'associate' THEN 3 ELSE 4 END, u.full_name`,
    ).bind(officeId).all<Record<string, unknown> & MemberRow & { email: string; avatar: string | null; added_by: string | null; invite_name: string | null }>();
    const editor = whoOf(c);
    const items = r.results.map((m) => {
      const who = whoOfRow(m);
      const out: Record<string, unknown> = {
        user_id: m.user_id, full_name: m.full_name, avatar: m.avatar, role: m.role, area: m.area, active: m.active, designation: m.designation, staff_type: m.staff_type,
        added_by_admin: m.added_by?.startsWith('admin:') ? 1 : 0, levels: Object.fromEntries(ACCESS_PARTS.map((p) => [p, levelOf(who, p)])),
      };
      // Contact details, the person's own access and whether this editor may change them: only for people who manage the team.
      if (manage) Object.assign(out, {
        email: isPlaceholder(m.email) ? null : m.email, phone: m.phone, access: who.access, access_bad: who.readOnly ? 1 : 0, since: m.created_at,
        invite_name: m.active ? null : m.invite_name, can_edit: m.user_id !== me && mayChange(editor, who, who) ? 1 : 0,
      });
      return out;
    });
    // Names of former members (closed work keeps their name; open work shows it until the new person joins).
    const former = await c.env.DB.prepare('SELECT user_id, full_name FROM member_history WHERE office_id = ? GROUP BY user_id ORDER BY MAX(to_at) DESC LIMIT 300').bind(officeId).all();
    return c.json({ items, former: former.results.filter((f) => !items.some((m) => m.user_id === (f as { user_id: string }).user_id)) });
  });

  app.get('/o/:officeId/members/:userId/open-work', async (c) => {
    needDo(c, 'team.manage');
    return c.json(await openWork(c.env.DB, c.get('office').id, c.req.param('userId')));
  });

  // Change a member: role, staff type, post in words, area, access; approve a waiting request (active: true).
  app.patch('/o/:officeId/members/:userId', async (c) => {
    needDo(c, 'team.manage');
    const officeId = c.get('office').id;
    const target = c.req.param('userId');
    const b = await body(c);
    const cur = await memberRow(c.env.DB, officeId, target);
    if (!cur) throw new HttpError(404, 'Member not found');
    if (cur.role === 'leader') throw bad('The leader cannot be changed here');
    if (target === c.get('user').id) throw bad('You cannot change your own role or access');
    const editor = whoOf(c);
    const before = whoOfRow(cur);
    if (!mayChange(editor, before, before)) throw new HttpError(403, 'Your role cannot do this', 'no_access');
    const x = readMemberInput(b, cur);
    if (b.active !== undefined && b.active !== true && b.active !== 1) throw bad('To take someone out of the office, use Remove');
    const approving = !cur.active && (b.active === true || b.active === 1);
    // Approving gives the person everything they will have (checked as someone new); a change only what changes.
    const after: Who = x.keepRaw ? { role: x.role, access: null, readOnly: true } : { role: x.role, access: x.access };
    if (!mayChange(editor, approving ? null : before, after)) throw new HttpError(403, 'Your role cannot do this', 'no_access');
    if (!x.keepRaw && x.access && JSON.stringify(x.access) !== (cur.access ?? '')) await needFeature(c, 'team_roles');
    const designation = b.designation === undefined ? cur.designation : designationOf(b.designation);
    const area = b.area === undefined ? cur.area : str(b.area, 120);
    const stmts = [c.env.DB.prepare('UPDATE office_members SET role = ?, staff_type = ?, designation = ?, area = ?, access = ?, active = ? WHERE office_id = ? AND user_id = ?')
      .bind(x.role, x.staffType, designation, area, x.keepRaw ? cur.access : x.access ? JSON.stringify(x.access) : null, approving ? 1 : cur.active, officeId, target)];
    // A person who joined from a hand over link and waited for approval takes over the open work now.
    if (approving) {
      const inv = await c.env.DB.prepare('SELECT from_user FROM member_invites WHERE office_id = ? AND user_id = ? AND from_user IS NOT NULL ORDER BY used_at DESC LIMIT 1').bind(officeId, target).first<{ from_user: string }>();
      if (inv?.from_user) stmts.push(...moveWork(c.env.DB, officeId, inv.from_user, target));
    }
    await c.env.DB.batch(stmts);
    await logActivity(c, approving ? 'member_add' : 'member_update', 'team', target, `${cur.full_name}${designation ? ` (${designation})` : ''}`);
    return c.json({ ok: true });
  });

  // Remove a member (their open work goes to ?to=<member> or to nobody), or decline a waiting request.
  app.delete('/o/:officeId/members/:userId', async (c) => {
    needDo(c, 'team.manage');
    const officeId = c.get('office').id;
    const target = c.req.param('userId');
    if (target === c.get('user').id) throw bad('You cannot remove yourself');
    const cur = await memberRow(c.env.DB, officeId, target);
    if (!cur) throw new HttpError(404, 'Member not found');
    if (cur.role === 'leader') throw bad('The leader cannot be changed here');
    if (!mayChange(whoOf(c), whoOfRow(cur), whoOfRow(cur))) throw new HttpError(403, 'Your role cannot do this', 'no_access');
    if (!cur.active) {
      await c.env.DB.prepare('DELETE FROM office_members WHERE office_id = ? AND user_id = ? AND active = 0').bind(officeId, target).run();
      return c.json({ ok: true });
    }
    needDo(c, 'team.full');
    const to = c.req.query('to') || null;
    if (to) {
      const ok = await c.env.DB.prepare('SELECT 1 FROM office_members WHERE office_id = ? AND user_id = ? AND active = 1').bind(officeId, to).first();
      if (!ok || to === target) throw bad('Choose a member of the team');
    }
    await removeMember(c.env.DB, officeId, cur, { userId: c.get('user').id, admin: false }, to);
    return c.json({ ok: true });
  });

  // Hand over charge to a new person (a government official is transferred): see handOver().
  app.post('/o/:officeId/members/:userId/handover', async (c) => {
    needDo(c, 'team.full');
    const officeId = c.get('office').id;
    const target = c.req.param('userId');
    if (target === c.get('user').id) throw bad('You cannot hand over your own charge here');
    const cur = await memberRow(c.env.DB, officeId, target);
    if (!cur || !cur.active) throw new HttpError(404, 'Member not found');
    if (cur.role === 'leader') throw bad('The leader cannot be changed here');
    if (!canManage(whoOf(c), whoOfRow(cur))) throw new HttpError(403, 'Your role cannot do this', 'no_access');
    return c.json(await handOver(c.env.DB, officeId, cur, { userId: c.get('user').id, admin: false }, await body(c)));
  });

  // ---------- Invitations ----------
  app.get('/o/:officeId/invites', async (c) => {
    needDo(c, 'team.manage');
    return c.json({ items: await openInvites(c.env.DB, c.get('office').id) });
  });

  app.post('/o/:officeId/invites', async (c) => {
    needDo(c, 'team.manage');
    const officeId = c.get('office').id;
    const b = await body(c);
    const p = readPerson(b);
    const x = readMemberInput(b);
    if (!canManage(whoOf(c), { role: x.role, access: x.access })) throw new HttpError(403, 'Your role cannot do this', 'no_access');
    await checkSeat(c.env.DB, officeId); // the plan's team logins
    // The same answer for every number, members of this office included: the Team screen warns about a number already in
    // the team from the list it already has. A link sent to a member anyway only says "already in the team" when opened.
    if (x.access) await needFeature(c, 'team_roles'); // own access per person: shared/features.ts
    const inv = await makeInvite(c.env.DB, officeId, { userId: c.get('user').id, admin: false }, { ...p, staff_type: x.staffType, role: x.role, access: x.access });
    await logActivity(c, 'member_invite', 'team', inv.id, `${p.full_name}${p.designation ? ` (${p.designation})` : ''}`);
    return c.json({ id: inv.id, token: inv.token });
  });

  // A new link for an open invitation (the old link stops working). For people added by Neta App support this is the
  // office's approval.
  app.post('/o/:officeId/invites/:inviteId/link', async (c) => {
    needDo(c, 'team.manage');
    const officeId = c.get('office').id;
    const inv = await c.env.DB.prepare('SELECT id, role, access, full_name, designation, by_admin, approved_at FROM member_invites WHERE id = ? AND office_id = ? AND used_at IS NULL AND cancelled_at IS NULL')
      .bind(c.req.param('inviteId'), officeId).first<{ id: string; role: Role; access: string | null; full_name: string; designation: string | null; by_admin: number; approved_at: string | null }>();
    if (!inv) throw new HttpError(404, 'This invitation is no longer open');
    if (!canManage(whoOf(c), whoOfRow(inv))) throw new HttpError(403, 'Your role cannot do this', 'no_access');
    const token = randomToken(32);
    await c.env.DB.prepare('UPDATE member_invites SET token_hash = ?, expires_at = ?, approved_at = COALESCE(approved_at, ?) WHERE id = ?')
      .bind(await sha256(token), later(INVITE_DAYS * 864e5), sqlNow(), inv.id).run();
    if (inv.by_admin && !inv.approved_at) await logActivity(c, 'member_add', 'team', inv.id, `${inv.full_name}${inv.designation ? ` (${inv.designation})` : ''}`);
    return c.json({ token });
  });

  app.delete('/o/:officeId/invites/:inviteId', async (c) => {
    needDo(c, 'team.manage');
    const officeId = c.get('office').id;
    const inv = await c.env.DB.prepare('SELECT id, role, access, from_user FROM member_invites WHERE id = ? AND office_id = ? AND used_at IS NULL AND cancelled_at IS NULL')
      .bind(c.req.param('inviteId'), officeId).first<{ id: string; role: Role; access: string | null; from_user: string | null }>();
    if (!inv) throw new HttpError(404, 'This invitation is no longer open');
    // Cancelling gives nothing: any staff or field associate invitation (a new link for one still gives it: canManage above).
    if (!mayChange(whoOf(c), whoOfRow(inv), whoOfRow(inv))) throw new HttpError(403, 'Your role cannot do this', 'no_access');
    const stmts = [c.env.DB.prepare("UPDATE member_invites SET cancelled_at = datetime('now') WHERE id = ?").bind(inv.id)];
    // A hand over that will not happen: the former holder's open work is no longer kept for the new person.
    if (inv.from_user) {
      const still = await c.env.DB.prepare('SELECT 1 FROM office_members WHERE office_id = ? AND user_id = ?').bind(officeId, inv.from_user).first();
      if (!still) stmts.push(...moveWork(c.env.DB, officeId, inv.from_user, null));
    }
    await c.env.DB.batch(stmts);
    return c.json({ ok: true });
  });

  // ---------- Joining from a link (no session needed) ----------
  async function openInvite(c: C, token: unknown) {
    const t = String(token ?? '');
    if (!/^[A-Za-z0-9_-]{40,64}$/.test(t)) return null;
    return c.env.DB.prepare(`SELECT i.*, o.name office_name FROM member_invites i JOIN offices o ON o.id = i.office_id WHERE i.token_hash = ?`).bind(await sha256(t))
      .first<{ id: string; office_id: string; office_name: string; phone: string; full_name: string; designation: string | null; staff_type: string | null; role: Role; access: string | null; area: string | null;
        from_user: string | null; created_by: string; expires_at: string; used_at: string | null; cancelled_at: string | null; by_admin: number; approved_at: string | null }>();
  }
  /** Wrong links count like wrong passwords (per device), so links cannot be guessed. */
  async function linkTries(c: C, failed: boolean) {
    const key = 'l:' + (await sha256('ip:' + auth.clientIp(c)));
    if (failed) { await c.env.DB.batch(failRows(c.env.DB, [key])); return; }
    const n = await c.env.DB.prepare('SELECT COUNT(*) n FROM auth_fails WHERE key = ? AND created_at > ?').bind(key, ago(3600e3)).first<{ n: number }>();
    if ((n?.n ?? 0) >= 30) throw new HttpError(429, 'Too many tries. Please try again after an hour.', 'too_many');
  }
  const stateOf = (i: NonNullable<Awaited<ReturnType<typeof openInvite>>>) =>
    i.used_at ? 'used' : i.cancelled_at ? 'cancelled' : i.expires_at < sqlNow() ? 'expired' : i.by_admin && !i.approved_at ? 'cancelled' : 'open';

  app.post('/auth/invite/look', async (c) => {
    const b = await body(c);
    await linkTries(c, false);
    const i = await openInvite(c, b.token);
    if (!i) { await linkTries(c, true); return c.json({ state: 'not_found' }); }
    const user = await auth.currentUser(c);
    const state = stateOf(i);
    if (state !== 'open') return c.json({ state, office_name: i.office_name });
    const member = user ? await c.env.DB.prepare('SELECT active FROM office_members WHERE office_id = ? AND user_id = ?').bind(i.office_id, user.id).first<{ active: number }>() : null;
    return c.json({
      state, office_name: i.office_name, full_name: i.full_name, designation: i.designation, role: i.role, phone_end: i.phone.slice(-4),
      signed_in: !!user, user_name: user?.full_name ?? null, already: member ? (member.active ? 'member' : 'waiting') : null,
      // An existing account joins at once only when its verified mobile is the invited one; otherwise the office approves first.
      same_phone: !!user && !!user.phone_verified && phone10(user.phone) === i.phone,
      code: !!smsMode(c.env, c.req.url),
    });
  });

  // A code to the invited mobile, to confirm it while making the account (only when codes can be sent). Needs the link.
  app.post('/auth/invite/code', async (c) => {
    const b = await body(c);
    await linkTries(c, false);
    const i = await openInvite(c, b.token);
    if (!i || stateOf(i) !== 'open') { if (!i) await linkTries(c, true); throw bad('This link is not valid any more. Ask your office for a new link.'); }
    const r = await sendOtp(c.env, c.req.url, { phone: i.phone, purpose: 'invite', ip: auth.clientIp(c), channel: b.channel, lang: b.lang });
    return c.json({ ...r, to: '******' + i.phone.slice(-4) });
  });

  app.post('/auth/invite/accept', async (c) => {
    const b = await body(c);
    await linkTries(c, false);
    const i = await openInvite(c, b.token);
    if (!i) await linkTries(c, true);
    if (!i || stateOf(i) !== 'open') throw new HttpError(410, 'This link is not valid any more. Ask your office for a new link.', 'invite_closed');
    const db = c.env.DB;
    let user = await auth.currentUser(c);
    let active = 0;
    let newAccount: D1PreparedStatement | null = null;
    if (user) {
      const member = await db.prepare('SELECT active FROM office_members WHERE office_id = ? AND user_id = ?').bind(i.office_id, user.id).first<{ active: number }>();
      if (member?.active) throw bad('Already in the team');
      active = user.phone_verified && phone10(user.phone) === i.phone ? 1 : 0;
    } else {
      // A new account for the invited person: their mobile is the invited one; a password for next time.
      const password = String(b.password ?? '');
      if (password.length < 8) throw bad('Password must be at least 8 characters');
      const full_name = str(b.full_name, 120) ?? i.full_name;
      let verified = 0;
      if (smsMode(c.env, c.req.url)) { await checkOtp(c.env, { otpId: b.otp_id, code: b.code, phone: i.phone, purpose: 'invite', userId: null }); verified = 1; }
      // A number confirmed by a code belongs to that account: the person logs in to it first and joins with it. Accounts made
      // from other links to the number do not stop this one (nobody proved the number, see phoneAccounts); only the same
      // person typing that account's password is sent to log in to it, so they do not get a second account. That check is a
      // try on the number (as a log-in) and is left out while the number is held back. Only someone with the link learns
      // this, and with codes on only after the code sent to that mobile.
      let same = !!(await db.prepare('SELECT 1 FROM users WHERE phone = ? AND disabled = 0 AND phone_verified = 1 LIMIT 1').bind(i.phone).first());
      if (!same) {
        const p = await phoneAccounts(db, i.phone);
        if (p.count && !p.held) { await db.batch(failRows(db, p.keys)); same = (await p.match(password)).length > 0; }
      }
      if (same) throw new HttpError(409, 'This mobile number already has an account. Please log in to it first, then open this link again.', 'login_first');
      const { hash, salt } = await hashPassword(password, await mobileSalt(i.phone));
      const id = newId();
      newAccount = db.prepare("INSERT INTO users (id, email, full_name, phone, phone_verified, pw_hash, pw_salt, last_login_at, added_by) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), ?)")
        .bind(id, placeholderEmail(), full_name, i.phone, verified, hash, salt, i.created_by);
      user = { id, email: '', full_name, phone: i.phone, lang: 'en', phone_verified: verified };
      // The link went from the office to this number and opens one account only: the new account joins at once.
      active = 1;
    }
    // Single use: the link is claimed before anything is made, so only one request goes on; a second tap or a retry makes
    // no account, no session and no membership.
    const used = await db.prepare("UPDATE member_invites SET used_at = datetime('now'), user_id = ? WHERE id = ? AND used_at IS NULL AND cancelled_at IS NULL").bind(user.id, i.id).run();
    if (!used.meta.changes) throw new HttpError(410, 'This link is not valid any more. Ask your office for a new link.', 'invite_closed');
    const stmts = [
      ...(newAccount ? [newAccount] : []),
      db.prepare('DELETE FROM office_members WHERE office_id = ? AND user_id = ? AND active = 0').bind(i.office_id, user.id),
      db.prepare('INSERT INTO office_members (office_id, user_id, role, area, active, designation, staff_type, access, added_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(i.office_id, user.id, i.role, i.area, active, i.designation, i.staff_type, i.access, i.created_by),
      officeLog(db, i.office_id, user.id, active ? 'member_join' : 'member_request', i.id, `${user.full_name}${i.designation ? ` (${i.designation})` : ''}`),
    ];
    if (active && i.from_user) stmts.push(...moveWork(db, i.office_id, i.from_user, user.id));
    // The account, the membership and the activity line are made together (one batch); if that fails, the link opens again.
    try { await db.batch(stmts); } catch (e) {
      await db.prepare('UPDATE member_invites SET used_at = NULL, user_id = NULL WHERE id = ? AND user_id = ?').bind(i.id, user.id).run();
      throw e;
    }
    if (newAccount) await auth.startSession(c, user.id);
    return c.json({ office_id: i.office_id, office_name: i.office_name, active });
  });
}

/** The person as the access shim sees them, from an office_members row (for the admin routes). */
export { whoOfRow };
export type { MemberRow };
