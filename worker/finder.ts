// Scheme finder on the server (owned by the scheme finder feature). The finder itself runs on the phone from the bundled
// lists (shared/library/finder.ts); the server only gives the AI answer when the person taps for it, keeps requests the
// rules did not understand (to improve the word lists), and shows those to the platform admin.
import type { Hono } from 'hono';
import type { Env } from './lib';
import { newId } from './lib';
import { type C, type Vars, HttpError, bad, body, str } from './http';
import { checkAiQuota, complete, logAiUse, officeLine } from './ai';
import { newMeter } from './aiConfig';
import { FUND_SCHEMES } from '../shared/library/fundSchemes';
import type { FundScheme, Lang, Level } from '../shared/library/types';

const LEVELS: Level[] = ['sarpanch', 'gram_panchayat_member', 'panchayat_samiti', 'zilla_parishad', 'corporator', 'mayor', 'mla', 'mlc', 'mp', 'minister', 'party_office_bearer', 'other'];
const AREAS = ['rural', 'urban'];
const COMMUNITIES = ['general', 'sc', 'st', 'vjnt', 'minority', 'obc'];
const LANG_NAME: Record<Lang, string> = { en: 'English', mr: 'Marathi (Devanagari script)', hi: 'Hindi (Devanagari script)' };
/** Requests the rules did not understand, kept per office per day at most. */
const MISS_DAILY = 30;

const pick = <T extends string>(v: unknown, list: readonly T[]): T | undefined => (list.includes(String(v) as T) ? (String(v) as T) : undefined);
const since = (ms: number) => new Date(Date.now() - ms).toISOString().replace('T', ' ').slice(0, 19);
const oneLine = (s: unknown, max: number) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

/** The funds to choose from: the shipped list, with what the platform admin added, corrected or switched off. */
async function catalogue(c: C): Promise<FundScheme[]> {
  const byId = new Map<string, FundScheme>(FUND_SCHEMES.map((f) => [f.id, f]));
  try {
    const rows = await c.env.DB.prepare("SELECT id, data, active FROM library_items WHERE kind = 'fund' LIMIT 500").all<{ id: string; data: string; active: number }>();
    for (const r of rows.results) {
      let f: Partial<FundScheme> | null = null;
      try { f = JSON.parse(r.data) as Partial<FundScheme>; } catch { f = null; }
      const id = String(f?.id || r.id || '');
      if (!id) continue;
      if (!r.active) { byId.delete(id); continue; }
      if (f && f.name && typeof f.name === 'object' && Array.isArray(f.works)) byId.set(id, { ...(f as FundScheme), id });
    }
  } catch { /* the shipped list is enough when the table cannot be read */ }
  return [...byId.values()];
}

function fundLine(f: FundScheme, L: Lang): string {
  const t = (x: { en?: string; mr?: string; hi?: string } | undefined) => oneLine(x?.[L] || x?.en, 160);
  return [
    f.id, t(f.name), f.short ? `short: ${t(f.short)}` : '', `kind: ${f.kind}`, `area: ${(f.area ?? []).join('+') || 'both'}`,
    f.community?.length ? `only for: ${f.community.join('+')}` : '', `works: ${(f.works ?? []).join(' ')}`,
    f.ownFundOf?.length ? `own fund of: ${f.ownFundOf.join('+')}` : '', `about: ${t(f.about)}`, `recommends: ${t(f.whoRecommends)}`,
  ].filter(Boolean).join(' | ');
}

/** Reads `{ picks: [{ id, why }], advice }` out of the AI's text, whatever is around it. */
function parseAnswer(raw: string, ids: Set<string>): { picks: { id: string; why: string }[]; advice: string } {
  const text = String(raw ?? '').trim();
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  let data: { picks?: unknown; advice?: unknown } | null = null;
  if (a >= 0 && b > a) {
    try { data = JSON.parse(text.slice(a, b + 1)) as { picks?: unknown; advice?: unknown }; } catch { data = null; }
  }
  if (!data) return { picks: [], advice: a >= 0 ? '' : oneLine(text, 1200) };
  const seen = new Set<string>();
  const picks: { id: string; why: string }[] = [];
  for (const p of Array.isArray(data.picks) ? data.picks : []) {
    const id = String((p as { id?: unknown })?.id ?? '').trim();
    if (!ids.has(id) || seen.has(id)) continue;
    seen.add(id);
    picks.push({ id, why: oneLine((p as { why?: unknown })?.why, 300).replace(/[—–]/g, '-') });
    if (picks.length >= 6) break;
  }
  return { picks, advice: String(data.advice ?? '').replace(/[—–]/g, '-').trim().slice(0, 1200) };
}

