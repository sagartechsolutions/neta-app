// Attachments, global search, citizen history, letter numbering and public status check.
import type { Hono } from 'hono';
import { type Env, newId } from './lib';
import { RESOURCES } from './resources';
import { type Vars, type C, HttpError, bad, body, str, needRes, needDo, mayResC, forbidden, whoOf, needStepup, istToday, logActivity, nextNumber } from './http';
import { mayFile, rolesOf, type Op } from '../shared/access';

// Which record types can carry attachments (and the office's own files: logo, signature, stamp).
function attachable(resource: string) {
  if (resource !== 'office' && (!Object.hasOwn(RESOURCES, resource) || resource === 'issue_updates' || resource === 'letter_templates')) throw bad('Files cannot be attached here');
}
// Who may read, add and remove them: shared/access.ts mayFile.
const mayFileC = (c: C, resource: string, op: Op) => mayFile(whoOf(c), resource, op);
function needFile(c: C, resource: string, op: Op) {
  attachable(resource);
  if (!mayFileC(c, resource, op)) throw forbidden();
}

// Named photo places and the most photos each may hold (the screen may ask for fewer, never more).
const TAG_MAX: Record<string, number> = { status: 3, completion: 3, inauguration: 3, event: 3, problem: 2, solved: 2, camp: 3, relief: 3, hoarding: 3 };
// Record tables that keep a file of their own (documents, GRs, module records with a file).
let fileTablesList: string[] | null = null;
const fileTables = () => (fileTablesList ??= [...new Set(Object.values(RESOURCES).filter((d) => d.fields.includes('file_key')).map((d) => d.table))]);
function tagOf(v: unknown) {
  const t = String(v ?? '').trim().toLowerCase();
  if (!/^[a-z][a-z0-9_]{0,31}$/.test(t)) throw bad('Unknown photo place');
  return t;
}

const fyOf = (date: string) => {
  const y = Number(date.slice(0, 4)), m = Number(date.slice(5, 7));
  const s = m >= 4 ? y : y - 1;
  return `${s}-${String((s + 1) % 100).padStart(2, '0')}`;
};

export function formatOutward(fmt: string, n: number, date: string) {
  const f = fmt && /\{n+\}/.test(fmt) ? fmt : '{n}/{yyyy}';
  return f.replace(/\{(n+)\}/g, (_, x: string) => String(n).padStart(x.length, '0')).replaceAll('{yyyy}', date.slice(0, 4)).replaceAll('{yy}', date.slice(2, 4))
    .replaceAll('{fy}', fyOf(date)).replaceAll('{mm}', date.slice(5, 7)).replaceAll('{dd}', date.slice(8, 10));
}

// Register numbers (inward and outward), as set in Settings › Numbers. Outward numbers are shared by letters and the outward register.
type NumKind = 'inward' | 'outward';
export type Numbering = { format: string; reset: 'fy' | 'year' | 'never' };
export function numberingOf(profile: string | null | undefined, kind: NumKind): Numbering {
  let p: Record<string, unknown> = {};
  try { p = JSON.parse(profile || '{}'); } catch { /* default */ }
  const format = String(p[`${kind}_format`] || (kind === 'inward' ? 'IN/{n}/{yyyy}' : '{n}/{yyyy}'));
  const r = String(p[`${kind}_reset`] || '');
  const reset = (['fy', 'year', 'never'].includes(r) ? r : format.includes('{fy}') ? 'fy' : 'year') as Numbering['reset'];
  return { format, reset };
}
export const periodOf = (reset: Numbering['reset'], date: string) => (reset === 'fy' ? fyOf(date) : reset === 'never' ? 'all' : date.slice(0, 4));
export async function issueNumber(c: C, kind: NumKind, date: string): Promise<string> {
  const officeId = c.get('office').id;
  const o = await c.env.DB.prepare('SELECT profile FROM offices WHERE id = ?').bind(officeId).first<{ profile: string | null }>();
  const n = numberingOf(o?.profile, kind);
  return formatOutward(n.format, await nextNumber(c.env.DB, officeId, kind, periodOf(n.reset, date)), date);
}

// ---------- Letter chains (round 5, work part): a follow-up letter and the letters it follows ----------
// `follow_of` is the letter a letter follows up (the one just before it); `chain_id` is the first letter of the chain (set
// here, never by the app). The first letter has no chain_id; a chain is its first letter plus every letter with that chain_id.
type ChainRow = { id: string; status: string | null; follow_of: string | null; chain_id: string | null; project_id: string | null; department: string | null };
const MAX_CHAIN = 50;
const chainBad = (msg: string) => new HttpError(400, msg, 'bad_follow');

