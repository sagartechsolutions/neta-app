import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RecordPage, type Field } from '../components/RecordPage';
import { Stat } from '../components/ui';
import { api, fmtDate, fmtDateTime, inr, today, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';

const PHONE = (r: Row) => (r.phone ? <a className="text-brand-700 hover:underline" href={`tel:${r.phone}`} onClick={(e) => e.stopPropagation()}>{String(r.phone)}</a> : null);

export function DarbarPage() {
  const nav = useNavigate();
  const { base } = useOffice();
  const { t } = useSession();
  const [date, setDate] = useState(today());
  const fields: Field[] = [
    { key: 'visit_date', label: 'Date', type: 'date', default: today },
    { key: 'name', label: 'Visitor name', required: true },
    { key: 'phone', label: 'Mobile', type: 'tel' },
    { key: 'village_ward', label: 'Village / ward' },
    { key: 'purpose', label: 'Purpose of visit', type: 'textarea' },
    { key: 'outcome', label: 'Outcome / what was promised', type: 'textarea' },
  ];
  async function toIssue(r: Row, reload: () => void) {
    const res = await api.post<{ id: string }>(`${base}/r/issues`, {
      title: String(r.purpose || 'Request from ' + r.name).slice(0, 140), description: r.purpose, source: 'janata_darbar',
      citizen_name: r.name, citizen_phone: r.phone, area: r.village_ward,
    });
    await api.patch(`${base}/r/visitors/${r.id}`, { issue_id: res.id });
    reload();
    nav(`${base}/issues/${res.id}`);
  }
  return (
    <RecordPage
      resource="visitors" title={t('Janata Darbar')} singular="Visitor"
      subtitle="Register everyone who comes to meet you. Turn a request into a tracked issue in one click."
      query={date ? { visit_date: date } : {}}
      extraActions={<input type="date" className="input w-auto" value={date} onChange={(e) => setDate(e.target.value)} />}
      fields={fields}
      columns={[
        { key: 'name', label: 'Visitor', render: (r) => <div><div className="font-medium">{String(r.name)}</div><div className="text-xs text-slate-500">{String(r.village_ward ?? '')}</div></div> },
        { key: 'phone', label: 'Mobile', render: PHONE },
        { key: 'purpose', label: 'Purpose', className: 'max-w-sm' },
        { key: 'outcome', label: 'Outcome', className: 'max-w-xs' },
      ]}
      rowActions={(r, reload) => r.issue_id
        ? <button className="btn-ghost text-xs" onClick={() => nav(`${base}/issues/${r.issue_id}`)}>View issue →</button>
        : <button className="btn-outline text-xs" onClick={() => toIssue(r, reload)}>Make issue</button>}
      emptyText="No visitors registered for this date."
    />
  );
}

export function CitizensPage() {
  const { t } = useSession();
  return (
    <RecordPage
      resource="citizens" title={t('Citizens')} singular="Citizen"
      subtitle="Your own contact book of people in your area. Keep only what people have agreed to share."
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'phone', label: 'Mobile', type: 'tel' },
        { key: 'village_ward', label: 'Village / ward' },
        { key: 'tags', label: 'Tags', placeholder: 'e.g. farmer, senior citizen, SHG' },
        { key: 'address', label: 'Address', full: true },
        { key: 'notes', label: 'Notes', type: 'textarea' },
      ]}
      columns={[
        { key: 'name', label: 'Name', className: 'font-medium' },
        { key: 'phone', label: 'Mobile', render: PHONE },
        { key: 'village_ward', label: 'Village / ward' },
        { key: 'tags', label: 'Tags' },
      ]}
    />
  );
}