export function registerFinder(app: Hono<{ Bindings: Env; Variables: Vars }>) {
  // The AI answer: only when the person taps "Ask AI". It may only choose funds from the list it is given.
  app.post('/o/:officeId/scheme-finder/ask', async (c) => {
    const b = (await body(c)) ?? {};
    const text = typeof b.text === 'string' ? str(b.text, 500) : null;
    if (!text) throw bad('Please type the work first');
    const L: Lang = pick(b.lang, ['en', 'mr', 'hi'] as const) ?? 'mr';
    const level = pick(b.level, LEVELS), area = pick(b.area, AREAS), community = pick(b.community, COMMUNITIES);
    const used = await checkAiQuota(c);
    const office = await c.env.DB.prepare('SELECT name, leader_name, level, state, district, constituency, party FROM offices WHERE id = ?')
      .bind(c.get('office').id).first<Record<string, string>>();
    const funds = await catalogue(c);
    const ids = new Set(funds.map((f) => f.id));
    const system = [
      'You help the office of an Indian elected representative (Maharashtra first) find under which government funds and schemes a public work, or help for a person, can be taken up.',
      officeLine(office ?? {}),
      'Choose ONLY from the catalogue below. Each line is: id | name | kind | area | localities it is limited to | kinds of work it allows | whose own fund it is | about | who recommends.',
      'Put the office\'s own fund first when it fits, then local-body and district plan routes, then larger state and central schemes. Respect village / city and locality limits.',
      'Never invent funds, GR numbers, amounts, dates or limits. If nothing in the catalogue fits, return no picks and say plainly in the advice what kind of office to ask.',
      `Write every "why" and the "advice" in ${LANG_NAME[L]}, in plain simple words a village office can follow. No long dashes.`,
      'Answer with strict JSON only, no other text: {"picks":[{"id":"<id from the catalogue>","why":"<one short line>"}],"advice":"<2 to 4 short sentences: what to do first, whom to approach>"}. At most 5 picks, best first.',
      '',
      'Catalogue:',
      ...funds.slice(0, 150).map((f) => fundLine(f, L)),
    ].join('\n');
    const ask = [
      `Request: ${text}`,
      level ? `Office level: ${level}` : '',
      area ? `Place: ${area === 'rural' ? 'village (rural)' : 'town or city (urban)'}` : '',
      community && community !== 'general' ? `Locality: ${community}` : '',
    ].filter(Boolean).join('\n');
    let raw: string;
    const meter = newMeter();
    try {
      raw = await complete(c.env, system, [{ role: 'user', content: ask }], { maxTokens: 1500, meter });
    } catch (e) {
      console.error('scheme finder AI failed', (e as Error).message);
      throw new HttpError(503, 'AI is not available right now. Please try again later.', 'ai_unavailable');
    }
    const answer = parseAnswer(raw, ids);
    const left = await logAiUse(c, 'scheme_finder', used, meter);
    return c.json({ ...answer, left });
  });

  // A request the rules did not understand: kept without any user id, to improve the word lists.
  app.post('/o/:officeId/scheme-finder/miss', async (c) => {
    const b = (await body(c)) ?? {};
    const text = typeof b.text === 'string' ? oneLine(b.text, 200) : '';
    if (!text) throw bad('Nothing to keep');
    const officeId = c.get('office').id;
    const day = since(864e5);
    const r = await c.env.DB.prepare('SELECT COUNT(*) n, SUM(CASE WHEN lower(text) = lower(?) THEN 1 ELSE 0 END) same FROM finder_misses WHERE office_id = ? AND created_at > ?')
      .bind(text, officeId, day).first<{ n: number; same: number | null }>();
    if ((r?.n ?? 0) >= MISS_DAILY || (r?.same ?? 0) > 0) return c.json({ ok: true, kept: false });
    await c.env.DB.prepare('INSERT INTO finder_misses (id, office_id, text, level, area) VALUES (?, ?, ?, ?, ?)')
      .bind(newId(), officeId, text, pick(b.level, LEVELS) ?? null, pick(b.area, AREAS) ?? null).run();
    return c.json({ ok: true, kept: true });
  });

  // For the platform admin: the latest 200 requests that were not understood, grouped by text.
  app.get('/admin/finder-misses', async (c) => {
    if (!c.get('user')?.is_admin) throw new HttpError(403, 'Admins only');
    const rows = await c.env.DB.prepare(
      `SELECT MIN(text) text, COUNT(*) n, COUNT(DISTINCT office_id) offices, MAX(created_at) last,
              GROUP_CONCAT(DISTINCT level) levels, GROUP_CONCAT(DISTINCT area) areas
       FROM (SELECT text, office_id, level, area, created_at FROM finder_misses ORDER BY created_at DESC LIMIT 200)
       GROUP BY lower(text) ORDER BY n DESC, last DESC`,
    ).all<{ text: string; n: number; offices: number; last: string; levels: string | null; areas: string | null }>();
    return c.json({ items: rows.results });
  });
}
