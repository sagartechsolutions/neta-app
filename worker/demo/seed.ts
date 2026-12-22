// The demo office: a full sample office (MLA Junnar, a team of 8 with different access, data in every section) that
// anyone can log in to for showing the app. Built on a local test server through the real API (scripts/demo/build.ts)
// and saved as rows (scripts/demo/export.py → snapshot.json). It is its own office with its own accounts, so it never
// mixes with real offices. Every date moves forward with today, so the demo always looks current.
//
// Loaded once by itself when a new snapshot ships, and again whenever the platform admin presses "Reset demo office"
// (POST /api/admin/demo/reset), which also wipes whatever visitors changed. Logins: worker/demo/README.md.
import SNAPSHOT from './snapshot.json';

type Snap = { built: string; office_id: string; office_tables: string[]; tables: { name: string; cols: string[]; rows: unknown[][] }[] };
const S = SNAPSHOT as unknown as Snap;
export const DEMO_OFFICE_ID = S.office_id;
const KEY = 'demo_snapshot';

const DAY = 864e5;
const istDay = (ms: number) => Math.floor((ms + 5.5 * 3600e3) / DAY);
/** Moves every date and date-time in a value (also inside JSON text) forward by `days`. */
function shift(v: unknown, days: number): unknown {
  if (typeof v !== 'string' || !days) return v;
  return v.replace(/(?<![\w-])(20\d\d)-(\d\d)-(\d\d)(?![\d])/g, (m, y, mo, d) => {
    const t = Date.UTC(Number(y), Number(mo) - 1, Number(d));
    if (isNaN(t)) return m;
    return new Date(t + days * DAY).toISOString().slice(0, 10);
  });
}

/** Is this one of the demo office's logins? They are shared by everyone who tries the app, so nobody may lock the others out. */
export const isDemoUser = async (db: D1Database, userId: string) =>
  !!(await db.prepare('SELECT 1 FROM office_members WHERE office_id = ? AND user_id = ?').bind(DEMO_OFFICE_ID, userId).first());

/** Removes the demo office, everything in it and its accounts. */
function wipe(db: D1Database): D1PreparedStatement[] {
  const users = S.tables.find((t) => t.name === 'users');
  const ids = users ? users.rows.map((r) => String(r[users.cols.indexOf('id')])) : [];
  const stmts: D1PreparedStatement[] = [];
  for (const t of S.office_tables) if (t !== 'offices') stmts.push(db.prepare(`DELETE FROM "${t}" WHERE office_id = ?`).bind(S.office_id));
  stmts.push(db.prepare('DELETE FROM offices WHERE id = ?').bind(S.office_id));
  for (const id of ids) {
    // Anything a demo account made elsewhere goes too (an office it created, its locked folder, its sessions).
    stmts.push(db.prepare('DELETE FROM office_members WHERE user_id = ?').bind(id));
    stmts.push(db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id));
    stmts.push(db.prepare('DELETE FROM tijori_entries WHERE user_id = ?').bind(id));
    stmts.push(db.prepare('DELETE FROM tijori_vaults WHERE user_id = ?').bind(id));
    stmts.push(db.prepare('DELETE FROM users WHERE id = ?').bind(id));
  }
  return stmts;
}

export async function seedDemo(db: D1Database) {
  const days = istDay(Date.now()) - istDay(Date.parse(S.built));
  const inserts: D1PreparedStatement[] = [];
  for (const t of S.tables) {
    const sql = `INSERT INTO "${t.name}" (${t.cols.map((c) => `"${c}"`).join(', ')}) VALUES (${t.cols.map(() => '?').join(', ')})`;
    for (const r of t.rows) inserts.push(db.prepare(sql).bind(...r.map((v) => (t.name === 'users' && typeof v === 'string' && v.length > 40 ? v : shift(v, days)))));
  }
  const all = [...wipe(db), ...inserts];
  // One batch is one transaction: the demo office is replaced whole, or (on any error) left as it was.
  await db.batch(all);
  await db.prepare('INSERT INTO _meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(KEY, S.built).run();
  return { days, rows: inserts.length };
}

let checked = false;
/**
 * Loads the demo office the first time a new snapshot ships (or when it was never loaded). Only one request loads it: it
 * claims the job first (compare and swap on _meta); a claim older than 3 minutes (a load that died) can be taken again.
 */
export async function ensureDemo(db: D1Database) {
  if (checked) return;
  const cur = (await db.prepare('SELECT v FROM _meta WHERE k = ?').bind(KEY).first<{ v: string }>())?.v ?? null;
  if (cur === S.built) { checked = true; return; }
  // A load under way (3 minutes), or one that failed (tried again after 30 minutes, so a broken load never loops).
  const m = /^(loading|failed):(\d+):/.exec(cur ?? '');
  if (m && Date.now() - Number(m[2]) < (m[1] === 'loading' ? 180e3 : 1800e3)) return;
  const mine = `loading:${Date.now()}:${S.built}`;
  const claim = cur === null
    ? await db.prepare('INSERT OR IGNORE INTO _meta (k, v) VALUES (?, ?)').bind(KEY, mine).run()
    : await db.prepare('UPDATE _meta SET v = ? WHERE k = ? AND v = ?').bind(mine, KEY, cur).run();
  if (!claim.meta.changes) return;
  try { await seedDemo(db); checked = true; } catch (e) {
    await db.prepare('UPDATE _meta SET v = ? WHERE k = ? AND v = ?').bind(`failed:${Date.now()}:${S.built}`, KEY, mine).run();
    throw e;
  }
}