const WORK_STATUS = ['proposed', 'sanctioned', 'tendered', 'in_progress', 'completed', 'stalled'];
export function WorksPage() {
  const { t } = useSession();
  return (
    <RecordPage
      resource="works" title={t('Development works')} singular="Work"
      subtitle="Track every road, building and scheme work from proposal to completion."
      canWrite={['leader', 'pa', 'staff']}
      filters={[{ key: 'status', label: 'Status', options: WORK_STATUS }]}
      header={(rows) => {
        const s = rows.reduce((a, r) => ({ sanc: a.sanc + Number(r.sanctioned_amount || 0), spent: a.spent + Number(r.spent_amount || 0) }), { sanc: 0, spent: 0 });
        return (
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Works shown" value={rows.length} />
            <Stat label="Completed" value={rows.filter((r) => r.status === 'completed').length} />
            <Stat label="Sanctioned" value={inr(s.sanc)} />
            <Stat label="Spent" value={inr(s.spent)} />
          </div>
        );
      }}
      fields={[
        { key: 'title', label: 'Work name', required: true, full: true },
        { key: 'location', label: 'Location' },
        { key: 'fund_source', label: 'Fund source', placeholder: 'e.g. 15th Finance Commission, MLA LAD, DPDC' },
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
        { key: 'title', label: 'Work', render: (r) => <div><div className="font-medium">{String(r.title)}</div><div className="text-xs text-slate-500">{[r.location, r.fund_source].filter(Boolean).join(' · ')}</div></div> },
        { key: 'status', label: 'Status', chip: true },
        { key: 'progress', label: 'Progress', render: (r) => (
          <div className="w-24"><div className="h-1.5 rounded bg-slate-200"><div className="h-1.5 rounded bg-brand-500" style={{ width: `${Math.min(100, Number(r.progress || 0))}%` }} /></div><div className="mt-0.5 text-xs text-slate-500">{Number(r.progress || 0)}%</div></div>
        ) },
        { key: 'sanctioned_amount', label: 'Sanctioned', render: (r) => inr(r.sanctioned_amount), className: 'text-right' },
        { key: 'end_date', label: 'Target', render: (r) => fmtDate(r.end_date) },
      ]}
    />
  );
}

export function DocumentsPage() {
  const { base } = useOffice();
  const { t } = useSession();
  const S = ['open', 'pending_reply', 'replied', 'closed'];
  return (
    <RecordPage
      resource="documents" title={t('Inward / outward')} singular="Document"
      subtitle="Register of letters and papers received and sent, with scanned copies."
      canWrite={['leader', 'pa', 'staff']}
      filters={[{ key: 'direction', label: 'Type', options: ['inward', 'outward', 'internal'] }, { key: 'status', label: 'Status', options: S }]}
      fields={[
        { key: 'direction', label: 'Type', type: 'select', options: ['inward', 'outward', 'internal'], required: true, default: () => 'inward' },
        { key: 'doc_date', label: 'Date', type: 'date', default: today },
        { key: 'subject', label: 'Subject', required: true, full: true },
        { key: 'from_to', label: 'From / to' },
        { key: 'ref_no', label: 'Reference / outward no.' },
        { key: 'category', label: 'Category', placeholder: 'e.g. Request, GR, Invitation, Complaint' },
        { key: 'status', label: 'Status', type: 'select', options: S, required: true, default: () => 'open' },
        { key: 'file', label: 'Scanned copy (PDF or photo, max 15 MB)', type: 'file', full: true },
      ]}
      columns={[
        { key: 'doc_date', label: 'Date', render: (r) => fmtDate(r.doc_date) },
        { key: 'direction', label: 'Type', chip: true },
        { key: 'subject', label: 'Subject', render: (r) => <div><div className="font-medium">{String(r.subject)}</div><div className="text-xs text-slate-500">{[r.from_to, r.ref_no].filter(Boolean).join(' · ')}</div></div> },
        { key: 'status', label: 'Status', chip: true },
        { key: 'file_name', label: 'File', render: (r) => r.file_key ? <a className="text-brand-700 hover:underline" href={`/api${base}/files/${encodeURIComponent(String(r.file_key))}`} onClick={(e) => e.stopPropagation()}>Download</a> : null },
      ]}
    />
  );
}

