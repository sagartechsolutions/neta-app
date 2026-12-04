// Attachments, global search, citizen history, letter numbering and public status check.
import type { Hono } from 'hono';
import { type Env, type Role, newId } from './lib';
import { RESOURCES, allowed } from './resources';
import { type Vars, type C, HttpError, bad, body, str, need, istToday, logActivity, nextNumber } from './http';

// Which record types can carry attachments, and who may read/add/remove them.
function attachRule(resource: string): { read: Role[] | 'all'; write: Role[] | 'all'; remove: Role[] } {
  if (resource === 'office') return { read: 'all', write: ['leader', 'pa'], remove: ['leader', 'pa'] };
  const d = RESOURCES[resource];
  if (!d || resource === 'issue_updates' || resource === 'letter_templates') throw bad('Files cannot be attached here');
  return { read: d.read, write: d.write, remove: d.remove.length ? [...d.remove, ...(d.write === 'all' ? [] : d.write)] as Role[] : d.remove };
}

function guard(c: C, rule: Role[] | 'all') {
  if (!allowed(rule, c.get('office').role)) throw new HttpError(403, 'Your role cannot do this');
}

const fyOf = (date: string) => {
  const y = Number(date.slice(0, 4)), m = Number(date.slice(5, 7));
  const s = m >= 4 ? y : y - 1;
  return `${s}-${String((s + 1) % 100).padStart(2, '0')}`;
};

export function formatOutward(fmt: string, n: number, date: string) {
  const f = fmt && fmt.includes('{n}') ? fmt : '{n}/{yyyy}';
  return f.replace('{n}', String(n)).replace('{yyyy}', date.slice(0, 4)).replace('{yy}', date.slice(2, 4)).replace('{fy}', fyOf(date))
    .replace('{mm}', date.slice(5, 7));
}

