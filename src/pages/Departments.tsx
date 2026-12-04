import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Building2, ClipboardList, FileInput, Flag, HardHat, Landmark, Mail, Pencil, Phone, Plus, Printer, ScrollText, Search, Send, Type, Users } from 'lucide-react';
import { RecordForm, type Field } from '../components/RecordPage';
import { Chip, Empty, ErrorNote, KV, Modal, PageHeader, Segmented, Spinner, Tabs, toast } from '../components/ui';
import { api, fmtDate, inr, label, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { COMMON_DEPARTMENTS, DEPT_LEVELS, refreshDepartments } from '../lib/departments';
import { todayIso, waLink } from '../lib/format';
import { rtiNext } from '../../shared/rti';
import { StageChip, uiLang } from '../projects/common';
import { PendingList, pendingText, printAgenda, usePending } from './Pending';

type Overview = { id: string | null; name: string; short_name?: string; level?: string; head_designation?: string; phone?: string; listed: boolean; projects: number; active: number; issues: number; papers: number; letters: number; rti: number; officers: number };

export const DEPT_FIELDS: Field[] = [
  { key: 'name', label: 'Department / office name', required: true, full: true, placeholder: 'e.g. Public Works Department (PWD), Nashik East division' },
  { key: 'short_name', label: 'Short name', placeholder: 'e.g. PWD' },
  { key: 'level', label: 'Level', type: 'select', options: DEPT_LEVELS },
  { key: 'head_designation', label: 'Head of office (post)', placeholder: 'e.g. Executive Engineer' },
  { key: 'phone', label: 'Office phone', type: 'tel' },
  { key: 'email', label: 'Office email', type: 'email' },
  { key: 'website', label: 'Website', type: 'url' },
  { key: 'address', label: 'Address (used on letters)', type: 'textarea' },
  { key: 'notes', label: 'Notes', type: 'textarea' },
];

export function DepartmentsPage() {
  const { base, can } = useOffice();
  const nav = useNavigate();
  const [items, setItems] = useState<Overview[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<'pending' | 'name'>('pending');
  const [adding, setAdding] = useState<Record<string, unknown> | null>(null);
  const [seeding, setSeeding] = useState(false);
  const load = useCallback(() => {
    api.get<{ items: Overview[] }>(`${base}/departments/overview`).then((r) => setItems(r.items)).catch((e) => setError((e as Error).message));
  }, [base]);
  useEffect(() => { load(); }, [load]);
  const pending = (d: Overview) => d.active + d.issues + d.papers + d.letters + d.rti;
  const shown = useMemo(() => (items ?? [])
    .filter((d) => !q || `${d.name} ${d.short_name ?? ''} ${d.head_designation ?? ''}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : pending(b) - pending(a) || a.name.localeCompare(b.name))), [items, q, sort]);
  const writable = can(['leader', 'pa', 'staff']);
  const listed = (items ?? []).filter((d) => d.listed).length;

  return (
    <div>
      <PageHeader icon={<Building2 size={22} />} title="Departments"
        subtitle="Every government office you deal with. Open one to see its projects, papers, letters, RTI, officers and everything pending with it."
        actions={writable ? <>
          <button className="btn-outline" onClick={() => setSeeding(true)}><Plus size={16} /> Add common departments</button>
          <button className="btn-primary" onClick={() => setAdding({})}><Plus size={16} /> Add department</button>
        </> : undefined} />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          <input className="input pl-9" placeholder="Search departments…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Segmented size="sm" value={sort} onChange={setSort} items={[{ k: 'pending', l: 'Most pending first' }, { k: 'name', l: 'A to Z' }]} />
      </div>
      <ErrorNote error={error} />
      {!items ? <Spinner /> : items.length === 0 ? (
        <Empty icon={<Building2 size={22} />} action={writable ? <button className="btn-primary" onClick={() => setSeeding(true)}><Plus size={16} /> Add common departments</button> : undefined}>
          No departments yet. Add the common ones in one click (PWD, Zilla Parishad, Tahsil, MSEDCL…), then add your own.
        </Empty>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((d) => {
            const p = pending(d);
            return (
              <div key={d.name} className="card flex flex-col p-4 transition hover:border-brand-200 hover:shadow-sm">
                <button className="flex items-start gap-3 text-left" onClick={() => nav(`${base}/departments/view?name=${encodeURIComponent(d.name)}`)}>
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${p ? 'bg-brand-50 text-brand-700' : 'bg-slate-100 text-slate-400'}`}><Building2 size={18} /></div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold leading-snug text-slate-900">{d.name}</div>
                    <div className="text-xs text-slate-500">{[d.head_designation, d.level ? label(d.level) : null].filter(Boolean).join(' · ') || (d.listed ? '' : 'Used on records, not in your list')}</div>
                  </div>
                  {p > 0 && <span className="chip bg-amber-100 text-amber-800">{p} pending</span>}
                </button>
                <div className="mt-3 grid grid-cols-3 gap-1.5 text-center text-xs">
                  {[
                    { n: d.active, l: 'Projects', icon: HardHat },
                    { n: d.papers, l: 'Papers', icon: FileInput },
                    { n: d.letters, l: 'Letters', icon: Mail },
                    { n: d.issues, l: 'Issues', icon: Flag },
                    { n: d.rti, l: 'RTI', icon: ScrollText },
                    { n: d.officers, l: 'Officers', icon: Users },
                  ].map((x) => (
                    <div key={x.l} className={`rounded-lg px-1 py-1.5 ${x.n ? 'bg-slate-50 text-slate-800' : 'text-slate-400'}`}>
                      <div className="text-base font-semibold">{x.n}</div>
                      <div className="flex items-center justify-center gap-1"><x.icon size={11} />{x.l}</div>
                    </div>
                  ))}
                </div>
                {!d.listed && writable && <button className="btn-ghost btn-sm mt-2 self-start" onClick={() => setAdding({ name: d.name })}><Plus size={14} /> Add to my list</button>}
              </div>
            );
          })}
        </div>
      )}
      {listed > 0 && listed < 6 && writable && <p className="mt-4 text-xs text-slate-500">Tip: “Add common departments” adds PWD, ZP, Tahsil, MSEDCL and 30 more in one go.</p>}
      {adding && <RecordForm resource="departments" title="Add department" fields={DEPT_FIELDS} row={null} initial={adding} onClose={() => setAdding(null)}
        onSaved={() => { setAdding(null); refreshDepartments(); load(); toast('Department added'); }} />}
      {seeding && <SeedModal have={(items ?? []).filter((d) => d.listed).map((d) => d.name.toLowerCase())} onClose={() => setSeeding(false)} onDone={() => { setSeeding(false); refreshDepartments(); load(); }} />}
    </div>
  );
}