export function TasksPage() {
  const { base } = useOffice();
  const { t } = useSession();
  return (
    <RecordPage
      resource="tasks" title={t('Tasks')} singular="Task"
      subtitle="Daily to-do list for the office."
      filters={[{ key: 'done', label: 'Status', options: ['0', '1'], labels: { '0': 'Pending', '1': 'Done' } }]}
      fields={[
        { key: 'title', label: 'Task', required: true, full: true },
        { key: 'due_date', label: 'Due date', type: 'date' },
        { key: 'done', label: 'Done', type: 'checkbox' },
        { key: 'notes', label: 'Notes', type: 'textarea' },
      ]}
      columns={[
        { key: 'title', label: 'Task', render: (r) => <span className={Number(r.done) ? 'text-slate-400 line-through' : 'font-medium'}>{String(r.title)}</span> },
        { key: 'due_date', label: 'Due', render: (r) => <span className={!Number(r.done) && r.due_date && String(r.due_date) < today() ? 'font-medium text-red-600' : ''}>{fmtDate(r.due_date)}</span> },
      ]}
      rowActions={(r, reload) => (
        <button className="btn-outline text-xs" onClick={async () => { await api.patch(`${base}/r/tasks/${r.id}`, { done: Number(r.done) ? 0 : 1 }); reload(); }}>
          {Number(r.done) ? 'Reopen' : 'Mark done'}
        </button>
      )}
    />
  );
}

const EVENT_KINDS = ['meeting', 'janata_darbar', 'program', 'wedding', 'funeral', 'festival', 'visit', 'party', 'other'];
export function EventsPage() {
  const { t } = useSession();
  const [range, setRange] = useState<'upcoming' | 'past'>('upcoming');
  return (
    <RecordPage
      resource="events" title={t('Calendar & events')} singular="Event"
      subtitle="Meetings, programmes and social obligations: weddings, funerals, festivals. Keep a note of gifts given."
      canWrite={['leader', 'pa', 'staff']}
      query={range === 'upcoming' ? { from: today() } : { to: today() }}
      extraActions={
        <select className="input w-auto" value={range} onChange={(e) => setRange(e.target.value as 'upcoming' | 'past')}>
          <option value="upcoming">Upcoming</option>
          <option value="past">Past</option>
        </select>
      }
      filters={[{ key: 'kind', label: 'Type', options: EVENT_KINDS }]}
      fields={[
        { key: 'title', label: 'Title', required: true, full: true },
        { key: 'kind', label: 'Type', type: 'select', options: EVENT_KINDS, required: true, default: () => 'meeting' },
        { key: 'starts_at', label: 'Date and time', type: 'datetime', required: true },
        { key: 'place', label: 'Place' },
        { key: 'host_name', label: 'Host / family name' },
        { key: 'gift_note', label: 'Gift / shawl / aher given' },
        { key: 'attended', label: 'Attended', type: 'checkbox' },
        { key: 'notes', label: 'Notes', type: 'textarea' },
      ]}
      columns={[
        { key: 'starts_at', label: 'When', render: (r) => fmtDateTime(r.starts_at) },
        { key: 'title', label: 'Event', render: (r) => <div><div className="font-medium">{String(r.title)}</div><div className="text-xs text-slate-500">{[r.place, r.host_name].filter(Boolean).join(' · ')}</div></div> },
        { key: 'kind', label: 'Type', chip: true },
        { key: 'gift_note', label: 'Gift' },
        { key: 'attended', label: 'Attended', render: (r) => (Number(r.attended) ? '✓' : '') },
      ]}
    />
  );
}

export function KaryakartasPage() {
  const { t } = useSession();
  return (
    <RecordPage
      resource="karyakartas" title={t('Karyakartas')} singular="Karyakarta"
      subtitle="Your worker network by village and booth."
      canWrite={['leader', 'pa', 'staff']}
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'phone', label: 'Mobile', type: 'tel' },
        { key: 'village_ward', label: 'Village / ward' },
        { key: 'booth_no', label: 'Booth no.' },
        { key: 'position', label: 'Responsibility', placeholder: 'e.g. Booth pramukh, Panna pramukh, Youth wing' },
        { key: 'notes', label: 'Notes', type: 'textarea' },
      ]}
      columns={[
        { key: 'name', label: 'Name', className: 'font-medium' },
        { key: 'phone', label: 'Mobile', render: PHONE },
        { key: 'village_ward', label: 'Village / ward' },
        { key: 'booth_no', label: 'Booth' },
        { key: 'position', label: 'Responsibility' },
      ]}
    />
  );
}

