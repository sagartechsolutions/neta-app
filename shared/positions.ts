// The leader's posts ("पद") and the printed letterhead paper, kept in the office profile (offices.profile JSON: `positions`,
// `paper`), and the places of a post's area (table area_places). Used by the worker and the app; no imports from worker/ or src/.
//
// Rules from the design review: at most 5 posts, letterhead lines at most 150 characters, area codes from the ready list are
// slugs of up to 64 characters; one outward number series per office (no numbering per post), no "letters are written as"
// setting and no "show area" switch. The main post is mirrored into offices.level / constituency / district (worker/app.ts).
import type { Lang } from './library/types';
import { GEO_FIG_KEYS, type GeoFigKey } from './geoTypes';

/** The kind of post: the same keys as `offices.level`. 'party_office_bearer' is shown as "Party leader (party post)". */
export type PostKind = 'sarpanch' | 'gram_panchayat_member' | 'panchayat_samiti' | 'zilla_parishad' | 'corporator' | 'mayor'
  | 'mla' | 'mlc' | 'mp' | 'minister' | 'party_office_bearer' | 'other';
/** Words in the person's languages; a missing language falls back like the letterhead does. */
export type PostWords = Partial<Record<Lang, string>>;
/** The letterhead lines of one post in one language. */
export type PostLetterhead = { designation?: string; line2?: string; address?: string };

export type Position = {
  /** 'p0' = the office's first post (made from the old office columns); new ones 'p' + 6 of [a-z0-9]. */
  id: string;
  kind: PostKind;
  /** Exactly one post that is not archived is the main post (mirrored into offices.level, constituency, district). */
  main?: boolean;
  /** The post in words; needed for 'other' and 'party_office_bearer'. At most POST_LIMITS.title each. */
  title?: PostWords;
  /** Constituency, ward, village or district as written. */
  area?: string;
  /** The area's name in each language, when it was picked from the ready list. */
  area_names?: PostWords;
  /** Ready-list id, e.g. 'MH-AC-197' (AREA_CODE_RE). */
  area_code?: string;
  district?: string;
  /** Letterhead lines of this post, per language. */
  lh?: Partial<Record<Lang, PostLetterhead>>;
  /** The post's own logo; must start with '<officeId>/'. */
  logo_key?: string;
  /** "Removed": hidden from pickers, still used by old letters. */
  archived?: boolean;
};

/** The printed letterhead paper of a post (offices.profile `paper`, by post id). Margins in millimetres. */
export type Paper = { printed: boolean; top_mm: number; bottom_mm: number; pdf_lh?: boolean };
export type PaperByPost = Record<string, Paper>;

export const MAX_POSTS = 5;
/**
 * Posts kept in the profile at most, removed ones included (old letters still use those). Past this, PATCH /info lets go
 * of removed posts that no letter was written as.
 */
export const MAX_POSTS_KEPT = 12;
export const POST_LIMITS = { title: 120, area: 120, district: 80, lh_line: 150, area_code: 64 } as const;
/** 'p0', or 'p' + 6 of [a-z0-9]. */
export const POST_ID_RE = /^p(0|[a-z0-9]{6})$/;
export const AREA_CODE_RE = /^[A-Za-z0-9@:_-]{1,64}$/;