/**
 * Generic POST (id null) and PATCH of a letter that sends `follow_of`. It may be set or changed only while the letter is a
 * draft with no follow-up letters of its own; it must be another, not cancelled letter of this office, and never one that
 * follows this letter (walked up to 50 letters). Sets `chain_id` and, when the letter has none, the earlier letter's project
 * and department.
 */
export async function letterFollowHook(c: C, data: Record<string, unknown>, id: string | null) {
  if (data.follow_of === undefined) return;
  const o = c.get('office').id;
  const DB = c.env.DB;
  const get = (lid: string) => DB.prepare('SELECT id, status, follow_of, chain_id, project_id, department FROM letters WHERE id = ? AND office_id = ?').bind(lid, o).first<ChainRow>();
  const cur = id ? await get(id) : null;
  if (id && !cur) return; // the update answers 404
  const parentId = data.follow_of ? String(data.follow_of) : null;
  if (cur && (cur.follow_of ?? null) === parentId) { delete data.follow_of; return; }
  if (!cur && !parentId) { data.chain_id = null; return; } // a new letter that follows no letter: nothing to check
  const status = String((cur ? cur.status : data.status) ?? 'draft');
  if (status !== 'draft' || (data.status !== undefined && data.status !== null && data.status !== 'draft')) throw chainBad('Only a draft letter can be made a follow-up of an earlier letter.');
  if (id && await DB.prepare('SELECT 1 FROM letters WHERE office_id = ? AND follow_of = ? LIMIT 1').bind(o, id).first()) {
    throw chainBad('Other letters already follow this letter, so its earlier letter cannot be changed.');
  }
  if (!parentId) { data.chain_id = null; return; }
  if (parentId === id) throw chainBad('A letter cannot follow itself.');
  const p = await get(parentId);
  if (!p) throw chainBad('The earlier letter was not found in this office.');
  if (p.status === 'cancelled') throw chainBad('The earlier letter is cancelled. Please pick another letter.');
  let up = p.follow_of;
  for (let n = 0; up; n++) {
    if (up === id || n >= MAX_CHAIN) throw chainBad('This letter cannot follow that letter.');
    up = (await get(up))?.follow_of ?? null;
  }
  data.chain_id = p.chain_id || p.id;
  if (!(data.project_id ?? cur?.project_id) && p.project_id) data.project_id = p.project_id;
  if (!(data.department ?? cur?.department) && p.department) data.department = p.department;
}

/** The ids of the letters a letter follows, nearest first (at most 50). */
async function earlierOf(c: C, l: ChainRow) {
  const out: string[] = [];
  let up = l.follow_of;
  while (up && out.length < MAX_CHAIN && !out.includes(up)) {
    out.push(up);
    up = (await c.env.DB.prepare('SELECT follow_of FROM letters WHERE id = ? AND office_id = ?').bind(up, c.get('office').id).first<{ follow_of: string | null }>())?.follow_of ?? null;
  }
  return out;
}

/**
 * After a letter's status changes (generic PATCH, finalize). Sent: the earlier sent letters of its chain stop waiting
 * (their reply-by date is cleared, they stay Sent), so only the newest letter waits. Replied: every sent letter of the
 * chain is marked replied.
 */
export async function letterChainAfterStatus(c: C, id: string, status: unknown) {
  if (status !== 'sent' && status !== 'replied') return;
  const o = c.get('office').id;
  const l = await c.env.DB.prepare('SELECT id, status, follow_of, chain_id, project_id, department FROM letters WHERE id = ? AND office_id = ?').bind(id, o).first<ChainRow>();
  if (!l) return;
  if (status === 'sent') {
    const earlier = await earlierOf(c, l);
    if (!earlier.length) return;
    await c.env.DB.prepare(`UPDATE letters SET followup_date = NULL, updated_at = datetime('now') WHERE office_id = ? AND status = 'sent' AND followup_date IS NOT NULL AND id IN (${earlier.map(() => '?').join(',')})`)
      .bind(o, ...earlier).run();
  } else {
    const root = l.chain_id || l.id;
    await c.env.DB.prepare("UPDATE letters SET status = 'replied', followup_date = NULL, updated_at = datetime('now') WHERE office_id = ? AND (id = ? OR chain_id = ?) AND status = 'sent'")
      .bind(o, root, root).run();
  }
}

/** Generic list of letters: `noreply=1` finds sent letters whose reply-by date has passed. */
export function lettersListFilter(c: C, where: string[], params: unknown[]) {
  if (c.req.query('noreply') !== '1') return;
  where.push("status = 'sent' AND followup_date IS NOT NULL AND followup_date <> '' AND followup_date < ?");
  params.push(istToday());
}

