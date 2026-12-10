// Places of each post's area (Round 5, positions part): the constituency, its talukas, villages and towns, with public
// Census figures only (never people or voter lists). Table area_places (migration 13). Everyone in the office reads them
// (as they read works); changing them is the action 'area.edit' (leader and PA by default). No one-time code: public
// reference data, and every change goes in the activity log with counts only.
//
//   GET    /o/:id/areas?post=<pid>     the places of one post (max 6000, in order)
//   GET    /o/:id/areas                villages, towns, wards and localities of every post (for village suggestions)
//   GET    /o/:id/areas?counts=1       how many places of each kind each post has
//   POST   /o/:id/areas/bulk           { post, rows, replace? } at most 3000 rows a call
//   POST   /o/:id/areas                { post, ...row } one place
//   PATCH  /o/:id/areas/:placeId       name, name_en, kind, parent, figures, fig_year, fig_source
//   DELETE /o/:id/areas/:placeId       the place and every place inside it
//   DELETE /o/:id/areas?post=<pid>     "Start again": every place of that post
import type { Hono } from 'hono';
import { needFeature, standing } from './billing';
import { type Env, newId } from './lib';
import { type Vars, type C, HttpError, bad, needRes, needDo, logActivity } from './http';
import {
  LEAF_KINDS, PLACE_LIMITS, POST_ID_RE, PostError, ROOT_CODE, cleanFigures, cleanPlaceRow, cleanRootFigures, positionsOf,
  type PlaceRow, type Position,
} from '../shared/positions';

const MAX_BODY = 1_500_000;
/** One place or one change (the area's own figures included: at most 40 with short labels). */
const MAX_ONE = 64_000;
/** Rows per INSERT statement (one statement per chunk, the rows go as one JSON parameter). */
const CHUNK = 200;

/** The posts of the asking office (saved ones, or the one made from the office columns). */
async function officePosts(c: C): Promise<Position[]> {
  const o = await c.env.DB.prepare('SELECT level, constituency, district, profile FROM offices WHERE id = ?').bind(c.get('office').id)
    .first<{ level: string; constituency: string | null; district: string | null; profile: string | null }>();
  let prof: Record<string, unknown> = {};
  try { prof = JSON.parse(o?.profile || '{}'); } catch { /* unreadable: no saved posts */ }
  return positionsOf(o ?? {}, prof as { positions?: Position[] });
}

/** A post id of this office (the office from the membership guard, never from the request). Removed posts take no new places. */
async function postOf(c: C, v: unknown, forWrite = true): Promise<string> {
  const id = String(v ?? '');
  const p = POST_ID_RE.test(id) ? (await officePosts(c)).find((x) => x.id === id) : undefined;
  if (!p) throw bad('Choose a post of this office.');
  if (forWrite && p.archived) throw bad('This post was removed.');
  return id;
}

/** The request as JSON, refused past `max` characters (the bulk route allows many places, the others one). */
async function bigBody(c: C, max = MAX_BODY): Promise<Record<string, unknown>> {
  const tooMany = () => new HttpError(413, max === MAX_BODY ? 'Too many places at once. Please add them in smaller parts.' : 'This place has too much text. Please shorten it.');
  if (Number(c.req.header('content-length') ?? 0) > max) throw tooMany();
  const t = await c.req.text();
  if (t.length > max) throw tooMany();
  try {
    const v: unknown = JSON.parse(t);
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error();
    return v as Record<string, unknown>;
  } catch { throw bad('Invalid JSON'); }
}

const typedCode = () => {
  const abc = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const a = new Uint8Array(8);
  crypto.getRandomValues(a);
  return 'x' + Array.from(a, (x) => abc[x % abc.length]).join('');
};
const sameName = (s: string) => s.trim().toLowerCase();
const parseJson = (s: unknown) => { if (typeof s !== 'string' || !s) return null; try { return JSON.parse(s); } catch { return null; } };

/**
 * Adds places to one post. Parents must already be there (same office and post) or come earlier in the same call; a typed
 * place (no code) is skipped when a place of the same name is already under the same parent; a code already there is
 * skipped. With `replace` the post's places are removed first, in the same batch.
 */