/** Post kinds in the order the pickers show them. */
export const POST_KINDS: PostKind[] = ['mla', 'mp', 'mlc', 'minister', 'mayor', 'corporator', 'zilla_parishad', 'panchayat_samiti', 'sarpanch', 'gram_panchayat_member', 'party_office_bearer', 'other'];
/** Posts that must be written in words (there is no fixed title for them). */
export const NEEDS_WORDS: PostKind[] = ['other', 'party_office_bearer'];
/** Names of the post kinds in the pickers (en, mr, hi). */
export const POST_KIND_W: Record<PostKind, [string, string, string]> = {
  mla: ['MLA (Vidhan Sabha)', 'आमदार (विधानसभा)', 'विधायक (विधानसभा)'],
  mp: ['MP (Lok Sabha)', 'खासदार (लोकसभा)', 'सांसद (लोकसभा)'],
  mlc: ['MLC (Vidhan Parishad)', 'आमदार (विधान परिषद)', 'विधान परिषद सदस्य'],
  minister: ['Minister', 'मंत्री', 'मंत्री'],
  mayor: ['Mayor', 'महापौर', 'महापौर'],
  corporator: ['Corporator', 'नगरसेवक', 'पार्षद'],
  zilla_parishad: ['Zilla Parishad member', 'जिल्हा परिषद सदस्य', 'जिला परिषद सदस्य'],
  panchayat_samiti: ['Panchayat Samiti member', 'पंचायत समिती सदस्य', 'पंचायत समिति सदस्य'],
  sarpanch: ['Sarpanch', 'सरपंच', 'सरपंच'],
  gram_panchayat_member: ['Gram Panchayat member', 'ग्रामपंचायत सदस्य', 'ग्राम पंचायत सदस्य'],
  party_office_bearer: ['Party leader (party post)', 'पक्ष नेते (पक्षातील पद)', 'पार्टी नेता (पार्टी पद)'],
  other: ['Other', 'इतर', 'अन्य'],
};
/** Which ready-list kind a post's area is picked from (the others type it; every post may pick its district). */
export const AREA_KIND: Partial<Record<PostKind, 'ac' | 'pc'>> = { mla: 'ac', mp: 'pc' };

/** What positionsOf reads from the office row (offices columns). */
export type PostOffice = { level?: string | null; constituency?: string | null; district?: string | null };
/** What positionsOf reads from the office profile. */
export type PostProfile = { positions?: Position[] | null; lh?: Partial<Record<Lang, { designation?: string; line2?: string }>> | null };

const isKind = (k: unknown): k is PostKind => typeof k === 'string' && (POST_KINDS as string[]).includes(k);

/**
 * The office's posts. Saved posts when the profile has them; otherwise one post `p0` made from the office columns and
 * today's letterhead words, so every office (and every old letter, which has no post ids) reads as before. Nothing is saved.
 * An Other or Party leader post takes its words from the letterhead designation (offices made before posts had words).
 * The main post always follows the office columns (an older app version may still change `level` or `constituency` there):
 * its kind, area and district are taken from them, and its ready-list names are dropped when the area no longer matches.
 */
export function positionsOf(office: PostOffice, profile?: PostProfile | null): Position[] {
  const saved = profile?.positions;
  if (Array.isArray(saved) && saved.length) {
    return saved.map((p) => {
      if (!p.main || p.archived) return p;
      const q: Position = { ...p };
      if (isKind(office.level)) q.kind = office.level;
      const area = office.constituency || undefined;
      if ((q.area || undefined) !== area) { delete q.area_names; delete q.area_code; }
      if (area) q.area = area; else delete q.area;
      if (office.district) q.district = office.district; else delete q.district;
      return q;
    });
  }
  const kind = (office.level || 'other') as PostKind;
  const lh: Partial<Record<Lang, PostLetterhead>> = {};
  const title: PostWords = {};
  for (const lang of ['en', 'mr', 'hi'] as const) {
    const w = profile?.lh?.[lang];
    const lines: PostLetterhead = {};
    if (w?.designation) lines.designation = w.designation;
    if (w?.line2) lines.line2 = w.line2;
    if (Object.keys(lines).length) lh[lang] = lines;
    const t = NEEDS_WORDS.includes(kind) ? text(w?.designation, POST_LIMITS.title) : undefined;
    if (t) title[lang] = t;
  }
  return [{
    id: 'p0',
    kind,
    main: true,
    ...(Object.keys(title).length ? { title } : {}),
    ...(office.constituency ? { area: office.constituency } : {}),
    ...(office.district ? { district: office.district } : {}),
    ...(Object.keys(lh).length ? { lh } : {}),
  }];
}

/** The main post: the one marked main and not removed, else the first not removed. */
export const mainOf = (posts: Position[]): Position => posts.find((p) => p.main && !p.archived) ?? posts.find((p) => !p.archived) ?? posts[0];

/**
 * The paper a post prints on. Saved per post; otherwise from the old office setting: "print the letterhead" off means
 * printed paper with today's spacing (56 mm = 42 mm gap + 14 mm page margin; 14 mm at the bottom) and no letterhead
 * added to PDF copies, so old offices print and share exactly as before.
 */
