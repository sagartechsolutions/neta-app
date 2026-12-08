// Inquiries about a project (Round 5): what was asked, to whom, how, and what they said. Mostly for others' works the
// office watches, but on every project. Facts only. "Ask again on" moves the project's next follow-up (server).
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, Footprints, Mail, MessageSquareReply, Phone, Plus, ScrollText, Trash2, UserSearch, Users } from 'lucide-react';
import { ErrorNote, Modal, Segmented, toast } from '../components/ui';
import { PickModal } from '../components/Pickers';
import { api, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { daysBetween, todayIso, type Lang } from '../lib/format';
import { rtiNext } from '../../shared/rti';
import { T } from '../../shared/library/types';
import { LETTER_W, RTI_W, word } from '../lib/words';
import { INQUIRY_MODES, INQUIRY_MODE_W } from './stages';
import { stageError } from './stageApi';
import { dateIn } from './dates';
import { uiLang } from './common';

const W = {
  title: T('Inquiries', 'चौकशी', 'पूछताछ'),
  facts: T('Write facts only: what was asked, to whom, and what they said.', 'फक्त वस्तुस्थिती लिहा: काय विचारले, कोणाला, आणि ते काय म्हणाले.', 'केवल तथ्य लिखें: क्या पूछा, किससे, और उन्होंने क्या कहा.'),
  add: T('Add inquiry', 'चौकशी नोंदवा', 'पूछताछ दर्ज करें'),
  edit: T('Edit inquiry', 'चौकशी बदला', 'पूछताछ बदलें'),
  how: T('How?', 'कशी?', 'कैसे?'),
  date: T('Date', 'दिनांक', 'दिनांक'),
  askedTo: T('Asked to', 'कोणाला विचारले', 'किससे पूछा'),
  pickOfficer: T('Pick officer', 'अधिकारी निवडा', 'अधिकारी चुनें'),
  question: T('Question', 'प्रश्न', 'प्रश्न'),
  questionEg: T('e.g. When will the tender be issued? How much is sanctioned?', 'उदा. निविदा कधी निघणार? किती रक्कम मंजूर आहे?', 'जैसे निविदा कब निकलेगी? कितनी राशि स्वीकृत है?'),
  more: T('More (answer, ask again, letter or RTI)', 'अधिक (उत्तर, पुन्हा विचारणे, पत्र किंवा माहिती अधिकार)', 'अधिक (जवाब, फिर पूछना, पत्र या RTI)'),
  less: T('Less', 'कमी', 'कम'),
  answer: T('Answer received', 'मिळालेले उत्तर', 'मिला जवाब'),
  answerDate: T('Answer date', 'उत्तराचा दिनांक', 'जवाब की तारीख'),
  askAgain: T('Ask again on', 'पुन्हा विचारण्याची तारीख', 'फिर पूछने की तारीख'),
  askAgainHint: T('The project\'s next follow-up moves to this day when it is earlier.', 'हा दिवस आधीचा असल्यास प्रकल्पाचा पुढील पाठपुरावा या दिवशी येईल.', 'यह दिन पहले का हो तो परियोजना का अगला अनुवर्तन इस दिन पर आ जाएगा.'),
  whichLetter: T('Which letter?', 'कोणते पत्र?', 'कौन सा पत्र?'),
  whichRti: T('Which RTI application?', 'कोणता माहिती अधिकार अर्ज?', 'कौन सा RTI आवेदन?'),
  none: T('None', 'काहीही नाही', 'कोई नहीं'),
  newLetter: T('Write a new letter', 'नवे पत्र लिहा', 'नया पत्र लिखें'),
  newRti: T('New RTI', 'नवा माहिती अधिकार अर्ज', 'नया RTI आवेदन'),
  save: T('Save', 'जतन करा', 'सहेजें'),
  cancel: T('Cancel', 'रद्द करा', 'रद्द करें'),
  saving: T('Saving…', 'जतन होत आहे…', 'सहेज रहे हैं…'),
  saved: T('Inquiry saved', 'चौकशी जतन केली', 'पूछताछ सहेजी गई'),
  addAnswer: T('Add answer', 'उत्तर नोंदवा', 'जवाब दर्ज करें'),
  answerTitle: T('Answer to the inquiry', 'चौकशीचे उत्तर', 'पूछताछ का जवाब'),
  empty: T('No inquiries yet. Note each call, visit, meeting, letter or RTI about this work and what was said.', 'अजून चौकशी नाही. या कामाबद्दलचा प्रत्येक फोन, भेट, बैठक, पत्र किंवा माहिती अधिकार अर्ज आणि मिळालेले उत्तर नोंदवा.', 'अभी कोई पूछताछ नहीं. इस कार्य के बारे में हर फोन, दौरा, बैठक, पत्र या RTI और मिला जवाब दर्ज करें.'),
  visitHint: T('Add site photos under Photos & files.', 'जागेचे फोटो "फोटो व फाईल" मध्ये जोडा.', 'साइट के फोटो "फोटो व फ़ाइलें" में जोड़ें.'),
  remove: T('Remove', 'काढा', 'हटाएँ'),
  removeAsk: T('Remove this inquiry?', 'ही चौकशी काढायची?', 'यह पूछताछ हटाएँ?'),
  needQuestion: T('Please write the question.', 'कृपया प्रश्न लिहा.', 'कृपया प्रश्न लिखें.'),
};
const noAnswer = (n: number, L: Lang) => T(`No answer yet · ${n} days`, `उत्तर बाकी · ${n} दिवस`, `जवाब बाकी · ${n} दिन`)[L];
const askAgainOn = (d: string, L: Lang) => T(`Ask again on ${d}`, `पुन्हा विचारणे: ${d}`, `फिर पूछना: ${d}`)[L];
const MODE_ICON = { visit: Footprints, call: Phone, letter: Mail, rti: ScrollText, meeting: Users } as const;
const isOpen = (i: Row) => !String(i.answer ?? '').trim();

/** "Sent · no reply 20 days" for a linked letter, from the project's letters. */
function letterState(l: Row, today: string, L: Lang) {
  const st = word(LETTER_W, l.status, L);
  if (l.status === 'sent' && l.followup_date && String(l.followup_date) < today) {
    const n = Math.max(0, daysBetween(String(l.letter_date || l.created_at).slice(0, 10), today));
    return `${st} · ${T(`no reply ${n} days`, `उत्तर नाही ${n} दिवस`, `जवाब नहीं ${n} दिन`)[L]}`;
  }
  return st;
}

/** The Inquiries tab of a project: the list, newest first, and the button to add one. */
export function InquiriesTab({ project, inquiries, letters, rti, onChange }: { project: Row; inquiries: Row[]; letters: Row[]; rti: Row[]; onChange: () => void }) {
  const { base, mayRes } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const nav = useNavigate();
  const today = todayIso();
  const [form, setForm] = useState<Row | 'new' | null>(null);
  const [answering, setAnswering] = useState<Row | null>(null);
  const writable = mayRes('inquiries', 'write');
  const removable = mayRes('inquiries', 'remove');
  const letterOf = (id: unknown) => letters.find((l) => l.id === id);
  const rtiOf = (id: unknown) => rti.find((r) => r.id === id);
  async function remove(i: Row) {
    if (!confirm(W.removeAsk[L])) return;
    try { await api.del(`${base}/r/inquiries/${i.id}`); onChange(); } catch (e) { toast((e as Error).message, 'error'); }
  }
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {writable && <button className="btn-primary btn-sm" onClick={() => setForm('new')}><Plus size={14} /> {W.add[L]}</button>}
        <p className="min-w-0 flex-1 basis-56 text-xs text-slate-500">{W.facts[L]}</p>
      </div>
      {inquiries.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">{W.empty[L]}</p> : (
        <ul className="divide-y divide-slate-100" data-inquiries>
          {inquiries.map((i) => {
            const mode = String(i.mode || 'call') as keyof typeof MODE_ICON;
            const Icon = MODE_ICON[mode] ?? Phone;
            const open = isOpen(i);
            const days = Math.max(0, daysBetween(String(i.inquiry_date || i.created_at).slice(0, 10), today));
            const l = letterOf(i.letter_id), r = rtiOf(i.rti_id);
            const step = r ? rtiNext(r, today) : null;
            return (
              <li key={i.id} className="py-3 text-sm">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                  <span>{dateIn(i.inquiry_date || i.created_at, L)}</span>
                  <span className="inline-flex items-center gap-1 font-medium text-slate-600"><Icon size={12} /> {INQUIRY_MODE_W[mode]?.[L] ?? mode}</span>
                  {i.asked_to ? <span className="min-w-0 break-words">· {String(i.asked_to)}</span> : null}
                  {(writable || removable) && (
                    <span className="ml-auto flex gap-1">
                      {writable && <button className="btn-ghost btn-sm px-2 text-xs" onClick={() => setForm(i)}>{W.edit[L]}</button>}
                      {removable && <button className="btn-ghost btn-sm px-2 text-slate-400 hover:text-red-600" title={W.remove[L]} aria-label={W.remove[L]} onClick={() => remove(i)}><Trash2 size={14} /></button>}
                    </span>
                  )}
                </div>
                <p className="mt-1 whitespace-pre-wrap break-words font-semibold text-slate-900">{String(i.question)}</p>
                {open ? (
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <span className="chip bg-amber-100 text-amber-800">{noAnswer(days, L)}</span>
                    {writable && <button className="btn-outline btn-sm" onClick={() => setAnswering(i)}><MessageSquareReply size={14} /> {W.addAnswer[L]}</button>}
                  </div>
                ) : (
                  <p className="mt-1 whitespace-pre-wrap break-words text-slate-700"><span className="text-xs text-slate-500">{W.answer[L]}{i.answer_date ? ` (${dateIn(i.answer_date, L)})` : ''}: </span>{String(i.answer)}</p>
                )}
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                  {i.next_date ? <span className={String(i.next_date) <= today ? 'font-medium text-red-600' : 'text-slate-500'}>{askAgainOn(dateIn(i.next_date, L), L)}</span> : null}
                  {l ? <button className="chip bg-violet-50 text-violet-800 hover:underline" onClick={() => nav(`${base}/letters/${l.id}`)}><Mail size={11} /> {String(l.ref_no || l.subject).slice(0, 40)} · {letterState(l, today, L)}</button> : null}
                  {r ? <button className="chip bg-amber-50 text-amber-800 hover:underline" onClick={() => nav(`${base}/rti?open=${r.id}`)}><ScrollText size={11} /> {String(r.ref_no)} · {word(RTI_W, r.status, L)}{step?.due ? ` · ${dateIn(step.due, L)}` : ''}</button> : null}
                </div>
                {mode === 'visit' && open ? <p className="mt-1 text-xs text-slate-500">{W.visitHint[L]}</p> : null}
              </li>
            );
          })}
        </ul>
      )}
      {form && <InquiryForm project={project} row={form === 'new' ? null : form} letters={letters} rti={rti} onClose={() => setForm(null)} onSaved={() => { setForm(null); onChange(); toast(W.saved[L]); }} />}
      {answering && <AnswerForm row={answering} onClose={() => setAnswering(null)} onSaved={() => { setAnswering(null); onChange(); toast(W.saved[L]); }} />}
    </div>
  );
}

