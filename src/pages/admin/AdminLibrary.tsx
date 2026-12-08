// Admin › Library (owned by the library feature): the platform team adds or corrects ready-library entries between app
// releases. Entries that ship with the app are listed with the team's own; a correction keeps the same id and replaces
// the shipped entry on every phone, switching one off hides it. English only, like the rest of the admin screens.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, Pencil, Plus, Search, Trash2, Undo2 } from 'lucide-react';
import { api, fmtDateTime } from '../../lib/api';
import { Empty, ErrorNote, Modal, Segmented, Spinner, toast } from '../../components/ui';
import { noLongDash, refreshLibrary, GR_TOPIC_NAMES, GR_TYPE_NAMES, type LibRow } from '../../lib/library';
import { todayIso } from '../../lib/format';
import { FUND_SCHEMES } from '../../../shared/library/fundSchemes';
import { LIB_GRS } from '../../../shared/library/grs';
import { RIGHTS } from '../../../shared/library/rights';
import { SCHEMES } from '../../../shared/library/citizenSchemes';
import type { L3, LibGr } from '../../../shared/library/types';
import { GR_DOC_TYPES, GR_TOPICS, ID_RE, checkLibEntry, libRowId, type LibKind } from '../../../shared/libraryCheck';

type AdminRow = LibRow & { created_at?: string; created_by_name?: string | null };
type Entry = Record<string, unknown> & { id: string };
type Status = 'shipped' | 'added' | 'corrected' | 'hidden';
type Item = { id: string; shipped?: Entry; row?: AdminRow; data: Entry; status: Status; on: boolean; hideOnly: boolean; broken?: boolean };
type Edit = { kind: LibKind; data: Entry; row?: AdminRow; shipped?: Entry; isNew: boolean };

/** What ships with the app, as phones show it (long dashes in a few shipped names are shown as short ones). */
const SHIPPED: Record<LibKind, Entry[]> = {
  gr: noLongDash(LIB_GRS) as unknown as Entry[], fund: noLongDash(FUND_SCHEMES) as unknown as Entry[], scheme: noLongDash(SCHEMES) as unknown as Entry[], rights: noLongDash(RIGHTS) as unknown as Entry[],
};
const KIND_L: Record<LibKind, string> = { gr: 'GRs', fund: 'Funds for works', scheme: 'Citizen schemes', rights: 'Rights and duties' };
/** Shorter names for the kind switch on a phone. */
const KIND_S: Record<LibKind, string> = { gr: 'GRs', fund: 'Funds', scheme: 'Schemes', rights: 'Rights' };
const ADD_L: Record<LibKind, string> = { gr: 'Add GR', fund: 'Add fund', scheme: 'Add scheme', rights: 'Add rights guide' };
const STATUS: Record<Status, { l: string; c: string }> = {
  shipped: { l: 'Ships with the app', c: 'bg-slate-100 text-slate-600' },
  added: { l: 'Added by admin', c: 'bg-sky-100 text-sky-800' },
  corrected: { l: 'Corrected by admin', c: 'bg-violet-100 text-violet-800' },
  hidden: { l: 'Switched off', c: 'bg-red-100 text-red-700' },
};

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const en = (v: unknown) => (isObj(v) && typeof v.en === 'string' ? v.en : '');
const titleOf = (d: Entry) => en(d.title) || en(d.name) || d.id;
function subOf(kind: LibKind, d: Entry) {
  if (kind === 'gr') return [GR_TYPE_NAMES[String(d.doc_type)]?.en, GR_TOPIC_NAMES[d.topic as keyof typeof GR_TOPIC_NAMES]?.en, d.gr_no, d.gr_date].filter(Boolean).join(' · ');
  if (kind === 'fund') return [d.scope, d.kind, Array.isArray(d.works) ? `${d.works.length} works` : ''].filter(Boolean).join(' · ');
  if (kind === 'scheme') return [d.cat, d.scope].filter(Boolean).join(' · ');
  return [Array.isArray(d.levels) ? d.levels.join(', ') : '', d.kind === 'party' ? 'party' : 'post', Array.isArray(d.sections) ? `${d.sections.length} sections` : ''].filter(Boolean).join(' · ');
}

