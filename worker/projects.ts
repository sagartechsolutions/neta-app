// Projects, departments, pending subjects, funds and GR links.
import type { Hono } from 'hono';
import type { Env } from './lib';
import { newId } from './lib';
import { type C, type Vars, HttpError, bad, body, str, needRes, mayResC, istToday, sqlNow, logActivity } from './http';
import { OPTIONS } from './resources';
import { addDays, rtiNext } from '../shared/rti';

export const CLOSED_STAGES = ['completed', 'handed_over', 'done', 'cancelled'];

// ---------- Stages a project may be moved to (the same lists as src/projects/stages.ts) ----------
// Development works keep their ten steps plus Stalled and Cancelled. Follow-up subjects have four steps and four
// "if stuck" stages. Any other saved value is an old one: it may stay as it is, and only an older app version sets it (below).
const STAGES_OF = {
  work: ['proposal', 'recommended', 'estimate', 'technical_sanction', 'admin_approval', 'tender', 'work_order', 'in_progress', 'completed', 'handed_over', 'stalled', 'cancelled'],
  subject: ['raised', 'reply_received', 'under_process', 'done', 'no_reply', 'to_escalate', 'escalated', 'cancelled'],
};
// Values an older app version still sends when it adds a project (also from entries saved on a phone without network),
// and, for a follow-up subject, when it moves or edits one: the round4 stage picker and edit form offer With department and
// Stalled, and an app opened before an update keeps running until it is opened again. Refusing them there would leave that
// person with an error in English (and the next follow-up date already saved). They are stored as sent, never rewritten,
// and shown with today's words (With department as Raised, Stalled under "If stuck").
const OLD_ON_ADD = { work: ['proposed', 'sanctioned', 'tendered'], subject: ['with_department', 'stalled'] };
const OLD_ON_MOVE = { work: [] as string[], subject: OLD_ON_ADD.subject };
const kindOf = (k: unknown): 'work' | 'subject' => (k === 'subject' ? 'subject' : 'work');
const isIsoDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
/** The day in India of a time saved in UTC ('YYYY-MM-DD HH:MM:SS'), so day counts match istToday(); a plain date stays as it is. */
const istDay = (v: unknown) => {
  const s = String(v ?? '');
  const t = s.length > 10 ? Date.parse(s.replace(' ', 'T') + (/[TZ+]/.test(s.slice(10)) ? '' : 'Z')) : NaN;
  return Number.isNaN(t) ? s.slice(0, 10) : new Date(t + 5.5 * 3600e3).toISOString().slice(0, 10);
};

/**
 * Throws a 400 (code `bad_stage`) unless `stage` may be set on a project of this kind: one of the kind's stages, or the
 * value the project already has (same kind). A value an older app version sends is also taken (OLD_ON_ADD, OLD_ON_MOVE).
 */
export function checkStage(kind: unknown, stage: unknown, current: { kind?: unknown; status?: unknown } | null, adding = false) {
  const k = kindOf(kind), s = String(stage ?? '');
  if (STAGES_OF[k].includes(s) || (adding ? OLD_ON_ADD : OLD_ON_MOVE)[k].includes(s)) return;
  if (current && kindOf(current.kind) === k && String(current.status ?? '') === s) return;
  throw new HttpError(400, k === 'subject'
    ? 'This stage is not one of the stages of a follow-up subject. Please choose a stage from the list.'
    : 'This stage is not one of the stages of a development work. Please choose a stage from the list.', 'bad_stage');
}

/** Generic POST /r/works: the stage must fit the kind. */
export const worksAddHook = (data: Record<string, unknown>) => checkStage(data.kind, data.status, null, true);

/**
 * Generic PATCH /r/works/:id: a new stage or kind is checked like the stage route, and a new stage starts the
 * "days in this stage" count again.
 */
