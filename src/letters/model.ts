import { formatDate, todayIso, type DateStyle, type Lang } from '../lib/format';
import { toDevanagariDigits } from '../lib/format'; // Round 5, work part
import type { OfficeRef } from '../lib/api';
import { letterPostIds, lhFor, paperOf, postById, signLines, type OfficeProfile } from '../lib/profile';
import { PARTS, fill, tplById, type Template, type TplKind } from './templates';
import { FOLLOW_STEPS } from './templates'; // Round 5, work part

/**
 * An earlier letter or paper a letter refers to (Round 5, work part). `src`: one of our letters, a paper in the inward /
 * outward register, or typed by hand; `ours`: we sent it; `date` ISO; `step`: 0 = first letter, 1 to 4 = position in the
 * follow-up sequence.
 */
export type LetterRef = { id?: string; src: 'letter' | 'paper' | 'typed'; ours: boolean; no: string; date: string; subject?: string; from?: string; step?: number };

// Everything on a letter is editable. Parts marked *_auto follow the template until the user edits them by hand.
export type LetterDoc = {
  template_id: string | null;
  kind: TplKind;
  lang: Lang;
  values: Record<string, string>;
  ref_no: string;
  date: string;
  date_style: DateStyle;
  dev_digits: boolean;
  place: string;
  to: string; to_auto: boolean;
  subject: string; subject_auto: boolean;
  reference: string;
  heading: string; heading_auto: boolean;
  salutation: string; salutation_auto: boolean;
  body: string; body_auto: boolean;
  closing: string; closing_auto: boolean;
  sign_name: string;
  sign_designation: string;
  cc: string;
  enclosures: string;
  show_letterhead: boolean;
  show_signature: boolean;
  show_stamp: boolean;
  font_size: number;
  issue_id?: string | null;
  project_id?: string | null;
  department?: string | null;
  // Round 5 (optional; old letters have none of them and print exactly as before):
  /** Posts this letter is written as (ids of shared/positions.ts). Absent = the office's main post, as before (positions part). */
  post_ids?: string[];
  /** Earlier letters or papers this letter refers to (work part). Old letters: []. */
  refs?: LetterRef[];
  /** The `reference` text follows `refs` until edited by hand. Old letters: false, so a typed reference stays as typed (work part). */
  reference_auto?: boolean;
  /** The letter this one follows up (the immediate earlier one), or null (work part). */
  follow_of?: string | null;
};

export type CustomTpl = { id: string; name: string; category?: string | null; lang?: string | null; subject?: string | null; body: string };

/** Template values that are dates are shown in the letter's date style. */
export function displayValues(t: Template | undefined, d: Pick<LetterDoc, 'values' | 'lang' | 'date_style' | 'dev_digits' | 'post_ids'>, office: OfficeRef, profile: OfficeProfile, dateText: string) {
  const v: Record<string, string> = { ...d.values };
  for (const f of t?.fields ?? []) {
    if (f.type === 'date' && v[f.key]) v[f.key] = formatDate(v[f.key], d.lang, d.date_style === 'long_day' ? 'long' : d.date_style, d.dev_digits);
    if (f.type === 'number' && v[f.key] && /cost|amount/.test(f.key) && !isNaN(Number(v[f.key]))) v[f.key] = Number(v[f.key]).toLocaleString('en-IN');
  }
  // The first post the letter is written as (old letters: as before).
  const lh = lhFor(profile, office, d.lang, d.post_ids);
  v.leader_name = lh.name;
  v.designation = lh.designation;
  v.constituency = (d.post_ids?.length ? postById(office, profile, d.post_ids[0]).area : office.constituency) ?? '';
  v.office_name = office.name;
  v.phone = profile.phone || office.phone || '';
  v.date = dateText;
  return v;
}

