// Projects, departments, pending subjects, funds and GR links.
import type { Hono } from 'hono';
import type { Env } from './lib';
import { newId } from './lib';
import { type C, type Vars, HttpError, bad, body, str, needRes, mayResC, istToday, sqlNow, logActivity } from './http';
import { OPTIONS } from './resources';
import { addDays, rtiNext } from '../shared/rti';

export const CLOSED_STAGES = ['completed', 'handed_over', 'done', 'cancelled'];

// ---------- Stages a project may be moved to (the same lists as src/projects/stages.ts) ----------
// Development works keep their ten steps plus Stalled, Escalated and Cancelled. Follow-up subjects have four steps and four
// "if stuck" stages. Any other saved value is an old one: it may stay as it is, and only an older app version sets it (below).
const STAGES_OF = {
  work: ['proposal', 'recommended', 'estimate', 'technical_sanction', 'admin_approval', 'tender', 'work_order', 'in_progress', 'completed', 'handed_over', 'stalled', 'escalated', 'cancelled'],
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

/**
 * Whose work it is (round 5), on add and edit: `ours` (the default, only when a project is added) or `others` (an
 * opponent's, the government's own or anyone else's work the office watches). A follow-up subject is always ours. Others'
 * works never use our funds, so their `fund_id` is cleared. An edit without `whose` keeps the saved value.
 */
function worksWhose(data: Record<string, unknown>, cur: { kind?: unknown; whose?: unknown } | null) {
  if (!cur && (data.whose === undefined || data.whose === null)) data.whose = 'ours';
  if (cur && data.whose === null) delete data.whose;
  const kind = data.kind !== undefined ? data.kind : cur?.kind;
  if (kind === 'subject' && (data.whose ?? cur?.whose ?? 'ours') !== 'ours') data.whose = 'ours';
  if ((data.whose ?? cur?.whose ?? 'ours') !== 'ours') data.fund_id = null;
  if (data.whose_name !== undefined) data.whose_name = str(data.whose_name, 200);
  if (data.escalated_to !== undefined) data.escalated_to = str(data.escalated_to, 300);
  if (data.escalated_on !== undefined && data.escalated_on !== null && !isIsoDate(String(data.escalated_on))) {
    throw new HttpError(400, 'The escalation date is not right. Please pick the date again.', 'bad_date');
  }
}

/** Generic POST /r/works: the stage must fit the kind; whose work it is (ours unless sent). */
export const worksAddHook = (data: Record<string, unknown>) => {
  checkStage(data.kind, data.status, null, true);
  worksWhose(data, null);
};

/**
 * Generic PATCH /r/works/:id: a new stage or kind is checked like the stage route, and a new stage starts the
 * "days in this stage" count again. Whose work: worksWhose. Moving to Escalated here records the day when none is sent.
 */
export async function worksEditHook(c: C, data: Record<string, unknown>) {
  if (!['status', 'kind', 'whose', 'fund_id', 'whose_name', 'escalated_to', 'escalated_on'].some((k) => data[k] !== undefined)) return;
  const cur = await c.env.DB.prepare('SELECT kind, status, whose FROM works WHERE id = ? AND office_id = ?').bind(c.req.param('id'), c.get('office').id).first<{ kind: string | null; status: string | null; whose: string | null }>();
  if (!cur) return; // the update itself answers 404
  if (data.status !== undefined || data.kind !== undefined) {
    checkStage(data.kind !== undefined ? data.kind : cur.kind, data.status !== undefined ? data.status : cur.status, cur);
    if (data.status !== undefined && cur.status !== data.status) data.stage_changed_at = sqlNow();
    if (data.status === 'escalated' && cur.status !== 'escalated' && !data.escalated_on) data.escalated_on = istToday();
  }
  worksWhose(data, cur);
}

const ACTIVE = `status NOT IN ('completed','handed_over','done','cancelled')`;
/** Works of this side only (`ours` also finds rows saved before whose existed). */
const sideSql = (side: 'ours' | 'others') => (side === 'ours' ? "COALESCE(whose,'ours') = 'ours'" : "whose = 'others'");
/** `side=ours|others` of a request, or undefined when absent (all works, as older app versions expect). Other values: 400. */
function sideOf(c: C): 'ours' | 'others' | undefined {
  const v = c.req.query('side');
  if (v === undefined || v === '') return undefined;
  if (v === 'ours' || v === 'others') return v;
  throw new HttpError(400, 'Unknown side in the filter.', 'bad_option');
}
/**
 * A project waiting for a reply ("No reply yet"): at the stage No reply yet, a follow-up subject at Raised for 15 days or
 * more (the hint of src/projects/stages.ts noReplyDays, counted in India's days), or, for people who may read letters,
 * with a sent letter whose reply-by date has passed. Binds: today minus 15 days, then (with letters) today.
 */
function noReplySql(withLetters: boolean) {
  const parts = ["status = 'no_reply'", "(kind = 'subject' AND status IN ('raised','with_department') AND date(COALESCE(stage_changed_at, created_at), '+330 minutes') <= ?)"];
  if (withLetters) parts.push("EXISTS (SELECT 1 FROM letters l WHERE l.office_id = works.office_id AND l.project_id = works.id AND l.status = 'sent' AND l.followup_date IS NOT NULL AND l.followup_date < ?)");
  return `(${parts.join(' OR ')})`;
}
const NO_REPLY_AFTER = 15;

/**
 * Generic list of works: `stages=a,b` finds projects at any of these stages (known stage values only); `side=ours|others`;
 * `noreply=1` projects waiting for a reply (noReplySql); `inq=1` projects with an inquiry not answered yet (people who may
 * read inquiries only).
 */
export function worksListFilter(c: C, where: string[], params: unknown[]) {
  const q = c.req.query('stages');
  if (q !== undefined && q !== '') {
    const list = [...new Set(q.split(',').map((x) => x.trim()).filter(Boolean))].slice(0, 30);
    if (!list.length || list.some((x) => !OPTIONS.works.status.includes(x))) throw new HttpError(400, 'Unknown stage in the filter.', 'bad_option');
    where.push(`status IN (${list.map(() => '?').join(',')})`);
    params.push(...list);
  }
  const side = sideOf(c);
  if (side) where.push(sideSql(side));
  const today = istToday();
  if (c.req.query('noreply') === '1') {
    const letters = mayResC(c, 'letters', 'read');
    where.push(`${ACTIVE} AND ${noReplySql(letters)}`);
    params.push(addDays(today, -NO_REPLY_AFTER), ...(letters ? [today] : []));
  }
  if (c.req.query('inq') === '1') {
    if (!mayResC(c, 'inquiries', 'read')) where.push('0');
    else where.push("EXISTS (SELECT 1 FROM project_inquiries i WHERE i.office_id = works.office_id AND i.project_id = works.id AND (i.answer IS NULL OR i.answer = ''))");
  }
}

/**
 * Rows of the generic works list (round 5): `noreply_since`, the date of the oldest letter of the project still waiting
 * past its reply-by date (people who may read letters only), and `open_inquiries`, its inquiries not answered yet
 * (people who may read inquiries only). One grouped query each, for this office only.
 */
export async function worksListRows(c: C, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const o = c.get('office').id;
  const jobs: D1PreparedStatement[] = [];
  const letters = mayResC(c, 'letters', 'read'), inq = mayResC(c, 'inquiries', 'read');
  if (letters) jobs.push(c.env.DB.prepare(`SELECT project_id k, MIN(COALESCE(NULLIF(letter_date, ''), substr(created_at, 1, 10))) v FROM letters
    WHERE office_id = ? AND project_id IS NOT NULL AND status = 'sent' AND followup_date IS NOT NULL AND followup_date <> '' AND followup_date < ? GROUP BY project_id`).bind(o, istToday()));
  if (inq) jobs.push(c.env.DB.prepare("SELECT project_id k, COUNT(*) v FROM project_inquiries WHERE office_id = ? AND (answer IS NULL OR answer = '') GROUP BY project_id").bind(o));
  if (!jobs.length) return;
  const res = await c.env.DB.batch(jobs);
  const map = (i: number) => new Map((res[i].results as { k: string; v: unknown }[]).map((x) => [x.k, x.v]));
  const late = letters ? map(0) : null, open = inq ? map(letters ? 1 : 0) : null;
  for (const r of rows) {
    if (late) r.noreply_since = late.get(String(r.id)) ?? null;
    if (open) r.open_inquiries = Number(open.get(String(r.id)) ?? 0);
  }
}

// ---------- Inquiries about a project (round 5) ----------
/** Throws 400 unless `id` (when given) is a row of `table` in this office. */
async function inOffice(c: C, table: 'letters' | 'rti_applications' | 'officers', id: unknown, what: string) {
  if (id === undefined || id === null || id === '') return;
  const r = await c.env.DB.prepare(`SELECT 1 FROM ${table} WHERE id = ? AND office_id = ?`).bind(String(id), c.get('office').id).first();
  if (!r) throw new HttpError(400, `The ${what} was not found in this office.`, 'bad_link');
}
function inquiryDates(data: Record<string, unknown>) {
  for (const k of ['inquiry_date', 'answer_date', 'next_date']) {
    const v = data[k];
    if (v !== undefined && v !== null && !isIsoDate(String(v))) throw new HttpError(400, 'A date is not right. Please pick the date again.', 'bad_date');
  }
}
/** "Ask again on" moves an active project's next follow-up to that day when it is earlier or empty. */
async function inquiryNextDate(c: C, projectId: string, next: unknown) {
  if (!next) return;
  await c.env.DB.prepare(`UPDATE works SET next_followup = ?, updated_at = datetime('now') WHERE id = ? AND office_id = ? AND ${ACTIVE} AND (next_followup IS NULL OR next_followup = '' OR next_followup > ?)`)
    .bind(String(next), projectId, c.get('office').id, String(next)).run();
}
/**
 * Generic POST /r/inquiries: the project must be one of this office (404); a linked letter, RTI or officer must be of this
 * office (400); dates are real days; the date defaults to today. Call after the row is checked and before it is saved.
 */
export async function inquiryAddHook(c: C, data: Record<string, unknown>) {
  const p = await c.env.DB.prepare('SELECT id FROM works WHERE id = ? AND office_id = ?').bind(String(data.project_id ?? ''), c.get('office').id).first();
  if (!p) throw new HttpError(404, 'Project not found');
  if (!data.inquiry_date) data.inquiry_date = istToday();
  inquiryDates(data);
  await inOffice(c, 'letters', data.letter_id, 'letter');
  await inOffice(c, 'rti_applications', data.rti_id, 'RTI application');
  await inOffice(c, 'officers', data.officer_id, 'officer');
  await inquiryNextDate(c, String(data.project_id), data.next_date);
}
/** Generic PATCH /r/inquiries/:id: the project stays as it is; links and dates are checked as on add. */
export async function inquiryEditHook(c: C, data: Record<string, unknown>) {
  delete data.project_id;
  inquiryDates(data);
  await inOffice(c, 'letters', data.letter_id, 'letter');
  await inOffice(c, 'rti_applications', data.rti_id, 'RTI application');
  await inOffice(c, 'officers', data.officer_id, 'officer');
  if (data.next_date) {
    const r = await c.env.DB.prepare('SELECT project_id FROM project_inquiries WHERE id = ? AND office_id = ?').bind(c.req.param('id'), c.get('office').id).first<{ project_id: string }>();
    if (r) await inquiryNextDate(c, r.project_id, data.next_date);
  }
}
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
      q('SELECT id, ref_no, subject, addressed_to, status, letter_date, followup_date, template_id, follow_of, chain_id, lang, created_at FROM letters WHERE office_id = ? AND project_id = ? ORDER BY COALESCE(letter_date, created_at) DESC', o, id),
      q("SELECT * FROM tasks WHERE office_id = ? AND link_resource = 'works' AND link_id = ? ORDER BY done ASC, due_date IS NULL, due_date ASC", o, id),
      q('SELECT id, ref_no, subject, status, application_date, reply_date, first_appeal_date, first_appeal_order_date, life_liberty, via_apio FROM rti_applications WHERE office_id = ? AND project_id = ? ORDER BY application_date DESC', o, id),
      q("SELECT g.id, g.gr_no, g.gr_date, g.subject, g.department, l.id link_id FROM gr_links l JOIN grs g ON g.id = l.gr_id WHERE l.office_id = ? AND l.resource = 'works' AND l.record_id = ? ORDER BY g.gr_date DESC", o, id),
      q('SELECT * FROM funds WHERE office_id = ? AND id = ?', o, String(p.fund_id ?? '')),
      q('SELECT * FROM project_inquiries WHERE office_id = ? AND project_id = ? ORDER BY COALESCE(inquiry_date, created_at) DESC, created_at DESC', o, id),
    ]);
    return c.json({
      project: p,
      updates: r[0].results,
      documents: mayResC(c, 'documents', 'read') ? r[1].results : [],
      letters: mayResC(c, 'letters', 'read') ? r[2].results : [],
      tasks: mayResC(c, 'tasks', 'read') ? r[3].results : [],
      rti: mayResC(c, 'rti', 'read') ? r[4].results : [],
      grs: r[5].results,
      fund: r[6].results[0] ?? null,
      inquiries: mayResC(c, 'inquiries', 'read') ? r[7].results : null,
    });
  });

  // Counts for the projects screen: by stage, kind and money. `side=ours|others` counts one side only (absent: all works,
  // as older app versions expect, but money of our works only: an opponent's amount is never added to ours).
  // `sides` has both sides' totals (for the switch), `noReply` and `openInquiries` the chips.
  app.get('/o/:officeId/projects/stats', async (c) => {
    needRes(c, 'works', 'read');
    const o = c.get('office').id;
    const today = istToday();
    const fy = c.req.query('fy')?.trim();
    const side = sideOf(c);
    const sw = side ? ` AND ${sideSql(side)}` : '';
    const money = (col: string) => (side ? `SUM(COALESCE(${col},0))` : `SUM(CASE WHEN ${sideSql('ours')} THEN COALESCE(${col},0) ELSE 0 END)`);
    const letters = mayResC(c, 'letters', 'read'), inq = mayResC(c, 'inquiries', 'read');
    const r = await c.env.DB.batch([
      c.env.DB.prepare(`SELECT status k, kind, COUNT(*) n, ${money('estimated_cost')} est, ${money('sanctioned_amount')} sanc, ${money('released_amount')} rel, ${money('spent_amount')} spent FROM works WHERE office_id = ?` + (fy ? ' AND financial_year = ?' : '') + sw + ' GROUP BY status, kind').bind(...(fy ? [o, fy] : [o])),
      c.env.DB.prepare(`SELECT COUNT(*) n FROM works WHERE office_id = ? AND ${ACTIVE} AND next_followup IS NOT NULL AND next_followup <= ?${sw}`).bind(o, today),
      c.env.DB.prepare(`SELECT COUNT(*) n FROM works WHERE office_id = ? AND ${ACTIVE} AND stage_changed_at IS NOT NULL AND stage_changed_at < datetime('now', '-60 days')${sw}`).bind(o),
      c.env.DB.prepare("SELECT CASE WHEN whose = 'others' THEN 'others' ELSE 'ours' END k, COUNT(*) n FROM works WHERE office_id = ? GROUP BY k").bind(o),
      c.env.DB.prepare(`SELECT COUNT(*) n FROM works WHERE office_id = ? AND ${ACTIVE} AND ${noReplySql(letters)}${sw}`).bind(o, addDays(today, -NO_REPLY_AFTER), ...(letters ? [today] : [])),
      c.env.DB.prepare(`SELECT COUNT(DISTINCT i.project_id) n FROM project_inquiries i JOIN works ON works.id = i.project_id AND works.office_id = i.office_id WHERE i.office_id = ? AND (i.answer IS NULL OR i.answer = '')${sw}`).bind(o),
    ]);
    const sides = { ours: 0, others: 0 };
    for (const x of r[3].results as { k: 'ours' | 'others'; n: number }[]) sides[x.k] = x.n;
    return c.json({
      stages: r[0].results,
      due: (r[1].results[0] as { n: number })?.n ?? 0,
      stuck: (r[2].results[0] as { n: number })?.n ?? 0,
      today,
      sides,
      noReply: (r[4].results[0] as { n: number })?.n ?? 0,
      openInquiries: inq ? (r[5].results[0] as { n: number })?.n ?? 0 : null,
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
    // Need to escalate: to whom it is planned (optional). Escalated: to whom (optional) and on which day.
    const to = b.escalated_to === undefined || b.escalated_to === null ? undefined : str(b.escalated_to, 300);
    if ((stage === 'to_escalate' || stage === 'escalated') && to !== undefined) { sets.push('escalated_to = ?'); vals.push(to); }
    if (stage === 'escalated') { sets.push('escalated_on = ?'); vals.push(date); }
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
    if (mayResC(c, 'letters', 'read')) jobs.push({ key: 'letter', stmt: q("SELECT l.id, l.ref_no, l.subject, l.addressed_to, l.status, l.letter_date, l.followup_date, l.department, l.created_at, l.template_id, l.chain_id, l.lang, l.project_id, w.kind project_kind FROM letters l LEFT JOIN works w ON w.id = l.project_id AND w.office_id = l.office_id WHERE l.office_id = ? AND l.followup_date IS NOT NULL AND l.status NOT IN ('replied','closed','draft') ORDER BY l.followup_date ASC LIMIT 400") });
    if (mayResC(c, 'issues', 'read')) jobs.push({ key: 'issue', stmt: q("SELECT id, ref_no, title, citizen_name, status, department, due_date, created_at FROM issues WHERE office_id = ? AND status = 'with_department' ORDER BY created_at ASC LIMIT 400") });
    if (mayResC(c, 'works', 'read')) jobs.push({ key: 'project', stmt: q(`SELECT id, ref_no, title, kind, status, department, next_followup, stage_changed_at, created_at, whose, escalated_to FROM works WHERE office_id = ? AND ${ACTIVE} ORDER BY next_followup IS NULL, next_followup ASC LIMIT 400`) });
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
            age: daysBetween(since, today), overdue: String(r.followup_date) <= today, route: `letters/${r.id}`, ref: r.ref_no as string,
            extra: { letter_date: r.letter_date, status: r.status, template_id: r.template_id, chain_id: r.chain_id, lang: r.lang, project_id: r.project_id, project_kind: r.project_kind } });
        } else if (j.key === 'issue') {
          items.push({ kind: 'issue', id: String(r.id), title: String(r.title), sub: String(r.citizen_name ?? ''), department: String(r.department ?? ''), since: created, due: (r.due_date as string) ?? null,
            age: daysBetween(created, today), overdue: !!r.due_date && String(r.due_date) < today, route: `issues/${r.id}`, ref: r.ref_no as string });
        } else if (j.key === 'project') {
          const since = istDay(r.stage_changed_at || r.created_at || today);
          items.push({ kind: 'project', id: String(r.id), title: String(r.title), sub: String(r.status ?? ''), department: String(r.department ?? ''), since, due: (r.next_followup as string) ?? null,
            age: daysBetween(since, today), overdue: !!r.next_followup && String(r.next_followup) <= today, route: `projects/${r.id}`, ref: r.ref_no as string,
            extra: { stage: r.status, kind: r.kind, whose: r.whose ?? 'ours', escalated_to: r.escalated_to } });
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
        SUM(CASE WHEN status IN ('completed','handed_over') THEN 1 ELSE 0 END) done FROM works WHERE office_id = ? AND fund_id IS NOT NULL AND status <> 'cancelled' AND ${sideSql('ours')} GROUP BY fund_id`).bind(o),
      c.env.DB.prepare(`SELECT fund_source k, COUNT(*) n, SUM(COALESCE(estimated_cost,0)) est, SUM(COALESCE(sanctioned_amount,0)) sanc, SUM(COALESCE(released_amount,0)) rel, SUM(COALESCE(spent_amount,0)) spent
        FROM works WHERE office_id = ? AND (fund_id IS NULL OR fund_id = '') AND fund_source IS NOT NULL AND fund_source <> '' AND status <> 'cancelled' AND ${sideSql('ours')} GROUP BY fund_source COLLATE NOCASE`).bind(o),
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

// ---------- Home screen (round 5): the `work` block of GET /summary ----------
type Num = number | null;
export type WorkSummary = {
  /** Follow-ups by date (reminders, projects, letters, RTI next steps the person may read); "No reply yet" items as Pending
   * lists them with due=noreply (sent letters past their reply-by date, projects waiting for a reply); our stuck projects. */
  follow: { dueToday: number; overdue: number; noReply: Num; toEscalate: Num; escalated: Num } | null;
  /** Our development works and follow-up subjects (counts only, never money); others' works being watched. */
  /** going: our works in progress (stage in_progress); active: our works not finished (any stage), for the empty card. */
  works: { completed: number; completedThisYear: number; going: number; active: number; subjectsOpen: number; others: number; othersInquiries: Num } | null;
  /** Today: events (at most 4), Janata Darbar, open tasks, papers to reply. */
  today: { events: Record<string, unknown>[] | null; visitors: Num; waiting: Num; openTasks: Num; papersToReply: Num };
};

/**
 * Numbers for the three home-screen cards. Each part is null when the person may not read its records (checked through the
 * access shim); nothing about money is read. Every query is filtered by this office.
 */
export async function workSummary(c: C): Promise<WorkSummary> {
  const o = c.get('office').id, today = istToday(), tomorrow = addDays(today, 1);
  const may = (r: string) => mayResC(c, r, 'read');
  const W = may('works'), TK = may('tasks'), LT = may('letters'), RT = may('rti'), IQ = may('inquiries'), DC = may('documents'), EV = may('events'), VS = may('visitors');
  const fyStart = `${Number(today.slice(5, 7)) >= 4 ? today.slice(0, 4) : Number(today.slice(0, 4)) - 1}-04-01`;
  const ours = sideSql('ours');
  const DB = c.env.DB;
  const jobs: [string, D1PreparedStatement][] = [];
  const add = (k: string, sql: string, ...b: unknown[]) => jobs.push([k, DB.prepare(sql).bind(...b)]);
  const DUE = (col: string) => `COALESCE(SUM(CASE WHEN ${col} = ? THEN 1 ELSE 0 END), 0) today, COALESCE(SUM(CASE WHEN ${col} <> '' AND ${col} < ? THEN 1 ELSE 0 END), 0) late`;
  if (TK) add('tasks', `SELECT ${DUE('due_date')}, COUNT(*) open FROM tasks WHERE office_id = ? AND done = 0`, today, today, o);
  if (W) {
    add('projDue', `SELECT ${DUE('next_followup')} FROM works WHERE office_id = ? AND ${ACTIVE} AND next_followup IS NOT NULL`, today, today, o);
    add('projNoReply', `SELECT COUNT(*) n FROM works WHERE office_id = ? AND ${ACTIVE} AND ${noReplySql(false)}`, o, addDays(today, -NO_REPLY_AFTER));
    add('stuck', `SELECT COALESCE(SUM(CASE WHEN status IN ('to_escalate','stalled') THEN 1 ELSE 0 END), 0) toEscalate, COALESCE(SUM(CASE WHEN status = 'escalated' THEN 1 ELSE 0 END), 0) escalated
      FROM works WHERE office_id = ? AND ${ours} AND status IN ('to_escalate','stalled','escalated')`, o);
    add('works', `SELECT COALESCE(SUM(CASE WHEN kind = 'work' AND ${ours} AND status IN ('completed','handed_over') THEN 1 ELSE 0 END), 0) completed,
      COALESCE(SUM(CASE WHEN kind = 'work' AND ${ours} AND status IN ('completed','handed_over') AND completed_date >= ? THEN 1 ELSE 0 END), 0) completedThisYear,
      COALESCE(SUM(CASE WHEN kind = 'work' AND ${ours} AND status = 'in_progress' THEN 1 ELSE 0 END), 0) going,
      COALESCE(SUM(CASE WHEN kind = 'work' AND ${ours} AND ${ACTIVE} THEN 1 ELSE 0 END), 0) active,
      COALESCE(SUM(CASE WHEN kind = 'subject' AND ${ACTIVE} THEN 1 ELSE 0 END), 0) subjectsOpen,
      COALESCE(SUM(CASE WHEN whose = 'others' AND ${ACTIVE} THEN 1 ELSE 0 END), 0) others
      FROM works WHERE office_id = ?`, fyStart, o);
    if (IQ) add('othersInq', `SELECT COUNT(DISTINCT i.project_id) n FROM project_inquiries i JOIN works w ON w.id = i.project_id AND w.office_id = i.office_id
      WHERE i.office_id = ? AND w.whose = 'others' AND (i.answer IS NULL OR i.answer = '')`, o); // the same works as projects?side=others&inq=1
  }
  if (LT) {
    add('letDue', `SELECT ${DUE('followup_date')} FROM letters WHERE office_id = ? AND followup_date IS NOT NULL AND status NOT IN ('replied','closed','draft')`, today, today, o);
    add('letNoReply', "SELECT COUNT(*) n FROM letters WHERE office_id = ? AND status = 'sent' AND followup_date IS NOT NULL AND followup_date <> '' AND followup_date < ?", o, today);
  }
  if (RT) add('rti', "SELECT id, status, application_date, reply_date, first_appeal_date, first_appeal_order_date, life_liberty, via_apio FROM rti_applications WHERE office_id = ? AND status NOT IN ('closed','draft') LIMIT 400", o);
  if (EV) add('events', 'SELECT id, title, kind, starts_at, place FROM events WHERE office_id = ? AND starts_at >= ? AND starts_at < ? ORDER BY starts_at LIMIT 4', o, today, tomorrow);
  if (VS) add('visitors', "SELECT COUNT(*) n, COALESCE(SUM(CASE WHEN COALESCE(visit_status, 'waiting') = 'waiting' THEN 1 ELSE 0 END), 0) waiting FROM visitors WHERE office_id = ? AND visit_date = ?", o, today);
  if (DC) add('papers', "SELECT COUNT(*) n FROM documents WHERE office_id = ? AND status = 'pending_reply'", o);
  const res = jobs.length ? await DB.batch(jobs.map((j) => j[1])) : [];
  const got: Record<string, Record<string, unknown>[]> = {};
  jobs.forEach(([k], i) => { got[k] = res[i].results as Record<string, unknown>[]; });
  const one = (k: string, f: string) => Number(got[k]?.[0]?.[f] ?? 0);
  let rtiToday = 0, rtiLate = 0;
  for (const r of got.rti ?? []) { const d = rtiNext(r, today).due; if (d === today) rtiToday++; else if (d && d < today) rtiLate++; }
  const sum = (f: 'today' | 'late') => one('tasks', f) + one('projDue', f) + one('letDue', f) + (f === 'today' ? rtiToday : rtiLate);
  return {
    follow: W || TK || LT || RT ? {
      dueToday: sum('today'),
      overdue: sum('late'),
      noReply: W || LT ? one('projNoReply', 'n') + one('letNoReply', 'n') : null,
      toEscalate: W ? one('stuck', 'toEscalate') : null,
      escalated: W ? one('stuck', 'escalated') : null,
    } : null,
    works: W ? {
      completed: one('works', 'completed'), completedThisYear: one('works', 'completedThisYear'), going: one('works', 'going'), active: one('works', 'active'),
      subjectsOpen: one('works', 'subjectsOpen'), others: one('works', 'others'), othersInquiries: IQ ? one('othersInq', 'n') : null,
    } : null,
    today: {
      events: EV ? got.events ?? [] : null,
      visitors: VS ? one('visitors', 'n') : null,
      waiting: VS ? one('visitors', 'waiting') : null,
      openTasks: TK ? one('tasks', 'open') : null,
      papersToReply: DC ? one('papers', 'n') : null,
    },
  };
}
