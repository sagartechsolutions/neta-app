import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BellRing, Building2, CalendarPlus, Check, ClipboardList, FileInput, Flag, HardHat, Hourglass, Mail, MoreHorizontal, Printer, ScrollText, Send, TrendingUp, X } from 'lucide-react';
import { Empty, ErrorNote, Menu, MenuItem, PageHeader, Segmented, Spinner, Stat, printContent, toast } from '../components/ui';
import { api } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { useDepartments } from '../lib/departments';
import { todayIso, waLink, type Lang } from '../lib/format';
import { ReportHeader } from '../letters/Sheet';
import { addDays } from '../../shared/rti';
import { NoReplyChip, prefillLetter, uiLang } from '../projects/common';
import { moveStage, stageError } from '../projects/stageApi';
import { MARK_NO_REPLY, NO_REPLY_AFTER, noReplyText, stageAs, stageLabel } from '../projects/stages';
import { T, type L3 } from '../../shared/library/types';
import { dateL, daysL, rtiNoteL, stageL } from './screenWords';
import { STEP_W, newestLetter, nextAfter, type ChainLetter } from '../letters/followUp';
import { stepOf } from '../letters/model';
import { ESC_W } from '../projects/stages';
import { useRefresh } from '../lib/refresh';

export type PendingItem = {
  kind: 'paper' | 'letter' | 'issue' | 'project' | 'rti' | 'reminder';
  id: string; title: string; sub: string; department: string; since: string | null; due: string | null;
  age: number; overdue: boolean; route: string; ref?: string | null; extra?: Record<string, unknown>;
};

/** Kinds of pending item. `l` is the English name (kept for other screens); `t` has the three languages. */
export const KIND: Record<PendingItem['kind'], { l: string; t: L3; icon: typeof Flag; tone: string }> = {
  paper: { l: 'Paper to reply', t: T('Paper to reply', 'उत्तर द्यायचे पत्र', 'जवाब देने वाला पत्र'), icon: FileInput, tone: 'bg-sky-100 text-sky-800' },
  letter: { l: 'Awaiting their reply', t: T('Awaiting their reply', 'त्यांच्या उत्तराची प्रतीक्षा', 'उनके जवाब की प्रतीक्षा'), icon: Mail, tone: 'bg-violet-100 text-violet-800' },
  issue: { l: 'Issue with department', t: T('Issue with department', 'विभागाकडे असलेली तक्रार', 'विभाग के पास शिकायत'), icon: Flag, tone: 'bg-orange-100 text-orange-800' },
  project: { l: 'Project', t: T('Project', 'प्रकल्प', 'परियोजना'), icon: HardHat, tone: 'bg-brand-100 text-brand-800' },
  rti: { l: 'RTI', t: T('RTI', 'माहितीचा अधिकार', 'सूचना का अधिकार'), icon: ScrollText, tone: 'bg-amber-100 text-amber-800' },
  reminder: { l: 'Reminder', t: T('Reminder', 'आठवण', 'रिमाइंडर'), icon: BellRing, tone: 'bg-slate-100 text-slate-700' },
};

const BUCKETS = [
  { k: 'all', l: T('All', 'सर्व', 'सभी'), test: () => true },
  { k: 'week', l: T('Up to 7 days', '7 दिवसांपर्यंत', '7 दिन तक'), test: (a: number) => a <= 7 },
  { k: 'month', l: T('8 to 30 days', '8 ते 30 दिवस', '8 से 30 दिन'), test: (a: number) => a > 7 && a <= 30 },
  { k: 'quarter', l: T('31 to 90 days', '31 ते 90 दिवस', '31 से 90 दिन'), test: (a: number) => a > 30 && a <= 90 },
  { k: 'old', l: T('Over 90 days', '90 दिवसांपेक्षा जुने', '90 दिन से पुराने'), test: (a: number) => a > 90 },
] as const;

