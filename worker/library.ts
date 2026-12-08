// The ready library kept by the platform (owned by the library feature): extra GRs, schemes and notes that the
// platform admin adds between app releases, so offices see new ones without waiting for an update.
// GET /library gives every signed-in person all rows; the phone merges them over the lists that ship with the app
// (src/lib/library.ts): same id replaces, switched off hides, new id adds. /admin/library is for the platform admin only.
import type { Hono } from 'hono';
import type { Env } from './lib';
import { newId } from './lib';
import { type C, type Vars, HttpError, bad, body } from './http';
import { ID_RE, LIB_KINDS, MAX_ENTRY_BYTES, checkLibEntry, libRowId, type LibKind } from '../shared/libraryCheck';

type Row = { id: string; kind: string; data: string; active: number; created_by?: string | null; created_at?: string; updated_at: string | null };

const parse = (s: string): unknown => { try { return JSON.parse(s); } catch { return null; } };
const out = (r: Row) => ({ id: r.id, kind: r.kind, data: parse(r.data), active: r.active ? 1 : 0, updated_at: r.updated_at ?? r.created_at ?? null });
const now = () => new Date().toISOString().replace('T', ' ').slice(0, 19);

/** `{ id }` and nothing else: a row that only switches off a shipped entry. */
const hideOnly = (d: unknown) => !!d && typeof d === 'object' && Object.keys(d).length === 1 && typeof (d as { id?: unknown }).id === 'string' && ID_RE.test((d as { id: string }).id);

function admin(c: C) {
  if (!c.get('user')?.is_admin) throw new HttpError(403, 'Admins only');
}
/** The request body, refused before reading when it is far over the size of one entry. */
async function entryBody(c: C) {
  if (Number(c.req.header('content-length') ?? 0) > 4 * MAX_ENTRY_BYTES) throw new HttpError(413, `The entry is too large: at most ${MAX_ENTRY_BYTES / 1024} KB is allowed`);
  const b = await body(c);
  if (!b || typeof b !== 'object' || Array.isArray(b)) throw bad('Send one JSON object { kind, data }');
  return b;
}
function check(kind: string, data: unknown) {
  const problems = checkLibEntry(kind, data);
  if (problems.length) throw bad(`Please fix: ${problems.slice(0, 15).join('; ')}${problems.length > 15 ? ` (and ${problems.length - 15} more)` : ''}`);
}
const log = (c: C, action: string, recordId: string) =>
  c.env.DB.prepare('INSERT INTO activity_log (id, office_id, user_id, action, resource, record_id, summary) VALUES (?, NULL, ?, ?, ?, ?, ?)')
    .bind(newId(), c.get('user').id, 'admin:' + action, 'library', recordId, recordId.slice(0, 200)).run().catch(() => {});

export function registerLibrary(app: Hono<{ Bindings: Env; Variables: Vars }>) {
  // Any signed-in person (the sign-in check in app.ts runs before this). Small: a few hundred rows at most.
  app.get('/library', async (c) => {
    const rows = await c.env.DB.prepare('SELECT id, kind, data, active, created_at, updated_at FROM library_items ORDER BY kind, id LIMIT 2000').all<Row>();
    return c.json({ items: rows.results.map(out) });
  });

  // Which ready-library GRs this office has already saved (number and link only), so the screen can show "Saved".
  app.get('/o/:officeId/library/saved-grs', async (c) => {
    const rows = await c.env.DB.prepare('SELECT id, gr_no, url FROM grs WHERE office_id = ? LIMIT 5000').bind(c.get('office').id).all<{ id: string; gr_no: string | null; url: string | null }>();
    return c.json({ items: rows.results });
  });

  app.get('/admin/library', async (c) => {
    admin(c);
    const rows = await c.env.DB.prepare(
      `SELECT l.id, l.kind, l.data, l.active, l.created_at, l.updated_at, u.full_name created_by_name
       FROM library_items l LEFT JOIN users u ON u.id = l.created_by ORDER BY COALESCE(l.updated_at, l.created_at) DESC LIMIT 2000`,
    ).all<Row & { created_by_name: string | null }>();
    return c.json({ items: rows.results.map((r) => ({ ...out(r), created_at: r.created_at, created_by_name: r.created_by_name })) });
  });

  app.post('/admin/library', async (c) => {
    admin(c);
    const b = await entryBody(c);
    const kind = String(b.kind ?? '');
    if (!LIB_KINDS.includes(kind as LibKind)) throw bad(`Unknown kind (use ${LIB_KINDS.join(', ')})`);
    const off = b.active === 0 || b.active === false;
    // Switching off an entry that ships with the app needs only its id: { kind, data: { id }, active: 0 }.
    if (!(off && hideOnly(b.data))) check(kind, b.data);
    const data = b.data as { id: string };
    const id = libRowId(kind as LibKind, data.id);
    const has = await c.env.DB.prepare('SELECT id FROM library_items WHERE id = ?').bind(id).first();
    if (has) throw new HttpError(409, `An entry with the id "${data.id}" was already added. Open it in the list and correct it there.`);
    await c.env.DB.prepare('INSERT INTO library_items (id, kind, data, active, created_by, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(id, kind, JSON.stringify(data), off ? 0 : 1, c.get('user').id, now()).run();
    await log(c, 'library_add', id);
    return c.json({ ok: true, id });
  });

  app.patch('/admin/library/:id', async (c) => {
    admin(c);
    const id = c.req.param('id');
    const row = await c.env.DB.prepare('SELECT id, kind, data, active FROM library_items WHERE id = ?').bind(id).first<Row>();
    if (!row) throw new HttpError(404, 'This entry is not in the list any more. Reload the page.');
    const b = await entryBody(c);
    const sets: string[] = [];
    const p: unknown[] = [];
    if (b.data !== undefined) {
      check(row.kind, b.data);
      const data = b.data as { id: string };
      if (libRowId(row.kind as LibKind, data.id) !== row.id) throw bad(`The id cannot be changed here (it is "${row.id.split(':').slice(1).join(':')}"). Add a new entry for a new id.`);
      sets.push('data = ?'); p.push(JSON.stringify(data));
    }
    if (b.active !== undefined) {
      const on = b.active === true || b.active === 1 || b.active === '1';
      if (on && b.data === undefined && hideOnly(parse(row.data))) throw bad('This row only hides an entry that ships with the app. Delete the row to show that entry again.');
      sets.push('active = ?'); p.push(on ? 1 : 0);
    }
    if (!sets.length) throw bad('Nothing to change');
    sets.push('updated_at = ?'); p.push(now());
    await c.env.DB.prepare(`UPDATE library_items SET ${sets.join(', ')} WHERE id = ?`).bind(...p, id).run();
    await log(c, b.data !== undefined ? 'library_edit' : 'library_switch', id);
    return c.json({ ok: true });
  });

  app.delete('/admin/library/:id', async (c) => {
    admin(c);
    const id = c.req.param('id');
    const r = await c.env.DB.prepare('DELETE FROM library_items WHERE id = ?').bind(id).run();
    if (!r.meta.changes) throw new HttpError(404, 'This entry is not in the list any more. Reload the page.');
    await log(c, 'library_delete', id);
    return c.json({ ok: true });
  });
}
