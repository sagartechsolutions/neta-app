import type { Lang } from './format';
import type { OfficeRef } from './api';
import { partyByName } from '../../shared/library/parties';
import { mainOf, paperOf as paperOfProfile, positionsOf, type Paper, type Position } from '../../shared/positions';

// Letterhead, signature and branding for an office. Stored as JSON on the office.
export type LhLines = { name?: string; designation?: string; line2?: string; address?: string };
export type OfficeProfile = {
  theme?: string;
  sidebar?: 'brand' | 'light';
  print_letterhead?: boolean;
  inward_format?: string;
  inward_reset?: 'fy' | 'year' | 'never';
  outward_reset?: 'fy' | 'year' | 'never';
  letterhead_style?: 'classic' | 'band' | 'modern' | 'minimal';
  lh?: Partial<Record<Lang, LhLines>>;
  phone?: string; email?: string; website?: string;
  logo_key?: string; photo_key?: string; signature_key?: string; stamp_key?: string;
  outward_format?: string;
  default_lang?: Lang;
  date_style?: string;
  dev_digits?: boolean;
  footer?: string;
  greeting_sign?: string;
  /** Id of the office's party from the ready list (shared/library/parties.ts), when one was picked (or, from parseProfile, when the typed name matches one). The party's name stays in `office.party`. */
  party_id?: string;
  /** The leader's posts (Round 5, positions part; at most 5). Absent: one post made from the office columns (positionsOf). */
  positions?: Position[];
  /** The printed letterhead paper, by post id (Round 5, positions part). */
  paper?: Record<string, Paper>;
};

type PostOfficeRef = Pick<OfficeRef, 'level' | 'constituency' | 'district'>;

/** The office's posts (removed ones included, for old letters); the main post follows the office columns. */
export const postsOf = (office: PostOfficeRef, profile?: OfficeProfile | null): Position[] => positionsOf(office, profile);
/** The posts in use (not removed), in the office's order. */
export const livePosts = (office: PostOfficeRef, profile?: OfficeProfile | null): Position[] => postsOf(office, profile).filter((p) => !p.archived);

/**
 * The body of a profile save (PATCH /info) from a page that read `saved`: the profile, and what the page read of the posts
 * and paper (`base`). The server changes a post, its paper or the main post only where this save differs from what the page
 * read, so it keeps what another phone saved meanwhile. The posts go only when this page changed them; they are then as
 * postsOf reads them, like `base`, so a post the page did not change compares equal.
 */
export function profileSave(office: PostOfficeRef, saved: OfficeProfile, next: OfficeProfile) {
  const profile = { ...next };
  if (JSON.stringify(next.positions ?? null) === JSON.stringify(saved.positions ?? null)) delete profile.positions;
  return { profile, base: { positions: postsOf(office, saved), paper: saved.paper ?? null } };
}

/** The office's main post: the post marked main, else the first one that is not removed (shared/positions.ts positionsOf). */
export function mainPosition(office: PostOfficeRef, profile?: OfficeProfile | null): Position {
  return mainOf(positionsOf(office, profile));
}

/** The paper a post prints on (saved per post; else from the office's old "print the letterhead" setting). */
export const paperOf = (profile: OfficeProfile | null | undefined, postId?: string | null): Paper => paperOfProfile(profile, postId);

/** Words in a language, else in the nearest one (Hindi and Marathi share the script), else any. */
const wordIn = (w: Partial<Record<Lang, string>> | undefined, lang: Lang) =>
  w ? w[lang] || w[lang === 'hi' ? 'mr' : lang === 'mr' ? 'hi' : 'en'] || w.en || w.mr || w.hi || '' : '';

/** The post in words (its own words, else the usual title of its kind). */
export const postTitle = (pos: Position, lang: Lang) => wordIn(pos.title, lang) || levelTitle(pos.kind, lang);

const AREA_KIND_W: Record<string, Record<Lang, string>> = {
  mla: { en: 'Assembly Constituency', mr: 'विधानसभा मतदारसंघ', hi: 'विधानसभा क्षेत्र' },
  mp: { en: 'Lok Sabha Constituency', mr: 'लोकसभा मतदारसंघ', hi: 'लोकसभा क्षेत्र' },
  district: { en: 'District', mr: 'जिल्हा', hi: 'जिला' },
};
/**
 * The post's area as a letterhead line. Picked from the ready list: "<name> Assembly Constituency" and the like in the
 * language; typed: as today, "constituency, district".
 */