export function paperOf(profile: { paper?: PaperByPost | null; print_letterhead?: boolean } | null | undefined, postId?: string | null): Paper {
  const p = postId ? profile?.paper?.[postId] : undefined;
  if (p) return p;
  return { printed: profile?.print_letterhead === false, top_mm: 56, bottom_mm: 14, pdf_lh: false };
}
/** Paper of a new office: printed letterhead paper (the default) or plain paper. */
export const newPaper = (printed: boolean): Paper => ({ printed, top_mm: 55, bottom_mm: 20, pdf_lh: true });
export const PAPER_LIMITS = { top: [15, 120], bottom: [10, 80] } as const;

/** A new post id ('p' + 6 of [a-z0-9]) not used yet. */
export function newPostId(taken: string[]): string {
  const abc = 'abcdefghijklmnopqrstuvwxyz0123456789';
  for (;;) {
    let id = 'p';
    for (let i = 0; i < 6; i++) id += abc[Math.floor(Math.random() * abc.length)];
    if (!taken.includes(id)) return id;
  }
}

/** A refusal in plain words (the worker answers it with status 400). */
export class PostError extends Error {}

const text = (v: unknown, max: number): string | undefined => {
  if (typeof v !== 'string') return undefined;
  const s = v.replace(/\s+/g, ' ').trim();
  return s ? s.slice(0, max) : undefined;
};
/** Words in up to three languages (a plain string counts as all of them), each cut to `max`; undefined when empty. */
export function cleanWords(v: unknown, max: number): PostWords | undefined {
  if (typeof v === 'string') { const s = text(v, max); return s ? { en: s, mr: s, hi: s } : undefined; }
  if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
  const o = v as Record<string, unknown>;
  const out: PostWords = {};
  for (const l of ['en', 'mr', 'hi'] as const) { const s = text(o[l], max); if (s) out[l] = s; }
  return Object.keys(out).length ? out : undefined;
}

/**
 * Checks and cleans the posts an app sends (offices.profile `positions`): at most 5 posts in use (12 kept with removed
 * ones), ids unique, exactly one main post in use, words required for Other and Party leader, sizes, the logo inside this
 * office's files. Unknown keys are dropped. Throws PostError in plain words.
 * `prev`: the posts as stored. One of them that had no words (an Other office made before posts had words, with no
 * letterhead designation) keeps saving as it is; the words are asked when a post is added or changed to such a kind.
 */
