// Citizens: the same person is never added twice.
//
// Two entries are the same person when the name matches (spaces and case ignored) and nothing else tells them apart:
//   - both have a mobile number and it is the same number, or
//   - one or both have no mobile number and the village / ward is the same (or both have none).
// The same name with a different mobile number, or with a different village, is a different person (common names).
// The same mobile number with a different name is allowed too: families often share one phone.
//
//   POST /o/:id/r/citizens        (in app.ts) refuses a repeat with 409, code citizen_exists, and the entry it matched;
//                                 { allow_duplicate: true } adds it anyway ("Save anyway"). The check and the insert are
//                                 one statement, so two quick taps can never both add.
//   GET  /o/:id/citizens/duplicates   groups of entries that are the same person (already saved before this check)
//   POST /o/:id/citizens/merge        { keep, remove: [] } fills empty details of `keep` from the others, then deletes them
import type { Hono } from 'hono';
import type { Env } from './lib';
import { type C, type Vars, HttpError, bad, body, needRes, logActivity } from './http';

/** SQL for a stored phone as its last 10 digits (old and imported entries may have spaces, dashes or +91). */
const PHONE_SQL = (col: string) => `substr(replace(replace(replace(replace(replace(COALESCE(${col}, ''), ' ', ''), '-', ''), '+', ''), '(', ''), ')', ''), -10)`;
const NAME_SQL = (col: string) => `lower(trim(replace(replace(COALESCE(${col}, ''), '  ', ' '), '  ', ' ')))`;
const VILLAGE_SQL = (col: string) => `lower(trim(COALESCE(${col}, '')))`;

