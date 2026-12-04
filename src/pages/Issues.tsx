import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Flag, History, Mail, MessageCircle, Pencil, Phone, Printer, Send, UserRound } from 'lucide-react';
import { RecordForm, RecordPage, type Field } from '../components/RecordPage';
import { Chip, ErrorNote, KV, Menu, MenuItem, Spinner, Tabs, printContent, toast } from '../components/ui';
import { Attachments } from '../components/Attachments';
import { api, fmtDate, fmtDateTime, label, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { useMembers, usePublicLink } from '../lib/members';
import { daysBetween, formatDate, todayIso, waLink, type Lang } from '../lib/format';
import { issueUpdateText } from '../lib/greetings';
import { lhFor } from '../lib/profile';
import { Letterhead } from '../letters/Sheet';
import { TEMPLATES } from '../letters/templates';
import { useDepartments } from '../lib/departments';
import { ProjectForm } from '../projects/ProjectForm';
import { HardHat } from 'lucide-react';

export const ISSUE_STATUS = ['new', 'in_progress', 'with_department', 'resolved', 'closed', 'rejected'];
export const PRIORITY = ['low', 'normal', 'high', 'urgent'];
export const CATEGORIES = ['water', 'roads', 'electricity', 'drainage_sanitation', 'health_medical_aid', 'education_admission', 'land_revenue', 'police', 'certificates_documents', 'pension_schemes', 'housing', 'agriculture', 'employment', 'personal_help', 'other'];
const SOURCES = ['walk_in', 'citizen_portal', 'janata_darbar', 'phone', 'whatsapp', 'letter', 'field_visit', 'social_media', 'other'];
const DEPTS = ['Gram Panchayat', 'Panchayat Samiti (BDO)', 'Tahsil office', 'Collector office', 'PWD', 'Zilla Parishad', 'MSEDCL (electricity)', 'Water supply', 'Municipal corporation / council', 'Police', 'Health department', 'Education department', 'Agriculture department', 'Revenue (Talathi)', 'Social welfare'];

export const ISSUE_FIELDS: Field[] = [
  { key: 'title', label: 'Issue in short', required: true, full: true, placeholder: 'e.g. No water supply in ward 4 for 6 days' },
  { key: 'citizen_name', label: 'Citizen name' },
  { key: 'citizen_phone', label: 'Citizen mobile', type: 'tel' },
  { key: 'area', label: 'Village / ward' },
  { key: 'category', label: 'Category', type: 'select', options: CATEGORIES, required: true, default: () => 'other' },
  { key: 'source', label: 'Came through', type: 'select', options: SOURCES, required: true, default: () => 'walk_in' },
  { key: 'priority', label: 'Priority', type: 'select', options: PRIORITY, required: true, default: () => 'normal' },
  { key: 'status', label: 'Status', type: 'select', options: ISSUE_STATUS, required: true, default: () => 'new' },
  { key: 'department', label: 'Department concerned', suggest: DEPTS },
  { key: 'due_date', label: 'Follow-up date', type: 'date', default: () => new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10) },
  { key: 'description', label: 'Details', type: 'textarea' },
];

type IssueTab = 'open' | 'overdue' | 'mine' | 'resolved' | 'all';