/** Recompute the parts that still follow the template. */
export function applyTemplate(d: LetterDoc, office: OfficeRef, profile: OfficeProfile, custom?: CustomTpl[]): LetterDoc {
  // Round 5, work part: the reference follows the earlier letters until it is typed by hand.
  if (d.reference_auto) d = { ...d, reference: referenceText(d.refs ?? [], d) };
  const L = d.lang;
  const dateText = formatDate(d.date, L, d.date_style, d.dev_digits);
  if (d.template_id?.startsWith('custom:')) return d;
  const t = tplById(d.template_id);
  const vals = displayValues(t, d, office, profile, dateText);
  const out = { ...d };
  if (out.subject_auto) out.subject = t ? fill(t.subject[L], vals, L) : out.subject;
  if (out.body_auto) out.body = t ? fill(t.body[L], vals, L) : out.body;
  if (out.to_auto) out.to = t?.to ? fill(t.to[L], vals, L) : '';
  if (out.heading_auto) out.heading = t?.heading?.[L] ?? '';
  if (out.salutation_auto) out.salutation = t?.salutation?.[L] ?? (t?.kind && t.kind !== 'letter' ? '' : PARTS[L].salutation);
  if (out.closing_auto) out.closing = t?.closing?.[L] ?? (t?.kind && t.kind !== 'letter' ? '' : PARTS[L].closing);
  void custom;
  return out;
}

/**
 * A new letter, written as the posts last chosen on this phone (else the main post), on that post's paper. `post_ids: null`
 * (parseDoc, for a letter saved before posts existed): the office's first post and the old "print the letterhead" setting.
 */
export function newDoc(office: OfficeRef, profile: OfficeProfile, opts: { template_id?: string | null; lang?: Lang; values?: Record<string, string>; issue_id?: string | null; post_ids?: string[] | null } = {}): LetterDoc {
  const lang = opts.lang ?? profile.default_lang ?? 'mr';
  const t = tplById(opts.template_id ?? 'general');
  const post_ids = opts.post_ids === null ? undefined : opts.post_ids?.length ? opts.post_ids : letterPostIds(office, profile);
  const lh = lhFor(profile, office, lang, post_ids);
  const d: LetterDoc = {
    template_id: t?.id ?? 'general',
    kind: t?.kind ?? 'letter',
    lang,
    values: opts.values ?? {},
    ref_no: '',
    date: todayIso(),
    date_style: (profile.date_style as DateStyle) || 'dmy_slash',
    dev_digits: !!profile.dev_digits,
    place: '',
    to: '', to_auto: true,
    subject: '', subject_auto: true,
    reference: '',
    heading: '', heading_auto: true,
    salutation: '', salutation_auto: true,
    body: '', body_auto: true,
    closing: '', closing_auto: true,
    sign_name: lh.name,
    sign_designation: signLines(office, profile, lang, post_ids),
    cc: '',
    enclosures: '',
    show_letterhead: post_ids ? !paperOf(profile, post_ids[0]).printed : profile.print_letterhead !== false,
    show_signature: false,
    show_stamp: false,
    font_size: 12.5,
    issue_id: opts.issue_id ?? null,
    ...(post_ids ? { post_ids } : {}),
  };
  return applyTemplate(d, office, profile);
}

/** When the language changes, follow-the-template parts are rewritten and the signature lines switch language. */
export function switchLang(d: LetterDoc, lang: Lang, office: OfficeRef, profile: OfficeProfile): LetterDoc {
  const oldLh = lhFor(profile, office, d.lang, d.post_ids);
  const lh = lhFor(profile, office, lang, d.post_ids);
  const oldSign = signLines(office, profile, d.lang, d.post_ids);
  return applyTemplate({
    ...d, lang,
    sign_name: d.sign_name === oldLh.name ? lh.name : d.sign_name,
    sign_designation: d.sign_designation === oldSign ? signLines(office, profile, lang, d.post_ids) : d.sign_designation,
  }, office, profile);
}

/**
 * When the posts a letter is written as change (1 to 3), the signature lines follow (unless typed by hand), and "print the
 * letterhead" follows the first post's paper (unless flipped by hand).
 */
export function switchPosts(d: LetterDoc, ids: string[], office: OfficeRef, profile: OfficeProfile): LetterDoc {
  const oldSign = signLines(office, profile, d.lang, d.post_ids);
  const oldShow = d.post_ids?.length ? !paperOf(profile, d.post_ids[0]).printed : profile.print_letterhead !== false;
  return applyTemplate({
    ...d, post_ids: ids,
    sign_designation: d.sign_designation === oldSign ? signLines(office, profile, d.lang, ids) : d.sign_designation,
    show_letterhead: d.show_letterhead === oldShow ? !paperOf(profile, ids[0]).printed : d.show_letterhead,
  }, office, profile);
}

