// "Earlier letter (reference)" in the Composer (Round 5, work part): the letters and papers a letter refers to, and the
// reference lines written from them in the letter's language. Open by default for the follow-up formats; elsewhere a small
// "+ Refer to an earlier letter" link opens it.
import { useEffect, useState } from 'react';
import { FileText, Inbox, Plus, RotateCcw, Search, X } from 'lucide-react';
import { api } from '../lib/api';
import { todayIso, type Lang } from '../lib/format';
import { useOffice } from '../lib/session';
import { Modal, Segmented, Spinner } from '../components/ui';
import { T } from '../../shared/library/types';
import { dateIn } from '../projects/dates';
import { isFollowStep, tplById } from './templates';
import type { LetterDoc, LetterRef } from './model';
import { CHAIN_W, chainRefs, latestOf, noReplyFor, waitingDays, type ChainLetter } from './followUp';

const RW = {
  title: T('Earlier letter (reference)', 'पूर्वीचे पत्र (संदर्भ)', 'पिछला पत्र (संदर्भ)'),
  add: T('Refer to an earlier letter', 'पूर्वीच्या पत्राचा संदर्भ द्या', 'पिछले पत्र का संदर्भ दें'),
  pick: T('Pick earlier letter', 'पूर्वीचे पत्र निवडा', 'पिछला पत्र चुनें'),
  none: T('No earlier letter picked yet.', 'अजून पूर्वीचे पत्र निवडलेले नाही.', 'अभी कोई पिछला पत्र नहीं चुना.'),
  reference: T('Reference', 'संदर्भ', 'संदर्भ'),
  referenceEg: T('e.g. Your letter no. 123 dated 01/11/2026', 'उदा. आपले पत्र क्र. 123 दि. 01/11/2026', 'जैसे आपका पत्र क्र. 123 दि. 01/11/2026'),
  auto: T('Use automatic', 'आपोआप लिहा', 'अपने आप लिखें'),
  typedNote: T('You typed the reference by hand, so picking letters does not change it.', 'तुम्ही संदर्भ स्वतः लिहिला आहे, त्यामुळे पत्रे निवडल्याने तो बदलत नाही.', 'आपने संदर्भ खुद लिखा है, इसलिए पत्र चुनने से वह नहीं बदलता.'),
  ours: T('Ours', 'आमचे', 'हमारा'),
  theirs: T('Theirs', 'त्यांचे', 'उनका'),
  remove: T('Remove', 'काढा', 'हटाएँ'),
  project: T('Letters of this project', 'या प्रकल्पाची पत्रे', 'इस परियोजना के पत्र'),
  search: T('Search any letter by number or subject', 'क्रमांक किंवा विषयाने कोणतेही पत्र शोधा', 'क्रमांक या विषय से कोई भी पत्र खोजें'),
  nothing: T('Nothing found.', 'काही सापडले नाही.', 'कुछ नहीं मिला.'),
  typed: T('Letter not in the app', 'ॲपमध्ये नसलेले पत्र', 'ऐप में नहीं है वह पत्र'),
  no: T('Letter no.', 'पत्र क्र.', 'पत्र क्र.'),
  date: T('Date', 'दिनांक', 'दिनांक'),
  subject: T('Subject', 'विषय', 'विषय'),
  from: T('From (office)', 'कोणाकडून (कार्यालय)', 'किसकी ओर से (कार्यालय)'),
  addTyped: T('Add this letter', 'हे पत्र जोडा', 'यह पत्र जोड़ें'),
  paper: T('Paper received', 'आलेले पत्र', 'प्राप्त पत्र'),
  close: T('Done', 'झाले', 'हो गया'),
};

const sortRefs = (refs: LetterRef[]) => [...refs].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));