export function areaLine(pos: Position, lang: Lang): string {
  const name = wordIn(pos.area_names, lang);
  if (name && pos.area_code) {
    const k = pos.area_code.startsWith('MH-AC-') ? 'mla' : pos.area_code.startsWith('MH-PC-') ? 'mp' : pos.area_code.startsWith('MH-D-') ? 'district' : '';
    if (k) return `${name} ${AREA_KIND_W[k][lang]}`;
  }
  return [pos.area, pos.district].filter(Boolean).join(', ');
}

/** The post a letter is written as: by id; unknown or missing: the office's first post 'p0' (old letters), else the main post. */
export function postById(office: PostOfficeRef, profile: OfficeProfile | null | undefined, id?: string | null): Position {
  const all = positionsOf(office, profile);
  return all.find((p) => p.id === (id || 'p0')) ?? mainOf(all);
}

/**
 * Letterhead and signature lines of each post a letter is written as. Old letters (no post ids): as before, the
 * designation in the letter's language, else the usual title of the post (never words of another language).
 */
export function postLines(office: PostOfficeRef, profile: OfficeProfile | null | undefined, lang: Lang, ids?: string[] | null) {
  const list = (ids?.length ? ids : ['p0']).map((id) => postById(office, profile, id)).filter((p, i, a) => a.findIndex((q) => q.id === p.id) === i);
  return list.map((p) => ({
    id: p.id,
    designation: p.lh?.[lang]?.designation || (ids?.length ? postTitle(p, lang) : p.title?.[lang] || levelTitle(p.kind, lang)),
    line2: p.lh?.[lang]?.line2 || areaLine(p, lang),
    address: p.lh?.[lang]?.address || '',
    logo_key: p.logo_key,
    // The area line is the ready list's ("Shirur Assembly Constituency"), not typed.
    listed: !p.lh?.[lang]?.line2 && !!wordIn(p.area_names, lang) && !!p.area_code,
  }));
}

/**
 * The signature designation: one line per post ("designation, area"). With one post: exactly as before. An area from
 * the ready list already names the house, so it is not said twice ("आमदार, शिरूर विधानसभा मतदारसंघ").
 */
export const signLines = (office: PostOfficeRef, profile: OfficeProfile | null | undefined, lang: Lang, ids?: string[] | null) =>
  postLines(office, profile, lang, ids).map((x) => {
    const d = x.listed ? x.designation.split(', ').filter((w, i) => i === 0 || !x.line2.includes(w)).join(', ') : x.designation;
    return [d, x.line2].filter(Boolean).join(', ');
  }).join('\n');

// The posts a new letter is written as: the last choice on this phone (posts still in use, at most 3), else the main post.
const LAST_POSTS = 'neta_letter_posts:';
export function letterPostIds(office: OfficeRef, profile?: OfficeProfile | null): string[] {
  const live = livePosts(office, profile).map((p) => p.id);
  let last: unknown = null;
  try { last = JSON.parse(localStorage.getItem(LAST_POSTS + office.id) || 'null'); } catch { /* none */ }
  const ids = Array.isArray(last) ? live.filter((id) => last.includes(id)).slice(0, 3) : [];
  return ids.length ? ids : [mainPosition(office, profile).id];
}
export const rememberLetterPosts = (officeId: string, ids: string[]) => { try { localStorage.setItem(LAST_POSTS + officeId, JSON.stringify(ids)); } catch { /* private mode */ } };

/** What of a letter says which posts it is written as and how it prints. */
type LetterPosts = { post_ids?: string[]; show_letterhead: boolean; lang: Lang };

/**
 * The letter as its PDF and WhatsApp copy shows it. On printed paper with "Add the letterhead to PDF and WhatsApp copies",
 * the letterhead the app makes for the paper's post (the other posts stay in the signature lines). `bottomMm`: the paper's
 * space at the bottom, for letters printed without the letterhead. `pdf: false` (Word files, printed on the paper): the
 * letter as it prints. Old letters: unchanged.
 */