export function cleanPositions(raw: unknown, officeId: string, prev: Position[] = []): Position[] {
  if (!Array.isArray(raw) || raw.length === 0) throw new PostError('Add at least one post.');
  if (raw.length > MAX_POSTS_KEPT) throw new PostError(`An office can keep at most ${MAX_POSTS_KEPT} posts.`);
  const seen = new Set<string>();
  const out: Position[] = [];
  for (const r of raw) {
    if (!r || typeof r !== 'object') throw new PostError('A post could not be read.');
    const o = r as Record<string, unknown>;
    const id = String(o.id ?? '');
    if (!POST_ID_RE.test(id) || seen.has(id)) throw new PostError('A post could not be read.');
    seen.add(id);
    if (!isKind(o.kind)) throw new PostError('Choose the post from the list.');
    const p: Position = { id, kind: o.kind };
    if (o.main === true) p.main = true;
    const title = cleanWords(o.title, POST_LIMITS.title);
    if (title) p.title = title;
    const area = text(o.area, POST_LIMITS.area);
    if (area) p.area = area;
    const names = cleanWords(o.area_names, POST_LIMITS.area);
    if (o.area_code !== undefined && o.area_code !== null && o.area_code !== '' && (typeof o.area_code !== 'string' || !AREA_CODE_RE.test(o.area_code))) {
      throw new PostError('An area code is up to 64 letters, digits or @ : _ -.');
    }
    const code = typeof o.area_code === 'string' && o.area_code ? o.area_code : undefined;
    if (area && names) p.area_names = names;
    if (area && code) p.area_code = code;
    const district = text(o.district, POST_LIMITS.district);
    if (district) p.district = district;
    if (o.lh && typeof o.lh === 'object' && !Array.isArray(o.lh)) {
      const lh: Partial<Record<Lang, PostLetterhead>> = {};
      for (const l of ['en', 'mr', 'hi'] as const) {
        const w = (o.lh as Record<string, unknown>)[l];
        if (!w || typeof w !== 'object') continue;
        const x = w as Record<string, unknown>;
        for (const k of ['designation', 'line2', 'address'] as const) {
          if (typeof x[k] === 'string' && (x[k] as string).trim().length > POST_LIMITS.lh_line) throw new PostError(`Letterhead lines can be at most ${POST_LIMITS.lh_line} letters long.`);
        }
        const lines: PostLetterhead = {};
        for (const k of ['designation', 'line2', 'address'] as const) { const s = text(x[k], POST_LIMITS.lh_line); if (s) lines[k] = s; }
        if (Object.keys(lines).length) lh[l] = lines;
      }
      if (Object.keys(lh).length) p.lh = lh;
    }
    if (typeof o.logo_key === 'string' && o.logo_key) {
      if (!o.logo_key.startsWith(officeId + '/') || o.logo_key.length > 300) throw new PostError('The logo of a post must be uploaded in this office.');
      p.logo_key = o.logo_key;
    }
    if (o.archived === true) { p.archived = true; delete p.main; }
    const hadNoWords = prev.some((q) => q.id === id && q.kind === p.kind && !q.title);
    if (!p.archived && NEEDS_WORDS.includes(p.kind) && !p.title && !hadNoWords) throw new PostError('Please write your post in words.');
    out.push(p);
  }
  const live = out.filter((p) => !p.archived);
  if (!live.length) throw new PostError('Add at least one post.');
  if (live.length > MAX_POSTS) throw new PostError(`An office can have at most ${MAX_POSTS} posts.`);
  if ((raw as Record<string, unknown>[]).some((r) => r.main === true && r.archived === true)) throw new PostError('Make another post the main post first.');
  // Exactly one main post: the first one marked, else the first post in use.
  const main = live.find((p) => p.main) ?? live[0];
  for (const p of out) { if (p === main) p.main = true; else delete p.main; }
  return out;
}

/** Cleans the paper settings: known post ids only, margins kept inside what a printer can do. */
export function cleanPaper(raw: unknown, postIds: string[]): PaperByPost | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: PaperByPost = {};
  const clamp = (v: unknown, [lo, hi]: readonly [number, number], dflt: number) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.round(Math.min(hi, Math.max(lo, n)) * 10) / 10 : dflt;
  };
  for (const id of postIds) {
    const v = (raw as Record<string, unknown>)[id];
    if (!v || typeof v !== 'object') continue;
    const o = v as Record<string, unknown>;
    out[id] = { printed: o.printed === true, top_mm: clamp(o.top_mm, PAPER_LIMITS.top, 56), bottom_mm: clamp(o.bottom_mm, PAPER_LIMITS.bottom, 14), pdf_lh: o.pdf_lh === true };
  }
  return Object.keys(out).length ? out : undefined;
}

// ---------- Saves from pages opened before a change (PATCH /info) ----------
// Every save of the profile sends the whole profile, posts and paper included, as its page read them. The app also sends what
// the page read (`base`), and a post changes only where the save differs from it: a post added, changed, removed or made main
// on another phone after the page read the office stays as stored. The same field of the same post changed on two phones: the
// later save wins.

type Rec = Record<string, unknown>;
const rec = (v: unknown): Rec => (v && typeof v === 'object' && !Array.isArray(v) ? v as Rec : {});
const recs = (v: unknown): Rec[] => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object' && !Array.isArray(x)) as Rec[] : []);
/** Words as compared (spaces tidied, empty = absent), never cut, so any change shows. */
const said = (v: unknown) => text(v, 1e6) ?? '';
const LH_KEYS = ['designation', 'line2', 'address'] as const;
/** The parts of a post a save changes one by one; an area's ready-list names and code go with its words. */
const POST_PARTS: { keys: (keyof Position)[]; key: (p: Rec) => string }[] = [
  { keys: ['kind'], key: (p) => String(p.kind ?? '') },
  { keys: ['title'], key: (p) => JSON.stringify(cleanWords(p.title, 1e6) ?? null) },
  { keys: ['area', 'area_names', 'area_code'], key: (p) => (said(p.area) ? JSON.stringify([said(p.area), typeof p.area_code === 'string' ? p.area_code : '', cleanWords(p.area_names, 1e6) ?? null]) : '') },
  { keys: ['district'], key: (p) => said(p.district) },
  { keys: ['logo_key'], key: (p) => (typeof p.logo_key === 'string' ? p.logo_key : '') },
  { keys: ['archived'], key: (p) => String(p.archived === true) },
];
const lhLine = (p: Rec, l: Lang, k: (typeof LH_KEYS)[number]) => said(rec(rec(p.lh)[l])[k]);
/** The id of the main post of a list as an app sent it: marked main and not removed, else the first not removed. */
const mainIdOf = (list: Rec[]) => (list.find((p) => p.main === true && p.archived !== true) ?? list.find((p) => p.archived !== true))?.id;

