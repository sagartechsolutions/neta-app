// Platform admin (the team that runs the app). Separate from any office: admins see accounts and usage,
// verify offices, pause accounts and post announcements. They cannot read an office's records.
import type { Hono } from 'hono';
import { type Env, type Role, ROLES, hashPassword, mobileSalt, timingSafeEqual, newId, randomToken } from './lib';
import { type Vars, HttpError, bad, body, str } from './http';
import { handOver, isPlaceholder, makeInvite, memberRow, removeMember } from './team';
import { STAFF_TYPES, startAccess, type StaffType } from '../shared/access';
import { phone10, validMobile } from './otp';
import { seedDemo, DEMO_OFFICE_ID } from './demo/seed';
import Anthropic from '@anthropic-ai/sdk';
import { AI_MODELS, aiConfig, cleanSettings, getSetting, keyHint, monthStartUtc, putSetting, sealKey, forgetAiConfig, type AiSettings } from './aiConfig';

export function isAdminEmail(env: Env, email: string | null | undefined) {
  if (!email || isPlaceholder(email)) return false;
  return (env.ADMIN_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean).includes(email.toLowerCase());
}
/** Rows of people in admin lists: an invitation-made account's placeholder address is never shown. */
const hideEmail = <T extends Record<string, unknown>>(rows: T[], key = 'email') => rows.map((r) => (isPlaceholder(r[key]) ? { ...r, [key]: null } : r));

const PLANS = ['pilot', 'trial', 'basic', 'standard', 'premium', 'custom'];
const VERIFY = ['pending', 'verified', 'rejected'];