export function IssuesPage() {
  const nav = useNavigate();
  const { base } = useOffice();
  const { t, me } = useSession();
  const [sp, setSp] = useSearchParams();
  const depts = useDepartments();
  const fields = useMemo(() => ISSUE_FIELDS.map((f) => (f.key === 'department' ? { ...f, suggest: [...new Set([...depts, ...DEPTS])] } : f)), [depts]);
  const tab = (sp.get('tab') as IssueTab) || 'open';
  const cat = sp.get('category');
  const query = useMemo(() => {
    const q: Record<string, string> = {};
    if (tab === 'open') q.open = '1';
    if (tab === 'overdue') q.overdue = '1';
    if (tab === 'mine' && me?.user) { q.assigned_to = me.user.id; q.open = '1'; }
    if (tab === 'resolved') q.status = 'resolved';
    if (cat) q.category = cat;
    return q;
  }, [tab, cat, me?.user]);
  const today = todayIso();
  return (
    <div>
      <Tabs value={tab} onChange={(k) => { sp.set('tab', k); sp.delete('category'); setSp(sp, { replace: true }); }} items={[
        { k: 'open', l: 'Open' }, { k: 'overdue', l: 'Past follow-up' }, { k: 'mine', l: 'Assigned to me' }, { k: 'resolved', l: 'Resolved' }, { k: 'all', l: 'All' },
      ]} />
      {cat && <div className="mb-2 text-sm text-slate-600">Showing <b>{label(cat)}</b> · <button className="text-brand-700 hover:underline" onClick={() => { sp.delete('category'); setSp(sp); }}>show all types</button></div>}
      <RecordPage
        key={tab + (cat ?? '')}
        resource="issues" title={t('Issues & grievances')} singular="Issue" icon={<Flag size={22} />}
        subtitle="Every request and complaint from your area, tracked until it is solved."
        query={query}
        dateFilter="created_at"
        filters={[
          ...(tab === 'all' ? [{ key: 'status', label: 'Status', options: ISSUE_STATUS }] : []),
          { key: 'priority', label: 'Priority', options: PRIORITY },
          ...(cat ? [] : [{ key: 'category', label: 'Category', options: CATEGORIES }]),
          { key: 'source', label: 'Came through', options: SOURCES },
        ]}
        fields={fields}
        onRowClick={(r) => nav(`${base}/issues/${r.id}`)}
        columns={[
          { key: 'title', label: 'Issue', render: (r) => <div><div className="font-medium text-slate-900">{String(r.title)}</div><div className="text-xs text-slate-500"><span className="font-mono">{String(r.ref_no ?? '')}</span> · {[r.citizen_name, r.area, label(r.category)].filter(Boolean).join(' · ')}</div></div>, text: (r) => `${r.ref_no} ${r.title}` },
          { key: 'priority', label: 'Priority', chip: true },
          { key: 'status', label: 'Status', chip: true },
          { key: 'created_at', label: 'Age', text: (r) => `${Math.max(0, daysBetween(String(r.created_at), today))} days`, render: (r) => { const d = Math.max(0, daysBetween(String(r.created_at), today)); return <span className={d > 30 && !['resolved', 'closed', 'rejected'].includes(String(r.status)) ? 'font-medium text-red-600' : 'text-slate-600'}>{d}d</span>; } },
          { key: 'due_date', label: 'Follow-up', text: (r) => fmtDate(r.due_date), render: (r) => r.due_date ? <span className={String(r.due_date) < today && !['resolved', 'closed', 'rejected'].includes(String(r.status)) ? 'font-medium text-red-600' : ''}>{fmtDate(r.due_date)}</span> : null },
        ]}
      />
    </div>
  );
}