export type PostsMerge = {
  posts: Position[];
  /** This save made another post the main post. */
  mainMoved: boolean;
  /** This save moved the main post or changed its kind, area or district (the office columns follow it). */
  mainChanged: boolean;
};

/**
 * Three-way merge of the posts of a profile save. `stored`: the posts as stored now, read through positionsOf (the main post
 * follows the office columns); `raw`: the stored list itself (null when the office has no saved posts yet); `base`: the posts
 * the saving page read, as positionsOf read them then; `sent`: the posts the save sends (absent: it does not change posts).
 * A part of a post (kind, words, area, district, each letterhead line, logo, removed mark) is taken from `sent` only where it
 * differs from `base`; the main post moves only when the main of `sent` differs from the main of `base`. Posts the page did
 * not read (added elsewhere) and posts the save leaves out stay as stored; a post the page read that is no longer stored
 * (let go of) stays out; a post only in `sent` is new. Unknown values are checked afterwards by cleanPositions.
 * Returns null when the save changes no post: the stored list is then kept exactly as it is.
 */
export function mergePosts(stored: Position[], raw: Position[] | null, base: unknown, sent: unknown): PostsMerge | null {
  const baseList = recs(base), sentList = Array.isArray(sent) ? recs(sent) : null;
  const B = new Map(baseList.map((p) => [p.id, p])), R = new Map((sentList ?? []).map((p) => [p.id, p]));
  const rawById = new Map((raw ?? []).map((p) => [p.id, p]));
  const storedMain = mainOf(stored).id;
  let changed = false, mainChanged = false;
  const out: Position[] = [];
  for (const s of stored) {
    const r = R.get(s.id), b = B.get(s.id);
    const target: Rec = { ...s, lh: s.lh ? { ...s.lh } : undefined };
    let touched = false;
    if (r && b) {
      for (const part of POST_PARTS) {
        if (part.key(r) === part.key(b)) continue;
        for (const k of part.keys) { if (r[k] === undefined || r[k] === null) delete target[k]; else target[k] = r[k]; }
        touched = true;
        if (s.id === storedMain && part.keys.some((k) => k === 'kind' || k === 'area' || k === 'district')) mainChanged = true;
      }
      for (const l of ['en', 'mr', 'hi'] as const) for (const k of LH_KEYS) {
        if (lhLine(r, l, k) === lhLine(b, l, k)) continue;
        const lh = rec(target.lh), lines = { ...rec(lh[l]) };
        const v = rec(rec(r.lh)[l])[k];
        if (typeof v === 'string' && v.trim()) lines[k] = v; else delete lines[k];
        if (Object.keys(lines).length) lh[l] = lines; else delete lh[l];
        target.lh = lh;
        touched = true;
      }
    }
    if (!target.lh || !Object.keys(rec(target.lh)).length) delete target.lh;
    if (touched) changed = true;
    // Untouched: exactly as stored (the main post keeps following the office columns on read).
    out.push(touched ? target as Position : { ...(rawById.get(s.id) ?? s) });
  }
  // Posts this save adds (not stored, and not read by the page: a post the page read that is gone now was let go of).
  for (const r of sentList ?? []) {
    if (typeof r.id !== 'string' || stored.some((s) => s.id === r.id) || B.has(r.id)) continue;
    out.push({ ...r } as Position);
    changed = true;
  }
  const baseMain = mainIdOf(baseList), sentMain = sentList ? mainIdOf(sentList) : baseMain;
  const mainMoved = !!sentList && typeof sentMain === 'string' && sentMain !== baseMain && sentMain !== storedMain;
  const main = mainMoved ? sentMain as string : storedMain;
  const m = out.find((p) => p.id === main);
  if (mainMoved && (!m || m.archived === true)) throw new PostError('This post was removed.');
  if (!mainMoved && m?.archived === true) throw new PostError('Make another post the main post first.');
  if (mainMoved) {
    changed = mainChanged = true;
    // The post that was main keeps what it showed (it no longer follows the office columns).
    const i = out.findIndex((p) => p.id === storedMain), was = stored.find((p) => p.id === storedMain);
    if (i >= 0 && was && JSON.stringify(out[i]) === JSON.stringify(rawById.get(storedMain) ?? was)) out[i] = { ...was };
  }
  if (!changed) return null;
  for (const p of out) { if (p.id === main) p.main = true; else delete p.main; }
  return { posts: out, mainMoved, mainChanged };
}

