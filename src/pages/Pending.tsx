import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BellRing, Building2, CalendarPlus, Check, ClipboardList, FileInput, Flag, HardHat, Mail, MoreHorizontal, Printer, ScrollText, Send } from 'lucide-react';
import { Empty, ErrorNote, Menu, MenuItem, PageHeader, Segmented, Spinner, Stat, printContent, toast } from '../components/ui';
import { api, fmtDate } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { useDepartments } from '../lib/departments';
import { todayIso, waLink, type Lang } from '../lib/format';
import { Letterhead } from '../letters/Sheet';
import { addDays } from '../../shared/rti';
import { stageLabel } from '../projects/stages';
import { prefillLetter, uiLang } from '../projects/common';

export type PendingItem = {
  kind: 'paper' | 'letter' | 'issue' | 'project' | 'rti' | 'reminder';
  id: string; title: string; sub: string; department: string; since: string | null; due: string | null;
  age: number; overdue: boolean; route: string; ref?: string | null; extra?: Record<string, unknown>;
};

export const KIND: Record<PendingItem['kind'], { l: string; icon: typeof Flag; tone: string }> = {
  paper: { l: 'Paper to reply', icon: FileInput, tone: 'bg-sky-100 text-sky-800' },
  letter: { l: 'Awaiting their reply', icon: Mail, tone: 'bg-violet-100 text-violet-800' },
  issue: { l: 'Issue with department', icon: Flag, tone: 'bg-orange-100 text-orange-800' },
  project: { l: 'Project', icon: HardHat, tone: 'bg-brand-100 text-brand-800' },
  rti: { l: 'RTI', icon: ScrollText, tone: 'bg-amber-100 text-amber-800' },
  reminder: { l: 'Reminder', icon: BellRing, tone: 'bg-slate-100 text-slate-700' },
};

const BUCKETS = [
  { k: 'all', l: 'All', test: () => true },
  { k: 'week', l: 'Up to 7 days', test: (a: number) => a <= 7 },
  { k: 'month', l: '8 to 30 days', test: (a: number) => a > 7 && a <= 30 },
  { k: 'quarter', l: '31 to 90 days', test: (a: number) => a > 30 && a <= 90 },
  { k: 'old', l: 'Over 90 days', test: (a: number) => a > 90 },
] as const;

export function usePending(department?: string) {
  const { base } = useOffice();
  const [items, setItems] = useState<PendingItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    api.get<{ items: PendingItem[] }>(`${base}/pending${department ? `?department=${encodeURIComponent(department)}` : ''}`)
      .then((r) => { setItems(r.items); setError(null); }).catch((e) => { setError((e as Error).message); setItems([]); });
  }, [base, department]);
  useEffect(() => { load(); }, [load]);
  return { items, error, load };
}

const subOf = (i: PendingItem, L: Lang) => (i.kind === 'project' ? stageLabel(i.extra?.stage, L) : i.sub);

/** A plain text list of pending subjects, for WhatsApp or email to an officer. */
export function pendingText(items: PendingItem[], dept: string, L: Lang) {
  const head = L === 'mr' ? `${dept} – प्रलंबित विषय (${fmtDate(todayIso())})` : L === 'hi' ? `${dept} – लंबित विषय (${fmtDate(todayIso())})` : `${dept} – pending subjects (${fmtDate(todayIso())})`;
  return [head, '', ...items.filter((i) => i.kind !== 'reminder').map((i, n) => `${n + 1}. ${i.title}${i.ref ? ` (${i.ref})` : ''} – ${i.age} ${L === 'en' ? 'days' : 'दिवस'}`)].join('\n');
}