export function OfficersPage() {
  const { t } = useSession();
  return (
    <RecordPage
      resource="officers" title={t('Officer contacts')} singular="Officer"
      subtitle="Government officers you follow up with, by department."
      canWrite={['leader', 'pa', 'staff']}
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'designation', label: 'Designation', placeholder: 'e.g. BDO, Tahsildar, EE PWD' },
        { key: 'department', label: 'Department / office' },
        { key: 'phone', label: 'Phone', type: 'tel' },
        { key: 'email', label: 'Email', type: 'email' },
        { key: 'notes', label: 'Notes', type: 'textarea' },
      ]}
      columns={[
        { key: 'name', label: 'Name', className: 'font-medium' },
        { key: 'designation', label: 'Designation' },
        { key: 'department', label: 'Department' },
        { key: 'phone', label: 'Phone', render: PHONE },
      ]}
    />
  );
}

const BOOKS = ['office', 'events', 'social', 'donations', 'karyakarta', 'vehicles', 'election', 'personal', 'other'];
export function LedgerPage() {
  const { t } = useSession();
  return (
    <RecordPage
      resource="ledger" title={t('Cash book')} singular="Entry"
      subtitle="Record-keeping only: no money is held or moved. Cash and bank are kept side by side in every book. Visible only to the leader and accountant."
      canWrite={['leader', 'accountant']}
      canDelete={['leader']}
      filters={[
        { key: 'book', label: 'Book', options: BOOKS },
        { key: 'mode', label: 'Mode', options: ['cash', 'bank'] },
        { key: 'direction', label: 'In/out', options: ['in', 'out'] },
      ]}
      header={(rows) => {
        const sum = (mode: string) => rows.filter((r) => r.mode === mode).reduce((a, r) => a + (r.direction === 'in' ? 1 : -1) * Number(r.amount || 0), 0);
        const out = rows.filter((r) => r.direction === 'out').reduce((a, r) => a + Number(r.amount || 0), 0);
        return (
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Cash balance" value={inr(sum('cash'))} hint="In minus out, entries shown" />
            <Stat label="Bank balance" value={inr(sum('bank'))} hint="In minus out, entries shown" />
            <Stat label="Total balance" value={inr(sum('cash') + sum('bank'))} />
            <Stat label="Total spent" value={inr(out)} />
          </div>
        );
      }}
      fields={[
        { key: 'entry_date', label: 'Date', type: 'date', default: today },
        { key: 'book', label: 'Book', type: 'select', options: BOOKS, required: true, default: () => 'office' },
        { key: 'direction', label: 'In or out', type: 'select', options: ['in', 'out'], required: true, default: () => 'out' },
        { key: 'mode', label: 'Cash or bank', type: 'select', options: ['cash', 'bank'], required: true, default: () => 'cash' },
        { key: 'amount', label: 'Amount (₹)', type: 'number', required: true },
        { key: 'party', label: 'Paid to / received from' },
        { key: 'note', label: 'Note', type: 'textarea' },
      ]}
      columns={[
        { key: 'entry_date', label: 'Date', render: (r) => fmtDate(r.entry_date) },
        { key: 'book', label: 'Book', render: (r) => <span className="capitalize">{String(r.book)}</span> },
        { key: 'party', label: 'Party / note', render: (r) => <div><div>{String(r.party ?? '')}</div><div className="text-xs text-slate-500">{String(r.note ?? '')}</div></div> },
        { key: 'mode', label: 'Mode', chip: true },
        { key: 'amount', label: 'Amount', className: 'text-right', render: (r) => (
          <span className={r.direction === 'in' ? 'text-emerald-700' : 'text-red-700'}>{r.direction === 'in' ? '+' : '−'}{inr(r.amount)}</span>
        ) },
      ]}
    />
  );
}