function SeedModal({ have, onClose, onDone }: { have: string[]; onClose: () => void; onDone: () => void }) {
  const { base } = useOffice();
  const avail = COMMON_DEPARTMENTS.filter((d) => !have.includes(d.name.toLowerCase()));
  const [sel, setSel] = useState<Set<string>>(() => new Set(avail.map((d) => d.name)));
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    try {
      const r = await api.post<{ added: number }>(`${base}/departments/seed`, { items: avail.filter((d) => sel.has(d.name)).map((d) => ({ name: d.name, short_name: d.short, level: d.level, head_designation: d.head })) });
      toast(`${r.added} departments added`);
      onDone();
    } catch (e) { toast((e as Error).message, 'error'); } finally { setBusy(false); }
  }
  return (
    <Modal title="Add common departments" onClose={onClose} wide
      footer={<div className="flex items-center justify-between gap-2">
        <button className="btn-ghost btn-sm" onClick={() => setSel(sel.size ? new Set() : new Set(avail.map((d) => d.name)))}>{sel.size ? 'Clear all' : 'Select all'}</button>
        <div className="flex gap-2"><button className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={busy || !sel.size} onClick={save}>Add {sel.size}</button></div>
      </div>}>
      {avail.length === 0 ? <p className="text-sm text-slate-500">All common departments are already in your list.</p> : (<>
        <p className="mb-3 text-sm text-slate-600">Untick the ones you do not deal with. You can rename them later, for example to add your division or taluka.</p>
        <div className="grid gap-1 sm:grid-cols-2">
          {avail.map((d) => (
            <label key={d.name} className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50">
              <input type="checkbox" className="mt-0.5" checked={sel.has(d.name)} onChange={(e) => { const n = new Set(sel); if (e.target.checked) n.add(d.name); else n.delete(d.name); setSel(n); }} />
              <span><span className="font-medium text-slate-800">{d.name}</span><span className="block text-xs text-slate-500">{d.head}</span></span>
            </label>
          ))}
        </div>
      </>)}
    </Modal>
  );
}