/** Print an agenda for a review meeting with a department. */
export function printAgenda(items: PendingItem[], dept: string, brand: ReturnType<typeof useBrand>, L: Lang) {
  const cell = { padding: '4px 6px', borderBottom: '1px solid #ccc', verticalAlign: 'top' as const };
  const list = items.filter((i) => i.kind !== 'reminder').sort((a, b) => b.age - a.age);
  printContent(
    <div className="sheet" style={{ fontFamily: 'var(--font-sans)', fontSize: '10pt', lineHeight: 1.4 }}>
      <Letterhead profile={brand.profile} office={brand.office} lang={L} img={brand.img} compact />
      <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '13pt', margin: '6px 0 2px' }}>
        {L === 'mr' ? 'आढावा बैठक – प्रलंबित विषयांची यादी' : L === 'hi' ? 'समीक्षा बैठक – लंबित विषयों की सूची' : 'Review meeting – list of pending subjects'}
      </div>
      <div style={{ textAlign: 'center', marginBottom: 10 }}>{dept} · {fmtDate(todayIso())}</div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr>{['#', L === 'en' ? 'Subject' : 'विषय', L === 'en' ? 'Type' : 'प्रकार', L === 'en' ? 'Since' : 'पासून', L === 'en' ? 'Days' : 'दिवस', L === 'en' ? 'Decision / action' : 'निर्णय / कार्यवाही'].map((h) => <th key={h} style={{ ...cell, borderBottom: '1.5px solid #333', textAlign: 'left' }}>{h}</th>)}</tr></thead>
        <tbody>{list.map((i, n) => (
          <tr key={i.kind + i.id}>
            <td style={cell}>{n + 1}</td>
            <td style={cell}><b>{i.title}</b>{i.ref ? ` (${i.ref})` : ''}<div style={{ fontSize: '9pt', color: '#555' }}>{subOf(i, L)}</div></td>
            <td style={cell}>{KIND[i.kind].l}</td>
            <td style={{ ...cell, whiteSpace: 'nowrap' }}>{fmtDate(i.since)}</td>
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
  const { base, can } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const nav = useNavigate();
  const today = todayIso();
  const letterLang = useBrand().profile.default_lang || 'mr';
  const writable = can(['leader', 'pa', 'staff']);

  async function later(i: PendingItem, days = 7) {
    const d = addDays(today, days);
    const call = i.kind === 'project' ? api.patch(`${base}/r/works/${i.id}`, { next_followup: d })
      : i.kind === 'letter' ? api.patch(`${base}/r/letters/${i.id}`, { followup_date: d })
      : i.kind === 'paper' ? api.patch(`${base}/r/documents/${i.id}`, { due_date: d })
      : i.kind === 'issue' ? api.patch(`${base}/r/issues/${i.id}`, { due_date: d })
      : i.kind === 'reminder' ? api.patch(`${base}/r/tasks/${i.id}`, { due_date: d }) : null;
    if (!call) return;
    try { await call; toast(`Next follow-up ${fmtDate(d)}`); onChange(); } catch (e) { toast((e as Error).message, 'error'); }
  }
  async function done(i: PendingItem) {
    const call = i.kind === 'letter' ? api.patch(`${base}/r/letters/${i.id}`, { status: 'replied', followup_date: null })
      : i.kind === 'paper' ? api.patch(`${base}/r/documents/${i.id}`, { status: 'replied' })
      : i.kind === 'reminder' ? api.patch(`${base}/r/tasks/${i.id}`, { done: 1 }) : null;
    if (!call) { nav(`${base}/${i.route}`); return; }
    try { await call; toast('Done'); onChange(); } catch (e) { toast((e as Error).message, 'error'); }
  }
  function remind(i: PendingItem) {
    prefillLetter({ earlier_ref: i.ref ?? '', earlier_date: i.kind === 'paper' ? i.extra?.doc_date : i.kind === 'letter' ? i.extra?.letter_date : i.since, earlier_subject: i.title },
      i.department ? { to: i.kind === 'paper' ? String(i.extra?.from_to ?? i.department) : i.department, to_auto: false } : undefined);
    nav(`${base}/letters/new?tpl=reminder&lang=${letterLang}${i.kind === 'project' ? `&project=${i.id}` : ''}`);
  }

  return (
    <ul className="card divide-y divide-slate-100">
      {items.map((i) => {
        const K = KIND[i.kind];
        const late = i.overdue;
        return (
          <li key={i.kind + i.id} className="flex items-start gap-3 px-3 py-3 sm:px-4">
            <div className={`mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:flex ${K.tone}`}><K.icon size={16} /></div>
            <div className="min-w-0 flex-1">
              <button className="text-left text-sm font-medium text-slate-900 hover:text-brand-700" onClick={() => nav(`${base}/${i.route}`)}>{i.title}</button>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                <span className={`chip ${K.tone} sm:hidden`}>{K.l}</span>
                <span className="hidden sm:inline">{K.l}</span>
                {i.ref ? <span className="font-mono">{i.ref}</span> : null}
                {subOf(i, L) ? <span>{subOf(i, L)}</span> : null}
                {showDept && i.department ? <span className="inline-flex items-center gap-1"><Building2 size={11} />{i.department}</span> : null}
              </div>
            </div>
            <div className="shrink-0 text-right text-xs">
              <div className={`font-semibold ${i.age > 30 ? 'text-red-600' : i.age > 7 ? 'text-amber-700' : 'text-slate-700'}`}>{i.age} days</div>
              {i.due ? <div className={late ? 'font-medium text-red-600' : 'text-slate-500'}>{late ? 'Due ' : 'By '}{fmtDate(i.due)}</div> : null}
            </div>
            {writable && (
              <Menu button={(o) => <button className="btn-ghost btn-sm -mr-1 px-1.5" onClick={o} aria-label="Actions"><MoreHorizontal size={16} /></button>}>
                {(close) => (<>
                  {i.kind === 'paper' && <MenuItem icon={<Mail size={15} />} onClick={() => { close(); nav(`${base}/letters/new?tpl=reply_ack&doc=${i.id}&lang=${letterLang}`); }}>Write reply</MenuItem>}
                  {['letter', 'project', 'issue'].includes(i.kind) && <MenuItem icon={<Send size={15} />} onClick={() => { close(); remind(i); }}>Write reminder letter</MenuItem>}
                  {i.kind === 'rti' && <MenuItem icon={<ScrollText size={15} />} onClick={() => { close(); nav(`${base}/${i.route}`); }}>Open RTI ({String(i.extra?.next ?? '').replace(/_/g, ' ')})</MenuItem>}
                  {i.kind !== 'rti' && <MenuItem icon={<CalendarPlus size={15} />} onClick={() => { close(); later(i, 7); }}>Follow up after 7 days</MenuItem>}
                  {i.kind !== 'rti' && <MenuItem icon={<CalendarPlus size={15} />} onClick={() => { close(); later(i, 15); }}>Follow up after 15 days</MenuItem>}
                  {['letter', 'paper', 'reminder'].includes(i.kind) && <MenuItem icon={<Check size={15} />} onClick={() => { close(); done(i); }}>{i.kind === 'letter' ? 'Reply received' : i.kind === 'paper' ? 'Mark replied' : 'Mark done'}</MenuItem>}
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
  const [kind, setKind] = useState<'all' | PendingItem['kind']>('all');
  const [bucket, setBucket] = useState<(typeof BUCKETS)[number]['k']>('all');
  const [group, setGroup] = useState<'dept' | 'list'>('dept');

  const shown = useMemo(() => {
    const b = BUCKETS.find((x) => x.k === bucket)!;
    return (items ?? []).filter((i) => (kind === 'all' || i.kind === kind) && b.test(i.age) && (!dept || i.department.toLowerCase() === dept.toLowerCase()))
      .sort((a, b2) => Number(b2.overdue) - Number(a.overdue) || b2.age - a.age);
  }, [items, kind, bucket, dept]);
  const groups = useMemo(() => {
    const m = new Map<string, PendingItem[]>();
    for (const i of shown) { const k = i.department || 'No department'; if (!m.has(k)) m.set(k, []); m.get(k)!.push(i); }
    return [...m.entries()].sort((a, b) => (a[0] === 'No department' ? 1 : b[0] === 'No department' ? -1 : b[1].length - a[1].length));
  }, [shown]);
  const count = (k: string) => (items ?? []).filter((i) => i.kind === k).length;
  const overdue = (items ?? []).filter((i) => i.overdue).length;
  const old = (items ?? []).filter((i) => i.age > 30).length;
  const deptNames = useMemo(() => [...new Set([...(items ?? []).map((i) => i.department).filter(Boolean), ...depts])].sort(), [items, depts]);

  return (
    <div>
      <PageHeader icon={<ClipboardList size={22} />} title="Pending subjects"
        subtitle="Everything waiting on someone: papers to reply, letters awaiting a reply, issues with a department, active projects, RTI deadlines and reminders. Oldest first."
        actions={dept ? <>
          <a className="btn-outline" href={waLink('', pendingText(shown, dept, L))} target="_blank" rel="noreferrer"><Send size={16} /> WhatsApp list</a>
          <button className="btn-outline" onClick={() => printAgenda(shown, dept, brand, L)}><Printer size={16} /> Print meeting agenda</button>
        </> : undefined} />
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={<ClipboardList size={18} />} label="Pending in all" value={items?.length ?? '…'} onClick={() => { setKind('all'); setBucket('all'); }} />
        <Stat icon={<BellRing size={18} />} tone={overdue ? 'red' : 'green'} label="Past their date" value={overdue} hint="Follow-up or reply date passed" />
        <Stat icon={<Flag size={18} />} tone={old ? 'amber' : 'green'} label="Older than 30 days" value={old} onClick={() => setBucket('quarter')} />
        <Stat icon={<Mail size={18} />} tone="violet" label="Letters awaiting reply" value={count('letter')} onClick={() => setKind('letter')} />
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <select className="input w-auto" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
          <option value="all">All types ({items?.length ?? 0})</option>
          {(Object.keys(KIND) as PendingItem['kind'][]).map((k) => <option key={k} value={k}>{KIND[k].l} ({count(k)})</option>)}
        </select>
        <select className="input w-auto" value={dept} onChange={(e) => { if (e.target.value) sp.set('department', e.target.value); else sp.delete('department'); setSp(sp, { replace: true }); }}>
          <option value="">All departments</option>
          {deptNames.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <div className="no-scrollbar overflow-x-auto"><Segmented size="sm" value={bucket} onChange={setBucket} items={BUCKETS.map((b) => ({ k: b.k, l: b.l }))} /></div>
        {!dept && <div className="ml-auto"><Segmented size="sm" value={group} onChange={setGroup} items={[{ k: 'dept', l: 'By department' }, { k: 'list', l: 'One list' }]} /></div>}
      </div>
      <ErrorNote error={error} />
      {!items ? <Spinner /> : shown.length === 0 ? (
        <Empty icon={<Check size={22} />}>Nothing pending here. Papers you receive, letters you send and projects you add will show here until they are settled.</Empty>
      ) : group === 'list' || dept ? <PendingList items={shown} onChange={load} showDept={!dept} /> : (
        <div className="space-y-5">
          {groups.map(([d, list]) => (
            <div key={d}>
              <div className="mb-1.5 flex flex-wrap items-center gap-2">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-800"><Building2 size={15} className="text-slate-400" /> {d}</h3>
                <span className="chip bg-slate-100 text-slate-600">{list.length}</span>
                {list.some((i) => i.overdue) && <span className="chip bg-red-100 text-red-700">{list.filter((i) => i.overdue).length} past date</span>}
                {d !== 'No department' && (
                  <div className="ml-auto flex gap-1">
                    <a className="btn-ghost btn-sm" href={waLink('', pendingText(list, d, L))} target="_blank" rel="noreferrer"><Send size={14} /> WhatsApp</a>
                    <button className="btn-ghost btn-sm" onClick={() => printAgenda(list, d, brand, L)}><Printer size={14} /> Agenda</button>
                  </div>
                )}
              </div>
              <PendingList items={list} onChange={load} showDept={false} />
            </div>
          ))}
        </div>
      )}
      <p className="mt-4 text-xs text-slate-500">Tip: give papers, letters and projects a department so they group here, and print the agenda before a review meeting with that office.</p>
    </div>
  );
}