export function copyDoc<D extends LetterPosts>(d: D, profile: OfficeProfile, pdf = true): { d: D; bottomMm?: number } {
  if (!d.post_ids?.length) return { d };
  const paper = paperOf(profile, d.post_ids[0]);
  if (pdf && !d.show_letterhead && paper.printed && paper.pdf_lh !== false) return { d: { ...d, show_letterhead: true, post_ids: d.post_ids.slice(0, 1) } };
  return { d, bottomMm: d.show_letterhead ? undefined : paper.bottom_mm };
}

/** The logos of the posts a letter is written as (to put inside PDF and Word files). */
export const postLogoKeys = (d: LetterPosts, office: PostOfficeRef, profile: OfficeProfile): string[] =>
  d.post_ids?.length ? postLines(office, profile, d.lang, d.post_ids).map((x) => x.logo_key).filter((k): k is string => !!k) : [];

/**
 * The name of the leader's area (constituency, ward or village) in a language, for headings like "Works in <area>":
 * the main post's area as picked from the ready list, else as typed, else the office's constituency, or ''.
 */
export function areaName(office: Pick<OfficeRef, 'constituency'> & Partial<PostOfficeRef>, profile?: OfficeProfile | null, lang: Lang = 'en'): string {
  const m = mainPosition({ level: office.level ?? '', constituency: office.constituency, district: office.district }, profile);
  return wordIn(m.area_names, lang) || m.area || office.constituency || '';
}

/**
 * The office profile. When the office typed its party before the ready list existed (no `party_id` saved), `party_id` is
 * filled in from the typed name when it clearly names a party, so its badge shows. Nothing is saved by this.
 * Pass only `{ profile }` to read what is saved, without that.
 */
export function parseProfile(o?: Pick<OfficeRef, 'profile'> & { party?: string | null } | null): OfficeProfile {
  let p: OfficeProfile = {};
  try { const v: unknown = o?.profile ? JSON.parse(o.profile) : {}; if (v && typeof v === 'object' && !Array.isArray(v)) p = v as OfficeProfile; } catch { /* unreadable: defaults */ }
  if (!p.party_id && o?.party) { const m = partyByName(o.party); if (m) p = { ...p, party_id: m.id }; }
  return p;
}

const LEVEL_TITLES: Record<string, Record<Lang, string>> = {
  sarpanch: { en: 'Sarpanch', mr: 'सरपंच', hi: 'सरपंच' },
  gram_panchayat_member: { en: 'Member, Gram Panchayat', mr: 'सदस्य, ग्रामपंचायत', hi: 'सदस्य, ग्राम पंचायत' },
  panchayat_samiti: { en: 'Member, Panchayat Samiti', mr: 'सदस्य, पंचायत समिती', hi: 'सदस्य, पंचायत समिति' },
  zilla_parishad: { en: 'Member, Zilla Parishad', mr: 'सदस्य, जिल्हा परिषद', hi: 'सदस्य, जिला परिषद' },
  corporator: { en: 'Corporator', mr: 'नगरसेवक', hi: 'पार्षद' },
  mayor: { en: 'Mayor', mr: 'महापौर', hi: 'महापौर' },
  mla: { en: 'Member of Legislative Assembly', mr: 'आमदार, विधानसभा', hi: 'विधायक' },
  mlc: { en: 'Member of Legislative Council', mr: 'आमदार, विधान परिषद', hi: 'विधान परिषद सदस्य' },
  mp: { en: 'Member of Parliament', mr: 'खासदार', hi: 'सांसद' },
  minister: { en: 'Minister', mr: 'मंत्री', hi: 'मंत्री' },
  party_office_bearer: { en: 'Office Bearer', mr: 'पदाधिकारी', hi: 'पदाधिकारी' },
  other: { en: '', mr: '', hi: '' },
};