// Words of the pending screens.
const W = {
  title: T('Pending subjects', 'प्रलंबित विषय', 'लंबित विषय'),
  sub: T(
    'Everything waiting on someone: papers to reply, letters awaiting a reply, issues with a department, active projects, RTI deadlines and reminders. Oldest first.',
    'कोणाकडे तरी अडलेले सर्व काही: उत्तर द्यायची पत्रे, उत्तराची वाट पाहणारी पत्रे, विभागाकडे असलेल्या तक्रारी, चालू प्रकल्प, माहितीच्या अधिकाराच्या मुदती आणि आठवणी. सर्वात जुने आधी.',
    'जो कुछ किसी के पास अटका है: जवाब देने वाले पत्र, जवाब की प्रतीक्षा वाले पत्र, विभाग के पास शिकायतें, चालू परियोजनाएँ, सूचना के अधिकार की समय-सीमा और रिमाइंडर. सबसे पुराने पहले.',
  ),
  waList: T('WhatsApp list', 'यादी WhatsApp वर', 'सूची WhatsApp पर'),
  printAgenda: T('Print meeting agenda', 'बैठकीची विषयसूची छापा', 'बैठक की कार्यसूची छापें'),
  agenda: T('Agenda', 'विषयसूची', 'कार्यसूची'),
  inAll: T('Pending in all', 'एकूण प्रलंबित', 'कुल लंबित'),
  past: T('Past their date', 'तारीख उलटून गेलेले', 'तारीख निकल चुकी'),
  pastHint: T('Follow-up or reply date passed', 'पाठपुरावा किंवा उत्तराची तारीख उलटली', 'अनुवर्तन या जवाब की तारीख निकल गई'),
  older30: T('Older than 30 days', '30 दिवसांपेक्षा जुने', '30 दिन से पुराने'),
  lettersWaiting: T('Letters awaiting reply', 'उत्तराच्या प्रतीक्षेतील पत्रे', 'जवाब की प्रतीक्षा वाले पत्र'),
  allTypes: T('All types', 'सर्व प्रकार', 'सभी प्रकार'),
  allDepts: T('All departments', 'सर्व विभाग', 'सभी विभाग'),
  byDept: T('By department', 'विभागानुसार', 'विभाग अनुसार'),
  oneList: T('One list', 'एकच यादी', 'एक सूची'),
  empty: T(
    'Nothing pending here. Papers you receive, letters you send and projects you add will show here until they are settled.',
    'इथे काहीही प्रलंबित नाही. आलेली पत्रे, पाठवलेली पत्रे आणि जोडलेले प्रकल्प मार्गी लागेपर्यंत इथे दिसतील.',
    'यहाँ कुछ भी लंबित नहीं. आए हुए पत्र, भेजे गए पत्र और जोड़ी गई परियोजनाएँ निपटने तक यहाँ दिखेंगी.',
  ),
  noDept: T('No department', 'विभाग दिलेला नाही', 'विभाग नहीं दिया'),
  tip: T(
    'Tip: give papers, letters and projects a department so they group here, and print the agenda before a review meeting with that office.',
    'सूचना: कागदपत्रे, पत्रे आणि प्रकल्पांना विभाग द्या, म्हणजे ते इथे विभागानुसार दिसतील. त्या कार्यालयासोबतच्या आढावा बैठकीपूर्वी विषयसूची छापा.',
    'सुझाव: पत्रों और परियोजनाओं को विभाग दें ताकि वे यहाँ विभाग अनुसार दिखें, और उस कार्यालय के साथ समीक्षा बैठक से पहले कार्यसूची छापें.',
  ),
  actions: T('Actions', 'पर्याय', 'विकल्प'),
  writeReply: T('Write reply', 'उत्तर लिहा', 'जवाब लिखें'),
  writeReminder: T('Write reminder letter', 'स्मरणपत्र लिहा', 'स्मरण पत्र लिखें'),
  openRti: T('Open RTI', 'माहिती अधिकार अर्ज उघडा', 'RTI आवेदन खोलें'),
  after7: T('Follow up after 7 days', '7 दिवसांनी पाठपुरावा', '7 दिन बाद अनुवर्तन'),
  after15: T('Follow up after 15 days', '15 दिवसांनी पाठपुरावा', '15 दिन बाद अनुवर्तन'),
  replyReceived: T('Reply received', 'उत्तर मिळाले', 'जवाब मिला'),
  showing: T('Showing', 'दाखवत आहे', 'दिखा रहे हैं'),
  showAll: T('Show all', 'सर्व दाखवा', 'सभी दिखाएँ'),
  dueToday: T('Due today', 'आज करायचे', 'आज करना है'),
  dueLate: T('Overdue', 'मुदत उलटलेले', 'समय निकल चुका'),
  noReply: T('No reply yet', 'उत्तर आले नाही', 'जवाब नहीं आया'),
  markReplied: T('Mark replied', 'उत्तर दिले म्हणून नोंदवा', 'जवाब दिया दर्ज करें'),
  markDone: T('Mark done', 'झाले म्हणून नोंदवा', 'पूरा हुआ दर्ज करें'),
  done: T('Done', 'झाले', 'हो गया'),
  stage: T('Stage', 'टप्पा', 'चरण'),
};
/** "1 past date", "1 तारीख उलटली". */
const pastN = (n: number, L: Lang) => T(`${n} past date`, `मुदत उलटलेले: ${n}`, `तारीख निकली: ${n}`)[L];
// The next step of an RTI application, from the code the server sends.
const RTI_STEP: Record<string, L3> = {
  reply: T('reply', 'उत्तर', 'जवाब'), first_appeal: T('first appeal', 'प्रथम अपील', 'पहली अपील'), faa_decision: T('appeal decision', 'अपिलाचा निर्णय', 'अपील का फ़ैसला'),
  second_appeal: T('second appeal', 'द्वितीय अपील', 'दूसरी अपील'), commission: T('commission', 'आयोग', 'आयोग'),
};
/** "Due 6 Dec 2026" when late, otherwise "By 6 Dec 2026". */
const dueText = (due: string, late: boolean, L: Lang) => {
  const d = dateL(due, L);
  return late ? T(`Due ${d}`, `मुदत ${d}`, `नियत तिथि ${d}`)[L] : T(`By ${d}`, `${d} पर्यंत`, `${d} तक`)[L];
};

