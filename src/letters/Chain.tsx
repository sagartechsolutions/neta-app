// Letter chains (Round 5, work part): a first letter and the reminders and escalation that follow it up.
// `follow_of` is the letter just before; `chain_id` the first letter of the chain (set by the server).
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, CornerDownRight, Forward } from 'lucide-react';
import { api, type OfficeRef, type Row } from '../lib/api';
import { daysBetween, todayIso, type Lang } from '../lib/format';
import type { OfficeProfile } from '../lib/profile';
import { Menu, MenuItem } from '../components/ui';
import { T, type L3 } from '../../shared/library/types';
import { dateIn } from '../projects/dates';
import { LETTER_W, word } from '../lib/words';
import { FOLLOW_STEPS, tplById } from './templates';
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
const sentNoReply = (n: number, L: Lang) => T(`Sent, no reply ${n} days`, `पाठवले, ${n} दिवस उत्तर नाही`, `भेजा, ${n} दिन से जवाब नहीं`)[L];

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

export function StepChip({ templateId, L, always }: { templateId?: string | null; L: Lang; always?: boolean }) {
  const s = stepOf(templateId);
  if (!s && !always) return null;
  return <span className={`chip ${s === 4 ? 'bg-red-100 text-red-800' : s ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'}`}>{STEP_W[s][L]}</span>;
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

/** The letter in a chain that a follow-up should follow: the newest sent (or final / replied) letter, else the newest. */
export function latestOf(chain: ChainLetter[]): ChainLetter | undefined {
  const live = chain.filter((l) => l.status !== 'cancelled' && l.status !== 'draft');
  return live[live.length - 1] ?? chain[chain.length - 1];
}

/** The "Follow-up letter" button: the suggested next format first, the other three below. */
export function FollowMenu({ base, followId, lang, next, L, small, label }: { base: string; followId: string; lang?: string | null; next: string; L: Lang; small?: boolean; label?: string }) {
  const nav = useNavigate();
  const open = (tpl: string) => nav(`${base}/letters/new?tpl=${tpl}&follow=${encodeURIComponent(followId)}${lang ? `&lang=${lang}` : ''}`);
  const title = (id: string) => tplById(id)?.title[L] ?? id;
  return (
    <Menu button={(o) => <button className={`btn-soft ${small ? 'btn-sm' : 'btn-sm'}`} onClick={o}><Forward size={15} /> {label ?? CHAIN_W.follow[L]}</button>}>
      {(close) => (
        <>
          <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{CHAIN_W.suggested[L]}</div>
          <MenuItem icon={<Forward size={16} />} onClick={() => { close(); open(next); }}><b>{title(next)}</b></MenuItem>
          <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{CHAIN_W.others[L]}</div>
          {FOLLOW_STEPS.filter((s) => s !== next).map((s) => <MenuItem key={s} onClick={() => { close(); open(s); }}>{title(s)}</MenuItem>)}
        </>
      )}
    </Menu>
  );
}

/** One line of a chain: step, number, date, status. */
export function ChainLine({ l, L, current, onOpen, indent }: { l: ChainLetter; L: Lang; current?: boolean; onOpen?: () => void; indent?: boolean }) {
  const wait = waitingDays(l);
  const status = wait !== null ? sentNoReply(wait, L) : word(LETTER_W, String(l.status ?? 'draft'), L);
  return (
    <button type="button" onClick={onOpen} disabled={!onOpen}
      className={`flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-sm ${current ? 'bg-brand-50 ring-1 ring-brand-200' : onOpen ? 'hover:bg-slate-50' : ''}`}>
      {indent && <CornerDownRight size={14} className="mt-0.5 shrink-0 text-slate-400" />}
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <StepChip templateId={l.template_id} L={L} always />
          <span className="font-medium text-slate-800">{l.ref_no || CHAIN_W.noNo[L]}</span>
          {l.letter_date && <span className="text-xs text-slate-500">· {dateIn(l.letter_date, L)}</span>}
          {current && <span className="text-xs font-medium text-brand-700">· {CHAIN_W.thisLetter[L]}</span>}
        </span>
        <span className={`block text-xs ${wait !== null ? 'font-medium text-amber-700' : l.status === 'cancelled' ? 'text-red-600 line-through' : 'text-slate-500'}`}>{status}</span>
      </span>
    </button>
  );
}

/** Folded card "Letters on this matter (n)" in the Composer: the whole chain, oldest first, the current letter marked. */
export function LetterChain({ base, id, followOf, L }: { base: string; id: string | null; followOf?: string | null; L: Lang }) {
  const nav = useNavigate();
  const of = id ?? followOf ?? null;
  const [items, setItems] = useState<ChainLetter[]>([]);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let live = true;
    if (!of) { setItems([]); return; }
    api.get<{ items: ChainLetter[] }>(`${base}/letters/${of}/chain`).then((r) => live && setItems(r.items)).catch(() => live && setItems([]));
    return () => { live = false; };
  }, [base, of]);
  const n = items.length + (id ? 0 : 1);
  if (!of || n < 2) return null;
  return (
    <div className="no-print border-b border-slate-200 bg-slate-50 px-3 py-2 sm:px-5">
      <button type="button" className="flex w-full items-center gap-1.5 text-left text-sm font-semibold text-slate-700" onClick={() => setOpen(!open)} aria-expanded={open}>
        {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />} {CHAIN_W.onMatter(n)[L]}
      </button>
      {open && (
        <div className="mt-1 space-y-0.5">
          {items.map((l, i) => <ChainLine key={l.id} l={l} L={L} indent={i > 0} current={l.id === id} onOpen={l.id === id ? undefined : () => nav(`${base}/letters/${l.id}`)} />)}
          {!id && <div className="flex items-center gap-2 rounded-md bg-brand-50 px-2 py-1.5 text-sm font-medium text-brand-700 ring-1 ring-brand-200"><CornerDownRight size={14} /> {CHAIN_W.newLetter[L]}</div>}
        </div>
      )}
    </div>
  );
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
        earlier_to: earlierTo.split('\n').map((s) => s.trim()).filter(Boolean).join(', '),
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
