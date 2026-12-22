import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Flag, History, Mail, Pencil, Phone, Printer, UserRound } from 'lucide-react';
import { RecordForm, RecordPage, type Field } from '../components/RecordPage';
import { Chip, ErrorNote, KV, Menu, MenuItem, Spinner, Tabs, printContent, toast } from '../components/ui';
import { Attachments } from '../components/Attachments';
import { WaIcon, WhatsAppShare } from '../components/WhatsApp';
import { ApiError, api, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { canTake, useMembers, usePublicLink } from '../lib/members';
import { daysBetween, formatDate, todayIso, type Lang } from '../lib/format';
import { issueUpdateText } from '../lib/greetings';
import { lhFor } from '../lib/profile';
import { ReportHeader } from '../letters/Sheet';
import { TEMPLATES } from '../letters/templates';
import { useDepartments } from '../lib/departments';
import { ProjectForm } from '../projects/ProjectForm';
import { HardHat } from 'lucide-react';
import { PhotoStrip } from '../components/PhotoStrip';
import { T } from '../../shared/library/types';
import { ISSUE_CAT_W, ISSUE_STATUS_W, LETTER_W, PRIORITY_W, SOURCE_W, word, wordsOf } from '../lib/words';
import { chipCol } from '../lib/chips';
import { uiL } from '../lib/uploads';
import { dateL, dateTimeL } from './screenWords';
import { useRefresh } from '../lib/refresh';

export const ISSUE_STATUS = ['new', 'in_progress', 'with_department', 'resolved', 'closed', 'rejected'];
export const PRIORITY = ['low', 'normal', 'high', 'urgent'];
export const CATEGORIES = ['water', 'roads', 'electricity', 'drainage_sanitation', 'health_medical_aid', 'education_admission', 'land_revenue', 'police', 'certificates_documents', 'pension_schemes', 'housing', 'agriculture', 'employment', 'personal_help', 'other'];
const SOURCES = ['walk_in', 'citizen_portal', 'janata_darbar', 'phone', 'whatsapp', 'letter', 'field_visit', 'social_media', 'other'];
const DEPTS = ['Gram Panchayat', 'Panchayat Samiti (BDO)', 'Tahsil office', 'Collector office', 'PWD', 'Zilla Parishad', 'MSEDCL (electricity)', 'Water supply', 'Municipal corporation / council', 'Police', 'Health department', 'Education department', 'Agriculture department', 'Revenue (Talathi)', 'Social welfare'];

// The issue form in the person's language (ISSUE_FIELDS below is the English one, kept for other screens).
function issueFields(L: Lang): Field[] {
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  return [
    { key: 'title', label: tr('Issue in short', 'तक्रार थोडक्यात', 'समस्या संक्षेप में'), required: true, full: true, placeholder: tr('e.g. No water supply in ward 4 for 6 days', 'उदा. प्रभाग 4 मध्ये 6 दिवसांपासून पाणी नाही', 'जैसे वार्ड 4 में 6 दिन से पानी नहीं') },
    { key: 'citizen_name', label: tr('Citizen name', 'नागरिकाचे नाव', 'नागरिक का नाम') },
    { key: 'citizen_phone', label: tr('Citizen mobile', 'नागरिकाचा मोबाईल', 'नागरिक का मोबाइल'), type: 'tel' },
    { key: 'area', label: tr('Village / ward', 'गाव / प्रभाग', 'गाँव / वार्ड') },
    { key: 'category', label: tr('Category', 'प्रकार', 'श्रेणी'), type: 'select', options: CATEGORIES, optionLabels: wordsOf(ISSUE_CAT_W, L), required: true, default: () => 'other' },
    { key: 'source', label: tr('Came through', 'कशी आली', 'कैसे आई'), type: 'select', options: SOURCES, optionLabels: wordsOf(SOURCE_W, L), required: true, default: () => 'walk_in' },
    { key: 'priority', label: tr('Priority', 'प्राधान्य', 'प्राथमिकता'), type: 'select', options: PRIORITY, optionLabels: wordsOf(PRIORITY_W, L), required: true, default: () => 'normal' },
    { key: 'status', label: tr('Status', 'स्थिती', 'स्थिति'), type: 'select', options: ISSUE_STATUS, optionLabels: wordsOf(ISSUE_STATUS_W, L), required: true, default: () => 'new' },
    { key: 'department', label: tr('Department concerned', 'संबंधित विभाग', 'संबंधित विभाग'), suggest: DEPTS },
    { key: 'due_date', label: tr('Follow-up date', 'पाठपुराव्याची तारीख', 'अनुवर्तन की तारीख'), type: 'date', default: () => new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10) },
    { key: 'description', label: tr('Details', 'तपशील', 'विवरण'), type: 'textarea' },
  ];
}
export const ISSUE_FIELDS: Field[] = issueFields('en');
const ROLE_W: Record<string, [string, string, string]> = { leader: ['Leader', 'नेते', 'नेता'], pa: ['PA', 'पीए', 'पीए'], staff: ['Staff', 'कर्मचारी', 'कर्मचारी'], accountant: ['Accountant', 'लेखापाल', 'लेखाकार'], volunteer: ['Volunteer', 'स्वयंसेवक', 'स्वयंसेवक'] };