type View = { department: Row | null; officers: Row[]; projects: Row[]; documents: Row[]; letters: Row[]; rti: Row[]; grs: Row[]; issues: Row[] };
type VTab = 'pending' | 'projects' | 'officers' | 'papers' | 'letters' | 'rti' | 'grs' | 'issues';

export function DepartmentView() {
  const { base, can } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const brand = useBrand();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const name = sp.get('name') || '';
  const [v, setV] = useState<View | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<VTab>('pending');
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const [addOfficer, setAddOfficer] = useState(false);
  const pend = usePending(name);
  const load = useCallback(() => {
    api.get<View>(`${base}/departments/view?name=${encodeURIComponent(name)}`).then(setV).catch((e) => setError((e as Error).message));
  }, [base, name]);
  useEffect(() => { load(); }, [load]);
  const writable = can(['leader', 'pa', 'staff']);
  const today = todayIso();
  const letterLang = brand.profile.default_lang || 'mr';

  async function rename() {
    if (!v?.department) return;
    const to = prompt('New name for this department. Every project, paper, letter and officer that uses the old name is updated too.', String(v.department.name));
    if (!to || to.trim() === v.department.name) return;
    try {
      await api.post(`${base}/departments/${v.department.id}/rename`, { name: to.trim() });
      refreshDepartments();
      toast('Renamed everywhere');
      nav(`${base}/departments/view?name=${encodeURIComponent(to.trim())}`, { replace: true });
    } catch (e) { toast((e as Error).message, 'error'); }
  }
  function letter(tpl: string) {
    const d = v?.department;
    sessionStorage.setItem('neta_prefill', JSON.stringify({ values: {}, doc: { to: [d?.head_designation ? `${d.head_designation},` : '', name, d?.address ?? ''].filter(Boolean).join('\n'), to_auto: false, department: name } }));
    nav(`${base}/letters/new?tpl=${tpl}&lang=${letterLang}`);
  }

  if (!v) return error ? <ErrorNote error={error} /> : <Spinner />;
  const d = v.department;
  const pendingItems = pend.items ?? [];
  const active = v.projects.filter((p) => !['completed', 'handed_over', 'done', 'cancelled'].includes(String(p.status)));
  const row = (title: string, sub: string, onClick: () => void, right?: React.ReactNode, key?: string) => (
    <li key={key ?? title + sub} className="flex items-start gap-3 py-2.5 text-sm">
      <button className="min-w-0 flex-1 text-left" onClick={onClick}>
        <div className="font-medium text-slate-900 hover:text-brand-700">{title}</div>
        <div className="text-xs text-slate-500">{sub}</div>
      </button>
      {right}
    </li>
  );

  return (
    <div>
      <button className="btn-ghost -ml-2 mb-2" onClick={() => nav(`${base}/departments`)}><ArrowLeft size={16} /> All departments</button>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{name}</h1>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-500">
            {d?.head_designation ? <span>{String(d.head_designation)}</span> : null}
            {d?.phone ? <a className="inline-flex items-center gap-1 text-brand-700" href={`tel:${d.phone}`}><Phone size={13} />{String(d.phone)}</a> : null}
            {d?.email ? <a className="inline-flex items-center gap-1 text-brand-700" href={`mailto:${d.email}`}><Mail size={13} />{String(d.email)}</a> : null}
            {!d && <span>Not in your department list yet.</span>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {writable && <button className="btn-outline" onClick={() => letter('meeting_request')}><Mail size={16} /> Ask for a meeting</button>}
          {writable && <button className="btn-outline" onClick={() => letter('general')}><Mail size={16} /> Write letter</button>}
          <button className="btn-outline" onClick={() => printAgenda(pendingItems, name, brand, L)} disabled={!pendingItems.length}><Printer size={16} /> Meeting agenda</button>
          <a className="btn-outline" href={waLink('', pendingText(pendingItems, name, L))} target="_blank" rel="noreferrer"><Send size={16} /> WhatsApp list</a>
          {writable && (d ? <>
            <button className="btn-outline" onClick={() => setEditing(d)}><Pencil size={16} /> Edit</button>
            <button className="btn-ghost" onClick={rename}><Type size={16} /> Rename</button>
          </> : <button className="btn-primary" onClick={() => setEditing('new')}><Plus size={16} /> Add to my list</button>)}
        </div>
      </div>
      {d?.address ? <p className="mb-4 whitespace-pre-wrap text-sm text-slate-600">{String(d.address)}</p> : null}

      <Tabs value={tab} onChange={setTab} items={[
        { k: 'pending', l: 'Pending', n: pendingItems.filter((i) => i.kind !== 'reminder').length },
        { k: 'projects', l: 'Projects', n: active.length },
        { k: 'officers', l: 'Officers', n: v.officers.length },
        { k: 'papers', l: 'Papers', n: v.documents.length },
        { k: 'letters', l: 'Letters', n: v.letters.length },
        { k: 'rti', l: 'RTI', n: v.rti.length },
        { k: 'grs', l: 'GR / orders', n: v.grs.length },
        { k: 'issues', l: 'Open issues', n: v.issues.length },
      ]} />

      {tab === 'pending' && (!pend.items ? <Spinner /> : pendingItems.length === 0 ? <Empty icon={<ClipboardList size={22} />}>Nothing pending with this department.</Empty> : <PendingList items={pendingItems} onChange={() => { pend.load(); load(); }} showDept={false} />)}

      {tab !== 'pending' && (
        <div className="card p-4">
          {tab === 'projects' && (<>
            {writable && <button className="btn-primary btn-sm mb-2" onClick={() => nav(`${base}/projects?new=1`)}><Plus size={14} /> Add project</button>}
            {v.projects.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">No projects with this department.</p> : (
              <ul className="divide-y divide-slate-100">
                {v.projects.map((p) => row(String(p.title), [p.ref_no, p.location, p.sanctioned_amount ? inr(p.sanctioned_amount) : p.estimated_cost ? `${inr(p.estimated_cost)} est.` : null, p.next_followup ? `follow up ${fmtDate(p.next_followup)}` : null].filter(Boolean).join(' · '),
                  () => nav(`${base}/projects/${p.id}`), <StageChip stage={p.status} lang={L} />, p.id))}
              </ul>
            )}
          </>)}
          {tab === 'officers' && (<>
            {writable && <button className="btn-primary btn-sm mb-2" onClick={() => setAddOfficer(true)}><Plus size={14} /> Add officer</button>}
            {v.officers.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">No officers saved for this department.</p> : (
              <ul className="divide-y divide-slate-100">
                {v.officers.map((o) => row(String(o.name), [o.designation, o.phone, o.email].filter(Boolean).join(' · '), () => nav(`${base}/officers?open=${o.id}`),
                  <div className="flex gap-1">{o.phone ? <a className="btn-ghost btn-sm px-2" href={`tel:${o.phone}`} aria-label="Call"><Phone size={14} /></a> : null}{o.phone ? <a className="btn-ghost btn-sm px-2" href={waLink(o.phone, 'Namaskar. ')} target="_blank" rel="noreferrer" aria-label="WhatsApp"><Send size={14} /></a> : null}</div>, o.id))}
              </ul>
            )}
          </>)}
          {tab === 'papers' && (v.documents.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">No papers from or to this department. Give papers a department in Inward / outward.</p> : (
            <ul className="divide-y divide-slate-100">
              {v.documents.map((x) => row(String(x.subject), [fmtDate(x.doc_date), x.from_to, x.ref_no ? `No. ${x.ref_no}` : null].filter(Boolean).join(' · '), () => nav(`${base}/documents?open=${x.id}`), <div className="flex gap-1"><Chip value={x.direction} /><Chip value={x.status} /></div>, x.id))}
            </ul>
          ))}
          {tab === 'letters' && (v.letters.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">No letters to this department yet.</p> : (
            <ul className="divide-y divide-slate-100">
              {v.letters.map((x) => row(String(x.subject), [fmtDate(x.letter_date), x.ref_no ? `No. ${x.ref_no}` : null, x.followup_date && x.status === 'sent' ? `reply expected ${fmtDate(x.followup_date)}` : null].filter(Boolean).join(' · '), () => nav(`${base}/letters/${x.id}`), <Chip value={x.status} />, x.id))}
            </ul>
          ))}
          {tab === 'rti' && (<>
            {writable && <button className="btn-primary btn-sm mb-2" onClick={() => nav(`${base}/rti?new=1&department=${encodeURIComponent(name)}`)}><Plus size={14} /> New RTI</button>}
            {v.rti.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">No RTI applications to this department.</p> : (
              <ul className="divide-y divide-slate-100">
                {v.rti.map((x) => { const n = rtiNext(x, today); return row(String(x.subject), [x.ref_no, `filed ${fmtDate(x.application_date)}`, n.due ? `${n.note} by ${fmtDate(n.due)}` : null].filter(Boolean).join(' · '), () => nav(`${base}/rti?open=${x.id}`), <Chip value={x.status} />, x.id); })}
              </ul>
            )}
          </>)}
          {tab === 'grs' && (v.grs.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">No GRs of this department in your library.</p> : (
            <ul className="divide-y divide-slate-100">
              {v.grs.map((x) => row(String(x.subject), [x.gr_no ? `No. ${x.gr_no}` : null, fmtDate(x.gr_date)].filter(Boolean).join(' · '), () => nav(`${base}/grs?open=${x.id}`), <Landmark size={14} className="text-slate-400" />, x.id))}
            </ul>
          ))}
          {tab === 'issues' && (v.issues.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">No open issues with this department.</p> : (
            <ul className="divide-y divide-slate-100">
              {v.issues.map((x) => row(String(x.title), [x.ref_no, x.citizen_name, `since ${fmtDate(x.created_at)}`].filter(Boolean).join(' · '), () => nav(`${base}/issues/${x.id}`), <Chip value={x.status} />, x.id))}
            </ul>
          ))}
        </div>
      )}
      {d && (d.notes ? <div className="card mt-4 p-4"><KV k="Notes" v={String(d.notes)} /></div> : null)}

      {editing && <RecordForm resource="departments" title={editing === 'new' ? 'Add department' : 'Edit department'} fields={DEPT_FIELDS} row={editing === 'new' ? null : editing}
        initial={editing === 'new' ? { name } : undefined} canDelete={can(['leader', 'pa'])}
        onClose={() => setEditing(null)} onSaved={(_, deleted) => { setEditing(null); refreshDepartments(); if (deleted) nav(`${base}/departments`); else load(); }} />}
      {addOfficer && <RecordForm resource="officers" title="Add officer" row={null} initial={{ department: name }} onClose={() => setAddOfficer(false)}
        fields={[
          { key: 'name', label: 'Name', required: true }, { key: 'designation', label: 'Designation' }, { key: 'department', label: 'Department' },
          { key: 'phone', label: 'Phone', type: 'tel' }, { key: 'email', label: 'Email', type: 'email' }, { key: 'notes', label: 'Notes', type: 'textarea' },
        ]}
        onSaved={() => { setAddOfficer(false); load(); toast('Officer added'); }} />}
    </div>
  );
}