export async function worksEditHook(c: C, data: Record<string, unknown>) {
  if (data.status === undefined && data.kind === undefined) return;
  const cur = await c.env.DB.prepare('SELECT kind, status FROM works WHERE id = ? AND office_id = ?').bind(c.req.param('id'), c.get('office').id).first<{ kind: string | null; status: string | null }>();
  if (!cur) return; // the update itself answers 404
  checkStage(data.kind !== undefined ? data.kind : cur.kind, data.status !== undefined ? data.status : cur.status, cur);
  if (data.status !== undefined && cur.status !== data.status) data.stage_changed_at = sqlNow();
}

/** Generic list of works: `stages=a,b` finds projects at any of these stages (known stage values only). */
export function worksListFilter(c: C, where: string[], params: unknown[]) {
  const q = c.req.query('stages');
  if (q === undefined || q === '') return;
  const list = [...new Set(q.split(',').map((x) => x.trim()).filter(Boolean))].slice(0, 30);
  if (!list.length || list.some((x) => !OPTIONS.works.status.includes(x))) throw new HttpError(400, 'Unknown stage in the filter.', 'bad_option');
  where.push(`status IN (${list.map(() => '?').join(',')})`);
  params.push(...list);
}
const ACTIVE = `status NOT IN ('completed','handed_over','done','cancelled')`;
const norm = (s: unknown) => String(s ?? '').trim().toLowerCase();

const daysBetween = (a: string, b: string) => Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 864e5);

type Pending = {
  kind: 'paper' | 'letter' | 'issue' | 'project' | 'rti' | 'reminder';
  id: string; title: string; sub: string; department: string; since: string | null; due: string | null;
  age: number; overdue: boolean; route: string; ref?: string | null; extra?: Record<string, unknown>;
};