export function parseDoc(row: Record<string, unknown>, office: OfficeRef, profile: OfficeProfile): LetterDoc {
  let saved: Partial<LetterDoc> = {};
  try { saved = row.data ? JSON.parse(String(row.data)) : {}; } catch { /* old letter */ }
  const base = newDoc(office, profile, { template_id: (row.template_id as string) ?? saved.template_id ?? 'general', lang: ((row.lang as Lang) ?? saved.lang ?? 'mr'), post_ids: saved.post_ids ?? null });
  const d: LetterDoc = {
    ...base,
    ...saved,
    ref_no: String(saved.ref_no || row.ref_no || ''),
    date: String(row.letter_date ?? saved.date ?? base.date),
    issue_id: (row.issue_id as string) ?? saved.issue_id ?? null,
    project_id: (row.project_id as string) ?? saved.project_id ?? null,
    department: (row.department as string) ?? saved.department ?? null,
    // Round 5 fields: old letters get no references and keep their typed reference text; post_ids stays as saved (absent = main post).
    refs: Array.isArray(saved.refs) ? saved.refs : [],
    reference_auto: saved.reference_auto === true,
    follow_of: (row.follow_of as string) ?? null, // Round 5, work part: a column, not part of data
  };
  if (!row.data) {
    // Letter made before the letter studio: keep its text exactly.
    Object.assign(d, { template_id: 'general', subject: String(row.subject ?? ''), body: String(row.body ?? ''), to: String(row.addressed_to ?? ''), subject_auto: false, body_auto: false, to_auto: false });
  }
  return d;
}

export function docToRow(d: LetterDoc) {
  // Round 5 fields at their defaults (what parseDoc gives a letter without them) are not stored, so saving an old
  // letter keeps its stored data as before.
  const data: Partial<LetterDoc> = { ...d };
  if (!data.refs?.length) delete data.refs;
  if (!data.reference_auto) delete data.reference_auto;
  delete data.follow_of; // Round 5, work part: kept in its column (sent below when known)
  return {
    lang: d.lang,
    addressed_to: d.to.split('\n').map((s) => s.trim()).filter(Boolean).join(', ').slice(0, 900),
    subject: d.subject || '(no subject)',
    body: plainText(d),
    template_id: d.template_id,
    letter_date: d.date,
    issue_id: d.issue_id ?? null,
    project_id: d.project_id ?? null,
    department: d.department || null,
    data,
    ...(d.follow_of !== undefined ? { follow_of: d.follow_of } : {}), // Round 5, work part
  };
}

/** Plain text of the letter, for copying, WhatsApp and search. */
export function plainText(d: LetterDoc): string {
  const P = PARTS[d.lang];
  const date = formatDate(d.date, d.lang, d.date_style, d.dev_digits);
  const lines: string[] = [];
  if (d.heading) lines.push(d.heading, '');
  if (d.ref_no || d.kind === 'letter') lines.push(`${P.ref}: ${d.ref_no || '____'}    ${P.date}: ${date}`, '');
  if (d.to) lines.push(P.to, d.to, '');
  if (d.subject && d.kind !== 'certificate') lines.push(`${P.subject}: ${d.subject}`);
  if (d.reference) lines.push(`${P.reference}: ${d.reference}`);
  if (d.subject || d.reference) lines.push('');
  if (d.salutation) lines.push(d.salutation, '');
  lines.push(d.body, '');
  if (d.closing) lines.push(d.closing);
  lines.push('', d.sign_name, d.sign_designation);
  if (d.kind !== 'letter') lines.push(`${P.place}: ${d.place}`, `${P.date}: ${date}`);
  if (d.enclosures) lines.push('', `${P.enclosures}: ${d.enclosures}`);
  if (d.cc) lines.push('', `${P.cc}:`, d.cc);
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export const blanksIn = (d: LetterDoc) => {
  const all = [d.to, d.subject, d.body, d.reference].join('\n').match(/\[[^\]\n]{1,60}\]/g) ?? [];
  return [...new Set(all)];
};