export function IssueDetail() {
  const { issueId } = useParams();
  const { base, can } = useOffice();
  const { lang } = useSession();
  const { profile, img, office } = useBrand();
  const members = useMembers();
  const publicLink = usePublicLink();
  const nav = useNavigate();
  const [issue, setIssue] = useState<Row | null>(null);
  const [updates, setUpdates] = useState<Row[]>([]);
  const [letters, setLetters] = useState<Row[]>([]);
  const [history, setHistory] = useState<{ issues: Row[]; visits: Row[] } | null>(null);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState(false);
  const [toProject, setToProject] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'mr';

  const load = useCallback(async () => {
    try {
      const [i, u] = await Promise.all([
        api.get<{ item: Row }>(`${base}/r/issues/${issueId}`),
        api.get<{ items: Row[] }>(`${base}/r/issue_updates?issue_id=${issueId}&limit=500`),
      ]);
      setIssue(i.item);
      setUpdates(u.items);
      api.get<{ items: Row[] }>(`${base}/r/letters?issue_id=${issueId}`).then((r) => setLetters(r.items)).catch(() => {});
      if (i.item.citizen_phone) api.get<{ issues: Row[]; visits: Row[] }>(`${base}/citizen-history?phone=${encodeURIComponent(String(i.item.citizen_phone))}`).then(setHistory).catch(() => {});
    } catch (e) { setError((e as Error).message); }
  }, [base, issueId]);
  useEffect(() => { load(); }, [load]);

  async function addUpdate(e?: React.FormEvent, quick?: { note: string; status: string }) {
    e?.preventDefault();
    const n = quick?.note ?? note, s = quick?.status ?? status;
    if (!n.trim()) return;
    try {
      await api.post(`${base}/r/issue_updates`, { issue_id: issueId, note: n, status: s || null });
      setNote(''); setStatus('');
      toast('Update added');
      load();
    } catch (err) { setError((err as Error).message); }
  }
  async function assign(userId: string) {
    try { await api.patch(`${base}/r/issues/${issueId}`, { assigned_to: userId || null }); load(); toast(userId ? 'Assigned' : 'Unassigned'); } catch (e) { toast((e as Error).message, 'error'); }
  }

  if (!issue) return error ? <ErrorNote error={error} /> : <Spinner />;
  const leader = lhFor(profile, office, L).name || office.leader_name;
  const waText = (l: Lang) => issueUpdateText(l, { name: String(issue.citizen_name ?? ''), ref: String(issue.ref_no), title: String(issue.title), status: String(issue.status), leader, link: publicLink ?? undefined });
  const open = !['resolved', 'closed', 'rejected'].includes(String(issue.status));
  const age = Math.max(0, daysBetween(String(issue.created_at), todayIso()));
  const overdue = !!(open && issue.due_date && String(issue.due_date) < todayIso());
  const otherIssues = (history?.issues ?? []).filter((x) => x.id !== issue.id);

  function printAck() {
    const iss = issue as Row;
    const P = { mr: ['पोच पावती', 'तक्रार / मागणी क्रमांक', 'दिनांक', 'नाव', 'मोबाईल', 'विषय', 'आपली तक्रार नोंदवण्यात आली आहे. पुढील पाठपुराव्यासाठी हा क्रमांक जपून ठेवा.', 'स्थिती पाहण्यासाठी', 'कार्यालयाची सही'], hi: ['पावती', 'शिकायत / मांग क्रमांक', 'दिनांक', 'नाम', 'मोबाइल', 'विषय', 'आपकी शिकायत दर्ज कर ली गई है. आगे की जानकारी के लिए यह क्रमांक संभाल कर रखें.', 'स्थिति देखने के लिए', 'कार्यालय के हस्ताक्षर'], en: ['Acknowledgement', 'Request no.', 'Date', 'Name', 'Mobile', 'Subject', 'Your request has been registered. Please keep this number for follow-up.', 'Check status at', 'Office signature'] }[L];
    printContent(
      <div className="sheet" style={{ minHeight: 0, fontFamily: 'var(--font-sans)', fontSize: '11pt' }}>
        {[0, 1].map((copy) => (
          <div key={copy} style={{ border: '1px solid #999', borderRadius: 6, padding: 14, marginBottom: 18, breakInside: 'avoid' }}>
            <Letterhead profile={profile} office={office} lang={L} img={img} compact />
            <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '13pt', margin: '4px 0 10px' }}>{P[0]} {copy ? `(${L === 'en' ? 'office copy' : L === 'hi' ? 'कार्यालय प्रति' : 'कार्यालय प्रत'})` : ''}</div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {[[P[1], iss.ref_no], [P[2], formatDate(String(iss.created_at).slice(0, 10), L, 'dmy_slash')], [P[3], iss.citizen_name], [P[4], iss.citizen_phone], [P[5], iss.title]].map(([k, v]) => (
                  <tr key={String(k)}><td style={{ padding: '3px 6px', width: '32%', color: '#444' }}>{String(k)}</td><td style={{ padding: '3px 6px', fontWeight: 600 }}>{String(v ?? '')}</td></tr>
                ))}
              </tbody>
            </table>
            <p style={{ margin: '10px 0 0', fontSize: '10pt' }}>{P[6]}{publicLink ? ` ${P[7]}: ${publicLink}` : ''}</p>
            <div style={{ textAlign: 'right', marginTop: 26, fontSize: '10pt' }}>{P[8]}</div>
          </div>
        ))}
      </div>,
    );
  }

  return (
    <div>
      <button className="btn-ghost -ml-2 mb-2" onClick={() => nav(`${base}/issues`)}><ArrowLeft size={16} /> All issues</button>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-mono text-slate-500">{String(issue.ref_no)}</span>
            <Chip value={issue.status} /><Chip value={issue.priority} />
            {overdue && <Chip value="overdue" text="past follow-up" />}
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{String(issue.title)}</h1>
          <div className="mt-1 text-sm text-slate-500">Received {fmtDate(issue.created_at)} · {age} day{age === 1 ? '' : 's'} ago · {label(issue.category)}</div>
        </div>
        <div className="flex flex-wrap gap-2">
          {issue.citizen_phone ? (
            <Menu button={(o) => <button className="btn-outline" onClick={o}><MessageCircle size={16} /> Update citizen</button>}>
              {(close) => (<>
                {(['mr', 'hi', 'en'] as Lang[]).map((l) => <MenuItem key={l} icon={<Send size={15} />} href={waLink(issue.citizen_phone, waText(l))} onClick={close}>WhatsApp in {l === 'mr' ? 'मराठी' : l === 'hi' ? 'हिंदी' : 'English'}</MenuItem>)}
                <MenuItem icon={<Phone size={15} />} href={`tel:${issue.citizen_phone}`} onClick={close}>Call {String(issue.citizen_phone)}</MenuItem>
              </>)}
            </Menu>
          ) : null}
          {can(['leader', 'pa', 'staff']) && (
            <Menu button={(o) => <button className="btn-outline" onClick={o}><Mail size={16} /> Write letter</button>}>
              {(close) => ['forward_complaint', 'recommend_work', 'reminder', 'road_repair', 'water_supply', 'electricity', 'police', 'medical_help', 'scheme_benefit'].map((id) => (
                <MenuItem key={id} onClick={() => { close(); nav(`${base}/letters/new?tpl=${id}&issue=${issue.id}`); }}>{TEMPLATES.find((x) => x.id === id)!.title[lang === 'mr' || lang === 'hi' ? lang : 'en']}</MenuItem>
              ))}
            </Menu>
          )}
          <button className="btn-outline" onClick={printAck}><Printer size={16} /> Receipt</button>
          {can(['leader', 'pa', 'staff']) && <button className="btn-outline" onClick={() => setToProject(true)} title="Follow it up as a development work or a subject with the department"><HardHat size={16} /> Make a project</button>}
          <button className="btn-outline" onClick={() => setEditing(true)}><Pencil size={16} /> Edit</button>
        </div>
      </div>
      <ErrorNote error={error} />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-1">
          <div className="card p-4">
            <div className="divide-y divide-slate-100">
              <KV k="Citizen" v={issue.citizen_name as string} />
              <KV k="Mobile" v={issue.citizen_phone ? <a className="text-brand-700 hover:underline" href={`tel:${issue.citizen_phone}`}>{String(issue.citizen_phone)}</a> : null} />
              <KV k="Village / ward" v={issue.area as string} />
              <KV k="Came through" v={label(issue.source)} />
              <KV k="Department" v={issue.department as string} />
              <KV k="Follow-up" v={issue.due_date ? <span className={overdue ? 'font-medium text-red-600' : ''}>{fmtDate(issue.due_date)}</span> : null} />
              <KV k="Resolved on" v={issue.resolved_at ? fmtDate(issue.resolved_at) : null} />
              <div className="grid grid-cols-[minmax(7rem,35%)_1fr] items-center gap-3 py-1.5 text-sm">
                <div className="text-slate-500">Assigned to</div>
                <select className="input py-1" value={String(issue.assigned_to ?? '')} onChange={(e) => assign(e.target.value)}>
                  <option value="">— Nobody —</option>
                  {members.map((m) => <option key={String(m.user_id)} value={String(m.user_id)}>{String(m.full_name)} ({m.role === 'pa' ? 'PA' : String(m.role)})</option>)}
                </select>
              </div>
            </div>
            {issue.description ? <div className="mt-3 border-t border-slate-100 pt-3"><div className="mb-1 text-xs text-slate-500">Details</div><p className="whitespace-pre-wrap text-sm">{String(issue.description)}</p></div> : null}
          </div>
          {history && (otherIssues.length > 0 || history.visits.length > 0) && (
            <div className="card p-4">
              <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold"><History size={15} /> Earlier from this citizen</h3>
              <ul className="space-y-1.5 text-sm">
                {otherIssues.slice(0, 6).map((x) => (
                  <li key={x.id}><button className="text-left hover:text-brand-700" onClick={() => nav(`${base}/issues/${x.id}`)}><span className="font-mono text-xs text-slate-400">{String(x.ref_no)}</span> {String(x.title)} <Chip value={x.status} /></button></li>
                ))}
                {history.visits.length > 0 && <li className="text-xs text-slate-500">{history.visits.length} Janata Darbar visit{history.visits.length > 1 ? 's' : ''}, last on {fmtDate(history.visits[0].visit_date)}</li>}
              </ul>
            </div>
          )}
          {letters.length > 0 && (
            <div className="card p-4">
              <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold"><Mail size={15} /> Letters for this issue</h3>
              <ul className="space-y-1.5 text-sm">
                {letters.map((l) => <li key={l.id}><button className="text-left hover:text-brand-700" onClick={() => nav(`${base}/letters/${l.id}`)}>{String(l.subject)} <Chip value={l.status} />{l.ref_no ? <span className="text-xs text-slate-400"> No. {String(l.ref_no)}</span> : null}</button></li>)}
              </ul>
            </div>
          )}
          <div className="card p-4"><Attachments resource="issues" recordId={issue.id} /></div>
        </div>

        <div className="card p-4 lg:col-span-2">
          <h3 className="mb-3 font-semibold">Progress</h3>
          <ol className="relative space-y-4 border-l-2 border-slate-100 pl-5">
            <li className="relative text-sm">
              <span className="absolute -left-[27px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-sky-500 ring-4 ring-white" />
              <div className="text-xs text-slate-500">{fmtDateTime(String(issue.created_at).replace(' ', 'T') + (String(issue.created_at).includes('Z') ? '' : 'Z'))}</div>
              <p>Issue registered{issue.source ? ` (${label(issue.source)})` : ''}</p>
            </li>
            {updates.map((u) => (
              <li key={u.id} className="relative text-sm">
                <span className={`absolute -left-[27px] top-0.5 h-4 w-4 rounded-full ring-4 ring-white ${u.status === 'resolved' || u.status === 'closed' ? 'bg-emerald-500' : u.status ? 'bg-amber-400' : 'bg-slate-300'}`} />
                <div className="flex items-center gap-2 text-xs text-slate-500">{fmtDateTime(String(u.created_at).replace(' ', 'T') + 'Z')} {u.status ? <Chip value={u.status} /> : null}</div>
                <p className="whitespace-pre-wrap text-slate-800">{String(u.note)}</p>
              </li>
            ))}
          </ol>
          <form onSubmit={addUpdate} className="mt-5 space-y-2 border-t border-slate-100 pt-4">
            <textarea className="input min-h-20" placeholder="What happened? e.g. Called the BDO, file forwarded to PWD" value={note} onChange={(e) => setNote(e.target.value)} />
            <div className="flex flex-wrap items-center gap-2">
              <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">Keep status ({label(issue.status)})</option>
                {ISSUE_STATUS.filter((s) => s !== issue.status).map((s) => <option key={s} value={s}>Change to: {label(s)}</option>)}
              </select>
              <button className="btn-primary" disabled={!note.trim()}>Add update</button>
              {open && (
                <div className="ml-auto flex flex-wrap gap-1.5">
                  <button type="button" className="btn-ghost btn-sm" onClick={() => addUpdate(undefined, { note: 'Spoke to the officer concerned and followed up.', status: '' })}><Clock size={14} /> Followed up</button>
                  <button type="button" className="btn-soft btn-sm" onClick={() => { const n = prompt('How was it resolved?', 'Work completed.'); if (n) addUpdate(undefined, { note: n, status: 'resolved' }); }}><CheckCircle2 size={14} /> Mark resolved</button>
                </div>
              )}
            </div>
            {issue.citizen_phone ? <p className="flex items-center gap-1 text-xs text-slate-500"><UserRound size={12} /> After a change, use “Update citizen” to send the new status on WhatsApp.</p> : null}
          </form>
        </div>
      </div>
      {toProject && (
        <ProjectForm row={null} onClose={() => setToProject(false)}
          initial={{ kind: ['roads', 'water', 'electricity', 'drainage_sanitation'].includes(String(issue.category)) ? 'work' : 'subject', status: ['roads', 'water', 'electricity', 'drainage_sanitation'].includes(String(issue.category)) ? 'proposal' : 'raised',
            title: issue.title, description: [issue.description, `From issue ${issue.ref_no}${issue.citizen_name ? ` (${issue.citizen_name})` : ''}`].filter(Boolean).join('\n\n'), department: issue.department ?? '', village_ward: issue.area ?? '' }}
          onSaved={async (pid) => {
            setToProject(false);
            await api.post(`${base}/r/issue_updates`, { issue_id: issue.id, note: 'Taken up as a project for follow-up with the department.', status: 'with_department' }).catch(() => {});
            nav(`${base}/projects/${pid}`);
          }} />
      )}
      {editing && (
        <RecordForm resource="issues" title="Edit issue" fields={ISSUE_FIELDS} row={issue} canDelete={can(['leader', 'pa'])}
          onClose={() => setEditing(false)}
          onSaved={(_, deleted) => { setEditing(false); if (deleted) nav(`${base}/issues`); else load(); }} />
      )}
    </div>
  );
}
