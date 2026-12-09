// Letter chains (Round 5, work part): what Chain.tsx and the other screens need besides components (words, the next
// follow-up step, grouping, references to earlier letters, starting a follow-up letter). Components live in Chain.tsx.
import { api, type OfficeRef, type Row } from '../lib/api';
import { daysBetween, todayIso, type Lang } from '../lib/format';
import type { OfficeProfile } from '../lib/profile';
import { T, type L3 } from '../../shared/library/types';
import { FOLLOW_STEPS } from './templates';
import { ENCLOSED_COPIES, applyTemplate, copyLetterFrom, parseDoc, stepOf, type LetterDoc, type LetterRef } from './model';

/** A letter as the chain route and the project page give it. */
export type ChainLetter = {
  id: string; ref_no?: string | null; subject?: string | null; addressed_to?: string | null; status?: string | null;
  letter_date?: string | null; followup_date?: string | null; template_id?: string | null; follow_of?: string | null;
  chain_id?: string | null; lang?: string | null; project_id?: string | null; department?: string | null; created_at?: string | null;
};

export const STEP_W: L3[] = [
  T('Letter', 'पत्र', 'पत्र'),
  T('1st reminder', 'पहिले स्मरणपत्र', 'पहला स्मरण पत्र'),
  T('2nd reminder', 'द्वितीय स्मरणपत्र', 'द्वितीय स्मरण पत्र'),
  T('Final reminder', 'अंतिम स्मरणपत्र', 'अंतिम स्मरण पत्र'),
  T('Escalation', 'वरिष्ठांकडे तक्रार', 'वरिष्ठ को शिकायत'),
];
export const CHAIN_W = {
  follow: T('Follow-up letter', 'पाठपुरावा पत्र', 'फॉलो-अप पत्र'),
  suggested: T('Suggested next', 'सुचवलेले पुढचे', 'सुझाया गया अगला'),
  others: T('Or', 'किंवा', 'या'),
  onMatter: (n: number) => T(`Letters on this matter (${n})`, `या विषयावरील पत्रव्यवहार (${n})`, `इस विषय पर पत्राचार (${n})`),
  thisLetter: T('this letter', 'हे पत्र', 'यह पत्र'),
  newLetter: T('New letter (not saved yet)', 'नवीन पत्र (अजून जतन नाही)', 'नया पत्र (अभी सहेजा नहीं)'),
  noNo: T('no number yet', 'क्रमांक नाही', 'क्रमांक नहीं'),
};
export const noReplyFor = (n: number, L: Lang) => T(`No reply · ${n} days`, `उत्तर नाही · ${n} दिवस`, `जवाब नहीं · ${n} दिन`)[L];
export const sentNoReply = (n: number, L: Lang) => T(`Sent, no reply ${n} days`, `पाठवले, ${n} दिवस उत्तर नाही`, `भेजा, ${n} दिन से जवाब नहीं`)[L];

/** Days a sent letter has waited, once its reply-by date has passed; null otherwise. */
export function waitingDays(l: ChainLetter, today = todayIso()): number | null {
  if (l.status !== 'sent' || !l.followup_date || String(l.followup_date).slice(0, 10) >= today) return null;
  const from = String(l.letter_date || l.created_at || '').slice(0, 10);
  return from ? Math.max(0, daysBetween(from, today)) : null;
}

/** The suggested next format after a letter of this format: letter → 1st reminder → 2nd → final → escalation. */
export const nextAfter = (templateId?: string | null) => FOLLOW_STEPS[Math.min(stepOf(templateId), FOLLOW_STEPS.length - 1)];
/** The suggested next format for a chain: 0 follow-ups so far → 1st reminder, 1 → 2nd, 2 → final, 3 or more → escalation. */
export function nextStep(chain: ChainLetter[]): string {
  const n = chain.filter((l) => l.status !== 'cancelled' && stepOf(l.template_id) >= 1).length;
  return FOLLOW_STEPS[Math.min(n, FOLLOW_STEPS.length - 1)];
}

/** Group letters by chain: each group oldest first, groups newest first (by their newest letter). */
export function groupChains<R extends ChainLetter>(letters: R[]): R[][] {
  const by = new Map<string, R[]>();
  for (const l of letters) {
    const k = l.chain_id || l.id;
    by.set(k, [...(by.get(k) ?? []), l]);
  }
  const key = (l: ChainLetter) => `${l.created_at ?? ''}`;
  const groups = [...by.values()].map((g) => g.sort((a, b) => key(a).localeCompare(key(b))));
  return groups.sort((a, b) => key(b[b.length - 1]).localeCompare(key(a[a.length - 1])));
}

/**
 * The newest of these letters, the one an escalation follows: by the letter's date and, for letters of the same date, by
 * when it was made (not by when it was last changed: sending a reminder also changes the letters before it).
 */