type IssueTab = 'open' | 'overdue' | 'mine' | 'resolved' | 'all';

export function IssuesPage() {
  const nav = useNavigate();
  const { base } = useOffice();
  const { t, me, lang } = useSession();
  const L = uiL(lang);
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  const [sp, setSp] = useSearchParams();
  const depts = useDepartments();
  const fields = useMemo(() => issueFields(L).map((f) => (f.key === 'department' ? { ...f, suggest: [...new Set([...depts, ...DEPTS])] } : f)), [depts, L]);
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
        { k: 'open', l: tr('Open', 'चालू', 'खुली') }, { k: 'overdue', l: tr('Past follow-up', 'पाठपुरावा चुकलेले', 'अनुवर्तन बीता') }, { k: 'mine', l: tr('Assigned to me', 'माझ्याकडे', 'मुझे सौंपी') }, { k: 'resolved', l: word(ISSUE_STATUS_W, 'resolved', L) }, { k: 'all', l: tr('All', 'सर्व', 'सभी') },
      ]} />
      {cat && <div className="mb-2 text-sm text-slate-600">{tr('Showing', 'दाखवत आहे', 'दिखा रहे हैं')} <b>{word(ISSUE_CAT_W, cat, L)}</b> · <button className="min-h-10 text-brand-700 hover:underline" onClick={() => { sp.delete('category'); setSp(sp); }}>{tr('show all types', 'सर्व प्रकार दाखवा', 'सभी प्रकार दिखाएँ')}</button></div>}
      <RecordPage
        key={tab + (cat ?? '')}
        resource="issues" title={t('Issues & grievances')} singular={tr('Issue', 'तक्रार', 'समस्या')} icon={<Flag size={22} />}
        subtitle={tr('Every request and complaint from your area, tracked until it is solved.', 'तुमच्या भागातील प्रत्येक मागणी व तक्रार, सुटेपर्यंत पाठपुरावा.', 'आपके क्षेत्र की हर माँग और शिकायत, हल होने तक निगरानी.')}
        query={query}
        dateFilter="created_at"
        filters={[
          ...(tab === 'all' ? [{ key: 'status', label: tr('Status', 'स्थिती', 'स्थिति'), options: ISSUE_STATUS, labels: wordsOf(ISSUE_STATUS_W, L) }] : []),
          { key: 'priority', label: tr('Priority', 'प्राधान्य', 'प्राथमिकता'), options: PRIORITY, labels: wordsOf(PRIORITY_W, L) },
          ...(cat ? [] : [{ key: 'category', label: tr('Category', 'प्रकार', 'श्रेणी'), options: CATEGORIES, labels: wordsOf(ISSUE_CAT_W, L) }]),
          { key: 'source', label: tr('Came through', 'कशी आली', 'कैसे आई'), options: SOURCES, labels: wordsOf(SOURCE_W, L) },
        ]}
        fields={fields}
        onRowClick={(r) => nav(`${base}/issues/${r.id}`)}
        columns={[
          { key: 'title', label: tr('Issue', 'तक्रार', 'समस्या'), render: (r) => <div><div className="font-medium text-slate-900">{String(r.title)}</div><div className="text-xs text-slate-500"><span className="font-mono">{String(r.ref_no ?? '')}</span> · {[r.citizen_name, r.area, r.category ? word(ISSUE_CAT_W, r.category, L) : ''].filter(Boolean).join(' · ')}</div></div>, text: (r) => `${r.ref_no} ${r.title}` },
          chipCol('priority', tr('Priority', 'प्राधान्य', 'प्राथमिकता'), PRIORITY_W, L),
          chipCol('status', tr('Status', 'स्थिती', 'स्थिति'), ISSUE_STATUS_W, L),
          { key: 'created_at', label: tr('Age', 'किती दिवस', 'कितने दिन'), text: (r) => { const d = Math.max(0, daysBetween(String(r.created_at), today)); return T(`${d} days`, `${d} दिवस`, `${d} दिन`)[L]; }, render: (r) => { const d = Math.max(0, daysBetween(String(r.created_at), today)); return <span className={d > 30 && !['resolved', 'closed', 'rejected'].includes(String(r.status)) ? 'font-medium text-red-600' : 'text-slate-600'}>{T(`${d}d`, `${d} दि.`, `${d} दि.`)[L]}</span>; } },
          { key: 'due_date', label: tr('Follow-up', 'पाठपुरावा', 'अनुवर्तन'), text: (r) => dateL(r.due_date, L), render: (r) => r.due_date ? <span className={String(r.due_date) < today && !['resolved', 'closed', 'rejected'].includes(String(r.status)) ? 'font-medium text-red-600' : ''}>{dateL(r.due_date, L)}</span> : null },
        ]}
      />
    </div>
  );
}