export function registerExtra(app: Hono<{ Bindings: Env; Variables: Vars }>) {
  // ---------- Attachments ----------
  app.get('/o/:officeId/attachments', async (c) => {
    const resource = String(c.req.query('resource') ?? ''), recordId = String(c.req.query('record_id') ?? '');
    guard(c, attachRule(resource).read);
    const r = await c.env.DB.prepare('SELECT * FROM attachments WHERE office_id = ? AND resource = ? AND record_id = ? ORDER BY created_at')
      .bind(c.get('office').id, resource, recordId).all();
    return c.json({ items: r.results });
  });

  app.post('/o/:officeId/attachments', async (c) => {
    const b = await body(c);
    const resource = String(b.resource ?? ''), recordId = str(b.record_id, 64);
    guard(c, attachRule(resource).write);
    const officeId = c.get('office').id;
    const key = str(b.file_key, 400);
    if (!recordId || !key || !key.startsWith(officeId + '/')) throw bad('Upload the file first');
    if (resource !== 'office') {
      const d = RESOURCES[resource];
      const exists = await c.env.DB.prepare(`SELECT 1 FROM ${d.table} WHERE id = ? AND office_id = ?`).bind(recordId, officeId).first();
      if (!exists) throw new HttpError(404, 'Record not found');
    }
    const id = newId();
    const kind = ['file', 'scan', 'photo', 'logo', 'signature', 'stamp'].includes(String(b.kind)) ? String(b.kind) : 'file';
    await c.env.DB.prepare(`INSERT INTO attachments (id, office_id, resource, record_id, file_key, file_name, mime, size, kind, caption, ocr_text, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(id, officeId, resource, recordId, key, str(b.file_name, 200), str(b.mime, 100), Number(b.size) || null, kind, str(b.caption, 300), str(b.ocr_text, 50000), c.get('user').id).run();
    await logActivity(c, 'attach', resource, recordId, str(b.file_name, 200));
    return c.json({ id });
  });

  app.patch('/o/:officeId/attachments/:id', async (c) => {
    const b = await body(c);
    const row = await c.env.DB.prepare('SELECT resource FROM attachments WHERE id = ? AND office_id = ?').bind(c.req.param('id'), c.get('office').id).first<{ resource: string }>();
    if (!row) throw new HttpError(404, 'Not found');
    guard(c, attachRule(row.resource).write);
    await c.env.DB.prepare('UPDATE attachments SET caption = COALESCE(?, caption), ocr_text = COALESCE(?, ocr_text), updated_at = datetime(\'now\') WHERE id = ?')
      .bind(str(b.caption, 300), str(b.ocr_text, 50000), c.req.param('id')).run();
    return c.json({ ok: true });
  });

  app.delete('/o/:officeId/attachments/:id', async (c) => {
    const officeId = c.get('office').id;
    const row = await c.env.DB.prepare('SELECT resource, file_key FROM attachments WHERE id = ? AND office_id = ?').bind(c.req.param('id'), officeId).first<{ resource: string; file_key: string }>();
    if (!row) throw new HttpError(404, 'Not found');
    guard(c, attachRule(row.resource).remove);
    if (c.env.DOCS && row.file_key.startsWith(officeId + '/')) await c.env.DOCS.delete(row.file_key);
    await c.env.DB.prepare('DELETE FROM attachments WHERE id = ?').bind(c.req.param('id')).run();
    return c.json({ ok: true });
  });

  // ---------- Global search ----------
  app.get('/o/:officeId/search', async (c) => {
    const q = c.req.query('q')?.trim();
    if (!q || q.length < 2) return c.json({ groups: [] });
    const role = c.get('office').role;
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
    const ok = specs.filter((s) => allowed(RESOURCES[s.resource].read, role));
    const res = await c.env.DB.batch(ok.map((s) => c.env.DB.prepare(s.sql).bind(officeId, like, like, like, like)));
    return c.json({ groups: ok.map((s, i) => ({ key: s.key, label: s.label, items: res[i].results })).filter((g) => g.items.length) });
  });

  // ---------- Citizen history (by mobile number) ----------
  app.get('/o/:officeId/citizen-history', async (c) => {
    const phone = String(c.req.query('phone') ?? '').replace(/\D/g, '').slice(-10);
    if (phone.length < 10) return c.json({ issues: [], visits: [] });
    const like = `%${phone}`;
    const id = c.get('office').id;
    const [issues, visits] = await c.env.DB.batch([
      c.env.DB.prepare('SELECT id, ref_no, title, status, created_at FROM issues WHERE office_id = ? AND citizen_phone LIKE ? ORDER BY created_at DESC LIMIT 50').bind(id, like),
      c.env.DB.prepare('SELECT id, visit_date, purpose, outcome FROM visitors WHERE office_id = ? AND phone LIKE ? ORDER BY visit_date DESC LIMIT 50').bind(id, like),
    ]);
    return c.json({ issues: issues.results, visits: visits.results });
  });

  // ---------- Letters: give a final letter its outward number and enter it in the register ----------
  app.post('/o/:officeId/letters/:id/finalize', async (c) => {
    need(c, ['leader', 'pa', 'staff']);
    const officeId = c.get('office').id;
    const l = await c.env.DB.prepare('SELECT * FROM letters WHERE id = ? AND office_id = ?').bind(c.req.param('id'), officeId).first<Record<string, string | null>>();
    if (!l) throw new HttpError(404, 'Letter not found');
    const b = await body(c);
    let ref = l.ref_no;
    const date = l.letter_date || istToday();
    if (!ref) {
      const manual = str(b.ref_no, 80);
      if (manual) ref = manual;
      else {
        const o = await c.env.DB.prepare('SELECT profile FROM offices WHERE id = ?').bind(officeId).first<{ profile: string | null }>();
        let fmt = '{n}/{yyyy}';
        try { fmt = JSON.parse(o?.profile || '{}').outward_format || fmt; } catch { /* default */ }
        const period = fmt.includes('{fy}') ? fyOf(date) : date.slice(0, 4);
        ref = formatOutward(fmt, await nextNumber(c.env.DB, officeId, 'outward', period), date);
      }
    }
    let docId = l.document_id;
    if (!docId) {
      docId = newId();
      await c.env.DB.prepare(`INSERT INTO documents (id, office_id, direction, ref_no, doc_date, subject, from_to, category, status, notes, created_by)
        VALUES (?, ?, 'outward', ?, ?, ?, ?, 'Letter', 'closed', ?, ?)`)
        .bind(docId, officeId, ref, date, l.subject, l.addressed_to, 'Created from Letters', c.get('user').id).run();
    } else {
      await c.env.DB.prepare('UPDATE documents SET ref_no = ?, doc_date = ?, subject = ?, from_to = ?, updated_at = datetime(\'now\') WHERE id = ? AND office_id = ?')
        .bind(ref, date, l.subject, l.addressed_to, docId, officeId).run();
    }
    const status = ['final', 'sent'].includes(String(b.status)) ? String(b.status) : (l.status === 'sent' ? 'sent' : 'final');
    await c.env.DB.prepare("UPDATE letters SET ref_no = ?, document_id = ?, status = ?, letter_date = ?, updated_at = datetime('now') WHERE id = ?")
      .bind(ref, docId, status, date, l.id).run();
    if (l.issue_id) {
      await c.env.DB.prepare('INSERT INTO issue_updates (id, office_id, issue_id, note, status, created_by) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(newId(), officeId, l.issue_id, `Letter sent: ${l.subject} (Outward no. ${ref}) to ${l.addressed_to ?? ''}`.slice(0, 1000), 'with_department', c.get('user').id).run();
      await c.env.DB.prepare("UPDATE issues SET status = CASE WHEN status = 'new' THEN 'with_department' ELSE status END, updated_at = datetime('now') WHERE id = ? AND office_id = ?").bind(l.issue_id, officeId).run();
    }
    await logActivity(c, 'finalize', 'letters', l.id, `${ref} ${l.subject}`);
    return c.json({ ref_no: ref, document_id: docId, status });
  });

  app.post('/o/:officeId/letters/:id/duplicate', async (c) => {
    need(c, ['leader', 'pa', 'staff']);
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
    need(c, ['leader', 'pa']);
    const r = await c.env.DB.prepare(
      `SELECT a.action, a.resource, a.record_id, a.summary, a.created_at, u.full_name FROM activity_log a LEFT JOIN users u ON u.id = a.user_id
       WHERE a.office_id = ? ORDER BY a.created_at DESC LIMIT ?`,
    ).bind(c.get('office').id, Math.min(Number(c.req.query('limit') || 100), 500)).all();
    return c.json({ items: r.results });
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
    const b = await body(c);
    const s = String(b.status ?? '');
    if (!['waiting', 'meeting', 'done', 'left'].includes(s)) throw bad('Invalid status');
    await c.env.DB.prepare("UPDATE visitors SET visit_status = ?, updated_at = datetime('now') WHERE id = ? AND office_id = ?").bind(s, c.req.param('id'), c.get('office').id).run();
    return c.json({ ok: true });
  });
}