async function addRows(c: C, postId: string, raw: unknown[], replace: boolean) {
  if (raw.length > PLACE_LIMITS.rows) throw bad(`At most ${PLACE_LIMITS.rows} places can be added at once.`);
  const db = c.env.DB;
  const officeId = c.get('office').id;
  const rows = raw.map((r) => cleanPlaceRow(r));
  const existing = replace ? [] : (await db.prepare('SELECT code, parent, name, kind FROM area_places WHERE office_id = ? AND position_id = ?')
    .bind(officeId, postId).all<{ code: string; parent: string | null; name: string; kind: string }>()).results;
  const codes = new Set(existing.map((r) => r.code));
  const names = new Set(existing.map((r) => `${r.parent ?? ''}|${sameName(r.name)}`));
  const out: (PlaceRow & { code: string })[] = [];
  let skipped = 0;
  for (const r of rows) {
    if (r.kind === 'area') { if ((r.code ?? ROOT_CODE) !== ROOT_CODE || r.parent) throw bad('A place could not be read.'); r.code = ROOT_CODE; }
    else if (r.code === ROOT_CODE) throw bad('A place could not be read.');
    if (r.parent && !codes.has(r.parent)) throw bad('A place is under a taluka that is not in the list.');
    const nk = `${r.parent ?? ''}|${sameName(r.name)}`;
    if (!r.code) {
      if (names.has(nk)) { skipped++; continue; }
      r.code = typedCode();
    } else if (codes.has(r.code)) { skipped++; continue; }
    codes.add(r.code);
    names.add(nk);
    out.push(r as PlaceRow & { code: string });
  }
  // Without "Whole constituency" (shared/features.ts) a post keeps one village, town or ward of its own.
  const leaf = (k: unknown) => ['village', 'town', 'ward', 'locality'].includes(String(k));
  if (out.some((r) => leaf(r.kind)) && existing.filter((r) => leaf((r as { kind?: string }).kind)).length + out.filter((r) => leaf(r.kind)).length > 1
    && (await standing(db, officeId)).locked.includes('constituency')) await needFeature(c, 'constituency');
  if (existing.length + out.length > PLACE_LIMITS.perPost) throw bad(`A post can have at most ${PLACE_LIMITS.perPost} places.`);
  const top = replace ? null : await db.prepare('SELECT MAX(sort) s FROM area_places WHERE office_id = ? AND position_id = ?').bind(officeId, postId).first<{ s: number | null }>();
  const start = (top?.s ?? -1) + 1;
  const stmts: D1PreparedStatement[] = [];
  if (replace) stmts.push(db.prepare('DELETE FROM area_places WHERE office_id = ? AND position_id = ?').bind(officeId, postId));
  for (let i = 0; i < out.length; i += CHUNK) {
    const part = out.slice(i, i + CHUNK).map((r, j) => ({
      id: newId(), code: r.code, parent: r.parent ?? null, kind: r.kind, name: r.name, name_en: r.name_en ?? null,
      figures: r.figures ? JSON.stringify(r.figures) : null, fig_year: r.fig_year ?? null, fig_source: r.fig_source ?? null, part: r.part ? 1 : 0, sort: start + i + j,
    }));
    stmts.push(db.prepare(`INSERT OR IGNORE INTO area_places (id, office_id, position_id, code, parent, kind, name, name_en, figures, fig_year, fig_source, part, sort, created_by)
      SELECT json_extract(value, '$.id'), ?, ?, json_extract(value, '$.code'), json_extract(value, '$.parent'), json_extract(value, '$.kind'), json_extract(value, '$.name'),
        json_extract(value, '$.name_en'), json_extract(value, '$.figures'), json_extract(value, '$.fig_year'), json_extract(value, '$.fig_source'),
        json_extract(value, '$.part'), json_extract(value, '$.sort'), ? FROM json_each(?)`).bind(officeId, postId, c.get('user').id, JSON.stringify(part)));
  }
  let added = 0;
  if (stmts.length) {
    const res = await db.batch(stmts);
    added = res.slice(replace ? 1 : 0).reduce((n, r) => n + (r.meta?.changes ?? 0), 0);
  }
  skipped += out.length - added;
  await logActivity(c, replace ? 'update' : 'create', 'area', postId, `${added} ${added === 1 ? 'place' : 'places'} added${replace ? ' (started again)' : ''}`);
  return { added, skipped };
}