export function usePending(department?: string) {
  const { base } = useOffice();
  const [items, setItems] = useState<PendingItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    api.get<{ items: PendingItem[] }>(`${base}/pending${department ? `?department=${encodeURIComponent(department)}` : ''}`)
      .then((r) => { setItems(r.items); setError(null); }).catch((e) => { setError((e as Error).message); setItems((x) => x ?? []); });
  }, [base, department]);
  useEffect(() => { load(); }, [load]);
  useRefresh(load);
  return { items, error, load };
}

/** The record type each kind of pending item is (what its "later" and "done" change). */
const OWN_RES: Record<PendingItem['kind'], string> = { paper: 'documents', letter: 'letters', issue: 'issues', project: 'works', rti: 'rti', reminder: 'tasks' };
const subOf = (i: PendingItem, L: Lang) => (i.kind === 'project' ? stageL(i.extra?.stage, L) : i.kind === 'rti' ? rtiNoteL(i.sub, L) : i.sub);
/** Round 5: one of our letters sent and past its reply-by date ("No reply"): days since its date; null otherwise. */
const letterNoReply = (i: PendingItem, today = todayIso()) => (i.kind === 'letter' && i.extra?.status === 'sent' && !!i.due && i.due < today ? i.age : null);

/** A plain text list of pending subjects, for WhatsApp or email to an officer. */
export function pendingText(items: PendingItem[], dept: string, L: Lang) {
  const head = T(`${dept}: pending subjects (${dateL(todayIso(), L)})`, `${dept}: प्रलंबित विषय (${dateL(todayIso(), L)})`, `${dept}: लंबित विषय (${dateL(todayIso(), L)})`)[L];
  return [head, '', ...items.filter((i) => i.kind !== 'reminder').map((i, n) => `${n + 1}. ${i.title}${i.ref ? ` (${i.ref})` : ''}, ${daysL(i.age, L)}`)].join('\n');
}