export function IssueDetail() {
  const { issueId } = useParams();
  const { base, mayRes } = useOffice();
  const { lang } = useSession();
  const { profile, office } = useBrand();
  const members = useMembers();
  const publicLink = usePublicLink();
  const nav = useNavigate();
  const [issue, setIssue] = useState<Row | null>(null);
  const [wa, setWa] = useState(false);
  const [updates, setUpdates] = useState<Row[]>([]);
  const [noNotes, setNoNotes] = useState(false);
  const [letters, setLetters] = useState<Row[]>([]);
  const [history, setHistory] = useState<{ issues: Row[]; visits: Row[] } | null>(null);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState(false);
  const [toProject, setToProject] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'mr';
  const UL = uiL(lang); // the screen's language (L above is the citizen message language)
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[UL];
  const issueForm = useMemo(() => issueFields(UL), [UL]);

  const canLetters = mayRes('letters', 'read'); // letters are not shown to associates and the accountant
  // Complaints at View: no edit, assign, update form or new photos and files (the server refuses them).
  const canWrite = mayRes('issues', 'write'), canUpdate = mayRes('issue_updates', 'write');
  const load = useCallback(async () => {
    try {
      const [i, u] = await Promise.all([
        api.get<{ item: Row }>(`${base}/r/issues/${issueId}`),
        // Without network the complaint may be on this phone (from a list) while its notes are not: show what there is.
        api.get<{ items: Row[] }>(`${base}/r/issue_updates?issue_id=${issueId}&limit=500`).catch((e) => { if (e instanceof ApiError && e.code === 'offline') return null; throw e; }),
      ]);
      setIssue(i.item);
      setNoNotes(!u);
      if (u) setUpdates(u.items);
      if (canLetters) api.get<{ items: Row[] }>(`${base}/r/letters?issue_id=${issueId}`).then((r) => setLetters(r.items)).catch(() => {});
      if (i.item.citizen_phone) api.get<{ issues: Row[]; visits: Row[] }>(`${base}/citizen-history?phone=${encodeURIComponent(String(i.item.citizen_phone))}`).then(setHistory).catch(() => {});
    } catch (e) { setError((e as Error).message); }
  }, [base, issueId, canLetters]);
  useEffect(() => { load(); }, [load]);
  useRefresh(load);

  async function addUpdate(e?: React.FormEvent, quick?: { note: string; status: string }) {
    e?.preventDefault();
    const n = quick?.note ?? note, s = quick?.status ?? status;
    if (!n.trim()) return;
    try {
      await api.post(`${base}/r/issue_updates`, { issue_id: issueId, note: n, status: s || null });
      setNote(''); setStatus('');
      toast(tr('Update added', 'नोंद जोडली', 'अपडेट जोड़ा'));
      load();
    } catch (err) { setError((err as Error).message); }
  }
  async function assign(userId: string) {
    try { await api.edit(`${base}/r/issues/${issueId}`, issue ?? {}, { assigned_to: userId || null }); load(); toast(userId ? tr('Assigned', 'सोपवले', 'सौंपा') : tr('Unassigned', 'कोणाकडेही नाही', 'किसी को नहीं सौंपा')); } catch (e) { toast((e as Error).message, 'error'); }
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
            <ReportHeader office={office} center />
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
      {wa && <WhatsAppShare title={tr('Update the citizen on WhatsApp', 'नागरिकाला WhatsApp वर कळवा', 'नागरिक को WhatsApp पर बताएँ')} phone={String(issue.citizen_phone ?? '')} defaultLang={L} messages={{ mr: waText('mr'), hi: waText('hi'), en: waText('en') }} onClose={() => setWa(false)} />}
      <button className="btn-ghost -ml-2 mb-2" onClick={() => nav(`${base}/issues`)}><ArrowLeft size={16} /> {tr('All issues', 'सर्व तक्रारी', 'सभी समस्याएँ')}</button>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-mono text-slate-500">{String(issue.ref_no)}</span>
            <Chip value={issue.status} text={word(ISSUE_STATUS_W, issue.status, UL)} /><Chip value={issue.priority} text={word(PRIORITY_W, issue.priority, UL)} />
            {overdue && <Chip value="overdue" text={tr('past follow-up', 'पाठपुरावा चुकला', 'अनुवर्तन बीता')} />}
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{String(issue.title)}</h1>
          <div className="mt-1 text-sm text-slate-500">{tr('Received', 'आली', 'मिली')} {dateL(issue.created_at, UL)} · {age < 1 ? tr('today', 'आज', 'आज') : T(`${age} day${age === 1 ? '' : 's'} ago`, `${age} दिवसांपूर्वी`, `${age} दिन पहले`)[UL]} · {word(ISSUE_CAT_W, issue.category, UL)}</div>
        </div>
        <div className="flex flex-wrap gap-2">
          {issue.citizen_phone ? (
            <>
              <button className="btn-wa" onClick={() => setWa(true)}><WaIcon size={16} /> {tr('Update citizen', 'नागरिकाला कळवा', 'नागरिक को बताएँ')}</button>
              <a className="btn-outline px-2.5" href={`tel:${issue.citizen_phone}`} title={`${tr('Call', 'फोन करा', 'फोन करें')} ${issue.citizen_phone}`} aria-label={`${tr('Call', 'फोन करा', 'फोन करें')} ${issue.citizen_phone}`}><Phone size={16} /></a>
            </>
          ) : null}
          {mayRes('letters', 'write') && (
            <Menu button={(o) => <button className="btn-outline" onClick={o}><Mail size={16} /> {tr('Write letter', 'पत्र लिहा', 'पत्र लिखें')}</button>}>
              {(close) => ['forward_complaint', 'recommend_work', 'reminder', 'road_repair', 'water_supply', 'electricity', 'police', 'medical_help', 'scheme_benefit'].map((id) => (
                <MenuItem key={id} onClick={() => { close(); nav(`${base}/letters/new?tpl=${id}&issue=${issue.id}`); }}>{TEMPLATES.find((x) => x.id === id)!.title[lang === 'mr' || lang === 'hi' ? lang : 'en']}</MenuItem>
              ))}
            </Menu>
          )}
          <button className="btn-outline" onClick={printAck}><Printer size={16} /> {tr('Receipt', 'पोच पावती', 'पावती')}</button>
          {mayRes('works', 'write') && <button className="btn-outline" onClick={() => setToProject(true)} title={tr('Follow it up as a development work or a subject with the department', 'विकासकाम किंवा विभागाकडील विषय म्हणून पाठपुरावा करा', 'विकास कार्य या विभाग के विषय के रूप में अनुवर्तन करें')}><HardHat size={16} /> {tr('Make a project', 'प्रकल्प बनवा', 'परियोजना बनाएँ')}</button>}
          {canWrite && <button className="btn-outline" onClick={() => setEditing(true)}><Pencil size={16} /> {tr('Edit', 'बदला', 'बदलें')}</button>}
        </div>
      </div>
      <ErrorNote error={error} />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-1">
          <div className="card p-4">
            <div className="divide-y divide-slate-100">
              <KV k={tr('Citizen', 'नागरिक', 'नागरिक')} v={issue.citizen_name as string} />
              <KV k={tr('Mobile', 'मोबाईल', 'मोबाइल')} v={issue.citizen_phone ? <a className="text-brand-700 hover:underline" href={`tel:${issue.citizen_phone}`}>{String(issue.citizen_phone)}</a> : null} />
              <KV k={tr('Village / ward', 'गाव / प्रभाग', 'गाँव / वार्ड')} v={issue.area as string} />
              <KV k={tr('Came through', 'कशी आली', 'कैसे आई')} v={issue.source ? word(SOURCE_W, issue.source, UL) : null} />
              <KV k={tr('Department', 'विभाग', 'विभाग')} v={issue.department as string} />
              <KV k={tr('Follow-up', 'पाठपुरावा', 'अनुवर्तन')} v={issue.due_date ? <span className={overdue ? 'font-medium text-red-600' : ''}>{dateL(issue.due_date, UL)}</span> : null} />
              <KV k={tr('Resolved on', 'सुटल्याची तारीख', 'हल होने की तारीख')} v={issue.resolved_at ? dateL(issue.resolved_at, UL) : null} />
              <div className="grid grid-cols-[minmax(7rem,35%)_1fr] items-center gap-3 py-1.5 text-sm">
                <div className="text-slate-500">{tr('Assigned to', 'कोणाकडे', 'किसे सौंपी')}</div>
                {canWrite ? (
                  <select className="input py-1" value={String(issue.assigned_to ?? '')} onChange={(e) => assign(e.target.value)} aria-label={tr('Assigned to', 'कोणाकडे', 'किसे सौंपी')}>
                    <option value="">{tr('Nobody', 'कोणीही नाही', 'कोई नहीं')}</option>
                    {members.filter(canTake('issues', issue.assigned_to)).map((m) => <option key={String(m.user_id)} value={String(m.user_id)}>{String(m.full_name)} ({ROLE_W[String(m.role)]?.[UL === 'mr' ? 1 : UL === 'hi' ? 2 : 0] ?? String(m.role)})</option>)}
                  </select>
                ) : <div className="font-medium text-slate-800">{issue.assigned_to ? String(members.find((m) => m.user_id === issue.assigned_to)?.full_name ?? '') : tr('Nobody', 'कोणीही नाही', 'कोई नहीं')}</div>}
              </div>
            </div>
            {issue.description ? <div className="mt-3 border-t border-slate-100 pt-3"><div className="mb-1 text-xs text-slate-500">{tr('Details', 'तपशील', 'विवरण')}</div><p className="whitespace-pre-wrap text-sm">{String(issue.description)}</p></div> : null}
          </div>
          <div className="card space-y-4 p-4">
            <PhotoStrip resource="issues" recordId={issue.id} tag="problem" max={2} canWrite={canWrite}
              label={tr('Photo of the problem', 'समस्येचा फोटो', 'समस्या का फोटो')} />
            <PhotoStrip resource="issues" recordId={issue.id} tag="solved" max={2} canWrite={canWrite}
              label={tr('Photo after it was solved', 'काम झाल्यानंतरचा फोटो', 'हल होने के बाद का फोटो')}
              hint={open ? tr('Add once the work is done, to show the citizen.', 'काम झाल्यावर जोडा, नागरिकाला दाखवण्यासाठी.', 'काम होने के बाद जोड़ें, नागरिक को दिखाने के लिए.') : undefined} />
          </div>
          {history && (otherIssues.length > 0 || history.visits.length > 0) && (
            <div className="card p-4">
              <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold"><History size={15} /> {tr('Earlier from this citizen', 'या नागरिकाकडून आधी', 'इस नागरिक से पहले')}</h3>
              <ul className="space-y-1.5 text-sm">
                {otherIssues.slice(0, 6).map((x) => (
                  <li key={x.id}><button className="text-left hover:text-brand-700" onClick={() => nav(`${base}/issues/${x.id}`)}><span className="font-mono text-xs text-slate-400">{String(x.ref_no)}</span> {String(x.title)} <Chip value={x.status} text={word(ISSUE_STATUS_W, x.status, UL)} /></button></li>
                ))}
                {history.visits.length > 0 && <li className="text-xs text-slate-500">{T(`${history.visits.length} Janata Darbar visit${history.visits.length > 1 ? 's' : ''}, last on ${dateL(history.visits[0].visit_date, UL)}`, `जनता दरबारात ${history.visits.length} वेळा आले, शेवटचे ${dateL(history.visits[0].visit_date, UL)} रोजी`, `जनता दरबार में ${history.visits.length} बार आए, आख़िरी बार ${dateL(history.visits[0].visit_date, UL)} को`)[UL]}</li>}
              </ul>
            </div>
          )}
          {letters.length > 0 && (
            <div className="card p-4">
              <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold"><Mail size={15} /> {tr('Letters for this issue', 'या तक्रारीसाठी पत्रे', 'इस समस्या के पत्र')}</h3>
              <ul className="space-y-1.5 text-sm">
                {letters.map((l) => <li key={l.id}><button className="text-left hover:text-brand-700" onClick={() => nav(`${base}/letters/${l.id}`)}>{String(l.subject)} <Chip value={l.status} text={word(LETTER_W, l.status, UL)} />{l.ref_no ? <span className="text-xs text-slate-400"> {tr('No.', 'क्र.', 'क्र.')} {String(l.ref_no)}</span> : null}</button></li>)}
              </ul>
            </div>
          )}
          <div className="card p-4"><Attachments resource="issues" recordId={issue.id} canWrite={canWrite} /></div>
        </div>

        <div className="card p-4 lg:col-span-2">
          <h3 className="mb-3 font-semibold">{tr('Progress', 'प्रगती', 'प्रगति')}</h3>
          <ol className="relative space-y-4 border-l-2 border-slate-100 pl-5">
            <li className="relative text-sm">
              <span className="absolute -left-[27px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-sky-500 ring-4 ring-white" />
              <div className="text-xs text-slate-500">{dateTimeL(String(issue.created_at).replace(' ', 'T') + (String(issue.created_at).includes('Z') ? '' : 'Z'), UL)}</div>
              <p>{tr('Issue registered', 'तक्रार नोंदवली', 'समस्या दर्ज हुई')}{issue.source ? ` (${word(SOURCE_W, issue.source, UL)})` : ''}</p>
            </li>
            {noNotes && <li className="text-sm text-slate-500">{tr('The notes of this issue are not on this phone. They show when the network is back.', 'या तक्रारीवरील नोंदी या फोनवर नाहीत. नेटवर्क आल्यावर दिसतील.', 'इस शिकायत की टिप्पणियाँ इस फ़ोन पर नहीं हैं। नेटवर्क आने पर दिखेंगी।')}</li>}
            {updates.map((u) => (
              <li key={u.id} className="relative text-sm">
                <span className={`absolute -left-[27px] top-0.5 h-4 w-4 rounded-full ring-4 ring-white ${u.status === 'resolved' || u.status === 'closed' ? 'bg-emerald-500' : u.status ? 'bg-amber-400' : 'bg-slate-300'}`} />
                <div className="flex items-center gap-2 text-xs text-slate-500">{dateTimeL(String(u.created_at).replace(' ', 'T') + 'Z', UL)} {u.status ? <Chip value={u.status} text={word(ISSUE_STATUS_W, u.status, UL)} /> : null}</div>
                <p className="whitespace-pre-wrap text-slate-800">{String(u.note)}</p>
              </li>
            ))}
          </ol>
          {canUpdate && <form onSubmit={addUpdate} className="mt-5 space-y-2 border-t border-slate-100 pt-4">
            <textarea className="input min-h-20" placeholder={tr('What happened? e.g. Called the BDO, file forwarded to PWD', 'काय झाले? उदा. बीडीओंना फोन केला, फाईल बांधकाम विभागाकडे पाठवली', 'क्या हुआ? जैसे बीडीओ को फोन किया, फ़ाइल PWD को भेजी')} value={note} onChange={(e) => setNote(e.target.value)} />
            <div className="flex flex-wrap items-center gap-2">
              <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)} aria-label={tr('Status', 'स्थिती', 'स्थिति')}>
                <option value="">{tr('Keep status', 'स्थिती तशीच ठेवा', 'स्थिति वही रखें')} ({word(ISSUE_STATUS_W, issue.status, UL)})</option>
                {ISSUE_STATUS.filter((s) => s !== issue.status).map((s) => <option key={s} value={s}>{tr('Change to', 'बदलून', 'बदलकर')}: {word(ISSUE_STATUS_W, s, UL)}</option>)}
              </select>
              <button className="btn-primary" disabled={!note.trim()}>{tr('Add update', 'नोंद जोडा', 'अपडेट जोड़ें')}</button>
              {open && (
                <div className="ml-auto flex flex-wrap gap-1.5">
                  <button type="button" className="btn-ghost btn-sm" onClick={() => addUpdate(undefined, { note: tr('Spoke to the officer concerned and followed up.', 'संबंधित अधिकाऱ्यांशी बोलून पाठपुरावा केला.', 'संबंधित अधिकारी से बात करके अनुवर्तन किया.'), status: '' })}><Clock size={14} /> {tr('Followed up', 'पाठपुरावा केला', 'अनुवर्तन किया')}</button>
                  <button type="button" className="btn-soft btn-sm" onClick={() => { const n = prompt(tr('How was it resolved?', 'कसे सुटले?', 'कैसे हल हुआ?'), tr('Work completed.', 'काम पूर्ण झाले.', 'काम पूरा हुआ.')); if (n) addUpdate(undefined, { note: n, status: 'resolved' }); }}><CheckCircle2 size={14} /> {tr('Mark resolved', 'सुटले म्हणून नोंदवा', 'हल हुआ दर्ज करें')}</button>
                </div>
              )}
            </div>
            {issue.citizen_phone ? <p className="flex items-center gap-1 text-xs text-slate-500"><UserRound size={12} /> {tr('After a change, use "Update citizen" to send the new status on WhatsApp.', 'बदल झाल्यावर "नागरिकाला कळवा" वापरून नवीन स्थिती WhatsApp वर पाठवा.', 'बदलाव के बाद "नागरिक को बताएँ" से नई स्थिति WhatsApp पर भेजें.')}</p> : null}
          </form>}
        </div>
      </div>
      {toProject && (
        <ProjectForm row={null} onClose={() => setToProject(false)}
          initial={{ kind: ['roads', 'water', 'electricity', 'drainage_sanitation'].includes(String(issue.category)) ? 'work' : 'subject', status: ['roads', 'water', 'electricity', 'drainage_sanitation'].includes(String(issue.category)) ? 'proposal' : 'raised',
            title: issue.title, description: [issue.description, `${tr('From issue', 'तक्रार क्र.', 'समस्या क्र.')} ${issue.ref_no}${issue.citizen_name ? ` (${issue.citizen_name})` : ''}`].filter(Boolean).join('\n\n'), department: issue.department ?? '', village_ward: issue.area ?? '' }}
          onSaved={async (pid) => {
            setToProject(false);
            await api.post(`${base}/r/issue_updates`, { issue_id: issue.id, note: tr('Taken up as a project for follow-up with the department.', 'विभागाकडे पाठपुराव्यासाठी प्रकल्प म्हणून घेतले.', 'विभाग से अनुवर्तन के लिए परियोजना के रूप में लिया.'), status: 'with_department' }).catch(() => {});
            nav(`${base}/projects/${pid}`);
          }} />
      )}
      {editing && (
        <RecordForm resource="issues" title={tr('Edit issue', 'तक्रार बदला', 'समस्या बदलें')} fields={issueForm} row={issue} canDelete={mayRes('issues', 'remove')}
          onClose={() => setEditing(false)}
          onSaved={(_, deleted) => { setEditing(false); if (deleted) nav(`${base}/issues`); else load(); }} />
      )}
    </div>
  );
}