export function registerProjects(app: Hono<{ Bindings: Env; Variables: Vars }>) {
  // ---------- One project with everything linked to it ----------
  app.get('/o/:officeId/projects/:id/full', async (c) => {
    needRes(c, 'works', 'read');
    const o = c.get('office').id, id = c.req.param('id');
    const p = await c.env.DB.prepare('SELECT * FROM works WHERE id = ? AND office_id = ?').bind(id, o).first<Record<string, unknown>>();
    if (!p) throw new HttpError(404, 'Project not found');
    const q = (sql: string, ...b: unknown[]) => c.env.DB.prepare(sql).bind(...b);
    const r = await c.env.DB.batch([
      q('SELECT * FROM project_updates WHERE office_id = ? AND project_id = ? ORDER BY COALESCE(update_date, created_at) DESC, created_at DESC, rowid DESC', o, id),
      q('SELECT id, direction, ref_no, doc_date, subject, from_to, status, due_date, file_key, file_name, created_at FROM documents WHERE office_id = ? AND project_id = ? ORDER BY doc_date DESC, created_at DESC', o, id),
      q('SELECT id, ref_no, subject, addressed_to, status, letter_date, followup_date, template_id, created_at FROM letters WHERE office_id = ? AND project_id = ? ORDER BY COALESCE(letter_date, created_at) DESC', o, id),
      q("SELECT * FROM tasks WHERE office_id = ? AND link_resource = 'works' AND link_id = ? ORDER BY done ASC, due_date IS NULL, due_date ASC", o, id),
      q('SELECT id, ref_no, subject, status, application_date, reply_date, first_appeal_date, first_appeal_order_date, life_liberty, via_apio FROM rti_applications WHERE office_id = ? AND project_id = ? ORDER BY application_date DESC', o, id),
      q("SELECT g.id, g.gr_no, g.gr_date, g.subject, g.department, l.id link_id FROM gr_links l JOIN grs g ON g.id = l.gr_id WHERE l.office_id = ? AND l.resource = 'works' AND l.record_id = ? ORDER BY g.gr_date DESC", o, id),
      q('SELECT * FROM funds WHERE office_id = ? AND id = ?', o, String(p.fund_id ?? '')),
    ]);
    return c.json({
      project: p,
      updates: r[0].results,
      documents: mayResC(c, 'documents', 'read') ? r[1].results : [],
      letters: mayResC(c, 'letters', 'read') ? r[2].results : [],
      tasks: r[3].results,
      rti: mayResC(c, 'rti', 'read') ? r[4].results : [],
      grs: r[5].results,
      fund: r[6].results[0] ?? null,
    });
  });

  // Counts for the projects screen: by stage, kind and money.
  app.get('/o/:officeId/projects/stats', async (c) => {
    needRes(c, 'works', 'read');
    const o = c.get('office').id;
    const today = istToday();
    const fy = c.req.query('fy')?.trim();
    const r = await c.env.DB.batch([
      c.env.DB.prepare('SELECT status k, kind, COUNT(*) n, SUM(COALESCE(estimated_cost,0)) est, SUM(COALESCE(sanctioned_amount,0)) sanc, SUM(COALESCE(released_amount,0)) rel, SUM(COALESCE(spent_amount,0)) spent FROM works WHERE office_id = ?' + (fy ? ' AND financial_year = ?' : '') + ' GROUP BY status, kind').bind(...(fy ? [o, fy] : [o])),
      c.env.DB.prepare(`SELECT COUNT(*) n FROM works WHERE office_id = ? AND ${ACTIVE} AND next_followup IS NOT NULL AND next_followup <= ?`).bind(o, today),
      c.env.DB.prepare(`SELECT COUNT(*) n FROM works WHERE office_id = ? AND ${ACTIVE} AND stage_changed_at IS NOT NULL AND stage_changed_at < datetime('now', '-60 days')`).bind(o),
    ]);
    return c.json({
      stages: r[0].results,
      due: (r[1].results[0] as { n: number })?.n ?? 0,
      stuck: (r[2].results[0] as { n: number })?.n ?? 0,
      today,
    });
  });

  // Change a project's stage and record it on the timeline in one step.
  app.post('/o/:officeId/projects/:id/stage', async (c) => {
    needRes(c, 'works', 'write');
    const o = c.get('office').id, id = c.req.param('id');
    const b = await body(c);
    const stage = str(b.stage, 40);
    if (!stage) throw new HttpError(400, 'Please choose a stage.', 'bad_stage');
    const note = str(b.note, 4000) || 'Stage changed';
    const today = istToday();
    const date = b.date === undefined || b.date === null || b.date === '' ? today : String(b.date);
    // A real day from 2000 up to tomorrow (a phone's clock may be ahead): an odd year would make "days in this stage" huge.
    if (!isIsoDate(date) || date < '2000-01-01' || date > addDays(today, 1)) throw new HttpError(400, 'The date is not right. Please pick the date again.', 'bad_date');
    const p = await c.env.DB.prepare('SELECT kind, status FROM works WHERE id = ? AND office_id = ?').bind(id, o).first<{ kind: string | null; status: string | null }>();
    if (!p) throw new HttpError(404, 'Project not found');
    checkStage(p.kind, stage, p);
    // Every value is bound, never written into the SQL text. A stage given an earlier date counts its days from that date;
    // the same stage again (to add a note) keeps its count.
    const sets = ['status = ?', "updated_at = datetime('now')"];
    const vals: unknown[] = [stage];
    if (stage !== p.status) { sets.push('stage_changed_at = ?'); vals.push(date < today ? `${date} 00:00:00` : sqlNow()); }
    if (CLOSED_STAGES.includes(stage)) { sets.push('completed_date = COALESCE(completed_date, ?)'); vals.push(date); }
    if (stage === 'completed' || stage === 'handed_over' || stage === 'done') sets.push('progress = 100');
    await c.env.DB.batch([
      c.env.DB.prepare(`UPDATE works SET ${sets.join(', ')} WHERE id = ? AND office_id = ?`).bind(...vals, id, o),
      c.env.DB.prepare('INSERT INTO project_updates (id, office_id, project_id, update_date, kind, note, stage, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(newId(), o, id, date, 'stage', note, stage, c.get('user').id),
    ]);
    await logActivity(c, 'stage', 'works', id, stage);
    return c.json({ ok: true });
  });

  // ---------- Departments ----------
  app.post('/o/:officeId/departments/seed', async (c) => {
    needRes(c, 'departments', 'write');
    const o = c.get('office').id;
    const b = await body(c);
    const list = Array.isArray(b.items) ? (b.items as Record<string, unknown>[]).slice(0, 80) : [];
    const have = await c.env.DB.prepare('SELECT name FROM departments WHERE office_id = ?').bind(o).all<{ name: string }>();
    const names = new Set(have.results.map((r) => norm(r.name)));
    const stmts = [];
    for (const it of list) {
      const name = str(it.name, 200);
      if (!name || names.has(norm(name))) continue;
      names.add(norm(name));
      stmts.push(c.env.DB.prepare('INSERT INTO departments (id, office_id, name, short_name, level, head_designation, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(newId(), o, name, str(it.short_name, 60), str(it.level, 30), str(it.head_designation, 200), c.get('user').id));
    }
    if (stmts.length) await c.env.DB.batch(stmts);
    return c.json({ added: stmts.length });
  });

  // Renaming a department also renames it on every record that names it.
  app.post('/o/:officeId/departments/:id/rename', async (c) => {
    needRes(c, 'departments', 'write');
    const o = c.get('office').id, id = c.req.param('id');
    const b = await body(c);
    const to = str(b.name, 200);
    if (!to) throw bad('Name is required');
    const d = await c.env.DB.prepare('SELECT name FROM departments WHERE id = ? AND office_id = ?').bind(id, o).first<{ name: string }>();
    if (!d) throw new HttpError(404, 'Department not found');
    const from = d.name;
    const tables = ['works', 'issues', 'officers', 'documents', 'letters', 'rti_applications', 'grs'];
    await c.env.DB.batch([
      c.env.DB.prepare("UPDATE departments SET name = ?, updated_at = datetime('now') WHERE id = ? AND office_id = ?").bind(to, id, o),
      ...tables.map((t) => c.env.DB.prepare(`UPDATE ${t} SET department = ? WHERE office_id = ? AND department = ? COLLATE NOCASE`).bind(to, o, from)),
    ]);
    return c.json({ ok: true });
  });

  // Every department with its open work, including names used on records but not yet in the list.
  app.get('/o/:officeId/departments/overview', async (c) => {
    needRes(c, 'departments', 'read');
    const o = c.get('office').id;
    const q = (sql: string) => c.env.DB.prepare(sql).bind(o);
    const r = await c.env.DB.batch([
      q('SELECT * FROM departments WHERE office_id = ? ORDER BY name COLLATE NOCASE'),
      q(`SELECT department k, COUNT(*) n, SUM(CASE WHEN ${ACTIVE} THEN 1 ELSE 0 END) active FROM works WHERE office_id = ? AND department IS NOT NULL AND department <> '' GROUP BY department COLLATE NOCASE`),
      q("SELECT department k, COUNT(*) n FROM issues WHERE office_id = ? AND status IN ('new','in_progress','with_department') AND department IS NOT NULL AND department <> '' GROUP BY department COLLATE NOCASE"),
      q("SELECT department k, COUNT(*) n FROM documents WHERE office_id = ? AND direction = 'inward' AND status IN ('open','pending_reply') AND department IS NOT NULL AND department <> '' GROUP BY department COLLATE NOCASE"),
      q("SELECT department k, COUNT(*) n FROM letters WHERE office_id = ? AND followup_date IS NOT NULL AND status NOT IN ('replied','closed','draft') AND department IS NOT NULL AND department <> '' GROUP BY department COLLATE NOCASE"),
      q("SELECT department k, COUNT(*) n FROM rti_applications WHERE office_id = ? AND status NOT IN ('closed','draft') AND department IS NOT NULL AND department <> '' GROUP BY department COLLATE NOCASE"),
      q("SELECT department k, COUNT(*) n FROM officers WHERE office_id = ? AND department IS NOT NULL AND department <> '' GROUP BY department COLLATE NOCASE"),
    ]);
    const counts = new Map<string, { name: string; projects: number; active: number; issues: number; papers: number; letters: number; rti: number; officers: number }>();
    const get = (k: string) => {
      const key = norm(k);
      if (!counts.has(key)) counts.set(key, { name: k, projects: 0, active: 0, issues: 0, papers: 0, letters: 0, rti: 0, officers: 0 });
      return counts.get(key)!;
    };
    for (const x of r[1].results as { k: string; n: number; active: number }[]) { const g = get(x.k); g.projects += x.n; g.active += x.active; }
    for (const x of r[2].results as { k: string; n: number }[]) get(x.k).issues += x.n;
    for (const x of r[3].results as { k: string; n: number }[]) get(x.k).papers += x.n;
    for (const x of r[4].results as { k: string; n: number }[]) get(x.k).letters += x.n;
    for (const x of r[5].results as { k: string; n: number }[]) get(x.k).rti += x.n;
    for (const x of r[6].results as { k: string; n: number }[]) get(x.k).officers += x.n;
    const listed = (r[0].results as Record<string, unknown>[]).map((d) => {
      const k = norm(d.name);
      const s = counts.get(k) ?? { projects: 0, active: 0, issues: 0, papers: 0, letters: 0, rti: 0, officers: 0 };
      counts.delete(k);
      return { ...d, ...s, name: d.name, listed: true };
    });
    const unlisted = [...counts.values()].map((s) => ({ id: null, ...s, listed: false }));
    return c.json({ items: [...listed, ...unlisted] });
  });

  // Everything about one department, by name.
  app.get('/o/:officeId/departments/view', async (c) => {
    needRes(c, 'departments', 'read');
    const o = c.get('office').id;
    const name = c.req.query('name')?.trim();
    if (!name) throw bad('Department name is required');
    const q = (sql: string) => c.env.DB.prepare(sql).bind(o, name);
    const r = await c.env.DB.batch([
      q('SELECT * FROM departments WHERE office_id = ? AND name = ? COLLATE NOCASE'),
      q('SELECT * FROM officers WHERE office_id = ? AND department = ? COLLATE NOCASE ORDER BY name COLLATE NOCASE'),
      q(`SELECT id, ref_no, title, kind, status, location, sanctioned_amount, estimated_cost, next_followup, stage_changed_at, created_at, updated_at FROM works WHERE office_id = ? AND department = ? COLLATE NOCASE ORDER BY CASE WHEN ${ACTIVE} THEN 0 ELSE 1 END, COALESCE(updated_at, created_at) DESC LIMIT 300`),
      q('SELECT id, direction, ref_no, doc_date, subject, from_to, status, due_date FROM documents WHERE office_id = ? AND department = ? COLLATE NOCASE ORDER BY doc_date DESC LIMIT 200'),
      q('SELECT id, ref_no, subject, status, letter_date, followup_date FROM letters WHERE office_id = ? AND department = ? COLLATE NOCASE ORDER BY COALESCE(letter_date, created_at) DESC LIMIT 200'),
      q('SELECT id, ref_no, subject, status, application_date, reply_date, first_appeal_date, first_appeal_order_date, life_liberty, via_apio FROM rti_applications WHERE office_id = ? AND department = ? COLLATE NOCASE ORDER BY application_date DESC LIMIT 200'),
      q('SELECT id, gr_no, gr_date, subject, valid FROM grs WHERE office_id = ? AND department = ? COLLATE NOCASE ORDER BY gr_date DESC LIMIT 200'),
      q("SELECT id, ref_no, title, citizen_name, status, created_at, due_date FROM issues WHERE office_id = ? AND department = ? COLLATE NOCASE AND status IN ('new','in_progress','with_department') ORDER BY created_at ASC LIMIT 200"),
    ]);
    return c.json({
      department: r[0].results[0] ?? null,
      officers: r[1].results,
      projects: r[2].results,
      documents: mayResC(c, 'documents', 'read') ? r[3].results : [],
      letters: mayResC(c, 'letters', 'read') ? r[4].results : [],
      rti: mayResC(c, 'rti', 'read') ? r[5].results : [],
      grs: r[6].results,
      issues: r[7].results,
    });
  });

  // ---------- Pending subjects: everything waiting on someone ----------
  app.get('/o/:officeId/pending', async (c) => {
    const o = c.get('office').id;
    const today = istToday();
    const dept = c.req.query('department')?.trim();
    const items: Pending[] = [];
    const q = (sql: string) => c.env.DB.prepare(sql).bind(o);
    const jobs: { key: string; stmt: D1PreparedStatement }[] = [];
    if (mayResC(c, 'documents', 'read')) jobs.push({ key: 'paper', stmt: q("SELECT id, ref_no, doc_date, subject, from_to, status, due_date, department, created_at FROM documents WHERE office_id = ? AND direction = 'inward' AND status IN ('open','pending_reply') ORDER BY doc_date ASC LIMIT 400") });
    if (mayResC(c, 'letters', 'read')) jobs.push({ key: 'letter', stmt: q("SELECT id, ref_no, subject, addressed_to, status, letter_date, followup_date, department, created_at FROM letters WHERE office_id = ? AND followup_date IS NOT NULL AND status NOT IN ('replied','closed','draft') ORDER BY followup_date ASC LIMIT 400") });
    if (mayResC(c, 'issues', 'read')) jobs.push({ key: 'issue', stmt: q("SELECT id, ref_no, title, citizen_name, status, department, due_date, created_at FROM issues WHERE office_id = ? AND status = 'with_department' ORDER BY created_at ASC LIMIT 400") });
    if (mayResC(c, 'works', 'read')) jobs.push({ key: 'project', stmt: q(`SELECT id, ref_no, title, kind, status, department, next_followup, stage_changed_at, created_at FROM works WHERE office_id = ? AND ${ACTIVE} ORDER BY next_followup IS NULL, next_followup ASC LIMIT 400`) });
    if (mayResC(c, 'rti', 'read')) jobs.push({ key: 'rti', stmt: q("SELECT id, ref_no, subject, department, public_authority, status, application_date, reply_date, first_appeal_date, first_appeal_order_date, life_liberty, via_apio FROM rti_applications WHERE office_id = ? AND status NOT IN ('closed','draft') LIMIT 400") });
    if (mayResC(c, 'tasks', 'read')) jobs.push({ key: 'reminder', stmt: q("SELECT t.id, t.title, t.due_date, t.link_resource, t.link_id, t.link_title, t.assigned_to, t.created_at, w.department FROM tasks t LEFT JOIN works w ON t.link_resource = 'works' AND w.id = t.link_id AND w.office_id = t.office_id WHERE t.office_id = ? AND t.done = 0 AND t.due_date IS NOT NULL ORDER BY t.due_date ASC LIMIT 400") });
    const res = await c.env.DB.batch(jobs.map((j) => j.stmt));
    jobs.forEach((j, i) => {
      for (const r of res[i].results as Record<string, string | number | null>[]) {
        const created = istDay(r.created_at ?? today);
        if (j.key === 'paper') {
          const since = String(r.doc_date || created);
          items.push({ kind: 'paper', id: String(r.id), title: String(r.subject), sub: String(r.from_to ?? ''), department: String(r.department ?? ''), since, due: (r.due_date as string) ?? null,
            age: daysBetween(since, today), overdue: !!r.due_date && String(r.due_date) < today, route: `documents?open=${r.id}`, ref: r.ref_no as string, extra: { from_to: r.from_to, doc_date: r.doc_date } });
        } else if (j.key === 'letter') {
          const since = String(r.letter_date || created);
          items.push({ kind: 'letter', id: String(r.id), title: String(r.subject), sub: String(r.addressed_to ?? ''), department: String(r.department ?? ''), since, due: String(r.followup_date),
            age: daysBetween(since, today), overdue: String(r.followup_date) <= today, route: `letters/${r.id}`, ref: r.ref_no as string, extra: { letter_date: r.letter_date } });
        } else if (j.key === 'issue') {
          items.push({ kind: 'issue', id: String(r.id), title: String(r.title), sub: String(r.citizen_name ?? ''), department: String(r.department ?? ''), since: created, due: (r.due_date as string) ?? null,
            age: daysBetween(created, today), overdue: !!r.due_date && String(r.due_date) < today, route: `issues/${r.id}`, ref: r.ref_no as string });
        } else if (j.key === 'project') {
          const since = istDay(r.stage_changed_at || r.created_at || today);
          items.push({ kind: 'project', id: String(r.id), title: String(r.title), sub: String(r.status ?? ''), department: String(r.department ?? ''), since, due: (r.next_followup as string) ?? null,
            age: daysBetween(since, today), overdue: !!r.next_followup && String(r.next_followup) <= today, route: `projects/${r.id}`, ref: r.ref_no as string, extra: { stage: r.status, kind: r.kind } });
        } else if (j.key === 'rti') {
          const step = rtiNext(r, today);
          const since = String(r.application_date || created);
          items.push({ kind: 'rti', id: String(r.id), title: String(r.subject), sub: step.note, department: String(r.department || r.public_authority || ''), since, due: step.due,
            age: daysBetween(since, today), overdue: !!step.due && step.due < today, route: `rti?open=${r.id}`, ref: r.ref_no as string, extra: { status: r.status, next: step.what } });
        } else {
          items.push({ kind: 'reminder', id: String(r.id), title: String(r.title), sub: String(r.link_title ?? ''), department: String(r.department ?? ''), since: created, due: String(r.due_date),
            age: daysBetween(created, today), overdue: String(r.due_date) < today, route: r.link_resource === 'works' ? `projects/${r.link_id}` : r.link_resource === 'rti' ? `rti?open=${r.link_id}` : r.link_resource === 'documents' ? `documents?open=${r.link_id}` : `tasks?open=${r.id}`,
            extra: { link_resource: r.link_resource, link_id: r.link_id, assigned_to: r.assigned_to } });
        }
      }
    });
    const out = dept ? items.filter((i) => norm(i.department) === norm(dept)) : items;
    return c.json({ items: out, today });
  });

  // Follow-ups due today or earlier, for the dashboard.
  app.get('/o/:officeId/followups', async (c) => {
    const o = c.get('office').id;
    const today = istToday();
    const q = (sql: string, ...b: unknown[]) => c.env.DB.prepare(sql).bind(o, ...b);
    const r = await c.env.DB.batch([
      q('SELECT id, title, due_date, link_resource, link_id, link_title FROM tasks WHERE office_id = ? AND done = 0 AND due_date IS NOT NULL AND due_date <= ? ORDER BY due_date ASC LIMIT 30', today),
      q(`SELECT id, ref_no, title, status, next_followup, department FROM works WHERE office_id = ? AND ${ACTIVE} AND next_followup IS NOT NULL AND next_followup <= ? ORDER BY next_followup ASC LIMIT 30`, today),
      q("SELECT id, ref_no, subject, followup_date, department FROM letters WHERE office_id = ? AND followup_date IS NOT NULL AND followup_date <= ? AND status NOT IN ('replied','closed','draft') ORDER BY followup_date ASC LIMIT 30", today),
      q("SELECT id, ref_no, subject, department, public_authority, status, application_date, reply_date, first_appeal_date, first_appeal_order_date, life_liberty, via_apio FROM rti_applications WHERE office_id = ? AND status NOT IN ('closed','draft') LIMIT 200"),
    ]);
    const soon = new Date(Date.parse(today) + 7 * 864e5).toISOString().slice(0, 10);
    const rti = mayResC(c, 'rti', 'read') ? (r[3].results as Record<string, unknown>[]).map((x) => ({ ...x, next: rtiNext(x, today) })).filter((x) => x.next.due && x.next.due <= soon) : [];
    return c.json({
      reminders: mayResC(c, 'tasks', 'read') ? r[0].results : [],
      projects: mayResC(c, 'works', 'read') ? r[1].results : [],
      letters: mayResC(c, 'letters', 'read') ? r[2].results : [],
      rti,
      today,
    });
  });

  // ---------- Funds: allocation against projects ----------
  app.get('/o/:officeId/funds/summary', async (c) => {
    needRes(c, 'funds', 'read');
    const o = c.get('office').id;
    const fy = c.req.query('fy')?.trim();
    const r = await c.env.DB.batch([
      c.env.DB.prepare(`SELECT * FROM funds WHERE office_id = ?${fy ? ' AND financial_year = ?' : ''} ORDER BY financial_year DESC, name COLLATE NOCASE`).bind(...(fy ? [o, fy] : [o])),
      c.env.DB.prepare(`SELECT fund_id k, COUNT(*) n, SUM(COALESCE(estimated_cost,0)) est, SUM(COALESCE(sanctioned_amount,0)) sanc, SUM(COALESCE(released_amount,0)) rel, SUM(COALESCE(spent_amount,0)) spent,
        SUM(CASE WHEN status IN ('completed','handed_over') THEN 1 ELSE 0 END) done FROM works WHERE office_id = ? AND fund_id IS NOT NULL AND status <> 'cancelled' GROUP BY fund_id`).bind(o),
      c.env.DB.prepare(`SELECT fund_source k, COUNT(*) n, SUM(COALESCE(estimated_cost,0)) est, SUM(COALESCE(sanctioned_amount,0)) sanc, SUM(COALESCE(released_amount,0)) rel, SUM(COALESCE(spent_amount,0)) spent
        FROM works WHERE office_id = ? AND (fund_id IS NULL OR fund_id = '') AND fund_source IS NOT NULL AND fund_source <> '' AND status <> 'cancelled' GROUP BY fund_source COLLATE NOCASE`).bind(o),
    ]);
    const use = new Map((r[1].results as { k: string }[]).map((x) => [x.k, x]));
    return c.json({
      funds: (r[0].results as Record<string, unknown>[]).map((f) => ({ ...f, use: use.get(String(f.id)) ?? { n: 0, est: 0, sanc: 0, rel: 0, spent: 0, done: 0 } })),
      unlinked: r[2].results,
    });
  });

  // ---------- GR links ----------
  app.get('/o/:officeId/gr-links', async (c) => {
    needRes(c, 'grs', 'read');
    const o = c.get('office').id;
    const gr = c.req.query('gr_id');
    if (gr) {
      const rows = await c.env.DB.prepare(`SELECT l.id, l.resource, l.record_id, COALESCE(w.title, r.subject, i.title) title
        FROM gr_links l LEFT JOIN works w ON l.resource = 'works' AND w.id = l.record_id LEFT JOIN rti_applications r ON l.resource = 'rti' AND r.id = l.record_id
        LEFT JOIN issues i ON l.resource = 'issues' AND i.id = l.record_id WHERE l.office_id = ? AND l.gr_id = ?`).bind(o, gr).all();
      return c.json({ items: rows.results });
    }
    const rows = await c.env.DB.prepare('SELECT g.id, g.gr_no, g.gr_date, g.subject, g.department, l.id link_id FROM gr_links l JOIN grs g ON g.id = l.gr_id WHERE l.office_id = ? AND l.resource = ? AND l.record_id = ? ORDER BY g.gr_date DESC')
      .bind(o, c.req.query('resource') ?? '', c.req.query('record_id') ?? '').all();
    return c.json({ items: rows.results });
  });
  app.post('/o/:officeId/gr-links', async (c) => {
    needRes(c, 'grs', 'write');
    const o = c.get('office').id;
    const b = await body(c);
    const gr = str(b.gr_id, 60), resource = str(b.resource, 30), rec = str(b.record_id, 60);
    if (!gr || !resource || !rec || !['works', 'rti', 'issues'].includes(resource)) throw bad('Invalid link');
    await c.env.DB.prepare('INSERT OR IGNORE INTO gr_links (id, office_id, gr_id, resource, record_id, created_by) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(newId(), o, gr, resource, rec, c.get('user').id).run();
    return c.json({ ok: true });
  });
  app.delete('/o/:officeId/gr-links/:id', async (c) => {
    needRes(c, 'grs', 'write');
    await c.env.DB.prepare('DELETE FROM gr_links WHERE id = ? AND office_id = ?').bind(c.req.param('id'), c.get('office').id).run();
    return c.json({ ok: true });
  });
}