/** Print an agenda for a review meeting with a department. */
export function printAgenda(items: PendingItem[], dept: string, brand: ReturnType<typeof useBrand>, L: Lang) {
  const cell = { padding: '4px 6px', borderBottom: '1px solid #ccc', verticalAlign: 'top' as const };
  const list = items.filter((i) => i.kind !== 'reminder').sort((a, b) => b.age - a.age);
  printContent(
    <div className="sheet" style={{ fontFamily: 'var(--font-sans)', fontSize: '10pt', lineHeight: 1.4 }}>
      <ReportHeader office={brand.office} />
      <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '13pt', margin: '6px 0 2px' }}>
        {T('Review meeting: list of pending subjects', 'आढावा बैठक: प्रलंबित विषयांची यादी', 'समीक्षा बैठक: लंबित विषयों की सूची')[L]}
      </div>
      <div style={{ textAlign: 'center', marginBottom: 10 }}>{dept} · {dateL(todayIso(), L)}</div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr>{['#', T('Subject', 'विषय', 'विषय')[L], T('Type', 'प्रकार', 'प्रकार')[L], T('Since', 'पासून', 'कब से')[L], T('Days', 'दिवस', 'दिन')[L], T('Decision / action', 'निर्णय / कार्यवाही', 'निर्णय / कार्यवाही')[L]].map((h) => <th key={h} style={{ ...cell, borderBottom: '1.5px solid #333', textAlign: 'left' }}>{h}</th>)}</tr></thead>
        <tbody>{list.map((i, n) => (
          <tr key={i.kind + i.id}>
            <td style={cell}>{n + 1}</td>
            <td style={cell}><b>{i.title}</b>{i.ref ? ` (${i.ref})` : ''}<div style={{ fontSize: '9pt', color: '#555' }}>{[subOf(i, L), letterNoReply(i) !== null ? noReplyText(letterNoReply(i)!, L) : ''].filter(Boolean).join(' · ')}</div></td>
            <td style={cell}>{KIND[i.kind].t[L]}</td>
            <td style={{ ...cell, whiteSpace: 'nowrap' }}>{dateL(i.since, L)}</td>
            <td style={cell}>{i.age}</td>
            <td style={{ ...cell, width: '28%' }} />
          </tr>
        ))}</tbody>
      </table>
    </div>,
  );
}