export function registerAdmin(app: Hono<{ Bindings: Env; Variables: Vars }>) {
  // One-time claim: the email must be on the admin list AND the setup key must match.
  app.post('/admin/claim', async (c) => {
    const u = c.get('user');
    if (!isAdminEmail(c.env, u.email)) throw new HttpError(403, 'This account is not on the admin list');
    // Ignore spaces, line breaks and quotes copied around the key, on both sides.
    const norm = (v: unknown) => String(v ?? '').trim().replace(/^["'`]+|["'`]+$/g, '').trim();
    const expected = norm(c.env.ADMIN_SETUP_KEY);
    if (!expected) throw new HttpError(503, 'The admin setup key is not active on the live site yet. After adding ADMIN_SETUP_KEY in Cloudflare, the site must be deployed again.');
    const since = new Date(Date.now() - 3600e3).toISOString().replace('T', ' ').slice(0, 19);
    const tries = await c.env.DB.prepare('SELECT COUNT(*) n FROM admin_claims WHERE user_id = ? AND created_at > ?').bind(u.id, since).first<{ n: number }>();
    if ((tries?.n ?? 0) >= 5) throw new HttpError(429, 'Too many wrong attempts. Try again in an hour.');
    const b = await body(c);
    const key = norm(b.key);
    if (!timingSafeEqual(key, expected)) {
      await c.env.DB.prepare('INSERT INTO admin_claims (id, user_id) VALUES (?, ?)').bind(newId(), u.id).run();
      throw new HttpError(403, `The setup key does not match (${4 - (tries?.n ?? 0)} tries left this hour). Check capital letters and spaces.`);
    }
    await c.env.DB.prepare('UPDATE users SET is_admin = 1 WHERE id = ?').bind(u.id).run();
    return c.json({ ok: true });
  });

  app.use('/admin/*', async (c, next) => {
    if (c.req.path === '/api/admin/claim') return next();
    if (!c.get('user')?.is_admin) throw new HttpError(403, 'Admins only');
    await next();
  });

  const log = (c: { env: Env; get: (k: 'user') => { id: string } }, action: string, recordId: string, summary: string) =>
    c.env.DB.prepare('INSERT INTO activity_log (id, office_id, user_id, action, resource, record_id, summary) VALUES (?, NULL, ?, ?, ?, ?, ?)')
      .bind(newId(), c.get('user').id, 'admin:' + action, 'admin', recordId, summary.slice(0, 200)).run();

  // The demo office (worker/demo/seed.ts): put it back as shipped, with dates moved to today. Wipes visitors' changes.
  app.post('/admin/demo/reset', async (c) => {
    const r = await seedDemo(c.env.DB);
    await log(c, 'demo_reset', DEMO_OFFICE_ID, `Demo office reset (${r.rows} rows)`);
    return c.json({ ok: true, ...r });
  });

  app.get('/admin/overview', async (c) => {
    const d7 = new Date(Date.now() - 7 * 864e5).toISOString().replace('T', ' ').slice(0, 19);
    const d30 = new Date(Date.now() - 30 * 864e5).toISOString().replace('T', ' ').slice(0, 19);
    const d1 = new Date(Date.now() - 864e5).toISOString().replace('T', ' ').slice(0, 19);
    const one = (sql: string, ...p: unknown[]) => c.env.DB.prepare(sql).bind(...p);
    const r = await c.env.DB.batch([
      one('SELECT COUNT(*) n FROM offices'),
      one("SELECT verification_status k, COUNT(*) n FROM offices GROUP BY verification_status"),
      one('SELECT COUNT(*) n FROM offices WHERE suspended = 1'),
      one('SELECT COUNT(*) n FROM users'),
      one('SELECT COUNT(*) n FROM users WHERE last_login_at > ?', d7),
      one('SELECT COUNT(*) n FROM users WHERE created_at > ?', d7),
      one('SELECT COUNT(*) n FROM users WHERE created_at > ?', d30),
      one('SELECT COUNT(*) n FROM issues'),
      one('SELECT COUNT(*) n FROM letters'),
      one('SELECT COUNT(*) n FROM ai_requests WHERE created_at > ?', d1),
      one('SELECT COUNT(*) n FROM ai_requests WHERE created_at > ?', d30),
      one('SELECT COUNT(*) n, COALESCE(SUM(size), 0) bytes FROM attachments'),
      one('SELECT level k, COUNT(*) n FROM offices GROUP BY level ORDER BY n DESC'),
      one('SELECT plan k, COUNT(*) n FROM offices GROUP BY plan ORDER BY n DESC'),
      one(`SELECT o.id, o.name, o.leader_name, o.level, o.state, o.district, o.verification_status, o.created_at FROM offices o ORDER BY o.created_at DESC LIMIT 8`),
      one("SELECT substr(created_at, 1, 10) d, COUNT(*) n FROM users WHERE created_at > ? GROUP BY d ORDER BY d", d30),
    ]);
    const n = (i: number) => (r[i].results[0] as { n: number })?.n ?? 0;
    return c.json({
      offices: n(0), byVerification: r[1].results, suspended: n(2), users: n(3), activeUsers7d: n(4), signups7d: n(5), signups30d: n(6),
      issues: n(7), letters: n(8), ai24h: n(9), ai30d: n(10), files: r[11].results[0], byLevel: r[12].results, byPlan: r[13].results,
      recentOffices: r[14].results, signupsByDay: r[15].results,
    });
  });

  app.get('/admin/offices', async (c) => {
    const where: string[] = ['1=1'];
    const p: unknown[] = [];
    const q = c.req.query('q')?.trim();
    if (q) { where.push('(o.name LIKE ? OR o.leader_name LIKE ? OR o.district LIKE ? OR o.constituency LIKE ? OR u.email LIKE ?)'); p.push(...Array(5).fill(`%${q}%`)); }
    for (const k of ['verification_status', 'plan', 'level', 'state']) {
      const v = c.req.query(k);
      if (v) { where.push(`o.${k} = ?`); p.push(v); }
    }
    if (c.req.query('suspended') === '1') where.push('o.suspended = 1');
    const r = await c.env.DB.prepare(
      `SELECT o.id, o.name, o.leader_name, o.level, o.state, o.district, o.constituency, o.party, o.phone, o.verification_status, o.plan, o.plan_until,
              o.suspended, o.created_at, u.email owner_email, u.full_name owner_name,
              (SELECT COUNT(*) FROM office_members m WHERE m.office_id = o.id AND m.active = 1) members,
              (SELECT COUNT(*) FROM issues i WHERE i.office_id = o.id) issues,
              (SELECT MAX(created_at) FROM activity_log a WHERE a.office_id = o.id) last_activity
       FROM offices o LEFT JOIN users u ON u.id = o.created_by WHERE ${where.join(' AND ')} ORDER BY o.created_at DESC LIMIT 500`,
    ).bind(...p).all();
    return c.json({ items: r.results });
  });

  app.get('/admin/offices/:id', async (c) => {
    const id = c.req.param('id');
    const o = await c.env.DB.prepare('SELECT * FROM offices WHERE id = ?').bind(id).first();
    if (!o) throw new HttpError(404, 'Office not found');
    const [members, counts, activity, ai] = await c.env.DB.batch([
      c.env.DB.prepare(`SELECT u.id, u.full_name, u.email, u.phone, u.last_login_at, u.disabled, m.role, m.active, m.designation, m.staff_type, m.added_by FROM office_members m JOIN users u ON u.id = m.user_id
        WHERE m.office_id = ? ORDER BY m.active DESC, CASE m.role WHEN 'leader' THEN 0 WHEN 'pa' THEN 1 WHEN 'staff' THEN 2 WHEN 'associate' THEN 3 ELSE 4 END, u.full_name`).bind(id),
      c.env.DB.prepare(`SELECT
        (SELECT COUNT(*) FROM issues WHERE office_id = ?1) issues,
        (SELECT COUNT(*) FROM citizens WHERE office_id = ?1) citizens,
        (SELECT COUNT(*) FROM letters WHERE office_id = ?1) letters,
        (SELECT COUNT(*) FROM documents WHERE office_id = ?1) documents,
        (SELECT COUNT(*) FROM visitors WHERE office_id = ?1) visitors,
        (SELECT COUNT(*) FROM works WHERE office_id = ?1) works,
        (SELECT COUNT(*) FROM attachments WHERE office_id = ?1) files,
        (SELECT COALESCE(SUM(size),0) FROM attachments WHERE office_id = ?1) bytes`).bind(id),
      c.env.DB.prepare('SELECT a.action, a.resource, a.created_at, u.full_name FROM activity_log a LEFT JOIN users u ON u.id = a.user_id WHERE a.office_id = ? ORDER BY a.created_at DESC LIMIT 25').bind(id),
      c.env.DB.prepare("SELECT substr(created_at,1,10) d, COUNT(*) n FROM ai_requests WHERE office_id = ? GROUP BY d ORDER BY d DESC LIMIT 30").bind(id),
    ]);
    // Invitations of this office: names, post and state only (never the links or the access chosen by the office).
    const invites = await c.env.DB.prepare(`SELECT id, full_name, designation, staff_type, role, by_admin, approved_at, from_name, created_at, expires_at FROM member_invites
      WHERE office_id = ? AND used_at IS NULL AND cancelled_at IS NULL ORDER BY created_at DESC LIMIT 50`).bind(id).all();
    // Admins see activity types only, never the content of an office's records.
    return c.json({ office: o, members: hideEmail(members.results as Record<string, unknown>[]), invites: invites.results, counts: counts.results[0], activity: activity.results, ai: ai.results });
  });

  app.patch('/admin/offices/:id', async (c) => {
    const b = await body(c);
    const id = c.req.param('id');
    const sets: string[] = [];
    const p: unknown[] = [];
    if (b.verification_status !== undefined) { if (!VERIFY.includes(String(b.verification_status))) throw bad('Invalid status'); sets.push('verification_status = ?'); p.push(b.verification_status); }
    if (b.plan !== undefined) { if (!PLANS.includes(String(b.plan))) throw bad('Invalid plan'); sets.push('plan = ?'); p.push(b.plan); }
    if (b.plan_until !== undefined) { sets.push('plan_until = ?'); p.push(str(b.plan_until, 10)); }
    if (b.suspended !== undefined) { sets.push('suspended = ?'); p.push(b.suspended ? 1 : 0); }
    if (b.admin_notes !== undefined) { sets.push('admin_notes = ?'); p.push(str(b.admin_notes, 4000)); }
    if (!sets.length) return c.json({ ok: true });
    const r = await c.env.DB.prepare(`UPDATE offices SET ${sets.join(', ')} WHERE id = ?`).bind(...p, id).run();
    if (!r.meta.changes) throw new HttpError(404, 'Office not found');
    await log(c, 'office', id, JSON.stringify(b));
    return c.json({ ok: true });
  });

  // Delete one letter of an office, on the office's written request. Found by its outward number, so the admin
  // never browses letters. The register line stays (marked cancelled) and the office sees the deletion in its activity log.
  app.post('/admin/offices/:id/delete-letter', async (c) => {
    const b = await body(c);
    const ref = str(b.ref_no, 80), reason = str(b.reason, 500);
    if (!ref || !reason) throw bad('Enter the outward number and the reason');
    const officeId = c.req.param('id');
    const l = await c.env.DB.prepare('SELECT id, document_id FROM letters WHERE office_id = ? AND ref_no = ?').bind(officeId, ref).first<{ id: string; document_id: string | null }>();
    if (!l) throw new HttpError(404, 'No letter with this number in this office');
    const note = `Letter No. ${ref} deleted by platform admin: ${reason}`;
    const stmts = [
      c.env.DB.prepare('DELETE FROM letters WHERE id = ? AND office_id = ?').bind(l.id, officeId),
      c.env.DB.prepare('DELETE FROM letter_revisions WHERE letter_id = ? AND office_id = ?').bind(l.id, officeId),
      c.env.DB.prepare('INSERT INTO activity_log (id, office_id, user_id, action, resource, record_id, summary) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(newId(), officeId, c.get('user').id, 'admin_delete', 'letters', l.id, note.slice(0, 200)),
    ];
    if (l.document_id) stmts.push(c.env.DB.prepare("UPDATE documents SET status = 'cancelled', cancel_reason = ?, updated_at = datetime('now') WHERE id = ? AND office_id = ?").bind(note.slice(0, 500), l.document_id, officeId));
    await c.env.DB.batch(stmts);
    await log(c, 'delete_letter', officeId, note);
    return c.json({ ok: true });
  });

  app.get('/admin/users', async (c) => {
    const q = c.req.query('q')?.trim();
    const r = await c.env.DB.prepare(
      `SELECT u.id, u.full_name, u.email, u.phone, u.is_admin, u.disabled, u.created_at, u.last_login_at,
              (SELECT COUNT(*) FROM office_members m WHERE m.user_id = u.id) offices,
              (SELECT GROUP_CONCAT(o.name, ', ') FROM office_members m JOIN offices o ON o.id = m.office_id WHERE m.user_id = u.id) office_names
       FROM users u ${q ? 'WHERE u.full_name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?' : ''} ORDER BY u.created_at DESC LIMIT 500`,
    ).bind(...(q ? [`%${q}%`, `%${q}%`, `%${q}%`] : [])).all();
    return c.json({ items: hideEmail(r.results as Record<string, unknown>[]) });
  });

  app.patch('/admin/users/:id', async (c) => {
    const b = await body(c);
    const id = c.req.param('id');
    if (id === c.get('user').id && (b.disabled || b.is_admin === false || b.is_admin === 0)) throw bad('You cannot disable or demote yourself');
    const sets: string[] = [];
    const p: unknown[] = [];
    if (b.disabled !== undefined) { sets.push('disabled = ?'); p.push(b.disabled ? 1 : 0); }
    if (b.is_admin !== undefined) { sets.push('is_admin = ?'); p.push(b.is_admin ? 1 : 0); }
    if (!sets.length) return c.json({ ok: true });
    await c.env.DB.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).bind(...p, id).run();
    if (b.disabled) await c.env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id).run();
    await log(c, 'user', id, JSON.stringify(b));
    return c.json({ ok: true });
  });

  // Sets a one-time temporary password, signs the user out everywhere, and shows it to the admin once.
  app.post('/admin/users/:id/reset-password', async (c) => {
    const id = c.req.param('id');
    const temp = randomToken(6).replace(/[-_]/g, 'x').slice(0, 8) + '-' + Math.floor(100 + Math.random() * 900);
    // An account made from an office link keeps its number's salt (mobile log-in, phoneAccounts in team.ts).
    const row = await c.env.DB.prepare('SELECT phone, added_by FROM users WHERE id = ?').bind(id).first<{ phone: string | null; added_by: string | null }>();
    const { hash, salt } = await hashPassword(temp, row?.added_by && row.phone ? await mobileSalt(row.phone) : undefined);
    const r = await c.env.DB.prepare('UPDATE users SET pw_hash = ?, pw_salt = ? WHERE id = ?').bind(hash, salt, id).run();
    if (!r.meta.changes) throw new HttpError(404, 'User not found');
    await c.env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id).run();
    await log(c, 'reset_password', id, 'Temporary password issued');
    return c.json({ temp_password: temp });
  });

  // ---------- Team of an office (Neta App support) ----------
  // People added here wait until the office's leader or PA approves them and sends the link; the admin never sees a link,
  // a code or anyone's access. Removing and handing over lock the person out at once and are written in the office's
  // activity log (shown on its Team page).
  const officeOf = async (c: { env: Env; req: { param: (k: string) => string } }) => {
    const o = await c.env.DB.prepare('SELECT id FROM offices WHERE id = ?').bind(c.req.param('id')).first<{ id: string }>();
    if (!o) throw new HttpError(404, 'Office not found');
    return o.id;
  };
  app.post('/admin/offices/:id/invites', async (c) => {
    const officeId = await officeOf(c);
    const b = await body(c);
    const full_name = str(b.full_name, 120);
    const phone = phone10(b.phone);
    if (!full_name) throw bad('Enter the name');
    if (!validMobile(phone)) throw bad('Enter a valid 10-digit mobile number');
    const role = String(b.role ?? '') as Role;
    if (!ROLES.includes(role) || role === 'leader') throw bad('Choose a role');
    const staffType = b.staff_type ? String(b.staff_type) : null;
    if (staffType && !(STAFF_TYPES as readonly string[]).includes(staffType)) throw bad('Choose a staff type');
    const inv = await makeInvite(c.env.DB, officeId, { userId: c.get('user').id, admin: true }, {
      full_name, phone, designation: str(b.designation, 60), staff_type: staffType as StaffType | null, role, access: startAccess(role, staffType as StaffType | null), area: null,
    });
    await c.env.DB.prepare('INSERT INTO activity_log (id, office_id, user_id, action, resource, record_id, summary) VALUES (?, ?, NULL, ?, ?, ?, ?)')
      .bind(newId(), officeId, 'member_invite', 'team', inv.id, `Neta App support: ${full_name}${b.designation ? ` (${str(b.designation, 60)})` : ''}`.slice(0, 200)).run();
    await log(c, 'team_add', officeId, `Added ${full_name} (waits for the office)`);
    return c.json({ id: inv.id });
  });
  const activeMember = async (db: D1Database, officeId: string, userId: string) => {
    const m = await memberRow(db, officeId, userId);
    if (!m || !m.active) throw new HttpError(404, 'Member not found');
    if (m.role === 'leader') throw bad('The leader cannot be changed here');
    return m;
  };
  app.post('/admin/offices/:id/members/:uid/handover', async (c) => {
    const officeId = await officeOf(c);
    const m = await activeMember(c.env.DB, officeId, c.req.param('uid'));
    const r = await handOver(c.env.DB, officeId, m, { userId: c.get('user').id, admin: true }, await body(c));
    await log(c, 'team_handover', officeId, `Handed over ${m.full_name}`);
    return c.json({ ok: true, open: r.open });
  });
  app.delete('/admin/offices/:id/members/:uid', async (c) => {
    const officeId = await officeOf(c);
    const m = await activeMember(c.env.DB, officeId, c.req.param('uid'));
    await removeMember(c.env.DB, officeId, m, { userId: c.get('user').id, admin: true }, null);
    await log(c, 'team_remove', officeId, `Removed ${m.full_name}`);
    return c.json({ ok: true });
  });

  app.get('/admin/announcements', async (c) => {
    const r = await c.env.DB.prepare('SELECT * FROM announcements ORDER BY created_at DESC LIMIT 100').all();
    return c.json({ items: r.results });
  });
  app.post('/admin/announcements', async (c) => {
    const b = await body(c);
    const title = str(b.title, 200);
    if (!title) throw bad('Title is required');
    const tone = ['info', 'success', 'warning'].includes(String(b.tone)) ? String(b.tone) : 'info';
    const id = newId();
    await c.env.DB.prepare('INSERT INTO announcements (id, title, body, tone, active, created_by) VALUES (?, ?, ?, ?, 1, ?)').bind(id, title, str(b.body, 4000), tone, c.get('user').id).run();
    return c.json({ id });
  });
  app.patch('/admin/announcements/:id', async (c) => {
    const b = await body(c);
    await c.env.DB.prepare('UPDATE announcements SET active = ? WHERE id = ?').bind(b.active ? 1 : 0, c.req.param('id')).run();
    return c.json({ ok: true });
  });
  app.delete('/admin/announcements/:id', async (c) => {
    await c.env.DB.prepare('DELETE FROM announcements WHERE id = ?').bind(c.req.param('id')).run();
    return c.json({ ok: true });
  });

  // ---------- AI: usage, cost, the platform key and the spending limits ----------
  app.get('/admin/ai-usage', async (c) => {
    const d30 = new Date(Date.now() - 30 * 864e5).toISOString().replace('T', ' ').slice(0, 19);
    const [byDay, byKind, byOffice] = await c.env.DB.batch([
      c.env.DB.prepare('SELECT substr(created_at,1,10) d, COUNT(*) n, COALESCE(SUM(cost_usd),0) usd FROM ai_requests WHERE created_at > ? GROUP BY d ORDER BY d').bind(d30),
      c.env.DB.prepare('SELECT kind, COUNT(*) n, COALESCE(SUM(cost_usd),0) usd FROM ai_requests WHERE created_at > ? GROUP BY kind ORDER BY n DESC').bind(d30),
      c.env.DB.prepare('SELECT o.name, COUNT(*) n, COALESCE(SUM(a.cost_usd),0) usd FROM ai_requests a JOIN offices o ON o.id = a.office_id WHERE a.created_at > ? GROUP BY a.office_id ORDER BY n DESC LIMIT 20').bind(d30),
    ]);
    const cfg = await aiConfig(c.env);
    return c.json({ byDay: byDay.results, byKind: byKind.results, byOffice: byOffice.results, usdInr: cfg.usdInr, engine: cfg.apiKey ? AI_MODELS[cfg.model].name : 'Cloudflare Workers AI (free tier)' });
  });

  // Answers people reported from the AI screens: open ones first.
  app.get('/admin/ai-reports', async (c) => c.json({ rows: (await c.env.DB.prepare(`SELECT r.id, r.reason, r.note, r.answer, r.created_at, r.done_at, o.name office
    FROM ai_reports r LEFT JOIN offices o ON o.id = r.office_id ORDER BY r.done_at IS NOT NULL, r.created_at DESC LIMIT 50`).all()).results }));
  app.post('/admin/ai-reports/:id/done', async (c) => {
    await c.env.DB.prepare("UPDATE ai_reports SET done_at = datetime('now') WHERE id = ?").bind(c.req.param('id')).run();
    return c.json({ ok: true });
  });

  /** Settings, key status (never the key) and this month's spending, total and per office. */
  app.get('/admin/ai-settings', async (c) => {
    const cfg = await aiConfig(c.env);
    const month = monthStartUtc();
    const [total, offices] = await c.env.DB.batch([
      c.env.DB.prepare('SELECT COUNT(*) n, COALESCE(SUM(cost_usd),0) usd FROM ai_requests WHERE created_at >= ?').bind(month),
      c.env.DB.prepare(`SELECT o.id, o.name, l.monthly_budget_inr, l.daily_requests, l.note,
          (SELECT COUNT(*) FROM ai_requests a WHERE a.office_id = o.id AND a.created_at >= ?1) n,
          (SELECT COALESCE(SUM(cost_usd),0) FROM ai_requests a WHERE a.office_id = o.id AND a.created_at >= ?1) usd
        FROM offices o LEFT JOIN ai_office_limits l ON l.office_id = o.id
        ORDER BY usd DESC, n DESC, o.name LIMIT 300`).bind(month),
    ]);
    const saved = await getSetting<{ hint: string; at?: string }>(c.env.DB, 'ai_key');
    const { apiKey: _k, ...pub } = cfg;
    return c.json({
      settings: { model: cfg.model, webSearch: cfg.webSearch, usdInr: cfg.usdInr, totalMonthlyInr: cfg.totalMonthlyInr, officeMonthlyInr: cfg.officeMonthlyInr, dailyRequests: cfg.dailyRequests },
      key: { source: pub.keySource, hint: pub.keyHint, unreadable: pub.keyUnreadable, savedAt: saved?.at ?? null, protectedBy: c.env.AI_KEY_SECRET ? 'AI_KEY_SECRET' : c.env.ADMIN_SETUP_KEY ? 'ADMIN_SETUP_KEY' : null },
      models: Object.entries(AI_MODELS).map(([id, m]) => ({ id, ...m })),
      month: { start: month, requests: (total.results[0] as { n: number }).n, usd: (total.results[0] as { usd: number }).usd },
      offices: offices.results,
    });
  });

  app.put('/admin/ai-settings', async (c) => {
    const b = await body(c);
    const cur = await aiConfig(c.env);
    const next: AiSettings = cleanSettings(b as Partial<Record<keyof AiSettings, unknown>>, cur);
    await putSetting(c.env.DB, 'ai', next, c.get('user').id);
    await log(c, 'ai_settings', 'ai', `AI settings: ${next.model}, web ${next.webSearch ? 'on' : 'off'}, platform ₹${next.totalMonthlyInr}/month, office ₹${next.officeMonthlyInr}/month, ${next.dailyRequests}/day`);
    return c.json({ ok: true, settings: next });
  });

  // The key is checked with Anthropic before it is saved, stored encrypted, and never sent back.
  app.put('/admin/ai-key', async (c) => {
    const b = await body(c);
    const key = String(b.key ?? '').trim().replace(/^["'`]+|["'`]+$/g, '');
    if (!/^sk-ant-[A-Za-z0-9_-]{20,}$/.test(key)) throw bad('This does not look like a Claude API key. It starts with sk-ant-');
    try {
      await new Anthropic({ apiKey: key, maxRetries: 1 }).models.retrieve('claude-opus-5-5');
    } catch (e) {
      if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) throw bad('Anthropic did not accept this key. Copy it again from the Claude Console.');
      if (!(e instanceof Anthropic.NotFoundError)) throw new HttpError(502, 'Could not reach Anthropic to check the key. Try again in a minute.');
    }
    let sealed: string;
    try { sealed = await sealKey(c.env, key); } catch (e) { throw new HttpError(503, (e as Error).message); }
    await putSetting(c.env.DB, 'ai_key', { sealed, hint: keyHint(key), at: new Date().toISOString() }, c.get('user').id);
    await log(c, 'ai_key_set', 'ai', `AI key saved (${keyHint(key)})`);
    return c.json({ ok: true, hint: keyHint(key) });
  });
  app.delete('/admin/ai-key', async (c) => {
    await c.env.DB.prepare("DELETE FROM platform_settings WHERE key = 'ai_key'").run();
    forgetAiConfig();
    await log(c, 'ai_key_removed', 'ai', 'AI key removed');
    return c.json({ ok: true });
  });

  /** One office's own limits. Empty values go back to the platform defaults. */
  app.put('/admin/ai-limits/:officeId', async (c) => {
    const id = c.req.param('officeId');
    const b = await body(c);
    const opt = (v: unknown, max: number) => (v === null || v === undefined || v === '' ? null : Math.min(max, Math.max(0, Number(v))));
    const monthly = opt(b.monthlyInr, 1_000_000), daily = opt(b.dailyRequests, 100_000);
    if ((monthly !== null && !Number.isFinite(monthly)) || (daily !== null && !Number.isFinite(daily))) throw bad('Please enter numbers');
    const o = await c.env.DB.prepare('SELECT name FROM offices WHERE id = ?').bind(id).first<{ name: string }>();
    if (!o) throw new HttpError(404, 'Office not found');
    if (monthly === null && daily === null) {
      await c.env.DB.prepare('DELETE FROM ai_office_limits WHERE office_id = ?').bind(id).run();
    } else {
      await c.env.DB.prepare(`INSERT INTO ai_office_limits (office_id, monthly_budget_inr, daily_requests, note, updated_by, updated_at) VALUES (?, ?, ?, ?, ?, datetime('now'))
        ON CONFLICT(office_id) DO UPDATE SET monthly_budget_inr = excluded.monthly_budget_inr, daily_requests = excluded.daily_requests, note = excluded.note, updated_by = excluded.updated_by, updated_at = excluded.updated_at`)
        .bind(id, monthly, daily === null ? null : Math.round(daily), str(b.note, 200), c.get('user').id).run();
    }
    await log(c, 'ai_limits', id, `AI limits for ${o.name}: ${monthly ?? 'default'} ₹/month, ${daily ?? 'default'}/day`);
    return c.json({ ok: true });
  });
}