/** Skeletons for a new entry of the kinds edited as JSON. */
const L3_EMPTY: L3 = { en: '', mr: '', hi: '' };
const TEMPLATE: Record<Exclude<LibKind, 'gr'>, Entry> = {
  fund: {
    id: '', name: L3_EMPTY, kind: 'state_scheme', scope: 'maharashtra', department: L3_EMPTY, area: ['rural', 'urban'], works: [], about: L3_EMPTY,
    ownFundOf: [], whoRecommends: L3_EMPTY, sanctionedBy: L3_EMPTY, steps: [L3_EMPTY], papers: [L3_EMPTY], sourceUrl: 'https://', sourceNote: '', checkedOn: todayIso(),
  },
  scheme: { id: '', cat: 'farmers', scope: 'maharashtra', name: L3_EMPTY, who: L3_EMPTY, docs: ['aadhaar'], where: L3_EMPTY, url: 'https://', keywords: [] },
  rights: {
    id: '', levels: ['sarpanch'], kind: 'position', title: L3_EMPTY, law: L3_EMPTY,
    sections: [{ heading: L3_EMPTY, points: [L3_EMPTY] }], sources: [{ label: '', url: 'https://' }], checkedOn: todayIso(),
  },
};

export function AdminLibrary() {
  const [kind, setKind] = useState<LibKind>('gr');
  const [rows, setRows] = useState<AdminRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [show, setShow] = useState<'' | Status>('');
  const [edit, setEdit] = useState<Edit | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    api.get<{ items: AdminRow[] }>('/admin/library').then((r) => { setRows(r.items); setError(null); }).catch((e) => { setError((e as Error).message); setRows((x) => x ?? []); });
  }, []);
  useEffect(() => { load(); }, [load]);
  const changed = () => { load(); refreshLibrary(true); };

  const items = useMemo(() => {
    const out = new Map<string, Item>();
    for (const s of SHIPPED[kind]) out.set(s.id, { id: s.id, shipped: s, data: s, status: 'shipped', on: true, hideOnly: false });
    for (const r of rows ?? []) {
      if (r.kind !== kind) continue;
      const d = isObj(r.data) ? (r.data as Entry) : null;
      const id = String(d?.id || r.id.split(':').slice(1).join(':'));
      const shipped = out.get(id)?.shipped;
      const hideOnly = !!d && Object.keys(d).length === 1;
      const data = hideOnly || !d ? shipped ?? ({ id } as Entry) : d;
      const on = !!Number(r.active);
      // Phones leave out a row that does not pass the rules (src/lib/library.ts): say so, so it can be corrected.
      const broken = on && !hideOnly && (!d || checkLibEntry(kind, d).length > 0);
      out.set(id, { id, shipped, row: r, data, on, hideOnly, broken, status: !on ? 'hidden' : shipped ? 'corrected' : 'added' });
    }
    return [...out.values()];
  }, [rows, kind]);
  const counts = useMemo(() => Object.fromEntries((['gr', 'fund', 'scheme', 'rights'] as LibKind[]).map((k) => {
    const ids = new Set([...SHIPPED[k].map((s) => s.id), ...(rows ?? []).filter((r) => r.kind === k).map((r) => r.id.split(':').slice(1).join(':'))]);
    return [k, ids.size];
  })) as Record<LibKind, number>, [rows]);
  const ql = q.trim().toLowerCase();
  const list = items
    .filter((x) => (!show || x.status === show) && (!ql || [x.id, titleOf(x.data), JSON.stringify(x.data.title ?? x.data.name ?? '')].join(' ').toLowerCase().includes(ql)))
    .sort((a, b) => Number(!!b.row) - Number(!!a.row) || titleOf(a.data).localeCompare(titleOf(b.data)));

  async function run(id: string, f: () => Promise<unknown>, done: string) {
    setBusy(id);
    try { await f(); toast(done); changed(); } catch (e) { toast((e as Error).message, 'error'); } finally { setBusy(null); }
  }
  function switchTo(x: Item, on: boolean) {
    if (!x.row) return run(x.id, () => api.post('/admin/library', { kind, data: { id: x.id }, active: 0 }), 'Switched off on every phone');
    if (on && x.hideOnly) return run(x.id, () => api.del(`/admin/library/${encodeURIComponent(x.row!.id)}`), 'Shown again');
    return run(x.id, () => api.patch(`/admin/library/${encodeURIComponent(x.row!.id)}`, { active: on }), on ? 'Switched on' : 'Switched off on every phone');
  }
  function remove(x: Item) {
    if (!x.row) return;
    const msg = x.shipped ? 'Remove your change and show the entry that ships with the app again?' : 'Delete this added entry? Phones will stop showing it.';
    if (!confirm(msg)) return;
    run(x.id, () => api.del(`/admin/library/${encodeURIComponent(x.row!.id)}`), x.shipped ? 'Change removed' : 'Deleted');
  }

  return (
    <div className="space-y-3">
      <div className="card p-4">
        <h3 className="font-semibold">Ready library</h3>
        <p className="mt-1 text-sm text-slate-500">
          Add a GR, fund, scheme or rights guide between app releases, or correct one that ships with the app. Phones get a change the next time a library screen is opened with network (an app that stays open asks again every 10 minutes).
          A correction keeps the same id and replaces the shipped entry; switching an entry off hides it everywhere. Every entry needs English, Marathi and Hindi text and an official https link.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Segmented value={kind} onChange={(k) => { setKind(k); setShow(''); }} items={(['gr', 'fund', 'scheme', 'rights'] as LibKind[]).map((k) => ({ k, l: <span className="whitespace-nowrap"><span className="sm:hidden">{KIND_S[k]}</span><span className="hidden sm:inline">{KIND_L[k]}</span> <span className="ml-0.5 text-xs text-slate-400">{counts[k]}</span></span> }))} />
        <button className="btn-primary ml-auto" onClick={() => setEdit({ kind, isNew: true, data: kind === 'gr' ? newGr() : { ...TEMPLATE[kind] } })}><Plus size={16} /> {ADD_L[kind]}</button>
      </div>
      <div className="flex flex-wrap gap-2">
        <div className="relative w-full sm:w-80"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="input pl-9" placeholder="Search id or title…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="input w-auto" value={show} onChange={(e) => setShow(e.target.value as '' | Status)}>
          <option value="">All entries</option>
          {(Object.keys(STATUS) as Status[]).map((s) => <option key={s} value={s}>{STATUS[s].l}</option>)}
        </select>
      </div>
      <ErrorNote error={error} />
      {!rows ? <Spinner /> : list.length === 0 ? <Empty>No entries match.</Empty> : (
        <div className="card divide-y divide-slate-100">
          {list.map((x) => (
            <div key={x.id} className={`flex flex-wrap items-center gap-3 px-4 py-3 ${x.on ? '' : 'bg-slate-50/80'}`}>
              <div className="min-w-0 flex-1 basis-64">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`font-medium ${x.on ? 'text-slate-900' : 'text-slate-500 line-through'}`}>{titleOf(x.data)}</span>
                  <span className={`chip ${STATUS[x.status].c}`}>{STATUS[x.status].l}</span>
                  {x.broken && <span className="chip bg-red-100 text-red-700" title="Open Correct and press Check to see the problems"><AlertTriangle size={12} /> Has problems: phones show {x.shipped ? 'the shipped entry' : 'nothing'}</span>}
                </div>
                <div className="mt-0.5 break-all text-xs text-slate-500"><code>{x.id}</code>{subOf(kind, x.data) ? ` · ${subOf(kind, x.data)}` : ''}</div>
                {x.row && <div className="mt-0.5 text-[11px] text-slate-400">Changed {x.row.updated_at ? fmtDateTime(String(x.row.updated_at).replace(' ', 'T') + 'Z') : ''}{x.row.created_by_name ? ` · added by ${x.row.created_by_name}` : ''}</div>}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Switch on={x.on} busy={busy === x.id} onChange={(on) => switchTo(x, on)} label={x.on ? 'Shown on phones' : 'Switched off'} />
                <button className="btn-ghost btn-sm" onClick={() => setEdit({ kind, isNew: false, data: structuredClone(x.data), row: x.row, shipped: x.shipped })}><Pencil size={14} /> Correct</button>
                {x.row && <button className="btn-ghost btn-sm text-red-600" onClick={() => remove(x)} title={x.shipped ? 'Remove change' : 'Delete'}>{x.shipped ? <Undo2 size={14} /> : <Trash2 size={14} />}<span className="hidden sm:inline">{x.shipped ? 'Undo change' : 'Delete'}</span></button>}
              </div>
            </div>
          ))}
        </div>
      )}
      {edit && <Editor edit={edit} rows={rows ?? []} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); changed(); }} />}
    </div>
  );
}