/** The designation and second line of a letterhead, per language, as older app versions show and send them. */
export type OldLines = Partial<Record<Lang, { designation?: string; line2?: string }>>;
/**
 * Kept in the office profile as `old_view`, written only by PATCH /info (what an app sends there is ignored), for saves from
 * older app versions. Their screens send back the whole profile as they read it and never read it again after their own
 * save, so what they showed must be known to tell a change from a value that is only old:
 * `lh`: the lines before the office first saved posts (what a page that read no posts showed);
 * `print`: the "print the letterhead" setting before the main post had its own paper (what a page that read no paper for
 * its main post showed);
 * `by`: the last older-app page that held lines or a setting other than what it showed: the page (a tag of the login and of
 * the posts and paper it read) and the lines and setting it sent in its last save.
 */
export type OldView = { lh?: OldLines; print?: boolean; by?: { s: string; lh: OldLines; print: boolean } };
const LANGS = ['en', 'mr', 'hi'] as const;
/** A designation or second line as compared and kept: spaces tidied, cut like a post's line. */
const oldLine = (lines: unknown, l: Lang, k: string) => said(rec(rec(lines)[l])[k]).slice(0, POST_LIMITS.lh_line);
/** The designation and second line of a letterhead (`lh`), empty ones left out. */
export function oldLines(lh: unknown): OldLines {
  const out: OldLines = {};
  for (const l of LANGS) {
    const w: { designation?: string; line2?: string } = {};
    for (const k of ['designation', 'line2'] as const) { const v = oldLine(lh, l, k); if (v) w[k] = v; }
    if (Object.keys(w).length) out[l] = w;
  }
  return out;
}
/** `old_view` as stored (anything unreadable is left out). */
export function oldViewOf(v: unknown): OldView {
  const o = rec(v), out: OldView = {};
  if (o.lh && typeof o.lh === 'object' && !Array.isArray(o.lh)) out.lh = oldLines(o.lh);
  if (typeof o.print === 'boolean') out.print = o.print;
  const by = rec(o.by);
  if (typeof by.s === 'string' && by.s) out.by = { s: by.s, lh: oldLines(by.lh), print: by.print !== false };
  return out;
}

/**
 * The designation and second line an older app's page showed, from what it sent back: those of the main post among the posts
 * it read (a post without its own designation shows its words); with no posts read, `before` (OldView `lh`); undefined when
 * that is not known.
 */
export function pageLines(sentPosts: unknown, before?: OldLines): OldLines | undefined {
  const read = recs(sentPosts), shown = read.find((p) => p.id === mainIdOf(read));
  if (!shown) return before;
  const lh: Rec = {};
  for (const l of LANGS) lh[l] = { designation: lhLine(shown, l, 'designation') || said(rec(shown.title)[l]), line2: lhLine(shown, l, 'line2') };
  return oldLines(lh);
}