/** One list of pending items with the action that fits each. */
export function PendingList({ items, onChange, showDept = true }: { items: PendingItem[]; onChange: () => void; showDept?: boolean }) {
  const { base, mayRes } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const nav = useNavigate();
  const today = todayIso();
  const letterLang = useBrand().profile.default_lang || 'mr';
  // Each action of the menu needs write on what it changes: a letter it writes needs Letters, "later" and "done" need the
  // item's own kind of record (a project, letter, paper, complaint or reminder). No action left: no menu.
  const lettersW = mayRes('letters', 'write');
  const ownW = (i: PendingItem) => mayRes(OWN_RES[i.kind], 'write');

  async function later(i: PendingItem, days = 7) {
    const d = addDays(today, days);
    const call = i.kind === 'project' ? api.patch(`${base}/r/works/${i.id}`, { next_followup: d })
      : i.kind === 'letter' ? api.patch(`${base}/r/letters/${i.id}`, { followup_date: d })
      : i.kind === 'paper' ? api.patch(`${base}/r/documents/${i.id}`, { due_date: d })
      : i.kind === 'issue' ? api.patch(`${base}/r/issues/${i.id}`, { due_date: d })
      : i.kind === 'reminder' ? api.patch(`${base}/r/tasks/${i.id}`, { due_date: d }) : null;
    if (!call) return;
    try { await call; toast(T(`Next follow-up ${dateL(d, L)}`, `पुढचा पाठपुरावा ${dateL(d, L)}`, `अगला अनुवर्तन ${dateL(d, L)}`)[L]); onChange(); } catch (e) { toast((e as Error).message, 'error'); }
  }
  async function done(i: PendingItem) {
    const call = i.kind === 'letter' ? api.patch(`${base}/r/letters/${i.id}`, { status: 'replied', followup_date: null })
      : i.kind === 'paper' ? api.patch(`${base}/r/documents/${i.id}`, { status: 'replied' })
      : i.kind === 'reminder' ? api.patch(`${base}/r/tasks/${i.id}`, { done: 1 }) : null;
    if (!call) { nav(`${base}/${i.route}`); return; }
    try { await call; toast(W.done[L]); onChange(); } catch (e) { toast((e as Error).message, 'error'); }
  }
  // A follow-up subject raised 15+ days ago with no reply: one tap records "No reply yet".
  // Counted like the days shown on the right (from the day it was raised, by the server's date).
  const noReplyOf = (i: PendingItem) => (i.kind === 'project' && i.extra?.kind === 'subject' && stageAs(i.extra?.stage) === 'raised' && i.age >= NO_REPLY_AFTER ? i.age : null);
  async function markNoReply(i: PendingItem) {
    try { await moveStage(base, i.id, 'no_reply', stageLabel('no_reply', L)); toast(`${W.stage[L]}: ${stageLabel('no_reply', L)}`); onChange(); } catch (e) { toast(stageError(e, L), 'error'); }
  }
  function remind(i: PendingItem) {
    // Round 5: a reminder for one of our letters is its follow-up (the next step of its chain).
    if (i.kind === 'letter') { nav(`${base}/letters/new?tpl=${nextAfter(String(i.extra?.template_id ?? ''))}&follow=${i.id}&lang=${String(i.extra?.lang || letterLang)}`); return; }
    prefillLetter({ earlier_ref: i.ref ?? '', earlier_date: i.kind === 'paper' ? i.extra?.doc_date : i.since, earlier_subject: i.title },
      i.department ? { to: i.kind === 'paper' ? String(i.extra?.from_to ?? i.department) : i.department, to_auto: false } : undefined);
    nav(`${base}/letters/new?tpl=reminder&lang=${letterLang}${i.kind === 'project' ? `&project=${i.id}` : ''}`);
  }

  // A project that needs escalating: the escalation letter, following up its latest sent letter when there is one.
  async function escalate(i: PendingItem) {
    const to = String(i.extra?.escalated_to ?? '').trim();
    // The list comes newest-changed first, and sending a reminder also changes the letters before it: pick by letter date.
    const r = await api.get<{ items: ChainLetter[] }>(`${base}/r/letters?project_id=${encodeURIComponent(i.id)}&status=sent&limit=200`).catch(() => ({ items: [] as ChainLetter[] }));
    prefillLetter({}, to ? { to, to_auto: false } : undefined);
    const l = newestLetter(r.items);
    nav(l ? `${base}/letters/new?tpl=escalation&follow=${l.id}&lang=${l.lang || letterLang}` : `${base}/letters/new?tpl=escalation&project=${i.id}&lang=${letterLang}`);
  }
  // A reply to a letter of a follow-up subject: mark it, then move the subject to "Reply received" on its page.
  async function replied(i: PendingItem) {
    const pid = String(i.extra?.project_id ?? '');
    if (i.kind !== 'letter' || i.extra?.project_kind !== 'subject' || !pid || !mayRes('works', 'write')) return done(i);
    try { await api.patch(`${base}/r/letters/${i.id}`, { status: 'replied', followup_date: null }); } catch (e) { toast((e as Error).message, 'error'); return; }
    const note = T(`Reply received to letter${i.ref ? ` No. ${i.ref}` : ''}: ${i.title}`, `पत्राला उत्तर आले${i.ref ? ` (जा.क्र. ${i.ref})` : ''}: ${i.title}`, `पत्र का जवाब आया${i.ref ? ` (क्र. ${i.ref})` : ''}: ${i.title}`)[L];
    nav(`${base}/projects/${pid}?stage=reply_received&reply=1&note=${encodeURIComponent(note)}`);
  }
  return (
    <ul className="card divide-y divide-slate-100">
      {items.map((i) => {
        const K = KIND[i.kind];
        const late = i.overdue;
        const own = ownW(i);
        const can = {
          reply: i.kind === 'paper' && lettersW,
          remind: ['letter', 'project', 'issue'].includes(i.kind) && lettersW,
          escalate: i.kind === 'project' && ['to_escalate', 'escalated'].includes(String(i.extra?.stage)) && lettersW,
          noReply: noReplyOf(i) !== null && own,
          rti: i.kind === 'rti' && own,
          later: i.kind !== 'rti' && own,
          done: ['letter', 'paper', 'reminder'].includes(i.kind) && own,
        };
        return (
          <li key={i.kind + i.id} className="flex items-start gap-3 px-3 py-3 sm:px-4">
            <div className={`mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:flex ${K.tone}`}><K.icon size={16} /></div>
            <div className="min-w-0 flex-1">
              <button className="text-left text-sm font-medium text-slate-900 hover:text-brand-700" onClick={() => nav(`${base}/${i.route}`)}>{i.title}</button>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                <span className={`chip ${K.tone} sm:hidden`}>{K.t[L]}</span>
                <span className="hidden sm:inline">{K.t[L]}</span>
                {i.ref ? <span className="font-mono">{i.ref}</span> : null}
                {subOf(i, L) ? <span>{subOf(i, L)}</span> : null}
                {i.kind === 'letter' && stepOf(String(i.extra?.template_id ?? '')) > 0 ? <span className="chip bg-amber-100 text-amber-800">{STEP_W[stepOf(String(i.extra?.template_id))][L]}</span> : null}
                <NoReplyChip days={noReplyOf(i) ?? letterNoReply(i, today)} lang={L} />
                {showDept && i.department ? <span className="inline-flex items-center gap-1"><Building2 size={11} />{i.department}</span> : null}
              </div>
            </div>
            <div className="shrink-0 text-right text-xs">
              <div className={`font-semibold ${i.age > 30 ? 'text-red-600' : i.age > 7 ? 'text-amber-700' : 'text-slate-700'}`}>{daysL(i.age, L)}</div>
              {i.due ? <div className={late ? 'font-medium text-red-600' : 'text-slate-500'}>{dueText(i.due, late, L)}</div> : null}
            </div>
            {Object.values(can).some(Boolean) && (
              <Menu button={(o) => <button className="btn-ghost btn-sm -mr-1 px-1.5" onClick={o} aria-label={W.actions[L]}><MoreHorizontal size={16} /></button>}>
                {(close) => (<>
                  {can.reply && <MenuItem icon={<Mail size={15} />} onClick={() => { close(); nav(`${base}/letters/new?tpl=reply_ack&doc=${i.id}&lang=${letterLang}`); }}>{W.writeReply[L]}</MenuItem>}
                  {can.remind && <MenuItem icon={<Send size={15} />} onClick={() => { close(); remind(i); }}>{W.writeReminder[L]}</MenuItem>}
                  {can.escalate && <MenuItem icon={<TrendingUp size={15} />} onClick={() => { close(); escalate(i); }}>{ESC_W.write[L]}</MenuItem>}
                  {can.noReply && <MenuItem icon={<Hourglass size={15} />} onClick={() => { close(); markNoReply(i); }}>{MARK_NO_REPLY[L]}</MenuItem>}
                  {can.rti && <MenuItem icon={<ScrollText size={15} />} onClick={() => { close(); nav(`${base}/${i.route}`); }}>{W.openRti[L]}{RTI_STEP[String(i.extra?.next ?? '')] ? ` (${RTI_STEP[String(i.extra?.next)][L]})` : ''}</MenuItem>}
                  {can.later && <MenuItem icon={<CalendarPlus size={15} />} onClick={() => { close(); later(i, 7); }}>{W.after7[L]}</MenuItem>}
                  {can.later && <MenuItem icon={<CalendarPlus size={15} />} onClick={() => { close(); later(i, 15); }}>{W.after15[L]}</MenuItem>}
                  {can.done && <MenuItem icon={<Check size={15} />} onClick={() => { close(); replied(i); }}>{i.kind === 'letter' ? W.replyReceived[L] : i.kind === 'paper' ? W.markReplied[L] : W.markDone[L]}</MenuItem>}
                </>)}
              </Menu>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function PendingPage() {
  const { lang } = useSession();
  const L = uiLang(lang);
  const brand = useBrand();
  const [sp, setSp] = useSearchParams();
  const dept = sp.get('department') || '';
  const depts = useDepartments();
  const { items, error, load } = usePending();
  const kindQ = sp.get('kind') as PendingItem['kind'] | null;
  const [kind, setKind] = useState<'all' | PendingItem['kind']>(kindQ && kindQ in KIND ? kindQ : 'all');
  // `?due=today|late|noreply` (from the home screen's tiles): what those tiles count.
  const due = (['today', 'late', 'noreply'] as const).find((d) => d === sp.get('due')) ?? null;
  const today = todayIso();
  const dueOk = (i: PendingItem) => {
    if (!due) return true;
    if (due === 'noreply') return letterNoReply(i, today) !== null || (i.kind === 'project' && (stageAs(i.extra?.stage) === 'no_reply' || (i.extra?.kind === 'subject' && stageAs(i.extra?.stage) === 'raised' && i.age >= NO_REPLY_AFTER)));
    if (!['letter', 'project', 'rti', 'reminder'].includes(i.kind) || !i.due) return false;
    return due === 'today' ? i.due === today : i.due < today;
  };
  const [bucket, setBucket] = useState<(typeof BUCKETS)[number]['k']>('all');
  const [group, setGroup] = useState<'dept' | 'list'>('dept');

  const shown = useMemo(() => {
    const b = BUCKETS.find((x) => x.k === bucket)!;
    return (items ?? []).filter((i) => (kind === 'all' || i.kind === kind) && b.test(i.age) && (!dept || i.department.toLowerCase() === dept.toLowerCase()) && dueOk(i))
      .sort((a, b2) => Number(b2.overdue) - Number(a.overdue) || b2.age - a.age);
  }, [items, kind, bucket, dept, due]); // eslint-disable-line react-hooks/exhaustive-deps
  // Items without a department are grouped under '' and shown last.
  const groups = useMemo(() => {
    const m = new Map<string, PendingItem[]>();
    for (const i of shown) { const k = i.department || ''; if (!m.has(k)) m.set(k, []); m.get(k)!.push(i); }
    return [...m.entries()].sort((a, b) => (a[0] === '' ? 1 : b[0] === '' ? -1 : b[1].length - a[1].length));
  }, [shown]);
  const count = (k: string) => (items ?? []).filter((i) => i.kind === k).length;
  const overdue = (items ?? []).filter((i) => i.overdue).length;
  const old = (items ?? []).filter((i) => i.age > 30).length;
  const deptNames = useMemo(() => [...new Set([...(items ?? []).map((i) => i.department).filter(Boolean), ...depts])].sort(), [items, depts]);

  return (
    <div>
      <PageHeader icon={<ClipboardList size={22} />} title={W.title[L]}
        subtitle={W.sub[L]}
        actions={dept ? <>
          <a className="btn-outline" href={waLink('', pendingText(shown, dept, L))} target="_blank" rel="noreferrer"><Send size={16} /> {W.waList[L]}</a>
          <button className="btn-outline" onClick={() => printAgenda(shown, dept, brand, L)}><Printer size={16} /> {W.printAgenda[L]}</button>
        </> : undefined} />
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={<ClipboardList size={18} />} label={W.inAll[L]} value={items?.length ?? '…'} onClick={() => { setKind('all'); setBucket('all'); }} />
        <Stat icon={<BellRing size={18} />} tone={overdue ? 'red' : 'green'} label={W.past[L]} value={overdue} hint={W.pastHint[L]} />
        <Stat icon={<Flag size={18} />} tone={old ? 'amber' : 'green'} label={W.older30[L]} value={old} onClick={() => setBucket('quarter')} />
        <Stat icon={<Mail size={18} />} tone="violet" label={W.lettersWaiting[L]} value={count('letter')} onClick={() => setKind('letter')} />
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <select className="input w-auto" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
          <option value="all">{W.allTypes[L]} ({items?.length ?? 0})</option>
          {(Object.keys(KIND) as PendingItem['kind'][]).map((k) => <option key={k} value={k}>{KIND[k].t[L]} ({count(k)})</option>)}
        </select>
        <select className="input w-auto" value={dept} onChange={(e) => { if (e.target.value) sp.set('department', e.target.value); else sp.delete('department'); setSp(sp, { replace: true }); }}>
          <option value="">{W.allDepts[L]}</option>
          {deptNames.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <div className="no-scrollbar overflow-x-auto"><Segmented size="sm" value={bucket} onChange={setBucket} items={BUCKETS.map((b) => ({ k: b.k, l: b.l[L] }))} /></div>
        {!dept && <div className="ml-auto"><Segmented size="sm" value={group} onChange={setGroup} items={[{ k: 'dept', l: W.byDept[L] }, { k: 'list', l: W.oneList[L] }]} /></div>}
      </div>
      {due && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-900">
          <span>{W.showing[L]}: <b>{(due === 'today' ? W.dueToday : due === 'late' ? W.dueLate : W.noReply)[L]}</b> ({shown.length})</span>
          <button className="btn-ghost btn-sm ml-auto" onClick={() => { sp.delete('due'); setSp(sp, { replace: true }); }}><X size={14} /> {W.showAll[L]}</button>
        </div>
      )}
      <ErrorNote error={error} />
      {!items ? <Spinner /> : shown.length === 0 ? (
        <Empty icon={<Check size={22} />}>{W.empty[L]}</Empty>
      ) : group === 'list' || dept ? <PendingList items={shown} onChange={load} showDept={!dept} /> : (
        <div className="space-y-5">
          {groups.map(([d, list]) => (
            <div key={d}>
              <div className="mb-1.5 flex flex-wrap items-center gap-2">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"><Building2 size={15} className="text-slate-400" /> {d || W.noDept[L]}</h3>
                <span className="chip bg-slate-100 text-slate-600">{list.length}</span>
                {list.some((i) => i.overdue) && <span className="chip bg-red-100 text-red-700">{pastN(list.filter((i) => i.overdue).length, L)}</span>}
                {d !== '' && (
                  <div className="ml-auto flex gap-1">
                    <a className="btn-ghost btn-sm" href={waLink('', pendingText(list, d, L))} target="_blank" rel="noreferrer"><Send size={14} /> WhatsApp</a>
                    <button className="btn-ghost btn-sm" onClick={() => printAgenda(list, d, brand, L)}><Printer size={14} /> {W.agenda[L]}</button>
                  </div>
                )}
              </div>
              <PendingList items={list} onChange={load} showDept={false} />
            </div>
          ))}
        </div>
      )}
      <p className="mt-4 text-xs text-slate-500">{W.tip[L]}</p>
    </div>
  );
}