// ======================================================================================================================
// Round 5, work part: references to earlier letters and follow-up letters. Everything below belongs to that part.
// ======================================================================================================================

/** Step of a letter in a follow-up sequence, from its format: 0 = a first letter, 1 to 4 = reminder 1, 2, final, escalation. */
export const stepOf = (templateId?: string | null) => {
  const i = (FOLLOW_STEPS as readonly string[]).indexOf(String(templateId ?? ''));
  return i < 0 ? 0 : i + 1;
};

const REF_WORDS: Record<Lang, { our: string; ourReminder: string; your: string; no: string; dated: string; from: (who: string) => string }> = {
  mr: { our: 'आमचे पत्र', ourReminder: 'आमचे स्मरणपत्र', your: 'आपले पत्र', no: 'क्र.', dated: 'दिनांक', from: (w) => `${w} यांचे पत्र` },
  hi: { our: 'हमारा पत्र', ourReminder: 'हमारा स्मरण पत्र', your: 'आपका पत्र', no: 'क्र.', dated: 'दिनांक', from: (w) => `${w} का पत्र` },
  en: { our: 'Our letter', ourReminder: 'Our reminder', your: 'Your letter', no: 'No.', dated: 'dated', from: () => 'Letter' },
};

/** One reference line in the letter's language and date style, e.g. "आमचे पत्र क्र. 45/2026, दिनांक 01/11/2026". */
export function refLine(r: LetterRef, d: Pick<LetterDoc, 'lang' | 'date_style' | 'dev_digits' | 'template_id'>): string {
  const W = REF_WORDS[d.lang] ?? REF_WORDS.en;
  const date = r.date ? formatDate(r.date, d.lang, d.date_style === 'long_day' ? 'long' : d.date_style, d.dev_digits) : '';
  // In an escalation their letters are named by who wrote them; to the office itself they are "your letter".
  const fromWho = !r.ours && d.template_id === 'escalation' && r.from ? r.from.trim() : '';
  const what = r.ours ? ((r.step ?? 0) >= 1 && (r.step ?? 0) <= 3 ? W.ourReminder : W.our) : fromWho ? W.from(fromWho) : W.your;
  const no = r.no?.trim() ? ` ${W.no} ${r.no.trim()}` : '';
  if (d.lang === 'en') return `${what}${no}${date ? ` ${W.dated} ${date}` : ''}${fromWho ? ` from ${fromWho}` : ''}`;
  return `${what}${no}${date ? `, ${W.dated} ${date}` : ''}`;
}

/** The reference text: one line, or numbered lines "1) ...", oldest first. */
export function referenceText(refs: LetterRef[], d: Pick<LetterDoc, 'lang' | 'date_style' | 'dev_digits' | 'template_id'>): string {
  if (refs.length === 1) return refLine(refs[0], d);
  return refs.map((r, i) => `${d.dev_digits && d.lang !== 'en' ? toDevanagariDigits(String(i + 1)) : i + 1}) ${refLine(r, d)}`).join('\n');
}

/** A follow-up letter looks like the letter it follows: same posts, letterhead, signature lines, language and dates. */
export function copyLetterFrom(d: LetterDoc, earlier: LetterDoc): LetterDoc {
  const out: LetterDoc = {
    ...d,
    show_letterhead: earlier.show_letterhead,
    sign_name: earlier.sign_name,
    sign_designation: earlier.sign_designation,
    lang: earlier.lang,
    date_style: earlier.date_style,
    dev_digits: earlier.dev_digits,
  };
  if (earlier.post_ids !== undefined) out.post_ids = earlier.post_ids;
  else delete out.post_ids;
  return out;
}

/** "Copies of the letters referred to" (enclosures of an escalation). */
export const ENCLOSED_COPIES: Record<Lang, string> = {
  en: 'Copies of the letters referred to', mr: 'संदर्भीय पत्रांच्या प्रती', hi: 'संदर्भित पत्रों की प्रतियाँ',
};