export function registerExtra(app: Hono<{ Bindings: Env; Variables: Vars }>) {
  // ---------- Attachments ----------
  // A record has a general "Photos & files" list (no tag) and small named photo places (tag: 'completion', 'event'...),
  // each holding only a few photos. A list asks for one place (?tag=...) or the general list (no tag); ?all=1 gives both.
  app.get('/o/:officeId/attachments', async (c) => {
    const resource = String(c.req.query('resource') ?? ''), recordId = String(c.req.query('record_id') ?? '');
    needFile(c, resource, 'read');
    const tag = c.req.query('tag');
    const where = c.req.query('all') ? '' : tag ? ' AND tag = ?' : " AND (tag IS NULL OR tag = '')";
    const binds: unknown[] = [c.get('office').id, resource, recordId];
    if (tag && !c.req.query('all')) binds.push(tagOf(tag));
    const r = await c.env.DB.prepare(`SELECT * FROM attachments WHERE office_id = ? AND resource = ? AND record_id = ?${where} ORDER BY created_at, rowid`)
      .bind(...binds).all();
    // can_remove: so screens offer Remove / Replace only to people the server lets do it.
    return c.json({ items: r.results, can_remove: mayFileC(c, resource, 'remove') });
  });

  app.post('/o/:officeId/attachments', async (c) => {
    const b = await body(c);
    const resource = String(b.resource ?? ''), recordId = str(b.record_id, 64);
    needFile(c, resource, 'write');
    const officeId = c.get('office').id;
    const key = str(b.file_key, 400);
    if (!recordId || !key || !key.startsWith(officeId + '/')) throw bad('Upload the file first');
    if (resource !== 'office') {
      const d = RESOURCES[resource];
      const exists = await c.env.DB.prepare(`SELECT 1 FROM ${d.table} WHERE id = ? AND office_id = ?`).bind(recordId, officeId).first();
      if (!exists) throw new HttpError(404, 'Record not found');
    }
    // Only a newly uploaded file can be attached: a file already kept with a record or another attachment could otherwise
    // be removed through this one (and the refusals below remove the uploaded file).
    const prev = await c.env.DB.prepare('SELECT id, resource, record_id, created_by FROM attachments WHERE office_id = ? AND file_key = ? LIMIT 1')
      .bind(officeId, key).first<{ id: string; resource: string; record_id: string; created_by: string }>();
    if (prev) {
      // The same request sent again (its answer was lost on the way): the first one stands.
      if (prev.resource === resource && prev.record_id === recordId && prev.created_by === c.get('user').id) return c.json({ id: prev.id });
      throw bad('Upload the file first');
    }
    const held = await c.env.DB.prepare(`SELECT ${fileTables().map((t) => `EXISTS (SELECT 1 FROM ${t} WHERE office_id = ?1 AND file_key = ?2) OR `).join('')}
      EXISTS (SELECT 1 FROM offices WHERE id = ?1 AND instr(COALESCE(profile, ''), ?2) > 0) AS held`).bind(officeId, key).first<{ held: number }>();
    if (held?.held) throw bad('Upload the file first');
    // The file must really be in the store; its type and size are taken from there, not from the phone.
    const stored = c.env.DOCS ? await c.env.DOCS.head(key) : null;
    if (c.env.DOCS && !stored) throw bad('Upload the file first');
    const id = newId();
    const tag = b.tag ? tagOf(b.tag) : null;
    const sType = str(stored?.httpMetadata?.contentType, 100);
    const mime = sType && sType !== 'application/octet-stream' ? sType : str(b.mime, 100); // some phones send photos without a type
    let kind = ['file', 'scan', 'photo', 'logo', 'signature', 'stamp'].includes(String(b.kind)) ? String(b.kind) : 'file';
    const cols = `(id, office_id, resource, record_id, file_key, file_name, mime, size, kind, caption, ocr_text, created_by, tag)`;
    const vals = [id, officeId, resource, recordId, key, str(b.file_name, 200), mime, stored?.size || Number(b.size) || null, kind, str(b.caption, 300), str(b.ocr_text, 50000), c.get('user').id, tag];
    // A refused attachment does not keep its newly uploaded file (it is not used anywhere else: checked above).
    const drop = async () => { if (c.env.DOCS) await c.env.DOCS.delete(key).catch(() => {}); };
    if (!tag) {
      await c.env.DB.prepare(`INSERT INTO attachments ${cols} VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(...vals).run();
    } else {
      // A photo place holds a few photos only. The count is checked in the same statement as the insert, so two phones adding at once cannot pass it.
      if (!/^image\/(jpeg|png|webp|gif|heic|heif|avif)$/.test(mime ?? '')) { await drop(); throw bad('Only photos can be added here.'); }
      kind = 'photo'; vals[8] = kind;
      const cap = TAG_MAX[tag] ?? 3;
      const limit = Math.min(cap, Number(b.max) > 0 ? Math.floor(Number(b.max)) : cap);
      // Replacing a photo: the new one takes the old one's row (so it keeps its place in the strip), and the old file is removed.
      const replace = str(b.replace, 64);
      if (replace) {
        // Refused: the file uploaded for it is not kept.
        if (!mayFileC(c, resource, 'remove')) { await drop(); throw forbidden(); }
        const old = await c.env.DB.prepare('SELECT id, file_key FROM attachments WHERE id = ? AND office_id = ? AND resource = ? AND record_id = ? AND tag = ?')
          .bind(replace, officeId, resource, recordId, tag).first<{ id: string; file_key: string }>();
        if (!old) { await drop(); throw new HttpError(404, 'The photo to replace was not found. Please reload.'); }
        await c.env.DB.prepare('UPDATE attachments SET file_key = ?, file_name = ?, mime = ?, size = ?, created_by = ?, updated_at = datetime(\'now\') WHERE id = ? AND office_id = ?')
          .bind(key, vals[5], mime, vals[7], c.get('user').id, old.id, officeId).run();
        if (c.env.DOCS && old.file_key !== key && old.file_key.startsWith(officeId + '/')) await c.env.DOCS.delete(old.file_key).catch(() => {});
        await logActivity(c, 'attach', resource, recordId, str(b.file_name, 200));
        return c.json({ id: old.id });
      }
      const r = await c.env.DB.prepare(`INSERT INTO attachments ${cols} SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
        WHERE (SELECT COUNT(*) FROM attachments WHERE office_id = ? AND resource = ? AND record_id = ? AND tag = ?) < ?`)
        .bind(...vals, officeId, resource, recordId, tag, limit).run();
      if (!r.meta.changes) {
        await drop();
        throw new HttpError(409, `Only ${limit} photos fit here. Remove one to add another.`, 'photo_limit');
      }
    }
    await logActivity(c, 'attach', resource, recordId, str(b.file_name, 200));
    return c.json({ id });
  });

  app.patch('/o/:officeId/attachments/:id', async (c) => {
    const b = await body(c);
    const row = await c.env.DB.prepare('SELECT resource FROM attachments WHERE id = ? AND office_id = ?').bind(c.req.param('id'), c.get('office').id).first<{ resource: string }>();
    if (!row) throw new HttpError(404, 'Not found');
    needFile(c, row.resource, 'write');
    await c.env.DB.prepare('UPDATE attachments SET caption = COALESCE(?, caption), ocr_text = COALESCE(?, ocr_text), updated_at = datetime(\'now\') WHERE id = ?')
      .bind(str(b.caption, 300), str(b.ocr_text, 50000), c.req.param('id')).run();
    return c.json({ ok: true });
  });

  app.delete('/o/:officeId/attachments/:id', async (c) => {
    const officeId = c.get('office').id;
    const row = await c.env.DB.prepare('SELECT resource, file_key FROM attachments WHERE id = ? AND office_id = ?').bind(c.req.param('id'), officeId).first<{ resource: string; file_key: string }>();
    if (!row) throw new HttpError(404, 'Not found');
    needFile(c, row.resource, 'remove');
    if (c.env.DOCS && row.file_key.startsWith(officeId + '/')) await c.env.DOCS.delete(row.file_key);
    await c.env.DB.prepare('DELETE FROM attachments WHERE id = ?').bind(c.req.param('id')).run();
    return c.json({ ok: true });
  });

  // ---------- Global search ----------
  app.get('/o/:officeId/search', async (c) => {
    const q = c.req.query('q')?.trim();
    if (!q || q.length < 2) return c.json({ groups: [] });
    const officeId = c.get('office').id;
    const like = `%${q}%`;
    const specs: { key: string; label: string; resource: string; sql: string; n: number }[] = [
      { key: 'issues', label: 'Issues', resource: 'issues', n: 5, sql: "SELECT id, COALESCE(ref_no || ' · ', '') || title title, COALESCE(citizen_name, '') sub FROM issues WHERE office_id = ? AND (title LIKE ? OR ref_no LIKE ? OR citizen_name LIKE ? OR citizen_phone LIKE ?) ORDER BY created_at DESC LIMIT 6" },
      { key: 'citizens', label: 'Citizens', resource: 'citizens', n: 4, sql: "SELECT id, name title, COALESCE(phone, '') || ' ' || COALESCE(village_ward, '') sub FROM citizens WHERE office_id = ? AND (name LIKE ? OR phone LIKE ? OR village_ward LIKE ? OR tags LIKE ?) ORDER BY name LIMIT 6" },
      { key: 'letters', label: 'Letters', resource: 'letters', n: 4, sql: "SELECT id, subject title, COALESCE(ref_no || ' · ', '') || COALESCE(addressed_to, '') sub FROM letters WHERE office_id = ? AND (subject LIKE ? OR addressed_to LIKE ? OR ref_no LIKE ? OR body LIKE ?) ORDER BY created_at DESC LIMIT 6" },
      { key: 'documents', label: 'Inward / outward', resource: 'documents', n: 4, sql: "SELECT id, subject title, COALESCE(from_to, '') || ' ' || COALESCE(ref_no, '') sub FROM documents WHERE office_id = ? AND (subject LIKE ? OR from_to LIKE ? OR ref_no LIKE ? OR ocr_text LIKE ?) ORDER BY created_at DESC LIMIT 6" },
      { key: 'visitors', label: 'Janata Darbar', resource: 'visitors', n: 4, sql: "SELECT id, name title, COALESCE(visit_date, '') || ' ' || COALESCE(purpose, '') sub FROM visitors WHERE office_id = ? AND (name LIKE ? OR phone LIKE ? OR purpose LIKE ? OR village_ward LIKE ?) ORDER BY visit_date DESC LIMIT 6" },
      { key: 'projects', label: 'Projects', resource: 'works', n: 4, sql: "SELECT id, COALESCE(ref_no || ' · ', '') || title title, COALESCE(department, '') || ' ' || COALESCE(location, '') sub FROM works WHERE office_id = ? AND (title LIKE ? OR location LIKE ? OR ref_no LIKE ? OR department LIKE ?) ORDER BY created_at DESC LIMIT 6" },
      { key: 'grs', label: 'GR library', resource: 'grs', n: 4, sql: "SELECT id, subject title, COALESCE(gr_no, '') || ' ' || COALESCE(gr_date, '') sub FROM grs WHERE office_id = ? AND (subject LIKE ? OR gr_no LIKE ? OR tags LIKE ? OR ocr_text LIKE ?) ORDER BY gr_date DESC LIMIT 6" },
      { key: 'rti', label: 'RTI', resource: 'rti', n: 4, sql: "SELECT id, COALESCE(ref_no || ' · ', '') || subject title, COALESCE(department, public_authority, '') sub FROM rti_applications WHERE office_id = ? AND (subject LIKE ? OR ref_no LIKE ? OR department LIKE ? OR public_authority LIKE ?) ORDER BY created_at DESC LIMIT 6" },
      { key: 'departments', label: 'Departments', resource: 'departments', n: 4, sql: "SELECT name id, name title, COALESCE(head_designation, '') sub FROM departments WHERE office_id = ? AND (name LIKE ? OR short_name LIKE ? OR head_designation LIKE ? OR address LIKE ?) LIMIT 6" },
      { key: 'officers', label: 'Officers', resource: 'officers', n: 4, sql: "SELECT id, name title, COALESCE(designation, '') || ' ' || COALESCE(department, '') sub FROM officers WHERE office_id = ? AND (name LIKE ? OR designation LIKE ? OR department LIKE ? OR phone LIKE ?) LIMIT 6" },
      { key: 'karyakartas', label: 'Karyakartas', resource: 'karyakartas', n: 4, sql: "SELECT id, name title, COALESCE(village_ward, '') || ' ' || COALESCE(booth_no, '') sub FROM karyakartas WHERE office_id = ? AND (name LIKE ? OR phone LIKE ? OR village_ward LIKE ? OR booth_no LIKE ?) LIMIT 6" },
    ];
    const ok = specs.filter((s) => mayResC(c, s.resource, 'read'));
    const res = await c.env.DB.batch(ok.map((s) => c.env.DB.prepare(s.sql).bind(officeId, like, like, like, like)));
    return c.json({ groups: ok.map((s, i) => ({ key: s.key, label: s.label, items: res[i].results })).filter((g) => g.items.length) });
  });

  // ---------- Citizen history (by mobile number) ----------
  app.get('/o/:officeId/citizen-history', async (c) => {
    needRes(c, 'issues', 'read'); // every role may read issues and visitors (unchecked before Round 5, same answers)
    const phone = String(c.req.query('phone') ?? '').replace(/\D/g, '').slice(-10);
    if (phone.length < 10) return c.json({ issues: [], visits: [] });
    const like = `%${phone}`;
    const id = c.get('office').id;
    const [issues, visits] = await c.env.DB.batch([
      c.env.DB.prepare('SELECT id, ref_no, title, status, created_at FROM issues WHERE office_id = ? AND citizen_phone LIKE ? ORDER BY created_at DESC LIMIT 50').bind(id, like),
      c.env.DB.prepare('SELECT id, visit_date, purpose, outcome FROM visitors WHERE office_id = ? AND phone LIKE ? ORDER BY visit_date DESC LIMIT 50').bind(id, like),
    ]);
    return c.json({ issues: issues.results, visits: mayResC(c, 'visitors', 'read') ? visits.results : [] });
  });

  // ---------- Letters: give a final letter its outward number and enter it in the register ----------
  app.post('/o/:officeId/letters/:id/finalize', async (c) => {
    needRes(c, 'letters', 'write');
    const officeId = c.get('office').id;
    const l = await c.env.DB.prepare('SELECT * FROM letters WHERE id = ? AND office_id = ?').bind(c.req.param('id'), officeId).first<Record<string, string | null>>();
    if (!l) throw new HttpError(404, 'Letter not found');
    if (l.status === 'cancelled') throw bad('This letter is cancelled. Make a copy to send it again.');
    const b = await body(c);
    let ref = l.ref_no;
    const date = l.letter_date || istToday();
    if (!ref) {
      const manual = str(b.ref_no, 80);
      if (manual) ref = manual;
      else ref = await issueNumber(c, 'outward', date);
    }
    let docId = l.document_id;
    if (!docId) {
      docId = newId();
      await c.env.DB.prepare(`INSERT INTO documents (id, office_id, direction, ref_no, reg_no, doc_date, subject, from_to, category, status, notes, project_id, department, created_by)
        VALUES (?, ?, 'outward', ?, ?, ?, ?, ?, 'Letter', 'closed', ?, ?, ?, ?)`)
        .bind(docId, officeId, ref, ref, date, l.subject, l.addressed_to, 'Created from Letters', l.project_id ?? null, l.department ?? null, c.get('user').id).run();
    } else {
      await c.env.DB.prepare('UPDATE documents SET ref_no = ?, reg_no = ?, doc_date = ?, subject = ?, from_to = ?, updated_at = datetime(\'now\') WHERE id = ? AND office_id = ?')
        .bind(ref, ref, date, l.subject, l.addressed_to, docId, officeId).run();
    }
    const status = ['final', 'sent'].includes(String(b.status)) ? String(b.status) : (l.status === 'sent' ? 'sent' : 'final');
    await c.env.DB.prepare("UPDATE letters SET ref_no = ?, document_id = ?, status = ?, letter_date = ?, updated_at = datetime('now') WHERE id = ?")
      .bind(ref, docId, status, date, l.id).run();
    if (l.issue_id) {
      await c.env.DB.prepare('INSERT INTO issue_updates (id, office_id, issue_id, note, status, created_by) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(newId(), officeId, l.issue_id, `Letter sent: ${l.subject} (Outward no. ${ref}) to ${l.addressed_to ?? ''}`.slice(0, 1000), 'with_department', c.get('user').id).run();
      await c.env.DB.prepare("UPDATE issues SET status = CASE WHEN status = 'new' THEN 'with_department' ELSE status END, updated_at = datetime('now') WHERE id = ? AND office_id = ?").bind(l.issue_id, officeId).run();
    }
    await letterChainAfterStatus(c, String(l.id), status); // round 5: earlier letters of the chain stop waiting
    await logActivity(c, 'finalize', 'letters', l.id, `${ref} ${l.subject}`);
    return c.json({ ref_no: ref, document_id: docId, status });
  });

  // Letters are never deleted by the office, so the outward register stays complete. A wrong letter is cancelled with a reason.
  app.post('/o/:officeId/letters/:id/cancel', async (c) => {
    needDo(c, 'papers.cancel');
    const officeId = c.get('office').id;
    const b = await body(c);
    const reason = str(b.reason, 500);
    if (!reason) throw bad('Please write why the letter is being cancelled');
    const l = await c.env.DB.prepare('SELECT id, subject, ref_no, document_id, status, chain_id, follow_of FROM letters WHERE id = ? AND office_id = ?').bind(c.req.param('id'), officeId).first<Record<string, string | null>>();
    if (!l) throw new HttpError(404, 'Letter not found');
    if (l.status === 'cancelled') return c.json({ ok: true });
    const stmts = [
      c.env.DB.prepare("UPDATE letters SET status = 'cancelled', cancelled_at = datetime('now'), cancelled_by = ?, cancel_reason = ?, followup_date = NULL, updated_at = datetime('now') WHERE id = ? AND office_id = ?")
        .bind(c.get('user').id, reason, l.id, officeId),
    ];
    if (l.document_id) stmts.push(c.env.DB.prepare("UPDATE documents SET status = 'cancelled', cancel_reason = ?, updated_at = datetime('now') WHERE id = ? AND office_id = ?").bind(reason, l.document_id, officeId));
    // Round 5: cancelling the sent letter that was waiting for a reply in a chain gives that wait back to the newest sent
    // letter left in the chain (reply-by today), unless one of them still waits. The letter it followed comes first while
    // it is still sent; otherwise the newest by date, then the one saved last.
    const root = l.chain_id || l.id;
    if (l.status === 'sent') {
      stmts.push(c.env.DB.prepare(`UPDATE letters SET followup_date = ?, updated_at = datetime('now') WHERE id = (SELECT id FROM letters WHERE office_id = ? AND (id = ? OR chain_id = ?) AND id <> ? AND status = 'sent'
        ORDER BY id = ? DESC, COALESCE(letter_date, created_at) DESC, created_at DESC, rowid DESC LIMIT 1) AND office_id = ? AND NOT EXISTS (SELECT 1 FROM letters WHERE office_id = ? AND (id = ? OR chain_id = ?) AND id <> ? AND status = 'sent' AND followup_date IS NOT NULL)`)
        .bind(istToday(), officeId, root, root, l.id, l.follow_of ?? '', officeId, officeId, root, root, l.id));
    }
    await c.env.DB.batch(stmts);
    await logActivity(c, 'cancel', 'letters', l.id, `${l.ref_no ?? 'Draft'} ${l.subject} — ${reason}`);
    return c.json({ ok: true });
  });

  // Who did what to a letter, and every earlier version of a numbered letter.
  app.get('/o/:officeId/letters/:id/history', async (c) => {
    needRes(c, 'letters', 'read');
    const officeId = c.get('office').id, id = c.req.param('id');
    const [acts, revs] = await c.env.DB.batch([
      c.env.DB.prepare(`SELECT a.action, a.summary, a.created_at, u.full_name FROM activity_log a LEFT JOIN users u ON u.id = a.user_id
        WHERE a.office_id = ? AND a.resource = 'letters' AND a.record_id = ? ORDER BY a.created_at DESC LIMIT 200`).bind(officeId, id),
      c.env.DB.prepare(`SELECT r.id, r.subject, r.body, r.addressed_to, r.ref_no, r.status, r.created_at, u.full_name FROM letter_revisions r LEFT JOIN users u ON u.id = r.edited_by
        WHERE r.office_id = ? AND r.letter_id = ? ORDER BY r.created_at DESC LIMIT 100`).bind(officeId, id),
    ]);
    // Autosave writes many small "update" entries: show one per person per 20 minutes.
    const seen: Record<string, unknown>[] = [];
    for (const a of acts.results as Record<string, string>[]) {
      const prev = seen[seen.length - 1] as Record<string, string> | undefined;
      if (prev && a.action === 'update' && prev.action === 'update' && prev.full_name === a.full_name
        && Date.parse(prev.created_at.replace(' ', 'T') + 'Z') - Date.parse(a.created_at.replace(' ', 'T') + 'Z') < 20 * 60e3) continue;
      seen.push(a);
    }
    return c.json({ activity: seen, revisions: revs.results });
  });

  // Round 5: every letter of a letter's chain (its first letter and all follow-ups), oldest first, at most 50.
  app.get('/o/:officeId/letters/:id/chain', async (c) => {
    needRes(c, 'letters', 'read');
    const officeId = c.get('office').id;
    const l = await c.env.DB.prepare('SELECT id, chain_id FROM letters WHERE id = ? AND office_id = ?').bind(c.req.param('id'), officeId).first<{ id: string; chain_id: string | null }>();
    if (!l) throw new HttpError(404, 'Letter not found');
    const root = l.chain_id || l.id;
    const rows = await c.env.DB.prepare(`SELECT id, ref_no, subject, addressed_to, status, letter_date, followup_date, template_id, follow_of, chain_id, lang, project_id, department, created_at
      FROM letters WHERE office_id = ? AND (id = ? OR chain_id = ?) ORDER BY created_at, rowid LIMIT ${MAX_CHAIN}`).bind(officeId, root, root).all();
    return c.json({ items: rows.results });
  });

  // Register numbering: formats live in the office profile; the next number can be set (e.g. when moving from a paper register).
  app.get('/o/:officeId/numbering', async (c) => {
    needRes(c, 'letters', 'read');
    const officeId = c.get('office').id;
    const o = await c.env.DB.prepare('SELECT profile FROM offices WHERE id = ?').bind(officeId).first<{ profile: string | null }>();
    const today = istToday();
    const out: Record<string, unknown> = {};
    for (const k of ['inward', 'outward'] as const) {
      const n = numberingOf(o?.profile, k);
      const period = periodOf(n.reset, today);
      const cur = await c.env.DB.prepare('SELECT n FROM counters WHERE office_id = ? AND name = ? AND period = ?').bind(officeId, k, period).first<{ n: number }>();
      out[k] = { ...n, period, next: (cur?.n ?? 0) + 1, sample: formatOutward(n.format, (cur?.n ?? 0) + 1, today) };
    }
    return c.json(out);
  });
  app.post('/o/:officeId/numbering/next', async (c) => {
    needDo(c, 'papers.numbering');
    needStepup(c);
    const b = await body(c);
    const kind = String(b.kind) as NumKind;
    if (!['inward', 'outward'].includes(kind)) throw bad('Unknown register');
    const next = Math.floor(Number(b.next));
    if (!(next >= 1 && next < 1e7)) throw bad('Enter a number from 1');
    const officeId = c.get('office').id;
    const o = await c.env.DB.prepare('SELECT profile FROM offices WHERE id = ?').bind(officeId).first<{ profile: string | null }>();
    const period = periodOf(numberingOf(o?.profile, kind).reset, istToday());
    await c.env.DB.prepare('INSERT INTO counters (office_id, name, period, n) VALUES (?, ?, ?, ?) ON CONFLICT(office_id, name, period) DO UPDATE SET n = excluded.n')
      .bind(officeId, kind, period, next - 1).run();
    await logActivity(c, 'update', 'numbering', null, `Next ${kind} number set to ${next}`);
    return c.json({ ok: true });
  });

  app.post('/o/:officeId/letters/:id/duplicate', async (c) => {
    needRes(c, 'letters', 'write');
    const officeId = c.get('office').id;
    const l = await c.env.DB.prepare('SELECT * FROM letters WHERE id = ? AND office_id = ?').bind(c.req.param('id'), officeId).first<Record<string, string | null>>();
    if (!l) throw new HttpError(404, 'Letter not found');
    const id = newId();
    await c.env.DB.prepare(`INSERT INTO letters (id, office_id, lang, addressed_to, subject, body, status, template_id, letter_date, data, created_by)
      VALUES (?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?, ?)`)
      .bind(id, officeId, l.lang, l.addressed_to, l.subject, l.body, l.template_id, istToday(), l.data, c.get('user').id).run();
    return c.json({ id });
  });

  // ---------- Office activity log ----------
  app.get('/o/:officeId/activity', async (c) => {
    needDo(c, 'office.activity');
    const r = await c.env.DB.prepare(
      `SELECT a.action, a.resource, a.record_id, a.summary, a.created_at, u.full_name FROM activity_log a LEFT JOIN users u ON u.id = a.user_id
       WHERE a.office_id = ? ORDER BY a.created_at DESC LIMIT ?`,
    ).bind(c.get('office').id, Math.min(Number(c.req.query('limit') || 100), 500)).all<{ resource: string | null }>();
    // Lines about record types the viewer may not read are left out (a PA no longer sees cash book lines).
    return c.json({ items: r.results.filter((a) => !a.resource || !rolesOf(a.resource) || mayResC(c, a.resource, 'read')) });
  });

  // ---------- Public: a citizen checks the status of their complaint ----------
  app.get('/public/:code/status', async (c) => {
    const o = await c.env.DB.prepare('SELECT id FROM offices WHERE public_code = ? AND public_enabled = 1').bind(c.req.param('code')).first<{ id: string }>();
    if (!o) throw new HttpError(404, 'This link is not active');
    const ref = String(c.req.query('ref') ?? '').trim().toUpperCase();
    const last4 = String(c.req.query('phone') ?? '').replace(/\D/g, '').slice(-4);
    if (!/^ISS-\d{1,6}$/.test(ref) || last4.length !== 4) throw bad('Enter your reference number (like ISS-00012) and the last 4 digits of your mobile');
    const i = await c.env.DB.prepare('SELECT ref_no, title, status, category, created_at, updated_at, resolved_at, citizen_phone FROM issues WHERE office_id = ? AND ref_no = ?')
      .bind(o.id, ref).first<Record<string, string | null>>();
    if (!i || !String(i.citizen_phone ?? '').replace(/\D/g, '').endsWith(last4)) throw new HttpError(404, 'No complaint found with these details');
    delete i.citizen_phone;
    return c.json({ issue: i });
  });

  // ---------- Darbar: call next / mark met ----------
  app.post('/o/:officeId/darbar/:id/status', async (c) => {
    needRes(c, 'visitors', 'write'); // every role may write visitors (unchecked before Round 5, same answers)
    const b = await body(c);
    const s = String(b.status ?? '');
    if (!['waiting', 'meeting', 'done', 'left'].includes(s)) throw bad('Invalid status');
    await c.env.DB.prepare("UPDATE visitors SET visit_status = ?, updated_at = datetime('now') WHERE id = ? AND office_id = ?").bind(s, c.req.param('id'), c.get('office').id).run();
    return c.json({ ok: true });
  });
}
