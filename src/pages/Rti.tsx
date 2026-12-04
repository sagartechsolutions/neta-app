import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlarmClock, CheckCircle2, FileText, Gavel, HardHat, ScrollText, Timer } from 'lucide-react';
import { RecordPage, type Field } from '../components/RecordPage';
import { Reminders } from '../components/Reminders';
import { Chip, Menu, MenuItem, Note, Stat, Tabs, toast } from '../components/ui';
import { api, fmtDate, label, type Row } from '../lib/api';
import { useOffice } from '../lib/session';
import { useBrand } from '../lib/brand';
import { useDepartments } from '../lib/departments';
import { todayIso } from '../lib/format';
import { lhFor } from '../lib/profile';
import { RTI_STATUS, addDays, rtiNext } from '../../shared/rti';

const STATUS_L: Record<string, string> = {
  draft: 'Draft (not filed)', filed: 'Filed, waiting for reply', transferred: 'Transferred to another office', reply_received: 'Reply received',
  info_incomplete: 'Reply incomplete / refused', first_appeal: 'First appeal filed', first_appeal_decided: 'First appeal decided', second_appeal: 'Second appeal with Commission', closed: 'Closed',
};
const MODES = ['by_post', 'by_hand', 'online_portal', 'email'];
const FEE_MODES = ['Court fee stamp', 'Indian Postal Order', 'Cash (receipt)', 'Online payment', 'Demand draft', 'BPL – no fee'];

export const rtiFields = (depts: string[], leader: string): Field[] => [
  { key: 'subject', label: 'Subject (short)', required: true, full: true, placeholder: 'e.g. Estimate and measurement book of road work at Shirwade' },
  { key: 'public_authority', label: 'Public authority (office)', suggest: depts, required: true, placeholder: 'e.g. Executive Engineer, PWD East Division, Nashik' },
  { key: 'department', label: 'Department', suggest: depts },
  { key: 'pio_address', label: 'Address of the office', type: 'textarea' },
  { key: 'applicant_name', label: 'Applicant name', default: () => leader },
  { key: 'application_date', label: 'Date filed', type: 'date', default: todayIso },
  { key: 'status', label: 'Status', type: 'select', options: [...RTI_STATUS], optionLabels: STATUS_L, required: true, default: () => 'filed' },
  { key: 'mode', label: 'Sent', type: 'select', options: MODES, default: () => 'by_post' },
  { key: 'information_sought', label: 'Information asked (point-wise)', type: 'textarea', full: true, placeholder: '1. Certified copy of the estimate…\n2. Copy of the work order…\n3. Measurement book entries…' },
  { key: 'period', label: 'Period of information', placeholder: 'e.g. 1 April 2024 to date' },
  { key: 'fee_amount', label: 'Fee (₹)', type: 'number', default: () => 10 },
  { key: 'fee_mode', label: 'Fee paid by', suggest: FEE_MODES },
  { key: 'postal_no', label: 'Postal / receipt / registration no.' },
  { key: 'bpl', label: 'Applicant is BPL (no fee)', type: 'checkbox' },
  { key: 'life_liberty', label: 'Concerns life or liberty (reply in 48 hours)', type: 'checkbox' },
  { key: 'via_apio', label: 'Filed through an Assistant PIO (+5 days)', type: 'checkbox' },
  { key: 'reply_date', label: 'Reply received on', type: 'date' },
  { key: 'reply_summary', label: 'What the reply said', type: 'textarea' },
  { key: 'first_appeal_date', label: 'First appeal filed on', type: 'date' },
  { key: 'faa_address', label: 'First appellate authority', type: 'textarea' },
  { key: 'first_appeal_order_date', label: 'First appeal order date', type: 'date' },
  { key: 'first_appeal_result', label: 'First appeal order', type: 'textarea' },
  { key: 'second_appeal_date', label: 'Second appeal filed on', type: 'date' },
  { key: 'second_appeal_status', label: 'Second appeal status / hearing' },
  { key: 'notes', label: 'Notes', type: 'textarea' },
  { key: 'project_id', label: 'Project', hidden: true },
];

