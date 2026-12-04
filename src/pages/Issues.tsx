import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { RecordForm, RecordPage, type Field } from '../components/RecordPage';
import { Chip, ErrorNote, PageHeader, Spinner } from '../components/ui';
import { api, fmtDate, fmtDateTime, label, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';

export const ISSUE_STATUS = ['new', 'in_progress', 'with_department', 'resolved', 'closed', 'rejected'];
export const PRIORITY = ['low', 'normal', 'high', 'urgent'];
export const CATEGORIES = ['water', 'roads', 'electricity', 'drainage_sanitation', 'health_medical_aid', 'education_admission', 'land_revenue', 'police', 'certificates_documents', 'pension_schemes', 'housing', 'agriculture', 'employment', 'personal_help', 'other'];
const SOURCES = ['walk_in', 'citizen_portal', 'janata_darbar', 'phone', 'whatsapp', 'letter', 'field_visit', 'social_media', 'other'];

export const ISSUE_FIELDS: Field[] = [
  { key: 'title', label: 'Issue in short', required: true, full: true },
  { key: 'citizen_name', label: 'Citizen name' },
  { key: 'citizen_phone', label: 'Citizen mobile', type: 'tel' },
  { key: 'area', label: 'Village / ward' },
  { key: 'category', label: 'Category', type: 'select', options: CATEGORIES, required: true, default: () => 'other' },
  { key: 'source', label: 'Came through', type: 'select', options: SOURCES, required: true, default: () => 'walk_in' },
  { key: 'priority', label: 'Priority', type: 'select', options: PRIORITY, required: true, default: () => 'normal' },
  { key: 'status', label: 'Status', type: 'select', options: ISSUE_STATUS, required: true, default: () => 'new' },
  { key: 'department', label: 'Department concerned' },
  { key: 'due_date', label: 'Follow-up date', type: 'date' },
  { key: 'description', label: 'Details', type: 'textarea' },
];

export function IssuesPage() {
  const nav = useNavigate();
  const { base } = useOffice();
  const { t } = useSession();
  return (
    <RecordPage
      resource="issues" title={t('Issues & grievances')} singular="Issue"
      subtitle="Every request and complaint from your area, tracked until it is solved."
      filters={[
        { key: 'status', label: 'Status', options: ISSUE_STATUS },
        { key: 'priority', label: 'Priority', options: PRIORITY },
        { key: 'category', label: 'Category', options: CATEGORIES },
      ]}
      fields={ISSUE_FIELDS}
      onRowClick={(r) => nav(`${base}/issues/${r.id}`)}
      columns={[
        { key: 'ref_no', label: 'Ref', className: 'whitespace-nowrap text-xs text-slate-500' },
        { key: 'title', label: 'Issue', render: (r) => <div><div className="font-medium">{String(r.title)}</div><div className="text-xs text-slate-500">{[r.citizen_name, r.area, label(r.category)].filter(Boolean).join(' · ')}</div></div> },
        { key: 'priority', label: 'Priority', chip: true },
        { key: 'status', label: 'Status', chip: true },
        { key: 'created_at', label: 'Received', render: (r) => fmtDate(r.created_at) },
      ]}
    />
  );
}

export function IssueDetail() {
  const { issueId } = useParams();
  const { base, can } = useOffice();
  const nav = useNavigate();
  const [issue, setIssue] = useState<Row | null>(null);
  const [updates, setUpdates] = useState<Row[]>([]);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [i, u] = await Promise.all([
        api.get<{ item: Row }>(`${base}/r/issues/${issueId}`),
        api.get<{ items: Row[] }>(`${base}/r/issue_updates?issue_id=${issueId}`),
      ]);
      setIssue(i.item);
      setUpdates(u.items);
    } catch (e) { setError((e as Error).message); }
  }, [base, issueId]);
  useEffect(() => { load(); }, [load]);

  async function addUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!note.trim()) return;
    try {
      await api.post(`${base}/r/issue_updates`, { issue_id: issueId, note, status: status || null });
      setNote(''); setStatus('');
      load();
    } catch (err) { setError((err as Error).message); }
  }

  if (!issue) return error ? <ErrorNote error={error} /> : <Spinner />;
  const wa = issue.citizen_phone ? `https://wa.me/91${String(issue.citizen_phone).replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(`Namaskar ${issue.citizen_name ?? ''}, update on your request ${issue.ref_no}: ${label(issue.status)}.`)}` : null;

  return (
    <div>
      <button className="btn-ghost mb-2 -ml-2" onClick={() => nav(`${base}/issues`)}>← All issues</button>
      <PageHeader
        title={String(issue.title)}
        subtitle={`${issue.ref_no} · received ${fmtDate(issue.created_at)}`}
        actions={<>
          {wa && <a className="btn-outline" href={wa} target="_blank" rel="noreferrer">WhatsApp citizen</a>}
          <button className="btn-outline" onClick={() => setEditing(true)}>Edit</button>
        </>}
      />
      <ErrorNote error={error} />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card space-y-3 p-4 text-sm lg:col-span-1">
          <div className="flex gap-2"><Chip value={issue.status} /><Chip value={issue.priority} /></div>
          {[['Citizen', issue.citizen_name], ['Mobile', issue.citizen_phone], ['Village / ward', issue.area], ['Category', label(issue.category)],
            ['Came through', label(issue.source)], ['Department', issue.department], ['Follow-up', fmtDate(issue.due_date)]].map(([k, v]) => v ? (
            <div key={String(k)}><div className="text-xs text-slate-500">{String(k)}</div><div>{String(v)}</div></div>
          ) : null)}
          {issue.description ? <div><div className="text-xs text-slate-500">Details</div><p className="whitespace-pre-wrap">{String(issue.description)}</p></div> : null}
        </div>
        <div className="card p-4 lg:col-span-2">
          <h3 className="mb-3 font-semibold">Progress updates</h3>
          <ol className="space-y-3">
            {updates.length === 0 && <li className="text-sm text-slate-500">No updates yet.</li>}
            {updates.map((u) => (
              <li key={u.id} className="border-l-2 border-brand-100 pl-3 text-sm">
                <div className="text-xs text-slate-500">{fmtDateTime(String(u.created_at).replace(' ', 'T') + 'Z')} {u.status ? <Chip value={u.status} /> : null}</div>
                <p className="whitespace-pre-wrap">{String(u.note)}</p>
              </li>
            ))}
          </ol>
          <form onSubmit={addUpdate} className="mt-4 space-y-2 border-t border-slate-100 pt-4">
            <textarea className="input min-h-20" placeholder="What happened? e.g. Called the BDO, file forwarded to PWD" value={note} onChange={(e) => setNote(e.target.value)} />
            <div className="flex flex-wrap items-center gap-2">
              <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">Keep status</option>
                {ISSUE_STATUS.map((s) => <option key={s} value={s}>Change to: {label(s)}</option>)}
              </select>
              <button className="btn-primary">Add update</button>
            </div>
          </form>
        </div>
      </div>
      {editing && (
        <RecordForm resource="issues" title="Edit issue" fields={ISSUE_FIELDS} row={issue} canDelete={can(['leader', 'pa'])}
          onClose={() => setEditing(false)}
          onSaved={() => { setEditing(false); load().catch(() => nav(`${base}/issues`)); }} />
      )}
    </div>
  );
}