function Switch({ on, busy, onChange, label }: { on: boolean; busy: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} title={label} disabled={busy} onClick={() => onChange(!on)}
      className="flex h-10 w-12 shrink-0 items-center justify-center disabled:opacity-50">
      <span className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${on ? 'bg-emerald-500' : 'bg-slate-300'}`}>
        <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${on ? 'translate-x-5' : 'translate-x-0.5'}`} />
      </span>
    </button>
  );
}

const newGr = (): Entry => ({ id: '', doc_type: 'gr', topic: 'other', department: { ...L3_EMPTY }, title: { ...L3_EMPTY }, summary: { ...L3_EMPTY }, url: 'https://', verifiedFrom: '', checkedOn: todayIso() });

/** Drops empty optional fields, so "not filled" is not reported as a wrong value. */
function tidyGr(d: Entry): Entry {
  const out: Entry = { ...d };
  for (const k of ['gr_no', 'gr_date', 'unique_code']) if (!String(out[k] ?? '').trim()) delete out[k]; else out[k] = String(out[k]).trim();
  const a = out.amendedNote as L3 | undefined;
  if (!a || !(a.en || a.mr || a.hi).trim()) delete out.amendedNote;
  return out;
}

/** The GR form's own names for the fields, used in the problem list instead of the JSON keys. */
const GR_LABEL: Record<string, string> = {
  id: 'Id', doc_type: 'Type', topic: 'Topic', department: 'Department', title: 'Title', gr_no: 'GR number', gr_date: 'GR date', unique_code: 'Unique code',
  summary: 'What it says', url: 'Official copy link', verifiedFrom: 'How it was verified', checkedOn: 'Checked on', amendedNote: 'Changed later by',
};
const formWords = (p: string) => p.replace(/^([A-Za-z_]+)(\.(?:en|mr|hi))?:/, (m, k: string, sub?: string) => (GR_LABEL[k] ? `${GR_LABEL[k]}${sub ? ` (${({ '.en': 'English', '.mr': 'Marathi', '.hi': 'Hindi' } as Record<string, string>)[sub]})` : ''}:` : m));

