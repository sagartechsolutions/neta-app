import { useState, type ReactNode } from 'react';
import { ChevronDown, ChevronUp, UserSearch } from 'lucide-react';
import { ErrorNote, Modal } from '../components/ui';
import { PickModal } from '../components/Pickers';
import { api, label, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useMembers } from '../lib/members';
import { useDepartments } from '../lib/departments';
import { todayIso } from '../lib/format';
import { addDays } from '../../shared/rti';
import { FUND_TYPE, FUND_TYPES, KINDS, SIDE_STAGES, fyList, fyOf, stageLabel, stagesFor, type Kind } from './stages';
import { fundName, uiLang, useFunds } from './common';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-5">
      <h3 className="mb-2 border-b border-slate-100 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
    </div>
  );
}

const NUM = ['estimated_cost', 'sanctioned_amount', 'released_amount', 'spent_amount', 'progress'];

/** Add or edit a project. New projects show only the basics; the rest opens on request. */
export function ProjectForm({ row, onClose, onSaved, initial }: { row: Row | null; onClose: () => void; onSaved: (id: string) => void; initial?: Record<string, unknown> }) {
  const { base } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const members = useMembers();
  const depts = useDepartments();
  const funds = useFunds();
  const [d, setD] = useState<Record<string, unknown>>(() => row ? { ...row } : {
    kind: 'work', status: 'proposal', priority: 'normal', financial_year: fyOf(todayIso()), next_followup: addDays(todayIso(), 7), ...(initial ?? {}),
  });
  const [more, setMore] = useState(!!row);
  const [pick, setPick] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const kind = (d.kind === 'subject' ? 'subject' : 'work') as Kind;
  const work = kind === 'work';
  const set = (k: string, v: unknown) => setD((x) => ({ ...x, [k]: v }));
  const v = (k: string) => (d[k] === null || d[k] === undefined ? '' : String(d[k]));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const keys = ['title', 'kind', 'description', 'location', 'village_ward', 'department', 'fund_source', 'fund_id', 'financial_year', 'estimated_cost', 'sanctioned_amount', 'released_amount', 'spent_amount',
        'status', 'progress', 'priority', 'contractor', 'sanction_no', 'sanction_date', 'work_order_no', 'work_order_date', 'officer_name', 'officer_phone', 'officer_email', 'start_date', 'end_date', 'completed_date', 'next_followup', 'assigned_to', 'notes'];
      const p: Record<string, unknown> = {};
      for (const k of keys) {
        let x = d[k];
        if (x === '' || x === undefined) x = null;
        if (x !== null && NUM.includes(k)) x = Number(x);
        p[k] = x;
      }
      if (p.fund_id) p.fund_source = funds.find((f) => f.id === p.fund_id)?.name ?? p.fund_source;
      if (row) { await api.patch(`${base}/r/works/${row.id}`, p); onSaved(row.id); }
      else { const r = await api.post<{ id: string }>(`${base}/r/works`, p); onSaved(r.id); }
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  const In = ({ k, l, type = 'text', full, hint, list, ph }: { k: string; l: string; type?: string; full?: boolean; hint?: string; list?: string[]; ph?: string }) => (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label className="label">{l}</label>
      <input className="input" type={type} value={v(k)} placeholder={ph} list={list ? `pf-${k}` : undefined} inputMode={type === 'number' ? 'decimal' : undefined} min={type === 'number' ? 0 : undefined} step={type === 'number' ? 'any' : undefined}
        onChange={(e) => set(k, e.target.value)} />
      {list && <datalist id={`pf-${k}`}>{list.map((s) => <option key={s} value={s} />)}</datalist>}
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );

  return (
    <Modal title={row ? 'Edit project' : 'Add a project'} onClose={onClose} wide
      footer={<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" form="project-form" disabled={busy}>{busy ? 'Saving…' : row ? 'Save' : 'Add project'}</button></div>}>
      <form id="project-form" onSubmit={save}>
        <ErrorNote error={error} />
        <div className="grid grid-cols-2 gap-2">
          {KINDS.map((k) => (
            <button type="button" key={k.k} onClick={() => setD((x) => ({ ...x, kind: k.k, status: stagesFor(k.k).includes(String(x.status)) || SIDE_STAGES.includes(x.status as never) ? x.status : stagesFor(k.k)[0] }))}
              className={`rounded-xl border p-3 text-left transition ${kind === k.k ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500' : 'border-slate-200 hover:border-slate-300'}`}>
              <div className="text-sm font-semibold text-slate-900">{k.t[L]}</div>
              <div className="mt-0.5 text-xs text-slate-500">{k.hint[L]}</div>
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">{work ? 'Name of the work' : 'Subject'} <span className="text-red-500">*</span></label>
            <input className="input" required autoFocus={!row} value={v('title')} onChange={(e) => set('title', e.target.value)}
              placeholder={work ? 'e.g. Concrete road from bus stand to Maruti temple, Shirwade' : 'e.g. Pending crop insurance claims of Niphad taluka'} />
          </div>
          {In({ k: "department", l: "Department", list: depts, ph: "e.g. PWD, Zilla Parishad" })}
          {In({ k: "village_ward", l: "Village / ward" })}
          <div>
            <label className="label">Stage now</label>
            <select className="input" value={v('status')} onChange={(e) => set('status', e.target.value)}>
              {[...stagesFor(kind), ...SIDE_STAGES].map((s) => <option key={s} value={s}>{stageLabel(s, L)}</option>)}
            </select>
          </div>
          {In({ k: "next_followup", l: "Next follow-up", type: "date" })}
          {work && (<>
            <div>
              <label className="label">Fund / scheme</label>
              {funds.length ? (
                <select className="input" value={v('fund_id')} onChange={(e) => set('fund_id', e.target.value)}>
                  <option value="">— Not decided / other —</option>
                  {funds.map((f) => <option key={f.id} value={f.id}>{fundName(f)}</option>)}
                </select>
              ) : (
                <><input className="input" list="pf-fs" value={v('fund_source')} onChange={(e) => set('fund_source', e.target.value)} placeholder="e.g. MLA fund, DPDC" />
                  <datalist id="pf-fs">{FUND_TYPES.map((f) => <option key={f} value={FUND_TYPE[f][L]} />)}</datalist></>
              )}
            </div>
            {In({ k: "estimated_cost", l: "Estimated cost (₹)", type: "number" })}
          </>)}
          <div className="sm:col-span-2">
            <label className="label">{work ? 'Details / need of the work' : 'Details of the subject'}</label>
            <textarea className="input min-h-20" value={v('description')} onChange={(e) => set('description', e.target.value)}
              placeholder={work ? 'Why is the work needed, how many people benefit, length / size…' : 'What is pending, since when, what the department said…'} />
          </div>
        </div>

        {!more ? (
          <button type="button" className="mt-4 flex items-center gap-1 text-sm font-medium text-brand-700" onClick={() => setMore(true)}><ChevronDown size={16} /> More details (sanction, work order, officer, money)</button>
        ) : (<>
          {!row && <button type="button" className="mt-4 flex items-center gap-1 text-sm font-medium text-slate-500" onClick={() => setMore(false)}><ChevronUp size={16} /> Fewer details</button>}
          {work && funds.length > 0 && !d.fund_id && (
            <Section title="Fund">
              <In k="fund_source" l="Fund source (if not in the list)" list={FUND_TYPES.map((f) => FUND_TYPE[f][L])} />
            </Section>
          )}
          {work && (
            <Section title="Money">
              <div>
                <label className="label">Financial year</label>
                <select className="input" value={v('financial_year')} onChange={(e) => set('financial_year', e.target.value)}>
                  <option value="">—</option>
                  {fyList(todayIso()).map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              {In({ k: "sanctioned_amount", l: "Sanctioned amount (₹)", type: "number" })}
              {In({ k: "released_amount", l: "Released so far (₹)", type: "number" })}
              {In({ k: "spent_amount", l: "Spent so far (₹)", type: "number" })}
              {In({ k: "progress", l: "Physical progress %", type: "number" })}
            </Section>
          )}
          {work && (
            <Section title="Sanction and work order">
              {In({ k: "sanction_no", l: "Administrative approval / sanction no." })}
              {In({ k: "sanction_date", l: "Sanction date", type: "date" })}
              {In({ k: "work_order_no", l: "Work order no." })}
              {In({ k: "work_order_date", l: "Work order date", type: "date" })}
              {In({ k: "contractor", l: "Contractor / agency" })}
              {In({ k: "location", l: "Exact place / survey no." })}
              {In({ k: "start_date", l: "Work started on", type: "date" })}
              {In({ k: "end_date", l: "Target completion", type: "date" })}
              {In({ k: "completed_date", l: "Completed on", type: "date" })}
            </Section>
          )}
          <Section title="Officer handling it">
            {In({ k: "officer_name", l: "Officer name and post" })}
            {In({ k: "officer_phone", l: "Officer mobile", type: "tel" })}
            {In({ k: "officer_email", l: "Officer email", type: "email" })}
            <div className="flex items-end"><button type="button" className="btn-outline btn-sm" onClick={() => setPick(true)}><UserSearch size={15} /> Pick from officer contacts</button></div>
          </Section>
          <Section title="In the office">
            <div>
              <label className="label">Priority</label>
              <select className="input" value={v('priority')} onChange={(e) => set('priority', e.target.value)}>
                {['urgent', 'high', 'normal', 'low'].map((p) => <option key={p} value={p}>{label(p)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Handled by</label>
              <select className="input" value={v('assigned_to')} onChange={(e) => set('assigned_to', e.target.value)}>
                <option value="">— Nobody —</option>
                {members.map((m) => <option key={String(m.user_id)} value={String(m.user_id)}>{String(m.full_name)}</option>)}
              </select>
            </div>
            {!work && (
              <div>
                <label className="label">Year</label>
                <select className="input" value={v('financial_year')} onChange={(e) => set('financial_year', e.target.value)}>
                  <option value="">—</option>
                  {fyList(todayIso()).map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            )}
            <div className="sm:col-span-2">
              <label className="label">Office notes</label>
              <textarea className="input min-h-16" value={v('notes')} onChange={(e) => set('notes', e.target.value)} />
            </div>
          </Section>
        </>)}
      </form>
      {pick && <PickModal resource="officers" title="Pick an officer" onClose={() => setPick(false)} onPick={(o) => setD((x) => ({
        ...x, officer_name: [o.name, o.designation].filter(Boolean).join(', '), officer_phone: o.phone ?? x.officer_phone, officer_email: o.email ?? x.officer_email, department: x.department || o.department,
      }))} />}
    </Modal>
  );
}