// State names as people say them. The English name is what is saved.
const STATE_W: Record<string, [string, string]> = {
  Maharashtra: ['महाराष्ट्र', 'महाराष्ट्र'], 'Andhra Pradesh': ['आंध्र प्रदेश', 'आंध्र प्रदेश'], 'Arunachal Pradesh': ['अरुणाचल प्रदेश', 'अरुणाचल प्रदेश'],
  Assam: ['आसाम', 'असम'], Bihar: ['बिहार', 'बिहार'], Chhattisgarh: ['छत्तीसगड', 'छत्तीसगढ़'], Goa: ['गोवा', 'गोवा'], Gujarat: ['गुजरात', 'गुजरात'],
  Haryana: ['हरियाणा', 'हरियाणा'], 'Himachal Pradesh': ['हिमाचल प्रदेश', 'हिमाचल प्रदेश'], Jharkhand: ['झारखंड', 'झारखंड'], Karnataka: ['कर्नाटक', 'कर्नाटक'],
  Kerala: ['केरळ', 'केरल'], 'Madhya Pradesh': ['मध्य प्रदेश', 'मध्य प्रदेश'], Manipur: ['मणिपूर', 'मणिपुर'], Meghalaya: ['मेघालय', 'मेघालय'],
  Mizoram: ['मिझोराम', 'मिज़ोरम'], Nagaland: ['नागालँड', 'नागालैंड'], Odisha: ['ओडिशा', 'ओडिशा'], Punjab: ['पंजाब', 'पंजाब'], Rajasthan: ['राजस्थान', 'राजस्थान'],
  Sikkim: ['सिक्कीम', 'सिक्किम'], 'Tamil Nadu': ['तमिळनाडू', 'तमिलनाडु'], Telangana: ['तेलंगणा', 'तेलंगाना'], Tripura: ['त्रिपुरा', 'त्रिपुरा'],
  'Uttar Pradesh': ['उत्तर प्रदेश', 'उत्तर प्रदेश'], Uttarakhand: ['उत्तराखंड', 'उत्तराखंड'], 'West Bengal': ['पश्चिम बंगाल', 'पश्चिम बंगाल'],
  'Andaman and Nicobar Islands': ['अंदमान आणि निकोबार बेटे', 'अंडमान और निकोबार द्वीपसमूह'], Chandigarh: ['चंदीगड', 'चंडीगढ़'],
  'Dadra and Nagar Haveli and Daman and Diu': ['दादरा आणि नगर हवेली आणि दमण आणि दीव', 'दादरा और नगर हवेली और दमन और दीव'], Delhi: ['दिल्ली', 'दिल्ली'],
  'Jammu and Kashmir': ['जम्मू आणि काश्मीर', 'जम्मू और कश्मीर'], Ladakh: ['लडाख', 'लद्दाख'], Lakshadweep: ['लक्षद्वीप', 'लक्षद्वीप'], Puducherry: ['पुदुच्चेरी', 'पुडुचेरी'],
};
/** A state's name in the person's language (the saved value is the English name). */
export const stateName = (st: string, lang: Lang) => (lang === 'en' ? st : STATE_W[st]?.[lang === 'mr' ? 0 : 1] ?? st);

export function levelTitle(level: string, lang: Lang) {
  return LEVEL_TITLES[level]?.[lang] ?? '';
}

/**
 * Letterhead lines for a language, falling back to office details. `ids`: the posts a letter is written as (old letters
 * and other papers: none, so the office's first post, exactly as before); `posts` has the lines of each of them, the
 * other keys those of the first.
 */
export function lhFor(p: OfficeProfile, o: { leader_name?: string; level?: string; constituency?: string | null; district?: string | null }, lang: Lang, ids?: string[] | null): Required<LhLines> & { posts: { designation: string; line2: string }[]; logo_key?: string } {
  const l = p.lh?.[lang] ?? {};
  const en = p.lh?.en ?? {};
  const posts = postLines({ level: o.level ?? '', constituency: o.constituency, district: o.district }, p, lang, ids);
  return {
    name: l.name || (lang === 'en' ? en.name : '') || o.leader_name || '',
    designation: posts[0].designation,
    line2: posts[0].line2,
    address: posts[0].address || l.address || en.address || '',
    posts: posts.map((x) => ({ designation: x.designation, line2: x.line2 })),
    logo_key: posts[0].logo_key,
  };
}
