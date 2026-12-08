// The leader's posts ("पद") and the printed letterhead paper, kept in the office profile (offices.profile JSON: `positions`,
// `paper`). Used by the worker and the app; no imports from worker/ or src/.
//
// Round 5 step 0 holds the agreed types and `positionsOf`; the positions part fills in the rest (pickers, cleaning,
// area places). Rules from the design review: at most 5 posts, letterhead lines at most 150 characters, area codes from
// the ready list are slugs of up to 64 characters; one outward number series per office (no numbering per post), no
// "letters are written as" setting and no "show area" switch.
import type { Lang } from './library/types';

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
export const POST_LIMITS = { title: 120, area: 120, district: 80, lh_line: 150, area_code: 64 } as const;
/** 'p0', or 'p' + 6 of [a-z0-9]. */
export const POST_ID_RE = /^p(0|[a-z0-9]{6})$/;
export const AREA_CODE_RE = /^[A-Za-z0-9@:_-]{1,64}$/;

/** What positionsOf reads from the office row (offices columns). */
export type PostOffice = { level?: string | null; constituency?: string | null; district?: string | null };
/** What positionsOf reads from the office profile. */
export type PostProfile = { positions?: Position[] | null; lh?: Partial<Record<Lang, { designation?: string; line2?: string }>> | null };

/**
 * The office's posts. Saved posts when the profile has them; otherwise one post `p0` made from the office columns and
 * today's letterhead words, so every office (and every old letter, which has no post ids) reads as before. Nothing is saved.
 */
export function positionsOf(office: PostOffice, profile?: PostProfile | null): Position[] {
  const saved = profile?.positions;
  if (Array.isArray(saved) && saved.length) return saved;
  const lh: Partial<Record<Lang, PostLetterhead>> = {};
  for (const lang of ['en', 'mr', 'hi'] as const) {
    const w = profile?.lh?.[lang];
    const lines: PostLetterhead = {};
    if (w?.designation) lines.designation = w.designation;
    if (w?.line2) lines.line2 = w.line2;
    if (Object.keys(lines).length) lh[lang] = lines;
  }
  return [{
    id: 'p0',
    kind: (office.level || 'other') as PostKind,
    main: true,
    ...(office.constituency ? { area: office.constituency } : {}),
    ...(office.district ? { district: office.district } : {}),
    ...(Object.keys(lh).length ? { lh } : {}),
  }];
}