export const normName = (v: unknown) => String(v ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
export const normVillage = (v: unknown) => String(v ?? '').trim().toLowerCase();
export function normPhone(v: unknown) {
  const d = String(v ?? '').replace(/\D/g, '');
  return d.length >= 10 ? d.slice(-10) : d;
}

/** WHERE clause (on table alias `c`) for entries that are the same person as ?2 name, ?3 phone (10 digits or ''), ?4 village. */
const SAME_PERSON = `c.office_id = ?1 AND ${NAME_SQL('c.name')} = ?2 AND (
  (?3 <> '' AND length(${PHONE_SQL('c.phone')}) = 10 AND ${PHONE_SQL('c.phone')} = ?3)
  OR ((?3 = '' OR length(${PHONE_SQL('c.phone')}) < 10) AND ${VILLAGE_SQL('c.village_ward')} = ?4)
)`;

type Existing = { id: string; name: string; phone: string | null; village_ward: string | null };

/**
 * Adds a citizen unless the same person is already there. Returns null when it was added, or the entry it matched.
 * `data` is the cleaned row (app.ts clean()); the phone is stored as its 10 digits when it has them.
 */
export async function insertCitizen(c: C, id: string, data: Record<string, unknown>, allowDuplicate: boolean): Promise<Existing | null> {
  const officeId = c.get('office').id;
  if (data.phone) { const p = normPhone(data.phone); if (p.length === 10) data.phone = p; }
  const cols = ['id', 'office_id', 'created_by', ...Object.keys(data)];
  const vals = [id, officeId, c.get('user').id, ...Object.values(data)];
  const keyArgs = [officeId, normName(data.name), normPhone(data.phone).length === 10 ? normPhone(data.phone) : '', normVillage(data.village_ward)];
  if (allowDuplicate) {
    await c.env.DB.prepare(`INSERT INTO citizens (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`).bind(...vals).run();
    return null;
  }
  // Numbered params: ?1..?4 for the check, then the values. One statement, so two taps at once cannot both insert.
  const valParams = cols.map((_, i) => `?${i + 5}`).join(',');
  const r = await c.env.DB.prepare(`INSERT INTO citizens (${cols.join(',')}) SELECT ${valParams} WHERE NOT EXISTS (SELECT 1 FROM citizens c WHERE ${SAME_PERSON})`)
    .bind(...keyArgs, ...vals).run();
  if (r.meta.changes) return null;
  const found = await c.env.DB.prepare(`SELECT c.id, c.name, c.phone, c.village_ward FROM citizens c WHERE ${SAME_PERSON} ORDER BY c.created_at LIMIT 1`)
    .bind(...keyArgs).first<Existing>();
  return found ?? { id: '', name: String(data.name ?? ''), phone: null, village_ward: null };
}

const MERGE_FILL = ['phone', 'email', 'village_ward', 'address', 'gender', 'occupation', 'dob', 'anniversary'];

export function registerCitizens(app: Hono<{ Bindings: Env; Variables: Vars }>) {
  app.get('/o/:officeId/citizens/duplicates', async (c: C) => {
    needRes(c, 'citizens', 'read');
    const officeId = c.get('office').id;
    const rows = (await c.env.DB.prepare('SELECT * FROM citizens WHERE office_id = ? ORDER BY created_at LIMIT 20000').bind(officeId).all<Record<string, unknown>>()).results;
    // Group by name; inside a name, join entries that cannot be told apart (same phone, or no phone and same village).
    const byName = new Map<string, Record<string, unknown>[]>();
    for (const r of rows) { const k = normName(r.name); if (!k) continue; (byName.get(k) ?? byName.set(k, []).get(k)!).push(r); }
    const groups: Record<string, unknown>[][] = [];
    for (const list of byName.values()) {
      if (list.length < 2) continue;
      const parent = list.map((_, i) => i);
      const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j];
        const pa = normPhone(a.phone), pb = normPhone(b.phone);
        const same = pa.length === 10 && pb.length === 10 ? pa === pb : normVillage(a.village_ward) === normVillage(b.village_ward);
        if (same) parent[find(j)] = find(i);
      }
      const sets = new Map<number, Record<string, unknown>[]>();
      list.forEach((r, i) => { const k = find(i); (sets.get(k) ?? sets.set(k, []).get(k)!).push(r); });
      for (const s of sets.values()) if (s.length > 1) groups.push(s);
    }
    return c.json({ groups: groups.slice(0, 300), total: groups.length });
  });

  app.post('/o/:officeId/citizens/merge', async (c: C) => {
    needRes(c, 'citizens', 'write');
    needRes(c, 'citizens', 'remove');
    const officeId = c.get('office').id;
    const b = await body(c);
    const keep = String(b.keep ?? '');
    const remove = Array.isArray(b.remove) ? [...new Set(b.remove.map(String))].filter((x) => x && x !== keep).slice(0, 50) : [];
    if (!keep || !remove.length) throw bad('Choose the entry to keep and the ones to join into it');
    const ids = [keep, ...remove];
    const rows = (await c.env.DB.prepare(`SELECT * FROM citizens WHERE office_id = ? AND id IN (${ids.map(() => '?').join(',')})`).bind(officeId, ...ids).all<Record<string, unknown>>()).results;
    const main = rows.find((r) => r.id === keep);
    const others = rows.filter((r) => r.id !== keep);
    if (!main || others.length !== remove.length) throw new HttpError(404, 'Not found');
    if (others.some((o) => normName(o.name) !== normName(main.name))) throw bad('Only entries with the same name can be joined');
    // Empty details of the kept entry are filled from the others; tags and notes are joined, nothing is lost.
    const set: Record<string, unknown> = {};
    for (const f of MERGE_FILL) if (!main[f]) { const v = others.find((o) => o[f])?.[f]; if (v) set[f] = v; }
    const tags = [...new Set([main, ...others].flatMap((r) => String(r.tags ?? '').split(',').map((t) => t.trim()).filter(Boolean)))].join(', ');
    if (tags && tags !== String(main.tags ?? '')) set.tags = tags.slice(0, 1000);
    const notes = [main, ...others].map((r) => String(r.notes ?? '').trim()).filter(Boolean);
    const joinedNotes = [...new Set(notes)].join('\n\n');
    if (joinedNotes && joinedNotes !== String(main.notes ?? '').trim()) set.notes = joinedNotes.slice(0, 50000);
    const stmts: D1PreparedStatement[] = [];
    const keys = Object.keys(set);
    if (keys.length) stmts.push(c.env.DB.prepare(`UPDATE citizens SET ${keys.map((k) => `${k} = ?`).join(', ')}, updated_at = datetime('now') WHERE id = ? AND office_id = ?`).bind(...Object.values(set), keep, officeId));
    // Files and photos added to the removed entries move to the kept one.
    stmts.push(c.env.DB.prepare(`UPDATE attachments SET record_id = ? WHERE office_id = ? AND resource = 'citizens' AND record_id IN (${remove.map(() => '?').join(',')})`).bind(keep, officeId, ...remove));
    stmts.push(c.env.DB.prepare(`DELETE FROM citizens WHERE office_id = ? AND id IN (${remove.map(() => '?').join(',')})`).bind(officeId, ...remove));
    await c.env.DB.batch(stmts);
    await logActivity(c, 'update', 'citizens', keep, `${String(main.name)} (joined ${remove.length})`);
    return c.json({ ok: true, kept: keep, removed: remove.length });
  });
}