/** The block in "Subject and text": the picked letters, the picker, and the reference box. */
export function RefBlock({ doc, set, L, letterId }: { doc: LetterDoc; set: (p: Partial<LetterDoc>) => void; L: Lang; letterId: string | null }) {
  const refs = doc.refs ?? [];
  const [opened, setOpened] = useState(false);
  const [picking, setPicking] = useState(false);
  const open = opened || refs.length > 0 || isFollowStep(doc.template_id) || !!doc.follow_of;
  const canFollow = isFollowStep(doc.template_id) && !doc.follow_of && !doc.ref_no;
  const label = <label className="label">{RW.reference[L]}</label>;

  if (!open) {
    return (
      <div>
        <div className="flex items-center justify-between gap-2">
          {label}
          <button type="button" className="mb-1 flex items-center gap-1 text-[11px] font-medium text-brand-700 hover:underline pointer-coarse:min-h-10" onClick={() => setOpened(true)}><Plus size={11} /> {RW.add[L]}</button>
        </div>
        <input className="input" value={doc.reference} onChange={(e) => set({ reference: e.target.value })} placeholder={RW.referenceEg[L]} />
      </div>
    );
  }

  const add = (more: LetterRef[], letter?: string) => {
    const seen = new Set(refs.map((r) => r.id ?? `${r.no}|${r.date}`));
    const next = sortRefs([...refs, ...more.filter((r) => !seen.has(r.id ?? `${r.no}|${r.date}`))]);
    const typedByHand = !doc.reference_auto && doc.reference.trim() !== '';
    // A follow-up format that is still a draft (no number yet) and follows no letter: it now follows the picked letter of
    // ours, so the chain is kept and that letter stops waiting once this one is sent (the server checks the rules).
    const follows = letter && canFollow ? { follow_of: letter } : {};
    // A format that names the earlier letter in its text (First reminder): its empty fields come from our oldest letter picked.
    const keys = (tplById(doc.template_id)?.fields ?? []).map((f) => f.key);
    const oldest = next.find((r) => r.ours);
    const values = { ...doc.values };
    if (oldest) for (const [k, v] of [['earlier_ref', oldest.no], ['earlier_date', oldest.date], ['earlier_subject', oldest.subject]] as const) if (keys.includes(k) && !values[k]?.trim() && v) values[k] = v;
    set({ refs: next, reference_auto: typedByHand ? false : true, ...follows, values });
  };
  const remove = (i: number) => set({ refs: refs.filter((_, j) => j !== i) });

  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-700">{RW.title[L]}</span>
        <button type="button" className="btn-outline btn-sm" onClick={() => setPicking(true)}><Search size={14} /> {RW.pick[L]}</button>
      </div>
      {refs.length === 0 ? <p className="mb-2 text-xs text-slate-500">{RW.none[L]}</p> : (
        <ul className="mb-2 space-y-1">
          {refs.map((r, i) => (
            <li key={`${r.id ?? ''}${i}`} className="flex items-start gap-2 rounded-md bg-slate-50 px-2 py-1.5 text-sm">
              <span className={`chip shrink-0 ${r.ours ? 'bg-brand-100 text-brand-800' : 'bg-violet-100 text-violet-800'}`}>{r.ours ? RW.ours[L] : RW.theirs[L]}</span>
              <span className="min-w-0 flex-1">
                <span className="font-medium">{r.no || CHAIN_W.noNo[L]}</span>{r.date ? <span className="text-slate-500"> · {dateIn(r.date, L)}</span> : null}
                {r.subject && <span className="block truncate text-xs text-slate-500">{r.subject}</span>}
              </span>
              <button type="button" className="btn-ghost -my-1 px-1.5" onClick={() => remove(i)} aria-label={RW.remove[L]} title={RW.remove[L]}><X size={15} /></button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex items-center justify-between">
        {label}
        {!doc.reference_auto && refs.length > 0 && (
          <button type="button" className="mb-1 flex items-center gap-1 text-[11px] font-medium text-brand-700 hover:underline pointer-coarse:min-h-10" onClick={() => set({ reference_auto: true })}><RotateCcw size={11} /> {RW.auto[L]}</button>
        )}
      </div>
      <textarea className="input min-h-16" value={doc.reference} onChange={(e) => set({ reference: e.target.value })} placeholder={RW.referenceEg[L]} />
      {!doc.reference_auto && refs.length > 0 && doc.reference.trim() !== '' && <p className="mt-1 text-[11px] text-slate-500">{RW.typedNote[L]}</p>}
      {picking && <EarlierLetterPicker L={L} projectId={doc.project_id ?? null} letterId={letterId} follow={canFollow} onPick={add} onClose={() => setPicking(false)} />}
    </div>
  );
}

type Paper = { id: string; ref_no?: string | null; doc_date?: string | null; subject?: string | null; from_to?: string | null; direction?: string | null; status?: string | null; created_at?: string | null };

/**
 * Pick earlier letters: this project's letters and papers, a search over all of them, or a letter typed by hand. `follow`:
 * the new letter is a follow-up that will join the picked letter's chain, so it continues from that chain's newest letter.
 */
function EarlierLetterPicker({ L, projectId, letterId, follow, onPick, onClose }: { L: Lang; projectId: string | null; letterId: string | null; follow: boolean; onPick: (r: LetterRef[], letter?: string) => void; onClose: () => void }) {
  const { base, mayRes } = useOffice();
  const papersOk = mayRes('documents', 'read');
  const [q, setQ] = useState('');
  const [letters, setLetters] = useState<ChainLetter[] | null>(null);
  const [papers, setPapers] = useState<Paper[]>([]);
  const [typed, setTyped] = useState<{ no: string; date: string; subject: string; ours: 'ours' | 'theirs'; from: string }>({ no: '', date: '', subject: '', ours: 'theirs', from: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    const term = q.trim();
    if (!projectId && term.length < 2) return;
    const filter = term.length >= 2 ? `q=${encodeURIComponent(term)}` : `project_id=${encodeURIComponent(projectId ?? '')}`;
    const h = setTimeout(() => {
      setLetters(null);
      api.get<{ items: ChainLetter[] }>(`${base}/r/letters?${filter}&limit=40`).then((r) => live && setLetters(r.items)).catch(() => live && setLetters([]));
      if (papersOk) api.get<{ items: Paper[] }>(`${base}/r/documents?${filter}&direction=inward&limit=40`).then((r) => live && setPapers(r.items)).catch(() => live && setPapers([]));
    }, term ? 300 : 0);
    return () => { live = false; clearTimeout(h); };
  }, [base, projectId, q, papersOk]);

  async function pickLetter(l: ChainLetter) {
    setBusy(true);
    try {
      const r = await api.get<{ items: ChainLetter[] }>(`${base}/letters/${l.id}/chain`).catch(() => ({ items: [l] }));
      const chain = r.items.length ? r.items : [l];
      // A second reminder picked from the first letter also refers to the reminder already sent, and follows it.
      const tip = follow ? latestOf(chain.filter((x) => x.id !== letterId && x.status !== 'draft' && x.status !== 'cancelled')) ?? l : l;
      onPick(chainRefs(chain, tip.id), tip.id);
      onClose();
    } finally { setBusy(false); }
  }
  const pickPaper = (p: Paper) => {
    onPick([{ id: p.id, src: 'paper', ours: p.direction === 'outward', no: String(p.ref_no ?? ''), date: String(p.doc_date ?? '').slice(0, 10), subject: String(p.subject ?? ''), from: String(p.from_to ?? '') }]);
    onClose();
  };
  const today = todayIso();
  const idle = !projectId && q.trim().length < 2; // nothing to look up yet
  const shownLetters = (idle ? [] : letters ?? []).filter((l) => l.id !== letterId && l.status !== 'cancelled' && l.status !== 'draft');
  const shownPapers = (idle ? [] : papers).filter((p) => p.status !== 'cancelled');

  return (
    <Modal title={RW.pick[L]} onClose={onClose} footer={<button className="btn-outline" onClick={onClose}>{RW.close[L]}</button>}>
      <div className="space-y-4">
        <div className="relative">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder={RW.search[L]} autoFocus />
        </div>
        {!q.trim() && projectId && <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{RW.project[L]}</div>}
        {(letters === null && !idle) || busy ? <Spinner /> : (shownLetters.length + shownPapers.length === 0 ? (
          (q.trim() || projectId) ? <p className="text-sm text-slate-500">{RW.nothing[L]}</p> : null
        ) : (
          <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
            {shownLetters.map((l) => {
              const w = waitingDays(l, today);
              return (
                <li key={l.id}>
                  <button type="button" className="flex w-full items-start gap-2 px-3 py-2 text-left hover:bg-slate-50" onClick={() => pickLetter(l)}>
                    <FileText size={16} className="mt-0.5 shrink-0 text-brand-600" />
                    <span className="min-w-0 flex-1 text-sm">
                      <span className="font-medium">{l.ref_no || CHAIN_W.noNo[L]}</span>{l.letter_date ? <span className="text-slate-500"> · {dateIn(l.letter_date, L)}</span> : null}
                      {w !== null && <span className="ml-1 chip bg-amber-100 text-amber-800">{noReplyFor(w, L)}</span>}
                      <span className="block truncate text-xs text-slate-500">{l.subject}</span>
                    </span>
                  </button>
                </li>
              );
            })}
            {shownPapers.map((p) => (
              <li key={p.id}>
                <button type="button" className="flex w-full items-start gap-2 px-3 py-2 text-left hover:bg-slate-50" onClick={() => pickPaper(p)}>
                  <Inbox size={16} className="mt-0.5 shrink-0 text-violet-600" />
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="chip mr-1 bg-violet-100 text-violet-800">{RW.paper[L]}</span>
                    <span className="font-medium">{p.ref_no || CHAIN_W.noNo[L]}</span>{p.doc_date ? <span className="text-slate-500"> · {dateIn(p.doc_date, L)}</span> : null}
                    <span className="block truncate text-xs text-slate-500">{[p.from_to, p.subject].filter(Boolean).join(' · ')}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ))}
        <details className="rounded-lg border border-slate-200 p-3">
          <summary className="cursor-pointer text-sm font-medium text-slate-700 pointer-coarse:-my-2.5 pointer-coarse:py-2.5">{RW.typed[L]}</summary>
          <div className="mt-3 space-y-2">
            <Segmented value={typed.ours} onChange={(v) => setTyped({ ...typed, ours: v })} items={[{ k: 'theirs', l: RW.theirs[L] }, { k: 'ours', l: RW.ours[L] }]} />
            <div className="grid grid-cols-2 gap-2">
              <div><label className="label">{RW.no[L]}</label><input className="input" value={typed.no} onChange={(e) => setTyped({ ...typed, no: e.target.value })} /></div>
              <div><label className="label">{RW.date[L]}</label><input className="input" type="date" value={typed.date} onChange={(e) => setTyped({ ...typed, date: e.target.value })} /></div>
            </div>
            <div><label className="label">{RW.subject[L]}</label><input className="input" value={typed.subject} onChange={(e) => setTyped({ ...typed, subject: e.target.value })} /></div>
            {typed.ours === 'theirs' && <div><label className="label">{RW.from[L]}</label><input className="input" value={typed.from} onChange={(e) => setTyped({ ...typed, from: e.target.value })} /></div>}
            <button type="button" className="btn-primary btn-sm" disabled={!typed.no.trim() && !typed.date}
              onClick={() => { onPick([{ src: 'typed', ours: typed.ours === 'ours', no: typed.no.trim(), date: typed.date, subject: typed.subject.trim() || undefined, from: typed.ours === 'theirs' ? typed.from.trim() || undefined : undefined }]); onClose(); }}>
              <Plus size={14} /> {RW.addTyped[L]}
            </button>
          </div>
        </details>
      </div>
    </Modal>
  );
}