function Editor({ edit, rows, onClose, onSaved }: { edit: Edit; rows: AdminRow[]; onClose: () => void; onSaved: () => void }) {
  const asForm = edit.kind === 'gr';
  const [gr, setGr] = useState<Entry>(() => ({ ...newGr(), ...edit.data }));
  const [json, setJson] = useState(() => JSON.stringify(edit.data, null, 2));
  const [problems, setProblems] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fixedId = edit.isNew ? null : edit.data.id;

  /** The entry as it would be saved, or the problems that stop it. */
  function current(): { data?: Entry; problems: string[] } {
    let data: Entry;
    if (asForm) data = tidyGr(gr);
    else {
      try { data = JSON.parse(json) as Entry; } catch (e) { return { problems: [`The text is not valid JSON: ${(e as Error).message}`] }; }
    }
    const p = checkLibEntry(edit.kind, data);
    const id = isObj(data) ? String(data.id ?? '') : '';
    if (fixedId && id !== fixedId) p.unshift(`id: must stay "${fixedId}" when correcting. To make a new entry, use Add.`);
    if (edit.isNew && id && rows.some((r) => r.id === libRowId(edit.kind, id))) p.unshift(`id: "${id}" was already added. Close this and correct it in the list.`);
    return { data, problems: p };
  }
  const top = useRef<HTMLDivElement>(null);
  const show = (p: string[]) => { setProblems(asForm ? p.map(formWords) : p); setTimeout(() => top.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 0); };
  function check() { const r = current(); show(r.problems); setError(null); }
  async function save() {
    const r = current();
    show(r.problems);
    if (r.problems.length || !r.data) return;
    setBusy(true); setError(null);
    try {
      if (edit.row && !edit.isNew) await api.patch(`/admin/library/${encodeURIComponent(edit.row.id)}`, { data: r.data });
      else await api.post('/admin/library', { kind: edit.kind, data: r.data });
      toast('Saved. Phones get it the next time a library screen is opened.');
      onSaved();
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  const shippedId = edit.isNew && SHIPPED[edit.kind].some((s) => s.id === (asForm ? gr.id : (() => { try { return (JSON.parse(json) as Entry).id; } catch { return ''; } })()));
  const title = edit.isNew ? ADD_L[edit.kind] : `Correct ${edit.kind === 'gr' ? 'GR' : edit.kind}: ${edit.data.id}`;

  return (
    <Modal title={title} onClose={onClose} size="lg" footer={
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn-outline" onClick={check}><CheckCircle2 size={16} /> Check</button>
        <button className="btn-primary" disabled={busy} onClick={save}>{busy ? <Loader2 size={16} className="animate-spin" /> : null} Save</button>
        <button className="btn-ghost ml-auto" onClick={onClose}>Cancel</button>
      </div>
    }>
      <div ref={top} />
      {!edit.isNew && edit.shipped && !edit.row && <div className="mb-3 rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-900">This entry ships with the app. Saving makes a correction that replaces it on every phone. You can undo it later.</div>}
      {shippedId && <div className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">This id belongs to an entry that ships with the app: saving will replace that entry.</div>}
      <ErrorNote error={error} />
      {problems && (problems.length ? (
        <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          <div className="mb-1 flex items-center gap-1.5 font-semibold"><AlertTriangle size={15} /> {problems.length} problem{problems.length === 1 ? '' : 's'} to fix</div>
          <ul className="list-disc space-y-0.5 pl-5">{problems.map((p, i) => <li key={i} className="break-words">{p}</li>)}</ul>
        </div>
      ) : <div className="mb-3 flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"><CheckCircle2 size={15} /> No problems found. Ready to save.</div>)}
      {asForm ? <GrForm gr={gr} set={(k, v) => { setGr((g) => ({ ...g, [k]: v })); setProblems(null); }} fixedId={fixedId} /> : (
        <div>
          <label className="label">Entry as JSON ({edit.kind})</label>
          <textarea className="input min-h-[24rem] font-mono text-xs leading-relaxed" spellCheck={false} value={json} onChange={(e) => { setJson(e.target.value); setProblems(null); }} />
          <p className="mt-1 text-xs text-slate-500">Texts are {'{ "en": "…", "mr": "…", "hi": "…" }'}. Dates are YYYY-MM-DD. Links start with https://. At most 30 KB.</p>
        </div>
      )}
    </Modal>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <div><label className="label">{label}</label>{children}{hint && <p className="mt-0.5 text-[11px] text-slate-400">{hint}</p>}</div>;
}

function L3Input({ label, value, onChange, area, need }: { label: string; value: unknown; onChange: (v: L3) => void; area?: boolean; need?: boolean }) {
  const v: L3 = isObj(value) ? { en: String(value.en ?? ''), mr: String(value.mr ?? ''), hi: String(value.hi ?? '') } : { ...L3_EMPTY };
  const names: Record<keyof L3, string> = { en: 'English', mr: 'मराठी', hi: 'हिंदी' };
  return (
    <fieldset className="rounded-xl border border-slate-200 p-3">
      <legend className="px-1 text-xs font-medium text-slate-600">{label}{need ? ' *' : ''}</legend>
      <div className="grid gap-2">
        {(['en', 'mr', 'hi'] as const).map((k) => (
          <label key={k} className="flex items-start gap-2">
            <span className="w-14 shrink-0 pt-2.5 text-[11px] text-slate-500">{names[k]}</span>
            {area
              ? <textarea className="input min-h-16" value={v[k]} onChange={(e) => onChange({ ...v, [k]: e.target.value })} />
              : <input className="input" value={v[k]} onChange={(e) => onChange({ ...v, [k]: e.target.value })} />}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function GrForm({ gr, set, fixedId }: { gr: Entry; set: (k: keyof LibGr, v: unknown) => void; fixedId: string | null }) {
  const s = (k: keyof LibGr) => String(gr[k] ?? '');
  return (
    <div className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Id *" hint="Small letters, digits and _ only. It never changes later.">
          <input className="input font-mono" value={s('id')} disabled={!!fixedId} onChange={(e) => set('id', e.target.value.toLowerCase().replace(/\s+/g, '_'))} placeholder="mla_fund_guidelines_2024" />
          {!fixedId && s('id') && !ID_RE.test(s('id')) && <p className="mt-0.5 text-[11px] text-red-600">Use only a to z, 0 to 9 and _</p>}
        </Field>
        <Field label="Type *">
          <select className="input" value={s('doc_type')} onChange={(e) => set('doc_type', e.target.value)}>{GR_DOC_TYPES.map((k) => <option key={k} value={k}>{GR_TYPE_NAMES[k]?.en ?? k}</option>)}</select>
        </Field>
        <Field label="Topic *">
          <select className="input" value={s('topic')} onChange={(e) => set('topic', e.target.value)}>{GR_TOPICS.map((k) => <option key={k} value={k}>{GR_TOPIC_NAMES[k]?.en ?? k}</option>)}</select>
        </Field>
        <Field label="GR number" hint="Exactly as printed, when verified.">
          <input className="input" value={s('gr_no')} onChange={(e) => set('gr_no', e.target.value)} />
        </Field>
        <Field label="GR date"><input className="input" type="date" value={s('gr_date')} onChange={(e) => set('gr_date', e.target.value)} /></Field>
        <Field label="Unique code (सांकेतांक)"><input className="input font-mono" value={s('unique_code')} onChange={(e) => set('unique_code', e.target.value)} /></Field>
      </div>
      <L3Input label="Title" need value={gr.title} onChange={(v) => set('title', v)} />
      <L3Input label="Department" need value={gr.department} onChange={(v) => set('department', v)} />
      <L3Input label="What it says (1 to 3 plain lines)" need area value={gr.summary} onChange={(v) => set('summary', v)} />
      <L3Input label="Changed later by (leave empty if not)" area value={gr.amendedNote} onChange={(v) => set('amendedNote', v)} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Official copy link *" hint="Must start with https://"><input className="input" type="url" value={s('url')} onChange={(e) => set('url', e.target.value.trim())} /></Field>
        <Field label="Checked on *"><input className="input" type="date" value={s('checkedOn')} onChange={(e) => set('checkedOn', e.target.value)} /></Field>
      </div>
      <Field label="How it was verified *" hint='For example "PDF opened on gr.maharashtra.gov.in".'><input className="input" value={s('verifiedFrom')} onChange={(e) => set('verifiedFrom', e.target.value)} /></Field>
    </div>
  );
}