export function newestLetter<R extends object>(letters: R[]): R | undefined {
  const f = (l: R, k: string) => String((l as Record<string, unknown>)[k] ?? '');
  const when = (l: R) => (f(l, 'letter_date') || f(l, 'created_at')).slice(0, 10);
  return [...letters].sort((a, b) => when(b).localeCompare(when(a)) || f(b, 'created_at').localeCompare(f(a, 'created_at')))[0];
}

/** The letter in a chain that a follow-up should follow: the newest sent (or final / replied) letter, else the newest. */
export function latestOf(chain: ChainLetter[]): ChainLetter | undefined {
  const live = chain.filter((l) => l.status !== 'cancelled' && l.status !== 'draft');
  return live[live.length - 1] ?? chain[chain.length - 1];
}

/** The earlier letters a follow-up of `followId` refers to: that letter and the letters before it, oldest first, none cancelled. */
export function chainRefs(chain: ChainLetter[], followId: string): LetterRef[] {
  const by = new Map(chain.map((l) => [l.id, l]));
  const out: ChainLetter[] = [];
  let cur = by.get(followId);
  for (let n = 0; cur && n < 50; n++) {
    if (cur.status !== 'cancelled') out.unshift(cur);
    cur = cur.follow_of ? by.get(cur.follow_of) : undefined;
  }
  return out.map((l) => ({ id: l.id, src: 'letter', ours: true, no: String(l.ref_no ?? ''), date: String(l.letter_date ?? '').slice(0, 10), subject: String(l.subject ?? ''), step: stepOf(l.template_id) }));
}

/**
 * A new follow-up of a letter (`?follow=<id>`): returns a function that turns the new letter into that follow-up. It
 * refers to the whole chain, looks like the earlier letter (posts, letterhead, signature, language, dates), and keeps
 * the project, department and addressee (an escalation goes to someone else: To stays as given, Copy to the earlier office).
 */
export async function loadFollow(base: string, followId: string, tpl: string, office: OfficeRef, profile: OfficeProfile): Promise<(d: LetterDoc) => LetterDoc> {
  const [r, ch] = await Promise.all([
    api.get<{ item: Row }>(`${base}/r/letters/${followId}`),
    api.get<{ items: ChainLetter[] }>(`${base}/letters/${followId}/chain`).catch(() => ({ items: [] as ChainLetter[] })),
  ]);
  const earlier = parseDoc(r.item, office, profile);
  const chain = ch.items.length ? ch.items : [{ ...(r.item as ChainLetter) }];
  const refs = chainRefs(chain, followId);
  const first = chain.find((l) => l.id === refs[0]?.id) ?? (r.item as ChainLetter);
  const earlierTo = earlier.to.trim() || String(r.item.addressed_to ?? '');
  return (d0) => {
    let d = copyLetterFrom(d0, earlier);
    d = {
      ...d,
      values: {
        ...d.values,
        earlier_ref: String(first.ref_no ?? ''), earlier_date: String(first.letter_date ?? '').slice(0, 10), earlier_subject: String(first.subject ?? earlier.subject ?? ''),
        // To lines end with a comma ("मा. तहसीलदार,\nतहसील कार्यालय,"): one line of text without doubled or trailing commas.
        earlier_to: earlierTo.split('\n').map((s) => s.trim().replace(/[\s,]+$/, '')).filter(Boolean).join(', '),
        reply_days: d.values.reply_days || '15',
      },
      refs, reference_auto: true, follow_of: followId,
      project_id: d.project_id ?? earlier.project_id ?? null,
      department: d.department ?? earlier.department ?? null,
    };
    for (const k of ['earlier_ref', 'earlier_date', 'earlier_subject', 'earlier_to']) if (!d.values[k]) delete d.values[k];
    if (tpl === 'escalation') {
      if (!d.cc) d.cc = earlierTo;
      if (!d.enclosures) d.enclosures = ENCLOSED_COPIES[d.lang];
    } else if (d.to_auto && earlierTo) {
      d = { ...d, to: earlierTo, to_auto: false };
    }
    return applyTemplate(d, office, profile);
  };
}

/** Link a just-saved letter to the inquiry it was written for (`?inq=<id>`). */
export function linkInquiry(base: string, inquiryId: string | null, letterId: string) {
  if (!inquiryId) return;
  api.patch(`${base}/r/inquiries/${inquiryId}`, { letter_id: letterId }).catch(() => {});
}

/**
 * After "Reply received" on a letter of a follow-up subject: the subject's page with its stage dialog set to Reply received
 * and the note filled (Cancel keeps the stage and still records the reply). Null for works, other letters, or when the
 * subject already has its reply or is closed.
 */
export async function replyStageLink(base: string, projectId: string | null | undefined, note: string, canWrite: boolean): Promise<string | null> {
  if (!projectId || !canWrite) return null;
  const p = (await api.get<{ item: Row }>(`${base}/r/works/${projectId}`).catch(() => null))?.item;
  if (!p || p.kind !== 'subject' || ['reply_received', 'done', 'cancelled'].includes(String(p.status))) return null;
  return `${base}/projects/${projectId}?stage=reply_received&reply=1&note=${encodeURIComponent(note)}`;
}