/**
 * Older app versions have no posts on their letterhead screen: they change the designation and second line in the profile's
 * `lh`, which shows the main post's lines (PATCH /info writes them there), and send the posts back as they read them. Such a
 * change is a change of the main post's own lines; emptying one removes the post's own line, so its words print again.
 * A line counts as changed when it differs from the stored `lh` and from what the page holds: `held`, what this same page
 * sent in its last save (OldView `by`), else what it showed (pageLines; no line changes when that is not known). So a second
 * save from the same screen keeps the lines, or changes them back as typed, and a page opened before another phone saved or
 * changed the posts does not put the old lines back. Nothing else of any post changes. Returns the stored posts with the main
 * post's lines changed, or null when no line changed.
 */
export function linesFromOldApp(stored: Position[], raw: Position[], sentPosts: unknown, sentLh: unknown, storedLh: unknown, before?: OldLines, held?: OldLines): Position[] | null {
  const shown = held ?? pageLines(sentPosts, before);
  const main = mainOf(stored);
  let lh: Rec | null = null;
  for (const l of LANGS) for (const k of ['designation', 'line2'] as const) {
    const v = oldLine(sentLh, l, k);
    if (v === oldLine(storedLh, l, k) || !shown || v === oldLine(shown, l, k)) continue;
    lh ??= { ...rec(main.lh) };
    const lines = { ...rec(lh[l]) };
    if (v) lines[k] = v; else delete lines[k];
    if (Object.keys(lines).length) lh[l] = lines; else delete lh[l];
  }
  if (!lh) return null;
  const was = raw.find((p) => p.id === main.id) ?? main;
  const m: Position = { ...was, lh: lh as Position['lh'] };
  if (!Object.keys(lh).length) delete m.lh;
  return raw.some((p) => p.id === main.id) ? raw.map((p) => (p.id === main.id ? m : { ...p })) : [m];
}

/**
 * The "print the letterhead" setting a page showed, from the posts and paper it sent back; when it read no paper for its
 * main post, `before` (OldView `print`; undefined when not known).
 */
export function printShown(sentPosts: unknown, sentPaper: unknown, before?: boolean): boolean | undefined {
  const id = mainIdOf(recs(sentPosts)) ?? 'p0';
  const p = rec(rec(sentPaper)[String(id)]);
  return typeof p.printed === 'boolean' ? !p.printed : before;
}

/**
 * Three-way merge of the paper per post, like mergePosts: a post's paper is taken from `sent` only where it differs from what
 * the page read (`base`); otherwise it stays as stored. Returns `stored` itself when nothing changes.
 */
export function mergePaper(stored: unknown, base: unknown, sent: unknown): unknown {
  if (!sent || typeof sent !== 'object' || Array.isArray(sent)) return stored;
  const S = rec(stored), Bp = rec(base), Rp = sent as Rec;
  const key = (v: unknown) => JSON.stringify(cleanPaper({ x: v }, ['x'])?.x ?? null);
  const out: Rec = { ...S };
  let changed = false;
  for (const id of Object.keys(Rp)) {
    if (!POST_ID_RE.test(id) || key(Rp[id]) === key(Bp[id]) || !Rp[id] || typeof Rp[id] !== 'object') continue;
    out[id] = Rp[id];
    changed = true;
  }
  return changed ? out : stored;
}

// ---------- Places of a post's area (table area_places) ----------

/** `area`: one root row per post (the constituency, ward or district itself); `segment`: an assembly segment of an MP seat. */
export const PLACE_KINDS = ['area', 'segment', 'taluka', 'village', 'town', 'ward', 'locality'] as const;
export type PlaceKind = (typeof PLACE_KINDS)[number];
/** Kinds a person adds by hand. */
export const LEAF_KINDS: PlaceKind[] = ['village', 'town', 'ward', 'locality'];
/** Figure keys (shared with the ready list, shared/geoTypes.ts). */
export const FIG_KEYS = GEO_FIG_KEYS;
export type PlaceFigures = Partial<Record<GeoFigKey, number>>;
/** One figure of the area itself, with its own year and source: a known key, the electors total, or the office's own figure. */
export type RootFigure = { k: GeoFigKey | 'electors' | 'custom'; label?: string; v: number; y?: string; s?: string };
export const PLACE_LIMITS = { name: 120, rows: 3000, perPost: 6000, rootFigures: 40, label: 60, source: 120, year: 10 } as const;
/** The root row of a post's places always has this code. */
export const ROOT_CODE = 'root';