/** Plain-word refusals of shared/positions.ts become 400 answers. */
async function plain<T>(f: () => Promise<T>): Promise<T> {
  try { return await f(); } catch (e) { if (e instanceof PostError) throw bad(e.message); throw e; }
}

export function registerAreas(app: Hono<{ Bindings: Env; Variables: Vars }>) {
  app.get('/o/:officeId/areas', async (c) => {
    needRes(c, 'works', 'read');
    const officeId = c.get('office').id;
    const db = c.env.DB;
    if (c.req.query('counts') !== undefined) {
      const r = await db.prepare('SELECT position_id, kind, COUNT(*) n FROM area_places WHERE office_id = ? GROUP BY position_id, kind').bind(officeId).all();
      return c.json({ counts: r.results });
    }
    const post = c.req.query('post');
    if (!post) {
      const r = await db.prepare(`SELECT position_id, code, kind, name, name_en FROM area_places WHERE office_id = ? AND kind IN (${LEAF_KINDS.map(() => '?').join(', ')})
        ORDER BY position_id, sort LIMIT 12000`).bind(officeId, ...LEAF_KINDS).all();
      return c.json({ places: r.results });
    }
    if (!POST_ID_RE.test(post)) throw bad('Choose a post of this office.');
    const r = await db.prepare(`SELECT id, code, parent, kind, name, name_en, figures, fig_year, fig_source, part, sort FROM area_places
      WHERE office_id = ? AND position_id = ? ORDER BY sort, rowid LIMIT ${PLACE_LIMITS.perPost}`).bind(officeId, post).all<Record<string, unknown>>();
    return c.json({ places: r.results.map((p) => ({ ...p, figures: parseJson(p.figures) })) });
  });

  app.post('/o/:officeId/areas/bulk', async (c) => {
    needDo(c, 'area.edit');
    const b = await bigBody(c);
    const post = await postOf(c, b.post);
    if (!Array.isArray(b.rows)) throw bad('A place could not be read.');
    return c.json(await plain(() => addRows(c, post, b.rows as unknown[], b.replace === true)));
  });

  app.post('/o/:officeId/areas', async (c) => {
    needDo(c, 'area.edit');
    const b = await bigBody(c, MAX_ONE);
    const post = await postOf(c, b.post);
    return c.json(await plain(() => addRows(c, post, [b], false)));
  });

  app.patch('/o/:officeId/areas/:placeId', async (c) => {
    needDo(c, 'area.edit');
    const db = c.env.DB;
    const officeId = c.get('office').id;
    const b = await bigBody(c, MAX_ONE);
    const cur = await db.prepare('SELECT id, code, kind, parent, position_id FROM area_places WHERE id = ? AND office_id = ?').bind(c.req.param('placeId'), officeId)
      .first<{ id: string; code: string; kind: string; parent: string | null; position_id: string }>();
    if (!cur) throw new HttpError(404, 'This place is not in the list any more.');
    await postOf(c, cur.position_id);
    const isRoot = cur.code === ROOT_CODE;
    const set: Record<string, unknown> = {};
    await plain(async () => {
      if (b.name !== undefined || b.kind !== undefined) {
        const row = cleanPlaceRow({ kind: isRoot ? 'area' : b.kind ?? cur.kind, name: b.name ?? 'x' });
        if (b.name !== undefined) set.name = row.name;
        if (!isRoot && b.kind !== undefined) { if (row.kind === 'area') throw new PostError('Unknown kind of place.'); set.kind = row.kind; }
      }
    });
    if (b.name_en !== undefined) set.name_en = typeof b.name_en === 'string' && b.name_en.trim() ? b.name_en.trim().slice(0, PLACE_LIMITS.name) : null;
    if (b.figures !== undefined) await plain(async () => { set.figures = isRoot ? JSON.stringify(cleanRootFigures(b.figures)) : (() => { const f = cleanFigures(b.figures); return f ? JSON.stringify(f) : null; })(); });
    for (const [k, max] of [['fig_year', PLACE_LIMITS.year], ['fig_source', PLACE_LIMITS.source]] as const) {
      if (b[k] !== undefined) set[k] = typeof b[k] === 'string' && (b[k] as string).trim() ? (b[k] as string).trim().slice(0, max) : null;
    }
    if (b.parent !== undefined && !isRoot) {
      const parent = typeof b.parent === 'string' && b.parent ? b.parent : null;
      if (parent) {
        // The new parent is in the same office and post, and is not this place or a place inside it.
        const all = (await db.prepare('SELECT code, parent FROM area_places WHERE office_id = ? AND position_id = ?').bind(officeId, cur.position_id).all<{ code: string; parent: string | null }>()).results;
        const up = new Map(all.map((r) => [r.code, r.parent]));
        if (!up.has(parent)) throw bad('A place is under a taluka that is not in the list.');
        for (let p: string | null | undefined = parent, i = 0; p && i < 60; p = up.get(p), i++) if (p === cur.code) throw bad('A place cannot be inside itself.');
      }
      set.parent = parent;
    }
    const keys = Object.keys(set);
    if (!keys.length) return c.json({ ok: true });
    await db.prepare(`UPDATE area_places SET ${keys.map((k) => `${k} = ?`).join(', ')}, updated_at = datetime('now') WHERE id = ? AND office_id = ?`)
      .bind(...keys.map((k) => set[k]), cur.id, officeId).run();
    await logActivity(c, 'update', 'area', cur.position_id, isRoot && b.figures !== undefined ? 'Figures changed' : '1 place changed');
    return c.json({ ok: true });
  });

  app.delete('/o/:officeId/areas/:placeId', async (c) => {
    needDo(c, 'area.edit');
    const db = c.env.DB;
    const officeId = c.get('office').id;
    const cur = await db.prepare('SELECT code, position_id FROM area_places WHERE id = ? AND office_id = ?').bind(c.req.param('placeId'), officeId)
      .first<{ code: string; position_id: string }>();
    if (!cur) return c.json({ ok: true, removed: 0 });
    const all = (await db.prepare('SELECT code, parent FROM area_places WHERE office_id = ? AND position_id = ?').bind(officeId, cur.position_id).all<{ code: string; parent: string | null }>()).results;
    const kids = new Map<string, string[]>();
    for (const r of all) if (r.parent) kids.set(r.parent, [...(kids.get(r.parent) ?? []), r.code]);
    const gone: string[] = [];
    for (const todo = [cur.code]; todo.length;) { const x = todo.pop()!; gone.push(x); todo.push(...(kids.get(x) ?? [])); }
    const stmts: D1PreparedStatement[] = [];
    for (let i = 0; i < gone.length; i += 500) {
      stmts.push(db.prepare('DELETE FROM area_places WHERE office_id = ? AND position_id = ? AND code IN (SELECT value FROM json_each(?))').bind(officeId, cur.position_id, JSON.stringify(gone.slice(i, i + 500))));
    }
    await db.batch(stmts);
    await logActivity(c, 'delete', 'area', cur.position_id, `${gone.length} ${gone.length === 1 ? 'place' : 'places'} removed`);
    return c.json({ ok: true, removed: gone.length });
  });

  app.delete('/o/:officeId/areas', async (c) => {
    needDo(c, 'area.edit');
    const post = await postOf(c, c.req.query('post'), false);
    const r = await c.env.DB.prepare('DELETE FROM area_places WHERE office_id = ? AND position_id = ?').bind(c.get('office').id, post).run();
    const n = r.meta.changes ?? 0;
    await logActivity(c, 'delete', 'area', post, `${n} ${n === 1 ? 'place' : 'places'} removed (started again)`);
    return c.json({ ok: true, removed: n });
  });
}