/** Where the application stands and what comes next, as a short list of dates. */
function RtiTimeline({ r }: { r: Row }) {
  const today = todayIso();
  const n = rtiNext(r, today);
  const filed = String(r.application_date ?? '').slice(0, 10);
  const replyDue = filed ? addDays(filed, (Number(r.life_liberty) ? 2 : 30) + (Number(r.via_apio) || r.status === 'transferred' ? 5 : 0)) : '';
  const steps: { l: string; d?: string; done: boolean; due?: string }[] = [
    { l: 'Application filed', d: filed, done: !!filed && r.status !== 'draft' },
    { l: 'Reply from the Public Information Officer', d: String(r.reply_date ?? ''), done: !!r.reply_date, due: replyDue },
    { l: 'First appeal', d: String(r.first_appeal_date ?? ''), done: !!r.first_appeal_date },
    { l: 'First appeal order', d: String(r.first_appeal_order_date ?? ''), done: !!r.first_appeal_order_date, due: r.first_appeal_date ? addDays(String(r.first_appeal_date), 30) : undefined },
    { l: 'Second appeal to the Information Commission', d: String(r.second_appeal_date ?? ''), done: !!r.second_appeal_date },
  ];
  return (
    <div>
      {n.due && (
        <Note tone={n.due < today ? 'warn' : 'info'}>
          <b>{n.note}</b>: {n.due < today ? 'was due' : 'by'} {fmtDate(n.due)}{n.due >= today ? ` (${Math.round((Date.parse(n.due) - Date.parse(today)) / 864e5)} days left)` : ''}.
        </Note>
      )}
      <ol className="mt-3 space-y-2">
        {steps.map((s) => (
          <li key={s.l} className="flex items-start gap-2 text-sm">
            <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${s.done ? 'bg-emerald-500 text-white' : 'border-2 border-slate-200'}`}>{s.done ? <CheckCircle2 size={12} /> : null}</span>
            <span className={s.done ? 'text-slate-800' : 'text-slate-500'}>{s.l}{s.d ? ` · ${fmtDate(s.d)}` : s.due && !s.done ? ` · due ${fmtDate(s.due)}` : ''}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-slate-500">RTI Act 2005: reply in 30 days (48 hours for life or liberty, 5 more days through an Assistant PIO). First appeal within 30 days; decided in 30 to 45 days. Second appeal within 90 days.</p>
    </div>
  );
}

export function RtiPage() {
  const { base } = useOffice();
  const { profile, office } = useBrand();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const depts = useDepartments();
  const [tab, setTab] = useState<'open' | 'closed' | 'all'>('open');
  const [all, setAll] = useState<Row[]>([]);
  const [reload, setReload] = useState(0);
  const project = sp.get('project');
  const deptQ = sp.get('department');
  useEffect(() => { api.get<{ items: Row[] }>(`${base}/r/rti?open=1&limit=500`).then((r) => setAll(r.items)).catch(() => {}); }, [base, reload]);
  // Keep the project / department of a deep link for the add form, even after the URL is tidied.
  const [initial] = useState(() => ({ ...(project ? { project_id: project } : {}), ...(deptQ ? { department: deptQ, public_authority: deptQ } : {}) }));
  useEffect(() => { if (project || deptQ) { sp.delete('project'); sp.delete('department'); setSp(sp, { replace: true }); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const today = todayIso();
  const counts = useMemo(() => {
    const c = { open: all.length, dueWeek: 0, late: 0, appeal: 0 };
    for (const r of all) {
      const n = rtiNext(r, today);
      if (n.due && n.due < today) c.late++;
      else if (n.due && n.due <= addDays(today, 7)) c.dueWeek++;
      if (['first_appeal', 'second_appeal'].includes(String(r.status))) c.appeal++;
    }
    return c;
  }, [all, today]);
  const query = useMemo(() => (tab === 'open' ? { open: '1' } : tab === 'closed' ? { status: 'closed' } : {}) as Record<string, string>, [tab]);
  const letterLang = profile.default_lang || 'mr';
  const leader = lhFor(profile, office, letterLang).name || office.leader_name;
  const letter = (tpl: string, r: Row) => nav(`${base}/letters/new?tpl=${tpl}&rti=${r.id}&lang=${letterLang}`);

  async function setStatus(r: Row, patch: Record<string, unknown>, reloadRow: () => void) {
    try { await api.patch(`${base}/r/rti/${r.id}`, patch); toast('Updated'); reloadRow(); setReload((x) => x + 1); } catch (e) { toast((e as Error).message, 'error'); }
  }

  return (
    <div>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={<ScrollText size={18} />} label="Open RTI applications" value={counts.open} onClick={() => setTab('open')} />
        <Stat icon={<Timer size={18} />} tone="amber" label="Deadline in next 7 days" value={counts.dueWeek} hint="Reply or appeal date coming" />
        <Stat icon={<AlarmClock size={18} />} tone={counts.late ? 'red' : 'green'} label="Deadline passed" value={counts.late} hint="File the appeal now" />
        <Stat icon={<Gavel size={18} />} tone="violet" label="In appeal" value={counts.appeal} />
      </div>
      <Tabs value={tab} onChange={setTab} items={[{ k: 'open', l: 'Open' }, { k: 'closed', l: 'Closed' }, { k: 'all', l: 'All' }]} />
      <RecordPage
        key={tab}
        resource="rti" title="RTI applications" singular="RTI application" icon={<ScrollText size={22} />}
        subtitle="Right to Information applications and appeals. The reply and appeal deadlines are worked out for you; the letters are ready in Marathi, Hindi and English."
        canWrite={['leader', 'pa', 'staff']}
        query={query}
        reloadKey={reload}
        onChanged={() => setReload((x) => x + 1)}
        dateFilter="application_date"
        initial={() => initial}
        filters={[{ key: 'status', label: 'Status', options: [...RTI_STATUS], labels: STATUS_L }, { key: 'department', label: 'Department', options: depts }]}
        fields={rtiFields(depts, leader)}
        columns={[
          { key: 'subject', label: 'RTI', text: (r) => `${r.ref_no} ${r.subject}`, render: (r) => (
            <div><div className="font-medium text-slate-900">{String(r.subject)}</div><div className="text-xs text-slate-500"><span className="font-mono">{String(r.ref_no ?? '')}</span> · {String(r.public_authority || r.department || '')}</div></div>
          ) },
          { key: 'status', label: 'Status', text: (r) => STATUS_L[String(r.status)] ?? label(r.status), render: (r) => <Chip value={r.status} text={STATUS_L[String(r.status)]} /> },
          { key: 'application_date', label: 'Filed', text: (r) => fmtDate(r.application_date) },
          { key: 'next', label: 'What next', text: (r) => { const n = rtiNext(r, today); return n.due ? `${n.note}: ${fmtDate(n.due)}` : n.note; }, render: (r) => {
            const n = rtiNext(r, today);
            if (!n.due) return <span className="text-xs text-slate-500">{n.note}</span>;
            const late = n.due < today;
            return <div className="text-xs"><div className={late ? 'font-medium text-red-600' : n.due <= addDays(today, 7) ? 'font-medium text-amber-700' : 'text-slate-700'}>{fmtDate(n.due)}{late ? ' (passed)' : ''}</div><div className="text-slate-500">{n.note}</div></div>;
          } },
        ]}
        detailActions={(r, reloadRow) => (<>
          <Menu button={(o) => <button className="btn-primary btn-sm" onClick={o}><FileText size={14} /> Letter</button>}>
            {(close) => (<>
              <MenuItem onClick={() => { close(); letter('rti_application', r); }}>RTI application (Form A)</MenuItem>
              <MenuItem onClick={() => { close(); letter('rti_first_appeal', r); }}>First appeal</MenuItem>
              <MenuItem onClick={() => { close(); letter('rti_second_appeal', r); }}>Second appeal to the Commission</MenuItem>
            </>)}
          </Menu>
          {['filed', 'transferred', 'draft'].includes(String(r.status)) && <button className="btn-outline btn-sm" onClick={() => setStatus(r, r.status === 'draft' ? { status: 'filed', application_date: r.application_date || today } : { status: 'reply_received', reply_date: today }, reloadRow)}>{r.status === 'draft' ? 'Mark filed today' : 'Reply received today'}</button>}
          {['filed', 'transferred', 'reply_received', 'info_incomplete'].includes(String(r.status)) && <button className="btn-outline btn-sm" onClick={() => setStatus(r, { status: 'first_appeal', first_appeal_date: today }, reloadRow)}>First appeal filed today</button>}
          {r.status === 'first_appeal' && <button className="btn-outline btn-sm" onClick={() => setStatus(r, { status: 'first_appeal_decided', first_appeal_order_date: today }, reloadRow)}>Order received today</button>}
          {r.status === 'first_appeal_decided' && <button className="btn-outline btn-sm" onClick={() => setStatus(r, { status: 'second_appeal', second_appeal_date: today }, reloadRow)}>Second appeal filed today</button>}
          {r.status !== 'closed' && <button className="btn-ghost btn-sm" onClick={() => setStatus(r, { status: 'closed' }, reloadRow)}><CheckCircle2 size={14} /> Close</button>}
          {r.project_id ? <button className="btn-ghost btn-sm" onClick={() => nav(`${base}/projects/${r.project_id}`)}><HardHat size={14} /> Project</button> : null}
        </>)}
        detail={(r) => (
          <div className="space-y-5">
            <RtiTimeline r={r} />
            <div className="border-t border-slate-100 pt-4"><Reminders resource="rti" recordId={r.id} recordTitle={String(r.subject)} suggest="Check if reply has come" compact={false} /></div>
          </div>
        )}
        emptyText="No RTI applications yet."
      />
      <p className="mt-3 text-xs text-slate-500">Tip: open an RTI from a project (RTI tab) so it stays with the project, and use the letter button to print the application or appeal.</p>
    </div>
  );
}