export type PlaceRow = {
  code?: string; parent?: string | null; kind: PlaceKind; name: string; name_en?: string | null;
  figures?: PlaceFigures | null; fig_year?: string | null; fig_source?: string | null; part?: boolean;
};

const FIGURE_ERROR = 'Figures must be numbers of 0 or more (literacy from 0 to 100).';
/**
 * Figures of a place, known keys only: whole numbers 0 to 1e10 for counts; literacy rate 0 to 100 with two decimals; women per
 * 1000 men a whole number up to 5000. Throws PostError on a number out of range.
 */
export function cleanFigures(raw: unknown): PlaceFigures | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: PlaceFigures = {};
  for (const k of FIG_KEYS) {
    const v = (raw as Record<string, unknown>)[k];
    if (v === undefined || v === null || v === '') continue;
    const n = Number(v);
    if (!Number.isFinite(n) || n < 0 || n > (k === 'literacy_rate' ? 100 : k === 'sex_ratio' ? 5000 : 1e10)) throw new PostError(FIGURE_ERROR);
    out[k] = k === 'literacy_rate' ? Math.round(n * 100) / 100 : Math.round(n);
  }
  return Object.keys(out).length ? out : undefined;
}

/** One place as an app sends it, checked. Throws PostError. */
export function cleanPlaceRow(raw: unknown): PlaceRow {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new PostError('A place could not be read.');
  const o = raw as Record<string, unknown>;
  const kind = String(o.kind ?? 'village') as PlaceKind;
  if (!(PLACE_KINDS as readonly string[]).includes(kind)) throw new PostError('Unknown kind of place.');
  const name = text(o.name, PLACE_LIMITS.name);
  if (!name) throw new PostError('Every place needs a name.');
  const row: PlaceRow = { kind, name };
  if (o.code !== undefined && o.code !== null && o.code !== '') {
    if (typeof o.code !== 'string' || !AREA_CODE_RE.test(o.code)) throw new PostError('A place could not be read.');
    row.code = o.code;
  }
  if (o.parent !== undefined && o.parent !== null && o.parent !== '') {
    if (typeof o.parent !== 'string' || !AREA_CODE_RE.test(o.parent)) throw new PostError('A place could not be read.');
    row.parent = o.parent;
  }
  const en = text(o.name_en, PLACE_LIMITS.name);
  if (en) row.name_en = en;
  if (kind !== 'area') { const f = cleanFigures(o.figures); if (f) row.figures = f; }
  const y = text(o.fig_year, PLACE_LIMITS.year);
  if (y) row.fig_year = y;
  const s = text(o.fig_source, PLACE_LIMITS.source);
  if (s) row.fig_source = s;
  if (o.part === true || o.part === 1) row.part = true;
  return row;
}

/** The figures of the area itself (root row): at most 40, each with its own year and source. */
export function cleanRootFigures(raw: unknown): RootFigure[] {
  // null clears them; anything else that is not a list is refused, so a wrong save never wipes what is stored.
  if (raw === null) return [];
  if (!Array.isArray(raw)) throw new PostError(FIGURE_ERROR);
  const out: RootFigure[] = [];
  for (const r of raw.slice(0, PLACE_LIMITS.rootFigures)) {
    if (!r || typeof r !== 'object') continue;
    const o = r as Record<string, unknown>;
    const k = String(o.k ?? '');
    const known = (FIG_KEYS as readonly string[]).includes(k);
    if (!known && k !== 'electors' && k !== 'custom') continue;
    if (o.v === '' || o.v === null || o.v === undefined) continue;
    const n = Number(o.v);
    if (!Number.isFinite(n) || n < 0 || n > (k === 'literacy_rate' ? 100 : k === 'sex_ratio' ? 5000 : 1e10)) throw new PostError(FIGURE_ERROR);
    const f: RootFigure = { k: k as RootFigure['k'], v: k === 'literacy_rate' ? Math.round(n * 100) / 100 : Math.round(n) };
    if (k === 'custom') { const l = text(o.label, PLACE_LIMITS.label); if (!l) continue; f.label = l; }
    const y = text(o.y, PLACE_LIMITS.year);
    if (y) f.y = y;
    const s = text(o.s, PLACE_LIMITS.source);
    if (s) f.s = s;
    out.push(f);
  }
  return out;
}
