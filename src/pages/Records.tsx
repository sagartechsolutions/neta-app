import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeftRight, Ban, Briefcase, CalendarDays, Check, ChevronLeft, ChevronRight, Contact, DoorOpen, Flag, HardHat, IndianRupee, List, ListChecks, Loader2,
  Cake, Printer, ScanLine, ScanText, UserCheck, UserPlus, UsersRound, X,
} from 'lucide-react';
import { RecordPage, greetMsgs, type Field } from '../components/RecordPage';
import { WaQuick } from '../components/WhatsApp';
import { Chip, Segmented, Spinner, Stat, Tabs, printContent, toast } from '../components/ui';
import { api, fileUrl, fmtDate, fmtDateTime, inr, label, today, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { useMembers } from '../lib/members';
import { useDepartments } from '../lib/departments';
import { formatDate, phone10, rupeesInWords, waLink, type Lang } from '../lib/format';
import { GREETINGS, fillGreeting } from '../lib/greetings';
import { lhFor } from '../lib/profile';
import { ReportHeader } from '../letters/Sheet';
import { CATEGORIES as ISSUE_CATS } from './Issues';

const PHONE = (r: Row) => (r.phone ? <span className="inline-flex items-center gap-1"><a className="text-brand-700 hover:underline" href={`tel:${r.phone}`} onClick={(e) => e.stopPropagation()}>{String(r.phone)}</a><WaQuick phone={r.phone} /></span> : null);
const VISIT_CATS = ['complaint', 'work_request', 'recommendation_letter', 'medical_help', 'invitation', 'meeting', 'greeting', 'party_work', 'other'];

// ---------- Janata Darbar: token queue ----------
export function DarbarPage() {
  const [sp, setSp] = useSearchParams();
  const view = sp.get('view') === 'register' ? 'register' : 'queue';
  const { t } = useSession();
  const fields: Field[] = [
    { key: 'visit_date', label: 'Date', type: 'date', default: today },
    { key: 'name', label: 'Visitor name', required: true },
    { key: 'phone', label: 'Mobile', type: 'tel' },
    { key: 'village_ward', label: 'Village / ward' },
    { key: 'category', label: 'Came for', type: 'select', options: VISIT_CATS },
    { key: 'visit_status', label: 'Status', type: 'select', options: ['waiting', 'meeting', 'done', 'left'], default: () => 'waiting' },
    { key: 'purpose', label: 'Purpose of visit', type: 'textarea' },
    { key: 'outcome', label: 'Outcome / what was promised', type: 'textarea' },
  ];
  return (
    <div>
      <Tabs value={view} onChange={(k) => { if (k === 'register') sp.set('view', k); else sp.delete('view'); setSp(sp, { replace: true }); }}
        items={[{ k: 'queue', l: <><UsersRound size={15} /> Today's queue</> }, { k: 'register', l: <><List size={15} /> Visitor register</> }]} />
      {view === 'queue' ? <DarbarQueue /> : (
        <RecordPage
          resource="visitors" title={t('Janata Darbar')} singular="Visitor" icon={<UsersRound size={22} />}
          subtitle="Everyone who came to meet you, by date. Search by name, mobile or village."
          fields={fields} dateFilter="visit_date"
          whatsapp={(r, sign) => r.phone ? { phone: String(r.phone), title: 'Message the visitor', messages: greetMsgs(String(r.name ?? ''), sign, {
            mr: `आपण ${r.visit_date ? formatDate(String(r.visit_date), 'mr', 'long') : ''} रोजी कार्यालयात भेट दिली, त्याबद्दल धन्यवाद.${r.purpose ? `\nविषय: ${r.purpose}` : ''}\nआपल्या कामाचा पाठपुरावा सुरू आहे. काही माहिती लागल्यास कळवू.`,
            hi: `आप ${r.visit_date ? formatDate(String(r.visit_date), 'hi', 'long') : ''} को कार्यालय आए, इसके लिए धन्यवाद.${r.purpose ? `\nविषय: ${r.purpose}` : ''}\nआपके काम पर कार्यवाही चल रही है. कोई जानकारी चाहिए तो हम संपर्क करेंगे.`,
            en: `Thank you for visiting the office on ${r.visit_date ? formatDate(String(r.visit_date), 'en', 'long') : ''}.${r.purpose ? `\nSubject: ${r.purpose}` : ''}\nWe are following up on your work and will contact you if anything is needed.`,
          }) } : null}
          filters={[{ key: 'visit_status', label: 'Status', options: ['waiting', 'meeting', 'done', 'left'] }]}
          columns={[
            { key: 'visit_date', label: 'Date', text: (r) => fmtDate(r.visit_date) },
            { key: 'name', label: 'Visitor', render: (r) => <div><div className="font-medium">{r.token_no ? <span className="mr-1 text-xs text-slate-400">#{String(r.token_no)}</span> : null}{String(r.name)}</div><div className="text-xs text-slate-500">{String(r.village_ward ?? '')}</div></div>, text: (r) => String(r.name) },
            { key: 'phone', label: 'Mobile', render: PHONE, text: (r) => String(r.phone ?? '') },
            { key: 'purpose', label: 'Purpose', className: 'max-w-sm' },
            { key: 'visit_status', label: 'Status', chip: true },
          ]}
        />
      )}
    </div>
  );
}

function DarbarQueue() {
  const { base } = useOffice();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const [date, setDate] = useState(today());
  const [rows, setRows] = useState<Row[] | null>(null);
  const [f, setF] = useState({ name: '', phone: '', village_ward: '', purpose: '', category: 'complaint' });
  const [hist, setHist] = useState<{ issues: Row[]; visits: Row[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    api.get<{ items: Row[] }>(`${base}/r/visitors?visit_date=${date}&limit=500`).then((r) => setRows(r.items)).catch(() => setRows([]));
  }, [base, date]);
  useEffect(() => { load(); const h = setInterval(load, 30000); return () => clearInterval(h); }, [load]);
  useEffect(() => { if (sp.get('new') === '1') { document.getElementById('darbar-name')?.focus(); sp.delete('new'); setSp(sp, { replace: true }); } }, [sp, setSp]);
  useEffect(() => {
    const p = phone10(f.phone);
    if (p.length !== 10) { setHist(null); return; }
    api.get<{ issues: Row[]; visits: Row[] }>(`${base}/citizen-history?phone=${p}`).then(setHist).catch(() => setHist(null));
    api.get<{ items: Row[] }>(`${base}/r/citizens?q=${p}&limit=1`).then((r) => {
      const c = r.items[0];
      if (c) setF((x) => ({ ...x, name: x.name || String(c.name ?? ''), village_ward: x.village_ward || String(c.village_ward ?? '') }));
    }).catch(() => {});
  }, [f.phone, base]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim()) return;
    setBusy(true);
    try {
      const r = await api.post<{ id: string; token_no: number }>(`${base}/r/visitors`, { ...f, visit_date: date });
      toast(`Token ${r.token_no} given to ${f.name}`);
      setF({ name: '', phone: '', village_ward: '', purpose: '', category: 'complaint' });
      document.getElementById('darbar-name')?.focus();
      load();
    } catch (err) { toast((err as Error).message, 'error'); } finally { setBusy(false); }
  }
  async function setStatus(r: Row, s: string) {
    let outcome: string | null = null;
    if (s === 'done') { outcome = prompt('What was decided or promised? (optional)', String(r.outcome ?? '')); if (outcome === null) return; }
    await api.post(`${base}/darbar/${r.id}/status`, { status: s });
    if (outcome) await api.patch(`${base}/r/visitors/${r.id}`, { outcome });
    load();
  }
  async function toIssue(r: Row) {
    const res = await api.post<{ id: string }>(`${base}/r/issues`, {
      title: String(r.purpose || 'Request from ' + r.name).slice(0, 140), description: r.purpose, source: 'janata_darbar',
      citizen_name: r.name, citizen_phone: r.phone, area: r.village_ward, category: ISSUE_CATS.includes(String(r.category)) ? r.category : 'other',
    });
    await api.patch(`${base}/r/visitors/${r.id}`, { issue_id: res.id });
    nav(`${base}/issues/${res.id}`);
  }
  async function saveCitizen(r: Row) {
    await api.post(`${base}/r/citizens`, { name: r.name, phone: r.phone, village_ward: r.village_ward });
    toast('Added to citizens');
  }

  const by = (s: string) => (rows ?? []).filter((r) => (r.visit_status || 'waiting') === s);
  const waiting = by('waiting'), meeting = by('meeting'), done = [...by('done'), ...by('left')];
  const isToday = date === today();

  const Card = ({ r }: { r: Row }) => (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-base font-bold text-brand-700">{String(r.token_no ?? '–')}</div>
        <div className="min-w-0 flex-1">
          <div className="truncate font-medium text-slate-900">{String(r.name)}</div>
          <div className="truncate text-xs text-slate-500">{[r.village_ward, r.phone, r.category ? label(r.category) : null].filter(Boolean).join(' · ')}</div>
          {r.purpose ? <p className="mt-1 line-clamp-2 text-sm text-slate-700">{String(r.purpose)}</p> : null}
          {r.outcome ? <p className="mt-1 text-xs text-emerald-700">✓ {String(r.outcome)}</p> : null}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {(r.visit_status || 'waiting') === 'waiting' && <button className="btn-primary btn-sm" onClick={() => setStatus(r, 'meeting')}><DoorOpen size={14} /> Call in</button>}
        {r.visit_status === 'meeting' && <button className="btn-primary btn-sm" onClick={() => setStatus(r, 'done')}><Check size={14} /> Done</button>}
        {['waiting', 'meeting', undefined, null, ''].includes(r.visit_status as string) && <button className="btn-ghost btn-sm" onClick={() => setStatus(r, 'left')}><X size={14} /> Left</button>}
        {r.issue_id
          ? <button className="btn-ghost btn-sm" onClick={() => nav(`${base}/issues/${r.issue_id}`)}><Flag size={14} /> View issue</button>
          : <button className="btn-outline btn-sm" onClick={() => toIssue(r)}><Flag size={14} /> Make issue</button>}
        {r.phone ? <button className="btn-ghost btn-sm" onClick={() => saveCitizen(r)} title="Save to citizens"><UserPlus size={14} /></button> : null}
      </div>
    </div>
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">Janata Darbar</h1>
          <p className="text-sm text-slate-500">Give a token, call people in order, and turn requests into tracked issues.</p>
        </div>
        <div className="flex items-center gap-1">
          <button className="btn-ghost px-2" onClick={() => setDate(new Date(Date.parse(date) - 864e5).toISOString().slice(0, 10))}><ChevronLeft size={18} /></button>
          <input type="date" className="input w-auto" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
          <button className="btn-ghost px-2" onClick={() => setDate(new Date(Date.parse(date) + 864e5).toISOString().slice(0, 10))}><ChevronRight size={18} /></button>
          {!isToday && <button className="btn-ghost btn-sm" onClick={() => setDate(today())}>Today</button>}
        </div>
      </div>
      <form onSubmit={add} className="card mb-4 grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_2fr_auto]">
        <input id="darbar-name" className="input" placeholder="Visitor name *" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
        <input className="input" placeholder="Mobile" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
        <input className="input" placeholder="Village / ward" value={f.village_ward} onChange={(e) => setF({ ...f, village_ward: e.target.value })} />
        <select className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{VISIT_CATS.map((c) => <option key={c} value={c}>{label(c)}</option>)}</select>
        <input className="input" placeholder="Purpose of visit" value={f.purpose} onChange={(e) => setF({ ...f, purpose: e.target.value })} />
        <button className="btn-primary" disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />} Give token</button>
        {hist && (hist.visits.length > 0 || hist.issues.length > 0) && (
          <div className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-900 sm:col-span-2 lg:col-span-6">
            Known visitor: {hist.visits.length} earlier visit{hist.visits.length === 1 ? '' : 's'}{hist.issues.length ? `, ${hist.issues.length} issue${hist.issues.length === 1 ? '' : 's'} (${hist.issues.filter((i) => !['resolved', 'closed', 'rejected'].includes(String(i.status))).length} open)` : ''}.
            {hist.issues[0] ? <> Latest: <button type="button" className="font-medium underline" onClick={() => nav(`${base}/issues/${hist.issues[0].id}`)}>{String(hist.issues[0].ref_no)} {String(hist.issues[0].title)}</button></> : null}
          </div>
        )}
      </form>
      {!rows ? <Spinner /> : (
        <div className="grid gap-4 lg:grid-cols-3">
          {[
            { k: 'Waiting', items: waiting, tone: 'bg-amber-400' },
            { k: 'With leader', items: meeting, tone: 'bg-sky-500' },
            { k: 'Done', items: done, tone: 'bg-emerald-500' },
          ].map((col) => (
            <div key={col.k} className="rounded-2xl bg-slate-200/50 p-3">
              <div className="mb-2 flex items-center gap-2 px-1 text-sm font-semibold text-slate-700"><span className={`h-2.5 w-2.5 rounded-full ${col.tone}`} />{col.k}<span className="text-slate-400">{col.items.length}</span></div>
              <div className="space-y-2">
                {col.items.length === 0 ? <div className="rounded-xl border border-dashed border-slate-300 py-6 text-center text-xs text-slate-400">No one</div> : col.items.map((r) => <Card key={r.id} r={r} />)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Citizens ----------
export function CitizensPage() {
  const { t, lang } = useSession();
  const { profile, office } = useBrand();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'mr';
  const leader = lhFor(profile, office, L).name || office.leader_name;
  const nav = useNavigate();
  const { base } = useOffice();
  return (
    <RecordPage
      resource="citizens" title={t('Citizens')} singular="Citizen" icon={<Contact size={22} />}
      subtitle="Your own contact book of people in your area. Keep only what people have agreed to share."
      importable
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'phone', label: 'Mobile', type: 'tel' },
        { key: 'village_ward', label: 'Village / ward' },
        { key: 'gender', label: 'Gender', type: 'select', options: ['female', 'male', 'other'] },
        { key: 'dob', label: 'Date of birth', type: 'date', hint: 'Used for birthday reminders on the dashboard' },
        { key: 'anniversary', label: 'Wedding anniversary', type: 'date' },
        { key: 'occupation', label: 'Occupation', suggest: ['Farmer', 'Business', 'Service', 'Student', 'Homemaker', 'Labour', 'Retired', 'Professional'] },
        { key: 'email', label: 'Email', type: 'email' },
        { key: 'tags', label: 'Tags', placeholder: 'e.g. senior citizen, SHG, youth, influencer' },
        { key: 'address', label: 'Address', full: true },
        { key: 'notes', label: 'Notes', type: 'textarea' },
      ]}
      filters={[{ key: 'gender', label: 'Gender', options: ['female', 'male', 'other'] }]}
      columns={[
        { key: 'name', label: 'Name', render: (r) => <div><div className="font-medium">{String(r.name)}</div><div className="text-xs text-slate-500">{[r.occupation, r.tags].filter(Boolean).join(' · ')}</div></div>, text: (r) => String(r.name) },
        { key: 'phone', label: 'Mobile', render: PHONE, text: (r) => String(r.phone ?? '') },
        { key: 'village_ward', label: 'Village / ward' },
        { key: 'dob', label: 'Birthday', text: (r) => (r.dob ? formatDate(String(r.dob), 'en', 'long').replace(/ \d{4}$/, '') : '') },
      ]}
      detailActions={(r) => (<>
        {r.phone && r.dob ? <a className="btn-outline btn-sm" target="_blank" rel="noreferrer" href={waLink(r.phone, fillGreeting(GREETINGS[0].text[L], String(r.name), leader))}><Cake size={14} /> Birthday wish</a> : null}
        <button className="btn-outline btn-sm" onClick={() => nav(`${base}/issues?new=1`)}><Flag size={14} /> New issue</button>
      </>)}
      detail={(r) => <CitizenHistory phone={r.phone as string} />}
    />
  );
}

function CitizenHistory({ phone }: { phone?: string }) {
  const { base } = useOffice();
  const nav = useNavigate();
  const [h, setH] = useState<{ issues: Row[]; visits: Row[] } | null>(null);
  useEffect(() => { if (phone) api.get<{ issues: Row[]; visits: Row[] }>(`${base}/citizen-history?phone=${encodeURIComponent(phone)}`).then(setH).catch(() => {}); }, [base, phone]);
  if (!phone || !h || (!h.issues.length && !h.visits.length)) return null;
  return (
    <div className="rounded-xl border border-slate-200 p-3">
      <h4 className="mb-2 text-sm font-semibold text-slate-700">History</h4>
      <ul className="space-y-1.5 text-sm">
        {h.issues.map((i) => <li key={i.id}><button className="text-left hover:text-brand-700" onClick={() => nav(`${base}/issues/${i.id}`)}><span className="font-mono text-xs text-slate-400">{String(i.ref_no)}</span> {String(i.title)} <Chip value={i.status} /></button></li>)}
        {h.visits.slice(0, 5).map((v) => <li key={v.id} className="text-xs text-slate-500">Darbar visit {fmtDate(v.visit_date)}: {String(v.purpose ?? '')}</li>)}
      </ul>
    </div>
  );
}

// ---------- Development works ----------
const WORK_STATUS = ['proposed', 'sanctioned', 'tendered', 'in_progress', 'completed', 'stalled'];
const FUNDS = ['MLA LAD', 'MP LAD', 'DPDC', '15th Finance Commission', 'Gram Panchayat fund', 'Zilla Parishad cess', 'State scheme', 'Central scheme', 'CSR', 'Municipal fund'];
export function WorksPage() {
  const { t } = useSession();
  return (
    <RecordPage
      resource="works" title={t('Development works')} singular="Work" icon={<HardHat size={22} />}
      subtitle="Track every road, building and scheme work from proposal to completion. Add before/after photos to each work."
      canWrite={['leader', 'pa', 'staff']}
      filters={[{ key: 'status', label: 'Status', options: WORK_STATUS }]}
      header={(rows) => {
        const s = rows.reduce((a, r) => ({ sanc: a.sanc + Number(r.sanctioned_amount || 0), spent: a.spent + Number(r.spent_amount || 0) }), { sanc: 0, spent: 0 });
        return (
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Works shown" value={rows.length} />
            <Stat label="Completed" value={rows.filter((r) => r.status === 'completed').length} tone="green" />
            <Stat label="Sanctioned" value={inr(s.sanc)} />
            <Stat label="Spent" value={inr(s.spent)} hint={s.sanc ? `${Math.round((s.spent / s.sanc) * 100)}% of sanctioned` : undefined} />
          </div>
        );
      }}
      fields={[
        { key: 'title', label: 'Work name', required: true, full: true },
        { key: 'location', label: 'Location' },
        { key: 'fund_source', label: 'Fund source', suggest: FUNDS },
        { key: 'sanctioned_amount', label: 'Sanctioned amount (₹)', type: 'number' },
        { key: 'spent_amount', label: 'Spent so far (₹)', type: 'number' },
        { key: 'status', label: 'Status', type: 'select', options: WORK_STATUS, required: true, default: () => 'proposed' },
        { key: 'progress', label: 'Progress %', type: 'number' },
        { key: 'department', label: 'Department / agency' },
        { key: 'contractor', label: 'Contractor' },
        { key: 'start_date', label: 'Start date', type: 'date' },
        { key: 'end_date', label: 'Target end date', type: 'date' },
        { key: 'notes', label: 'Notes', type: 'textarea' },
      ]}
      columns={[
        { key: 'title', label: 'Work', render: (r) => <div><div className="font-medium">{String(r.title)}</div><div className="text-xs text-slate-500">{[r.location, r.fund_source].filter(Boolean).join(' · ')}</div></div>, text: (r) => String(r.title) },
        { key: 'status', label: 'Status', chip: true },
        { key: 'progress', label: 'Progress', text: (r) => `${Number(r.progress || 0)}%`, render: (r) => (
          <div className="w-24"><div className="h-1.5 rounded bg-slate-200"><div className="h-1.5 rounded bg-brand-500" style={{ width: `${Math.min(100, Number(r.progress || 0))}%` }} /></div><div className="mt-0.5 text-xs text-slate-500">{Number(r.progress || 0)}%</div></div>
        ) },
        { key: 'sanctioned_amount', label: 'Sanctioned', text: (r) => inr(r.sanctioned_amount), className: 'text-right whitespace-nowrap' },
        { key: 'end_date', label: 'Target', text: (r) => fmtDate(r.end_date) },
      ]}
    />
  );
}

// ---------- Inward / outward register ----------
export const DOC_STATUS = ['open', 'pending_reply', 'replied', 'closed'];
export const docFields = (depts: string[], hideProject = true): Field[] => [
  { key: 'direction', label: 'Type', type: 'select', options: ['inward', 'outward', 'internal'], required: true, default: () => 'inward' },
  { key: 'doc_date', label: 'Date', type: 'date', default: today },
  { key: 'subject', label: 'Subject', required: true, full: true },
  { key: 'from_to', label: 'From / to' },
  { key: 'ref_no', label: 'Their letter no. / reference' },
  { key: 'department', label: 'Department', suggest: depts },
  { key: 'category', label: 'Category', suggest: ['Government letter', 'GR / Circular', 'Application', 'Complaint', 'Invitation', 'Court / legal', 'Bill / receipt', 'Letter', 'Estimate', 'Sanction order', 'Work order', 'Reply'] },
  { key: 'status', label: 'Status', type: 'select', options: DOC_STATUS, required: true, default: () => 'open' },
  { key: 'due_date', label: 'Reply by', type: 'date' },
  { key: 'notes', label: 'Notes', type: 'textarea' },
  { key: 'ocr_text', label: 'Text of the paper (searchable)', type: 'textarea' },
  { key: 'file', label: 'Scanned copy (PDF or photo, max 15 MB)', type: 'file', full: true },
  { key: 'project_id', label: 'Project', hidden: hideProject },
];

export function DocumentsPage() {
  const { base, can } = useOffice();
  const { t } = useSession();
  const nav = useNavigate();
  const depts = useDepartments();
  const S = DOC_STATUS;
  return (
    <RecordPage
      resource="documents" title={t('Inward / outward')} singular="Paper" icon={<ArrowLeftRight size={22} />}
      subtitle="Register of letters and papers received and sent. Scan a paper with the phone camera and its text becomes searchable."
      canWrite={['leader', 'pa', 'staff']}
      canDelete={[]}
      dateFilter="doc_date"
      extraActions={<button className="btn-outline" onClick={() => nav(`${base}/scan`)}><ScanLine size={16} /> Scan paper</button>}
      filters={[{ key: 'direction', label: 'Type', options: ['inward', 'outward', 'internal'] }, { key: 'status', label: 'Status', options: [...S, 'cancelled'] }, { key: 'department', label: 'Department', options: depts }]}
      fields={docFields(depts)}
      columns={[
        { key: 'reg_no', label: 'Register no.', text: (r) => String(r.reg_no ?? ''), render: (r) => r.reg_no ? <span className={`font-mono text-xs font-medium ${r.status === 'cancelled' ? 'text-slate-400 line-through' : r.direction === 'inward' ? 'text-sky-700' : 'text-violet-700'}`}>{String(r.reg_no)}</span> : null },
        { key: 'doc_date', label: 'Date', text: (r) => fmtDate(r.doc_date) },
        { key: 'direction', label: 'Type', chip: true },
        { key: 'subject', label: 'Subject', render: (r) => <div><div className="font-medium">{String(r.subject)}</div><div className="text-xs text-slate-500">{[r.from_to, r.ref_no, r.category].filter(Boolean).join(' · ')}</div></div>, text: (r) => String(r.subject) },
        { key: 'status', label: 'Status', chip: true },
        { key: 'file_name', label: 'File', text: (r) => (r.file_key ? 'Yes' : ''), render: (r) => r.file_key ? <a className="text-brand-700 hover:underline" href={fileUrl(base, r.file_key, true)} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>Open</a> : null },
      ]}
      detailActions={(r, reload) => (<>
        {r.project_id ? <button className="btn-outline btn-sm" onClick={() => nav(`${base}/projects/${r.project_id}`)}><HardHat size={14} /> Open project</button> : null}
        {r.direction === 'inward' && r.status !== 'replied' && (
          <button className="btn-outline btn-sm" onClick={() => nav(`${base}/letters/new?tpl=reply_ack&doc=${r.id}`)}>Write reply</button>
        )}
        {r.status !== 'replied' && r.status !== 'cancelled' && r.direction === 'inward' && <button className="btn-ghost btn-sm" onClick={async () => { await api.patch(`${base}/r/documents/${r.id}`, { status: 'replied' }); reload(); }}><Check size={14} /> Mark replied</button>}
        {r.status !== 'cancelled' && can(['leader', 'pa']) && <button className="btn-ghost btn-sm text-red-600" onClick={async () => {
          const reason = prompt('Register entries are never deleted. Why is this entry cancelled?');
          if (!reason?.trim()) return;
          try { await api.patch(`${base}/r/documents/${r.id}`, { status: 'cancelled', cancel_reason: reason.trim() }); toast('Entry marked cancelled'); reload(); } catch (e) { toast((e as Error).message, 'error'); }
        }}><Ban size={14} /> Cancel entry</button>}
      </>)}
      detail={(r) => r.status === 'cancelled' ? <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800"><b>Cancelled.</b> {String(r.cancel_reason ?? '')}</div> : r.file_key && /\.(jpe?g|png|webp)$/i.test(String(r.file_name)) ? <img src={fileUrl(base, r.file_key, true)} alt="" className="max-h-96 w-full rounded-lg border border-slate-200 object-contain" /> : r.ocr_text ? <div className="flex items-center gap-1 text-xs text-slate-500"><ScanText size={13} /> Text of this paper is saved and searchable.</div> : null}
    />
  );
}

// ---------- Tasks ----------
export function TasksPage() {
  const { base } = useOffice();
  const nav = useNavigate();
  const { t, me } = useSession();
  const members = useMembers();
  const [who, setWho] = useState<'all' | 'mine'>('all');
  const names = useMemo(() => Object.fromEntries(members.map((m) => [String(m.user_id), String(m.full_name)])), [members]);
  const query = useMemo<Record<string, string>>(() => { const q: Record<string, string> = {}; if (who === 'mine' && me?.user) q.assigned_to = String(me.user.id); return q; }, [who, me?.user]);
  return (
    <RecordPage
      key={who}
      resource="tasks" title={t('Tasks & reminders')} singular="Task" icon={<ListChecks size={22} />}
      subtitle="The office to-do list and every follow-up reminder set on projects, RTI and papers. Assign work and set a due date."
      query={query}
      extraActions={<Segmented value={who} onChange={setWho} items={[{ k: 'all', l: 'All' }, { k: 'mine', l: 'Mine' }]} />}
      filters={[{ key: 'done', label: 'Status', options: ['0', '1'], labels: { '0': 'Pending', '1': 'Done' } }, { key: 'priority', label: 'Priority', options: ['low', 'normal', 'high', 'urgent'] }]}
      fields={[
        { key: 'title', label: 'Task', required: true, full: true },
        { key: 'assigned_to', label: 'Assign to', type: 'select', options: members.map((m) => String(m.user_id)), optionLabels: names },
        { key: 'priority', label: 'Priority', type: 'select', options: ['low', 'normal', 'high', 'urgent'], default: () => 'normal' },
        { key: 'due_date', label: 'Due date', type: 'date' },
        { key: 'done', label: 'Done', type: 'checkbox' },
        { key: 'notes', label: 'Notes', type: 'textarea' },
      ]}
      columns={[
        { key: 'title', label: 'Task', render: (r) => (
          <div>
            <span className={Number(r.done) ? 'text-slate-400 line-through' : 'font-medium'}>{String(r.title)}</span>
            {r.link_title ? <div className="text-xs"><button className="text-brand-700 hover:underline" onClick={(e) => { e.stopPropagation(); nav(`${base}/${r.link_resource === 'works' ? `projects/${r.link_id}` : r.link_resource === 'rti' ? `rti?open=${r.link_id}` : `documents?open=${r.link_id}`}`); }}>{r.link_resource === 'works' ? 'Project' : r.link_resource === 'rti' ? 'RTI' : 'Paper'}: {String(r.link_title)}</button></div> : null}
            {r.assigned_to ? <div className="text-xs text-slate-500">→ {names[String(r.assigned_to)] ?? 'Team member'}</div> : null}
          </div>
        ), text: (r) => `${r.title}${r.link_title ? ` (${r.link_title})` : ''}` },
        { key: 'priority', label: 'Priority', chip: true },
        { key: 'due_date', label: 'Due', text: (r) => fmtDate(r.due_date), render: (r) => <span className={!Number(r.done) && r.due_date && String(r.due_date) < today() ? 'font-medium text-red-600' : ''}>{fmtDate(r.due_date)}</span> },
      ]}
      rowActions={(r, reload) => (
        <button className={Number(r.done) ? 'btn-ghost btn-sm' : 'btn-outline btn-sm'} onClick={async () => { await api.patch(`${base}/r/tasks/${r.id}`, { done: Number(r.done) ? 0 : 1 }); reload(); }}>
          {Number(r.done) ? 'Reopen' : <><Check size={14} /> Done</>}
        </button>
      )}
    />
  );
}

// ---------- Calendar & events ----------
const EVENT_KINDS = ['meeting', 'janata_darbar', 'program', 'inauguration', 'wedding', 'funeral', 'festival', 'visit', 'party', 'other'];
const KIND_TONE: Record<string, string> = { meeting: 'bg-sky-500', janata_darbar: 'bg-brand-600', program: 'bg-violet-500', inauguration: 'bg-emerald-500', wedding: 'bg-pink-500', funeral: 'bg-slate-500', festival: 'bg-amber-500', visit: 'bg-teal-500', party: 'bg-orange-500', other: 'bg-slate-400' };
export function EventsPage() {
  const { t } = useSession();
  const [sp, setSp] = useSearchParams();
  const [view, setView] = useState<'month' | 'list'>(() => (sp.get('new') || sp.get('open') ? 'list' : 'month'));
  const [range, setRange] = useState<'upcoming' | 'past'>('upcoming');
  const fields: Field[] = [
    { key: 'title', label: 'Title', required: true, full: true },
    { key: 'kind', label: 'Type', type: 'select', options: EVENT_KINDS, required: true, default: () => 'meeting' },
    { key: 'starts_at', label: 'Date and time', type: 'datetime', required: true },
    { key: 'place', label: 'Place' },
    { key: 'host_name', label: 'Host / family name' },
    { key: 'gift_note', label: 'Gift / shawl / aher given' },
    { key: 'attended', label: 'Attended', type: 'checkbox' },
    { key: 'notes', label: 'Notes', type: 'textarea' },
  ];
  return (
    <div>
      <div className="mb-3 flex justify-end"><Segmented value={view} onChange={setView} items={[{ k: 'month', l: <span className="flex items-center gap-1"><CalendarDays size={14} /> Month</span> }, { k: 'list', l: <span className="flex items-center gap-1"><List size={14} /> List</span> }]} /></div>
      {view === 'month' ? <MonthCalendar onAdd={() => { sp.set('new', '1'); setSp(sp); setView('list'); }} /> : (
        <RecordPage
          key={range}
          resource="events" title={t('Calendar & events')} singular="Event" icon={<CalendarDays size={22} />}
          subtitle="Meetings, programmes and social obligations: weddings, funerals, festivals. Keep a note of gifts given."
          canWrite={['leader', 'pa', 'staff']}
          query={range === 'upcoming' ? { from: today() } : { to: today() }}
          extraActions={<Segmented value={range} onChange={setRange} items={[{ k: 'upcoming', l: 'Upcoming' }, { k: 'past', l: 'Past' }]} />}
          filters={[{ key: 'kind', label: 'Type', options: EVENT_KINDS }]}
          fields={fields}
          whatsapp={(r, sign) => {
            const when = (l: Lang) => `${formatDate(String(r.starts_at).slice(0, 10), l, 'long_day')}${String(r.starts_at).length > 10 ? `, ${String(r.starts_at).slice(11, 16)}` : ''}`;
            const place = r.place ? String(r.place) : '';
            return { title: 'Invite on WhatsApp', messages: {
              mr: `🙏 सस्नेह निमंत्रण 🙏\n\n*${r.title}*\n📅 ${when('mr')}${place ? `\n📍 ${place}` : ''}\n\nआपण अवश्य उपस्थित राहावे ही विनंती.\n\n- ${sign}`,
              hi: `🙏 सादर आमंत्रण 🙏\n\n*${r.title}*\n📅 ${when('hi')}${place ? `\n📍 ${place}` : ''}\n\nआप अवश्य पधारें.\n\n- ${sign}`,
              en: `🙏 Invitation 🙏\n\n*${r.title}*\n📅 ${when('en')}${place ? `\n📍 ${place}` : ''}\n\nWe look forward to seeing you.\n\n- ${sign}`,
            } };
          }}
          columns={[
            { key: 'starts_at', label: 'When', text: (r) => fmtDateTime(r.starts_at) },
            { key: 'title', label: 'Event', render: (r) => <div><div className="font-medium">{String(r.title)}</div><div className="text-xs text-slate-500">{[r.place, r.host_name].filter(Boolean).join(' · ')}</div></div>, text: (r) => String(r.title) },
            { key: 'kind', label: 'Type', chip: true },
            { key: 'gift_note', label: 'Gift' },
            { key: 'attended', label: 'Attended', text: (r) => (Number(r.attended) ? '✓' : '') },
          ]}
        />
      )}
    </div>
  );
}

function MonthCalendar({ onAdd }: { onAdd: () => void }) {
  const { base, can } = useOffice();
  const [month, setMonth] = useState(() => today().slice(0, 7));
  const [rows, setRows] = useState<Row[] | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  const y = Number(month.slice(0, 4)), m = Number(month.slice(5, 7));
  const first = new Date(Date.UTC(y, m - 1, 1));
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7; // Monday first
  const load = useCallback(() => {
    const from = `${month}-01`, to = `${month}-${String(days).padStart(2, '0')}`;
    api.get<{ items: Row[] }>(`${base}/r/events?from=${from}&to=${to}&limit=500`).then((r) => setRows(r.items)).catch(() => setRows([]));
  }, [base, month, days]);
  useEffect(() => { load(); }, [load]);
  const shift = (d: number) => { const dt = new Date(Date.UTC(y, m - 1 + d, 1)); setMonth(dt.toISOString().slice(0, 7)); };
  const byDay = (d: number) => (rows ?? []).filter((r) => new Date(String(r.starts_at)).getDate() === d && new Date(String(r.starts_at)).getMonth() === m - 1);
  const t0 = today();
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button className="btn-ghost px-2" onClick={() => shift(-1)}><ChevronLeft size={18} /></button>
          <h2 className="w-44 text-center text-lg font-semibold">{formatDate(`${month}-01`, 'en', 'long').replace(/^1 /, '')}</h2>
          <button className="btn-ghost px-2" onClick={() => shift(1)}><ChevronRight size={18} /></button>
          <button className="btn-ghost btn-sm" onClick={() => setMonth(t0.slice(0, 7))}>Today</button>
        </div>
        {can(['leader', 'pa', 'staff']) && <button className="btn-primary" onClick={onAdd}>Add event</button>}
      </div>
      <div className="card overflow-hidden">
        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d} className="py-2">{d}</div>)}
        </div>
        {!rows ? <Spinner /> : (
          <div className="grid grid-cols-7">
            {Array.from({ length: lead }).map((_, i) => <div key={'b' + i} className="min-h-20 border-b border-r border-slate-100 bg-slate-50/50 sm:min-h-28" />)}
            {Array.from({ length: days }).map((_, i) => {
              const d = i + 1;
              const iso = `${month}-${String(d).padStart(2, '0')}`;
              const ev = byDay(d);
              return (
                <button key={d} onClick={() => setPick(iso)} className={`min-h-20 border-b border-r border-slate-100 p-1 text-left align-top hover:bg-brand-50/40 sm:min-h-28 sm:p-1.5 ${pick === iso ? 'bg-brand-50' : ''}`}>
                  <div className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs ${iso === t0 ? 'bg-brand-600 font-semibold text-white' : 'text-slate-600'}`}>{d}</div>
                  <div className="space-y-0.5">
                    {ev.slice(0, 3).map((e) => (
                      <div key={e.id} className="flex items-center gap-1 truncate text-[11px] text-slate-700"><span className={`h-1.5 w-1.5 shrink-0 rounded-full ${KIND_TONE[String(e.kind)] ?? 'bg-slate-400'}`} /><span className="hidden sm:inline">{new Date(String(e.starts_at)).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</span> <span className="truncate">{String(e.title)}</span></div>
                    ))}
                    {ev.length > 3 && <div className="text-[10px] text-slate-400">+{ev.length - 3} more</div>}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
      {pick && (
        <div className="card mt-4 p-4">
          <h3 className="mb-2 font-semibold">{formatDate(pick, 'en', 'long_day')}</h3>
          {byDay(Number(pick.slice(8))).length === 0 ? <p className="text-sm text-slate-500">Nothing on this day.</p> : (
            <ul className="divide-y divide-slate-100">
              {byDay(Number(pick.slice(8))).map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                  <span><b>{String(e.title)}</b> <span className="text-slate-500">{fmtDateTime(e.starts_at)}{e.place ? ` · ${e.place}` : ''}</span></span>
                  <Chip value={e.kind} />
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-xs text-slate-500">To add or change events, use the List view.</p>
        </div>
      )}
    </div>
  );
}

// ---------- Karyakartas ----------
export function KaryakartasPage() {
  const { t } = useSession();
  return (
    <RecordPage
      resource="karyakartas" title={t('Karyakartas')} singular="Karyakarta" icon={<UserCheck size={22} />}
      subtitle="Your worker network by village and booth."
      canWrite={['leader', 'pa', 'staff']}
      importable
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'phone', label: 'Mobile', type: 'tel' },
        { key: 'village_ward', label: 'Village / ward' },
        { key: 'booth_no', label: 'Booth no.' },
        { key: 'position', label: 'Responsibility', suggest: ['Booth pramukh', 'Panna pramukh', 'Shakha pramukh', 'Youth wing', 'Mahila wing', 'Village president', 'Social media'] },
        { key: 'dob', label: 'Date of birth', type: 'date' },
        { key: 'notes', label: 'Notes', type: 'textarea' },
      ]}
      columns={[
        { key: 'name', label: 'Name', className: 'font-medium' },
        { key: 'phone', label: 'Mobile', render: PHONE, text: (r) => String(r.phone ?? '') },
        { key: 'village_ward', label: 'Village / ward' },
        { key: 'booth_no', label: 'Booth' },
        { key: 'position', label: 'Responsibility' },
      ]}
    />
  );
}

// ---------- Officers ----------
export function OfficersPage() {
  const { t } = useSession();
  return (
    <RecordPage
      resource="officers" title={t('Officer contacts')} singular="Officer" icon={<Briefcase size={22} />}
      subtitle="Government officers you follow up with, by department. Pick them as the recipient when writing a letter."
      canWrite={['leader', 'pa', 'staff']}
      whatsapp={(r, sign) => r.phone ? { phone: String(r.phone), title: 'Message the officer', messages: {
        mr: `नमस्कार ${r.designation ? `${r.designation} ` : ''}साहेब,\n\n\n\n- ${sign}`,
        hi: `नमस्कार ${r.designation ? `${r.designation} ` : ''}महोदय,\n\n\n\n- ${sign}`,
        en: `Namaskar ${r.name ? `${r.name} ji` : 'Sir/Madam'},\n\n\n\n- ${sign}`,
      } } : null}
      importable
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'designation', label: 'Designation', suggest: ['Collector', 'CEO, Zilla Parishad', 'Tahsildar', 'BDO', 'Executive Engineer, PWD', 'Deputy Engineer', 'Police Inspector', 'SDO', 'Gram Sevak', 'Talathi', 'Municipal Commissioner', 'Medical Officer'] },
        { key: 'department', label: 'Department / office' },
        { key: 'phone', label: 'Phone', type: 'tel' },
        { key: 'email', label: 'Email', type: 'email' },
        { key: 'notes', label: 'Notes', type: 'textarea' },
      ]}
      columns={[
        { key: 'name', label: 'Name', className: 'font-medium' },
        { key: 'designation', label: 'Designation' },
        { key: 'department', label: 'Department' },
        { key: 'phone', label: 'Phone', render: PHONE, text: (r) => String(r.phone ?? '') },
      ]}
    />
  );
}

// ---------- Cash book (tracker only) ----------
const BOOKS = ['office', 'events', 'social', 'donations', 'karyakarta', 'vehicles', 'election', 'personal', 'other'];
const LEDGER_CATS = ['Office rent', 'Electricity / phone', 'Stationery & printing', 'Fuel & travel', 'Staff', 'Tea & refreshments', 'Programme expenses', 'Social help', 'Donation received', 'Advertisement', 'Repairs', 'Other'];
export function LedgerPage() {
  const { t } = useSession();
  const { office } = useBrand();
  function voucher(r: Row) {
    const isIn = r.direction === 'in';
    printContent(
      <div className="sheet" style={{ minHeight: 0, fontFamily: 'var(--font-sans)', fontSize: '11pt' }}>
        <div style={{ border: '1.5px solid #333', borderRadius: 6, padding: 16 }}>
          <ReportHeader office={office} center />
          <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '14pt', letterSpacing: 1, margin: '4px 0 12px' }}>{isIn ? 'RECEIPT VOUCHER' : 'PAYMENT VOUCHER'}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}><span>No. <b>{String(r.voucher_no ?? '')}</b></span><span>Date: <b>{formatDate(String(r.entry_date), 'en', 'dmy_slash')}</b></span></div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              {[[isIn ? 'Received from' : 'Paid to', r.party], ['Towards', [r.category, r.note].filter(Boolean).join(' – ')], ['Book', label(r.book)], ['Mode', label(r.mode)], ['Amount', inr(r.amount)], ['In words', rupeesInWords(Number(r.amount))]].map(([k, v]) => (
                <tr key={String(k)}><td style={{ padding: '6px 8px', border: '1px solid #ccc', width: '30%', color: '#444' }}>{String(k)}</td><td style={{ padding: '6px 8px', border: '1px solid #ccc', fontWeight: 600 }}>{String(v ?? '')}</td></tr>
              ))}
            </tbody>
          </table>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 46, fontSize: '10pt' }}><span>{isIn ? "Payer's signature" : "Receiver's signature"}</span><span>Prepared by</span><span>Authorised signatory</span></div>
          <p style={{ marginTop: 12, fontSize: '8.5pt', color: '#666' }}>Office record only. {office.name}.</p>
        </div>
      </div>,
    );
  }
  return (
    <RecordPage
      resource="ledger" title={t('Cash book')} singular="Entry" icon={<IndianRupee size={22} />}
      subtitle="Record-keeping only: no money is held or moved. Each entry gets a voucher number you can print. Visible only to the leader and accountant."
      canWrite={['leader', 'accountant']}
      canDelete={['leader']}
      attachments
      dateFilter="entry_date"
      filters={[
        { key: 'book', label: 'Book', options: BOOKS },
        { key: 'mode', label: 'Mode', options: ['cash', 'bank'] },
        { key: 'direction', label: 'In/out', options: ['in', 'out'], labels: { in: 'Money in', out: 'Money out' } },
      ]}
      header={(rows) => {
        const sum = (mode: string) => rows.filter((r) => r.mode === mode).reduce((a, r) => a + (r.direction === 'in' ? 1 : -1) * Number(r.amount || 0), 0);
        const inn = rows.filter((r) => r.direction === 'in').reduce((a, r) => a + Number(r.amount || 0), 0);
        const out = rows.filter((r) => r.direction === 'out').reduce((a, r) => a + Number(r.amount || 0), 0);
        return (
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Money in" value={inr(inn)} tone="green" hint="Entries shown" />
            <Stat label="Money out" value={inr(out)} tone="red" hint="Entries shown" />
            <Stat label="Cash balance" value={inr(sum('cash'))} tone="amber" />
            <Stat label="Bank balance" value={inr(sum('bank'))} tone="sky" />
          </div>
        );
      }}
      fields={[
        { key: 'entry_date', label: 'Date', type: 'date', default: today },
        { key: 'direction', label: 'Money in or out', type: 'select', options: ['in', 'out'], optionLabels: { in: 'Money in (receipt)', out: 'Money out (payment)' }, required: true, default: () => 'out' },
        { key: 'amount', label: 'Amount (₹)', type: 'number', required: true },
        { key: 'mode', label: 'Cash or bank', type: 'select', options: ['cash', 'bank'], required: true, default: () => 'cash' },
        { key: 'party', label: 'Paid to / received from' },
        { key: 'category', label: 'Head / category', suggest: LEDGER_CATS },
        { key: 'book', label: 'Book', type: 'select', options: BOOKS, required: true, default: () => 'office' },
        { key: 'voucher_no', label: 'Voucher no.', placeholder: 'Given automatically' },
        { key: 'note', label: 'Note', type: 'textarea' },
      ]}
      columns={[
        { key: 'entry_date', label: 'Date', text: (r) => fmtDate(r.entry_date) },
        { key: 'party', label: 'Party / head', render: (r) => <div><div>{String(r.party ?? '')}</div><div className="text-xs text-slate-500">{[r.voucher_no, r.category, r.note].filter(Boolean).join(' · ')}</div></div>, text: (r) => `${r.party ?? ''} ${r.category ?? ''}` },
        { key: 'book', label: 'Book', text: (r) => label(r.book) },
        { key: 'mode', label: 'Mode', chip: true },
        { key: 'amount', label: 'Amount', className: 'text-right whitespace-nowrap', text: (r) => `${r.direction === 'in' ? '+' : '-'}${inr(r.amount)}`, render: (r) => (
          <span className={r.direction === 'in' ? 'font-medium text-emerald-700' : 'font-medium text-red-700'}>{r.direction === 'in' ? '+' : '−'}{inr(r.amount)}</span>
        ) },
      ]}
      detailActions={(r) => <button className="btn-outline btn-sm" onClick={() => voucher(r)}><Printer size={14} /> Print voucher</button>}
      rowActions={(r) => <button className="btn-ghost btn-sm" onClick={() => voucher(r)} title="Print voucher"><Printer size={14} /></button>}
    />
  );
}