/** Add or edit an inquiry. The question is the only thing that must be written. */
export function InquiryForm({ project, row, letters, rti, onClose, onSaved }: { project: Row; row: Row | null; letters: Row[]; rti: Row[]; onClose: () => void; onSaved: () => void }) {
  const { base, mayRes } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const nav = useNavigate();
  const letterLang = (useBrand().profile.default_lang as Lang) || 'mr';
  const [d, setD] = useState<Record<string, string>>(() => ({
    mode: String(row?.mode ?? 'call'), inquiry_date: String(row?.inquiry_date ?? todayIso()),
    asked_to: String(row?.asked_to ?? (project.officer_name || project.department || '')), officer_id: String(row?.officer_id ?? ''),
    question: String(row?.question ?? ''), answer: String(row?.answer ?? ''), answer_date: String(row?.answer_date ?? ''),
    next_date: String(row?.next_date ?? ''), letter_id: String(row?.letter_id ?? ''), rti_id: String(row?.rti_id ?? ''),
  }));
  const [more, setMore] = useState(!!(row && (row.answer || row.next_date || row.letter_id || row.rti_id)));
  const [pick, setPick] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: string, v: string) => setD((x) => ({ ...x, [k]: v }));
  const showMore = more || d.mode === 'letter' || d.mode === 'rti';
  const ours = letters.filter((l) => l.status !== 'cancelled');

  async function save(then?: (id: string) => void) {
    if (!d.question.trim()) { setError(W.needQuestion[L]); return; }
    setBusy(true); setError(null);
    try {
      const body: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(d)) body[k] = v.trim() === '' ? null : v;
      if (body.answer && !body.answer_date) body.answer_date = todayIso();
      let id = row?.id as string | undefined;
      if (row) await api.patch(`${base}/r/inquiries/${row.id}`, body);
      else id = (await api.post<{ id: string }>(`${base}/r/inquiries`, { ...body, project_id: project.id })).id;
      if (then && id) then(id); else onSaved();
    } catch (e) { setError(stageError(e, L)); } finally { setBusy(false); }
  }
  const field = 'grid grid-cols-1 gap-3 sm:grid-cols-2';
  return (
    <Modal title={row ? W.edit[L] : W.add[L]} onClose={onClose}
      footer={<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>{W.cancel[L]}</button><button className="btn-primary" disabled={busy} onClick={() => save()}>{busy ? W.saving[L] : W.save[L]}</button></div>}>
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <ErrorNote error={error} />
        <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">{W.facts[L]}</p>
        <div>
          <label className="label">{W.how[L]}</label>
          <div className="no-scrollbar overflow-x-auto"><Segmented size="sm" value={d.mode} onChange={(k) => set('mode', k)} items={INQUIRY_MODES.map((k) => ({ k, l: INQUIRY_MODE_W[k][L] }))} /></div>
        </div>
        <div className={field}>
          <div><label className="label">{W.date[L]}</label><input type="date" className="input" max={todayIso()} value={d.inquiry_date} onChange={(e) => set('inquiry_date', e.target.value)} /></div>
          <div>
            <label className="label">{W.askedTo[L]}</label>
            <div className="flex gap-1.5">
              <input className="input min-w-0 flex-1" value={d.asked_to} maxLength={300} onChange={(e) => setD((x) => ({ ...x, asked_to: e.target.value, officer_id: '' }))} />
              <button type="button" className="btn-outline shrink-0 px-2.5" title={W.pickOfficer[L]} aria-label={W.pickOfficer[L]} onClick={() => setPick(true)}><UserSearch size={16} /></button>
            </div>
          </div>
        </div>
        <div>
          <label className="label">{W.question[L]} <span className="text-red-500">*</span></label>
          <textarea className="input min-h-20" required value={d.question} onChange={(e) => set('question', e.target.value)} placeholder={W.questionEg[L]} />
        </div>
        <button type="button" className="flex min-h-10 items-center gap-1 text-left text-sm font-medium text-brand-700" onClick={() => setMore(!showMore)}>
          {showMore ? <ChevronUp size={16} className="shrink-0" /> : <ChevronDown size={16} className="shrink-0" />} {showMore ? W.less[L] : W.more[L]}
        </button>
        {showMore && (
          <div className="space-y-3 rounded-xl border border-slate-100 p-3">
            <div>
              <label className="label">{W.answer[L]}</label>
              <textarea className="input min-h-16" value={d.answer} onChange={(e) => set('answer', e.target.value)} />
            </div>
            <div className={field}>
              <div><label className="label">{W.answerDate[L]}</label><input type="date" className="input" max={todayIso()} value={d.answer_date} onChange={(e) => set('answer_date', e.target.value)} /></div>
              <div><label className="label">{W.askAgain[L]}</label><input type="date" className="input" min={todayIso()} value={d.next_date} onChange={(e) => set('next_date', e.target.value)} /><p className="mt-1 text-xs text-slate-500">{W.askAgainHint[L]}</p></div>
            </div>
            {mayRes('letters', 'read') && (d.mode === 'letter' || d.letter_id || d.mode !== 'rti') && (
              <div>
                <label className="label">{W.whichLetter[L]}</label>
                <div className="flex flex-wrap gap-1.5">
                  <select className="input min-w-0 flex-1" value={d.letter_id} onChange={(e) => set('letter_id', e.target.value)}>
                    <option value="">{W.none[L]}</option>
                    {ours.map((l) => <option key={l.id} value={l.id}>{String(l.subject).slice(0, 60)}{l.ref_no ? ` (${String(l.ref_no)})` : ''}</option>)}
                  </select>
                  {mayRes('letters', 'write') && (
                    <button type="button" className="btn-outline btn-sm shrink-0" disabled={busy}
                      onClick={() => save((id) => nav(`${base}/letters/new?tpl=work_inquiry&project=${project.id}&lang=${letterLang}&inq=${id}`))}><Mail size={14} /> {W.newLetter[L]}</button>
                  )}
                </div>
              </div>
            )}
            {mayRes('rti', 'read') && (d.mode === 'rti' || d.rti_id) && (
              <div>
                <label className="label">{W.whichRti[L]}</label>
                <div className="flex flex-wrap gap-1.5">
                  <select className="input min-w-0 flex-1" value={d.rti_id} onChange={(e) => set('rti_id', e.target.value)}>
                    <option value="">{W.none[L]}</option>
                    {rti.map((r) => <option key={r.id} value={r.id}>{String(r.ref_no)} · {String(r.subject).slice(0, 50)}</option>)}
                  </select>
                  {mayRes('rti', 'write') && (
                    <button type="button" className="btn-outline btn-sm shrink-0" disabled={busy}
                      onClick={() => save(() => nav(`${base}/rti?new=1&project=${project.id}`))}><ScrollText size={14} /> {W.newRti[L]}</button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </form>
      {pick && <PickModal resource="officers" title={W.pickOfficer[L]} onClose={() => setPick(false)} onPick={(o) => setD((x) => ({
        ...x, officer_id: String(o.id), asked_to: [o.name, o.designation, o.department].filter(Boolean).join(', ').slice(0, 300),
      }))} />}
    </Modal>
  );
}

/** Record the answer to an inquiry, and when to ask again if needed. */
export function AnswerForm({ row, onClose, onSaved }: { row: Row; onClose: () => void; onSaved: () => void }) {
  const { base } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const [answer, setAnswer] = useState('');
  const [date, setDate] = useState(todayIso());
  const [next, setNext] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function save(e?: React.FormEvent) {
    e?.preventDefault();
    if (!answer.trim()) return;
    setBusy(true); setError(null);
    try { await api.patch(`${base}/r/inquiries/${row.id}`, { answer: answer.trim(), answer_date: date || todayIso(), ...(next ? { next_date: next } : {}) }); onSaved(); }
    catch (err) { setError(stageError(err, L)); } finally { setBusy(false); }
  }
  return (
    <Modal title={W.answerTitle[L]} onClose={onClose}
      footer={<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>{W.cancel[L]}</button><button className="btn-primary" disabled={busy || !answer.trim()} onClick={() => save()}>{busy ? W.saving[L] : W.save[L]}</button></div>}>
      <form className="space-y-3" onSubmit={save}>
        <ErrorNote error={error} />
        <p className="whitespace-pre-wrap break-words rounded-lg bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800">{String(row.question)}</p>
        <div><label className="label">{W.answer[L]}</label><textarea className="input min-h-20" autoFocus value={answer} onChange={(e) => setAnswer(e.target.value)} /></div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div><label className="label">{W.answerDate[L]}</label><input type="date" className="input" max={todayIso()} value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <div><label className="label">{W.askAgain[L]}</label><input type="date" className="input" min={todayIso()} value={next} onChange={(e) => setNext(e.target.value)} /></div>
        </div>
      </form>
    </Modal>
  );
}

/** Inquiries for the printed project summary: date, to, how, question, answer. */
export function inquiryRows(inquiries: Row[], L: Lang) {
  return inquiries.map((i) => [dateIn(i.inquiry_date || i.created_at, L), String(i.asked_to ?? ''), INQUIRY_MODE_W[String(i.mode)]?.[L] ?? String(i.mode ?? ''), String(i.question), String(i.answer ?? '')]);
}
export const INQUIRY_W = W;
