import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, FileUp, Pencil, Plus, Printer, Search, SlidersHorizontal, Trash2, X } from 'lucide-react';
import { api, CHANGED_EVENT, fmtDate, fmtDateTime, inr, label, uploadFile, type Row, type Role } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { downloadText, parseCsv, toCsv, todayIso } from '../lib/format';
import { Chip, Drawer, Empty, ErrorNote, KV, Modal, PageHeader, Spinner, printContent, toast } from './ui';
import { Attachments } from './Attachments';
import { PhotoStrip } from './PhotoStrip';
import { ReportHeader } from '../letters/Sheet';
import { WaIcon, WhatsAppShare, type WaMsgs } from './WhatsApp';
import { lhFor } from '../lib/profile';
import { QueuedMark } from './Offline'; // offline feature: "waiting to upload" mark on rows made without network

export type Field = {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'number' | 'date' | 'datetime' | 'select' | 'checkbox' | 'tel' | 'email' | 'file' | 'url' | 'time';
  options?: string[];
  optionLabels?: Record<string, string>;
  suggest?: string[];
  required?: boolean;
  placeholder?: string;
  full?: boolean;
  default?: () => unknown;
  hint?: string;
  /** Saved with the record but not shown in the form. */
  hidden?: boolean;
};

export type Column = {
  key: string;
  label: string;
  render?: (row: Row) => ReactNode;
  chip?: boolean;
  className?: string;
  text?: (row: Row) => string;
};

export type PhotoSlot = { tag: string; label: string; max?: number; hint?: string };

export type RecordPageProps = {
  resource: string;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  singular: string;
  fields: Field[];
  columns: Column[];
  filters?: { key: string; label: string; options: string[]; labels?: Record<string, string> }[];
  canWrite?: Role[];
  canDelete?: Role[];
  extraActions?: ReactNode;
  rowActions?: (row: Row, reload: () => void) => ReactNode;
  onRowClick?: (row: Row) => void;
  header?: (rows: Row[], total: number) => ReactNode;
  query?: Record<string, string>;
  emptyText?: string;
  dateFilter?: string;
  attachments?: boolean;
  /** Named photo places on a record, e.g. "Programme photos" (at most `max`, 3 by default). Shown above the general files list. */
  photoSlots?: PhotoSlot[];
  importable?: boolean;
  detail?: (row: Row, reload: () => void, close: () => void) => ReactNode;
  detailActions?: (row: Row, reload: () => void, close: () => void) => ReactNode;
  initial?: () => Record<string, unknown>;
  pageSize?: number;
  below?: (rows: Row[]) => ReactNode;
  /** Use your own add screen instead of the standard form. */
  onAdd?: () => void;
  hideHeader?: boolean;
  /** Change this to reload the list. */
  reloadKey?: unknown;
  /** Called after a record is added, changed or deleted. */
  onChanged?: () => void;
  /** WhatsApp button on a record. By default it appears when the record has a mobile number. */
  whatsapp?: false | ((row: Row, sign: string) => WaShare | null);
};
export type WaShare = { phone?: string; messages: WaMsgs; title?: string };

/** Plain greeting in three languages, signed by the office. */
export function greetMsgs(name: string, sign: string, body: Partial<Record<'mr' | 'hi' | 'en', string>> = {}): WaMsgs {
  const n = name.trim();
  return {
    mr: `नमस्कार${n ? ` ${n} जी` : ''},\n\n${body.mr ?? ''}\n\n- ${sign}`,
    hi: `नमस्ते${n ? ` ${n} जी` : ''},\n\n${body.hi ?? ''}\n\n- ${sign}`,
    en: `Namaskar${n ? ` ${n} ji` : ''},\n\n${body.en ?? ''}\n\n- ${sign}`,
  };
}

export function fmtValue(f: Field | undefined, v: unknown): ReactNode {
  if (v === null || v === undefined || v === '') return null;
  switch (f?.type) {
    case 'date': return fmtDate(v);
    case 'datetime': return fmtDateTime(v);
    case 'checkbox': return Number(v) ? 'Yes' : 'No';
    case 'select': return f.optionLabels?.[String(v)] ?? label(v);
    case 'number': return f.label.includes('₹') ? inr(v) : Number(v).toLocaleString('en-IN');
    case 'tel': return <a className="text-brand-700 hover:underline" href={`tel:${v}`}>{String(v)}</a>;
    case 'email': return <a className="text-brand-700 hover:underline" href={`mailto:${v}`}>{String(v)}</a>;
    case 'url': return /^https?:\/\//.test(String(v)) ? <a className="text-brand-700 hover:underline" href={String(v)} target="_blank" rel="noreferrer">{String(v)}</a> : String(v);
    default: return String(v);
  }
}

export function RecordPage(p: RecordPageProps) {
  const { base, can } = useOffice();
  const { t } = useSession();
  const brand = useBrand();
  const [sp, setSp] = useSearchParams();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Record<string, string>>({});
  const [range, setRange] = useState({ from: '', to: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const [viewing, setViewing] = useState<Row | null>(null);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wa, setWa] = useState<WaShare | null>(null);
  const size = p.pageSize ?? 50;

  const qs = useMemo(() => {
    const u = new URLSearchParams({ ...(p.query ?? {}), ...Object.fromEntries(Object.entries(filter).filter(([, v]) => v)) });
    if (q) u.set('q', q);
    if (range.from) u.set('from', range.from);
    if (range.to) u.set('to', range.to);
    return u.toString();
  }, [q, filter, p.query, range]);

  const load = useCallback(async (more = false) => {
    try {
      const off = more ? rowsRef.current?.length ?? 0 : 0;
      const r = await api.get<{ items: Row[]; total: number }>(`${base}/r/${p.resource}?${qs}&limit=${size}&offset=${off}`);
      setRows((x) => (more ? [...(x ?? []), ...r.items] : r.items));
      setTotal(r.total ?? r.items.length);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
      setRows([]);
    }
  }, [base, p.resource, qs, size]);
  const rowsRef = useRef(rows);
  rowsRef.current = rows;

  useEffect(() => {
    const h = setTimeout(() => load(), q ? 250 : 0);
    return () => clearTimeout(h);
  }, [load, q, p.reloadKey]);
  // Other parts of the app (voice entry, upload after reconnect) announce saved records with notifyChanged(); reload when it is ours.
  useEffect(() => {
    const h = (e: Event) => { if ((e as CustomEvent<{ resource?: string }>).detail?.resource === p.resource) load(); };
    window.addEventListener(CHANGED_EVENT, h);
    return () => window.removeEventListener(CHANGED_EVENT, h);
  }, [load, p.resource]);

  // Deep links: ?new=1 opens the add form, ?open=<id> opens a record.
  useEffect(() => {
    if (sp.get('new') === '1') { if (p.onAdd) p.onAdd(); else setEditing('new'); sp.delete('new'); setSp(sp, { replace: true }); }
    const open = sp.get('open');
    if (open) {
      api.get<{ item: Row }>(`${base}/r/${p.resource}/${open}`).then((r) => (p.onRowClick ? p.onRowClick(r.item) : setViewing(r.item))).catch(() => {});
      sp.delete('open'); setSp(sp, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sp]);

  const writable = !p.canWrite || can(p.canWrite);
  const deletable = can(p.canDelete ?? ['leader', 'pa']);
  const reload = () => { load(); if (viewing) api.get<{ item: Row }>(`${base}/r/${p.resource}/${viewing.id}`).then((r) => setViewing(r.item)).catch(() => setViewing(null)); };
  const activeFilters = Object.values(filter).filter(Boolean).length + (range.from || range.to ? 1 : 0);

  const textOf = (c: Column, r: Row) => {
    if (c.text) return c.text(r);
    const f = p.fields.find((x) => x.key === c.key);
    const v = r[c.key];
    if (f?.type === 'date') return fmtDate(v);
    if (f?.type === 'datetime') return fmtDateTime(v);
    if (f?.type === 'select') return f.optionLabels?.[String(v)] ?? label(v);
    return v === null || v === undefined ? '' : String(v);
  };

  async function allRows() {
    const r = await api.get<{ items: Row[] }>(`${base}/r/${p.resource}?${qs}&limit=2000`);
    return r.items;
  }
  async function exportCsv() {
    try {
      const items = await allRows();
      const cols = p.fields.filter((f) => f.type !== 'file').map((f) => ({ key: f.key, label: f.label, value: (r: Record<string, unknown>) => f.type === 'select' ? (f.optionLabels?.[String(r[f.key])] ?? r[f.key]) : r[f.key] }));
      const extra = ['ref_no', 'token_no', 'voucher_no'].filter((k) => items[0] && k in items[0]).map((k) => ({ key: k, label: label(k) }));
      downloadText(`${p.title.replace(/[^\wऀ-ॿ]+/g, '-')}-${todayIso()}.csv`, toCsv(items, [...extra, ...cols, { key: 'created_at', label: 'Added on' }]), 'text/csv;charset=utf-8');
    } catch (e) { toast((e as Error).message, 'error'); }
  }
  async function printList() {
    const items = await allRows();
    printContent(
      <div className="sheet" style={{ fontFamily: 'var(--font-sans)', fontSize: '9.5pt', lineHeight: 1.4 }}>
        <ReportHeader office={brand.office} title={p.title} sub={`${items.length} records · ${fmtDate(todayIso())}`} />
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>{['#', ...p.columns.map((c) => c.label)].map((h) => <th key={h} style={{ textAlign: 'left', borderBottom: '1.5px solid #333', padding: '4px 6px' }}>{h}</th>)}</tr></thead>
          <tbody>{items.map((r, i) => (
            <tr key={r.id}><td style={{ borderBottom: '1px solid #ddd', padding: '4px 6px', verticalAlign: 'top' }}>{i + 1}</td>
              {p.columns.map((c) => <td key={c.key} style={{ borderBottom: '1px solid #ddd', padding: '4px 6px', verticalAlign: 'top' }}>{textOf(c, r)}</td>)}</tr>
          ))}</tbody>
        </table>
      </div>,
    );
  }

  const open = (r: Row) => (p.onRowClick ? p.onRowClick(r) : setViewing(r));

  return (
    <div>
      {!p.hideHeader && <PageHeader
        title={p.title}
        subtitle={p.subtitle}
        icon={p.icon}
        actions={
          <>
            {p.extraActions}
            {writable && (
              <button className="btn-primary" onClick={() => (p.onAdd ? p.onAdd() : setEditing('new'))}>
                <Plus size={16} /> {t('Add')} {p.singular.toLowerCase()}
              </button>
            )}
          </>
        }
      />}
      {p.header && rows && p.header(rows, total)}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[12rem] flex-1 sm:max-w-xs">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          <input className="input pl-9" placeholder={t('Search') + '…'} value={q} onChange={(e) => setQ(e.target.value)} />
          {q && <button className="absolute right-2 top-2 text-slate-400 hover:text-slate-600" onClick={() => setQ('')}><X size={16} /></button>}
        </div>
        <div className="hidden flex-wrap gap-2 md:flex">
          {p.filters?.map((f) => (
            <select key={f.key} className="input w-auto" value={filter[f.key] ?? ''} onChange={(e) => setFilter({ ...filter, [f.key]: e.target.value })}>
              <option value="">{f.label}: all</option>
              {f.options.map((o) => <option key={o} value={o}>{f.labels?.[o] ?? label(o)}</option>)}
            </select>
          ))}
          {p.dateFilter && (
            <div className="flex items-center gap-1 text-sm text-slate-500">
              <input type="date" className="input w-auto" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} title="From" />
              <span>–</span>
              <input type="date" className="input w-auto" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} title="To" />
            </div>
          )}
        </div>
        {(p.filters?.length || p.dateFilter) ? (
          <button className="btn-outline md:hidden" onClick={() => setShowFilters((s) => !s)}><SlidersHorizontal size={16} />{activeFilters ? ` ${activeFilters}` : ''}</button>
        ) : null}
        {activeFilters > 0 && <button className="btn-ghost btn-sm" onClick={() => { setFilter({}); setRange({ from: '', to: '' }); }}>Clear filters</button>}
        <div className="ml-auto flex gap-1">
          {p.importable && writable && <button className="btn-ghost btn-sm" onClick={() => setImporting(true)} title="Import from Excel (CSV)"><FileUp size={15} /><span className="hidden sm:inline">Import</span></button>}
          <button className="btn-ghost btn-sm" onClick={exportCsv} title="Download for Excel"><Download size={15} /><span className="hidden sm:inline">Excel</span></button>
          <button className="btn-ghost btn-sm" onClick={printList} title="Print list"><Printer size={15} /><span className="hidden sm:inline">Print</span></button>
        </div>
      </div>
      {showFilters && (
        <div className="card mb-3 grid gap-2 p-3 md:hidden">
          {p.filters?.map((f) => (
            <select key={f.key} className="input" value={filter[f.key] ?? ''} onChange={(e) => setFilter({ ...filter, [f.key]: e.target.value })}>
              <option value="">{f.label}: all</option>
              {f.options.map((o) => <option key={o} value={o}>{f.labels?.[o] ?? label(o)}</option>)}
            </select>
          ))}
          {p.dateFilter && (
            <div className="grid grid-cols-2 gap-2">
              <input type="date" className="input" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} />
              <input type="date" className="input" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} />
            </div>
          )}
        </div>
      )}
      <ErrorNote error={error} />
      {rows === null ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <Empty action={writable && !q && !activeFilters ? <button className="btn-primary" onClick={() => (p.onAdd ? p.onAdd() : setEditing('new'))}><Plus size={16} /> {t('Add')} {p.singular.toLowerCase()}</button> : undefined}>
          {q || activeFilters ? 'Nothing matches your search or filters.' : p.emptyText ?? `No ${p.title.toLowerCase()} yet.`}
        </Empty>
      ) : (
        <>
          <div className="card hidden overflow-x-auto sm:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  {p.columns.map((c) => <th key={c.key} className={`px-3 py-2.5 font-semibold ${c.className ?? ''}`}>{c.label}</th>)}
                  {p.rowActions && <th className="px-3 py-2" />}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.id} className="cursor-pointer hover:bg-brand-50/40" onClick={() => open(r)}>
                    {p.columns.map((c, ci) => (
                      <td key={c.key} className={`px-3 py-2.5 align-top ${c.className ?? ''}`}>
                        {c.render ? c.render(r) : c.chip ? <Chip value={r[c.key]} /> : textOf(c, r)}
                        {ci === 0 && <QueuedMark row={r} /* offline feature */ />}
                      </td>
                    ))}
                    {p.rowActions && <td className="whitespace-nowrap px-3 py-2 text-right" onClick={(e) => e.stopPropagation()}>{p.rowActions(r, load)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card divide-y divide-slate-100 sm:hidden">
            {rows.map((r) => (
              <div key={r.id} className="px-3 py-3" onClick={() => open(r)}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 text-sm">{p.columns[0].render ? p.columns[0].render(r) : <span className="font-medium">{textOf(p.columns[0], r)}</span>}</div>
                  {p.columns.filter((c) => c.chip).slice(0, 2).map((c) => <Chip key={c.key} value={r[c.key]} text={c.text?.(r)} />)}
                </div>
                <QueuedMark row={r} /* offline feature */ />
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-500">
                  {p.columns.slice(1).filter((c) => !c.chip).map((c) => { const v = textOf(c, r); return v ? <span key={c.key}>{v}</span> : null; })}
                </div>
                {p.rowActions && <div className="mt-2 flex gap-2" onClick={(e) => e.stopPropagation()}>{p.rowActions(r, load)}</div>}
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>Showing {rows.length} of {total}</span>
            {rows.length < total && <button className="btn-outline btn-sm" onClick={() => load(true)}>Show more</button>}
          </div>
          {p.below?.(rows)}
        </>
      )}

      {wa && <WhatsAppShare title={wa.title} phone={wa.phone} messages={wa.messages} onClose={() => setWa(null)} />}
      {viewing && (
        <Drawer
          title={String(viewing.name || viewing.title || viewing.subject || viewing.full_name || viewing.description || viewing[p.columns[0].key] || p.singular).slice(0, 120)}
          subtitle={[viewing.ref_no, viewing.token_no ? `Token ${viewing.token_no}` : null, viewing.voucher_no, viewing.created_at ? `Added ${fmtDate(viewing.created_at)}` : null].filter(Boolean).join(' · ')}
          onClose={() => setViewing(null)}
          actions={<>
            {(() => {
              if (p.whatsapp === false) return null;
              const sign = lhFor(brand.profile, brand.office, 'mr').name || brand.office.leader_name || brand.office.name;
              const telKey = p.fields.find((f) => f.type === 'tel' && viewing[f.key])?.key;
              const share = p.whatsapp ? p.whatsapp(viewing, String(sign ?? '')) : telKey ? { phone: String(viewing[telKey]), messages: greetMsgs(String(viewing.name ?? viewing.full_name ?? viewing.citizen_name ?? ''), String(sign ?? '')) } : null;
              return share ? <button className="btn-wa btn-sm" onClick={() => setWa(share)}><WaIcon size={15} /> WhatsApp</button> : null;
            })()}
            {writable && <button className="btn-outline btn-sm" onClick={() => setEditing(viewing)}><Pencil size={14} /> Edit</button>}
            {p.detailActions?.(viewing, reload, () => setViewing(null))}
            {deletable && (
              <button className="btn-danger btn-sm ml-auto" onClick={async () => {
                if (!confirm('Delete this record? This cannot be undone.')) return;
                try { await api.del(`${base}/r/${p.resource}/${viewing.id}`); setViewing(null); load(); toast('Deleted'); } catch (e) { toast((e as Error).message, 'error'); }
              }}><Trash2 size={14} /> Delete</button>
            )}
          </>}
        >
          <div className="divide-y divide-slate-100">
            {p.fields.filter((f) => f.type !== 'file' && !f.hidden).map((f) => <KV key={f.key} k={f.label} v={fmtValue(f, viewing[f.key])} />)}
            {viewing.file_key ? <KV k="File" v={<a className="text-brand-700 hover:underline" href={`/api${base}/files/${encodeURIComponent(String(viewing.file_key))}?inline=1`} target="_blank" rel="noreferrer">{String(viewing.file_name ?? 'Open')}</a>} /> : null}
          </div>
          {p.detail && <div className="mt-5">{p.detail(viewing, reload, () => setViewing(null))}</div>}
          {p.photoSlots?.map((ps) => (
            <div key={ps.tag} className="mt-5">
              <PhotoStrip resource={p.resource} recordId={viewing.id} tag={ps.tag} label={ps.label} max={ps.max} hint={ps.hint} canWrite={writable} />
            </div>
          ))}
          {p.attachments !== false && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <Attachments resource={p.resource} recordId={viewing.id} canWrite={writable} />
            </div>
          )}
        </Drawer>
      )}

      {editing && (
        <RecordForm
          resource={p.resource}
          title={editing === 'new' ? `${t('Add')} ${p.singular.toLowerCase()}` : `Edit ${p.singular.toLowerCase()}`}
          fields={p.fields}
          row={editing === 'new' ? null : editing}
          initial={editing === 'new' ? p.initial?.() : undefined}
          canDelete={deletable}
          onClose={() => setEditing(null)}
          onSaved={(id, deleted) => {
            setEditing(null);
            load();
            if (deleted) setViewing(null);
            else if (viewing) api.get<{ item: Row }>(`${base}/r/${p.resource}/${id}`).then((r) => setViewing(r.item)).catch(() => {});
            toast(deleted ? 'Deleted' : 'Saved');
            p.onChanged?.();
          }}
        />
      )}
      {importing && <ImportCsv resource={p.resource} fields={p.fields} onClose={() => setImporting(false)} onDone={() => { setImporting(false); load(); }} />}
    </div>
  );
}

export function RecordForm({ resource, title, fields, row, canDelete, onClose, onSaved, initial }: {
  resource: string; title: string; fields: Field[]; row: Row | null; canDelete?: boolean;
  onClose: () => void; onSaved: (id: string, deleted?: boolean) => void; initial?: Record<string, unknown>;
}) {
  const { base } = useOffice();
  const { t } = useSession();
  const [data, setData] = useState<Record<string, unknown>>(() => {
    if (row) return { ...row };
    const d: Record<string, unknown> = { ...(initial ?? {}) };
    for (const f of fields) if (f.default && d[f.key] === undefined) d[f.key] = f.default();
    return d;
  });
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (k: string, v: unknown) => setData((d) => ({ ...d, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const payload: Record<string, unknown> = {};
      for (const f of fields) {
        if (f.type === 'file') continue;
        let v = data[f.key];
        if (f.type === 'number' && v !== '' && v !== undefined && v !== null) v = Number(v);
        if (f.type === 'datetime' && v) v = new Date(String(v)).toISOString();
        payload[f.key] = v === '' ? null : v;
      }
      if (file) {
        const up = await uploadFile(base, file);
        payload.file_key = up.file_key;
        payload.file_name = up.file_name;
      }
      if (row) {
        await api.patch(`${base}/r/${resource}/${row.id}`, payload);
        onSaved(row.id);
      } else {
        const r = await api.post<{ id: string }>(`${base}/r/${resource}`, payload);
        onSaved(r.id);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!row || !confirm('Delete this record? This cannot be undone.')) return;
    setBusy(true);
    try {
      await api.del(`${base}/r/${resource}/${row.id}`);
      onSaved(row.id, true);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose} wide={fields.filter((f) => !f.hidden).length > 7}
      footer={
        <div className="flex items-center justify-between gap-2">
          <div>{row && canDelete && <button type="button" className="btn-danger" onClick={remove} disabled={busy}><Trash2 size={15} /> Delete</button>}</div>
          <div className="flex gap-2">
            <button type="button" className="btn-ghost" onClick={onClose}>{t('Cancel')}</button>
            <button className="btn-primary" form="record-form" disabled={busy}>{busy ? 'Saving…' : t('Save')}</button>
          </div>
        </div>
      }>
      <form id="record-form" onSubmit={save}>
        <ErrorNote error={error} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {fields.filter((f) => !f.hidden).map((f) => (
            <div key={f.key} className={f.full || f.type === 'textarea' ? 'sm:col-span-2' : ''}>
              {f.type !== 'checkbox' && <label className="label">{f.label}{f.required && <span className="text-red-500"> *</span>}</label>}
              <FieldInput f={f} value={data[f.key]} onChange={(v) => set(f.key, v)} onFile={setFile} current={row?.file_name as string | undefined} />
              {f.hint && <p className="mt-1 text-xs text-slate-500">{f.hint}</p>}
            </div>
          ))}
        </div>
      </form>
    </Modal>
  );
}

function toLocalInput(v: unknown) {
  if (!v) return '';
  const d = new Date(String(v));
  if (isNaN(d.getTime())) return '';
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export function FieldInput({ f, value, onChange, onFile, current }: { f: Field; value: unknown; onChange: (v: unknown) => void; onFile?: (f: File | null) => void; current?: string }) {
  const v = value === null || value === undefined ? '' : value;
  const listId = f.suggest?.length ? `sug-${f.key}` : undefined;
  switch (f.type) {
    case 'textarea':
      return <textarea className="input min-h-24" value={String(v)} placeholder={f.placeholder} required={f.required} onChange={(e) => onChange(e.target.value)} />;
    case 'select':
      return (
        <select className="input" value={String(v)} required={f.required} onChange={(e) => onChange(e.target.value)}>
          {!f.required && <option value="">—</option>}
          {f.options?.map((o) => <option key={o} value={o}>{f.optionLabels?.[o] ?? label(o)}</option>)}
        </select>
      );
    case 'checkbox':
      return (
        <label className="flex items-center gap-2 pt-5 text-sm">
          <input type="checkbox" checked={!!Number(v) || v === true} onChange={(e) => onChange(e.target.checked ? 1 : 0)} />
          {f.label}
        </label>
      );
    case 'datetime':
      return <input type="datetime-local" className="input" value={toLocalInput(v)} required={f.required} onChange={(e) => onChange(e.target.value)} />;
    case 'file':
      return (
        <div>
          <input type="file" className="input" onChange={(e) => onFile?.(e.target.files?.[0] ?? null)} />
          {current && <p className="mt-1 text-xs text-slate-500">Current: {current}</p>}
        </div>
      );
    default:
      return (
        <>
          <input
            type={f.type ?? 'text'}
            className="input"
            value={String(v)}
            placeholder={f.placeholder}
            required={f.required}
            list={listId}
            inputMode={f.type === 'tel' ? 'tel' : f.type === 'number' ? 'decimal' : undefined}
            step={f.type === 'number' ? 'any' : undefined}
            min={f.type === 'number' ? 0 : undefined}
            onChange={(e) => onChange(e.target.value)}
          />
          {listId && <datalist id={listId}>{f.suggest!.map((s) => <option key={s} value={s} />)}</datalist>}
        </>
      );
  }
}

/** Import rows from an Excel sheet saved as CSV. Columns are matched by heading. */
function ImportCsv({ resource, fields, onClose, onDone }: { resource: string; fields: Field[]; onClose: () => void; onDone: () => void }) {
  const { base } = useOffice();
  const [rows, setRows] = useState<string[][] | null>(null);
  const [map, setMap] = useState<Record<number, string>>({});
  const [progress, setProgress] = useState<{ done: number; failed: number } | null>(null);
  const usable = fields.filter((f) => !['file', 'checkbox'].includes(f.type ?? ''));

  async function onFile(f: File | undefined) {
    if (!f) return;
    const data = parseCsv(await f.text());
    setRows(data);
    const m: Record<number, string> = {};
    data[0]?.forEach((h, i) => {
      const n = h.trim().toLowerCase();
      const hit = usable.find((x) => x.key === n || x.label.toLowerCase() === n || x.label.toLowerCase().startsWith(n) || (n.includes('mobile') && x.type === 'tel') || (n.includes('phone') && x.type === 'tel'));
      if (hit) m[i] = hit.key;
    });
    setMap(m);
  }
  async function run() {
    if (!rows) return;
    let done = 0, failed = 0;
    setProgress({ done, failed });
    for (const r of rows.slice(1)) {
      const body: Record<string, unknown> = {};
      Object.entries(map).forEach(([i, k]) => { if (k && r[Number(i)]?.trim()) body[k] = r[Number(i)].trim(); });
      for (const f of fields) if (body[f.key] === undefined && f.default) body[f.key] = f.default();
      try { await api.post(`${base}/r/${resource}`, body); done++; } catch { failed++; }
      setProgress({ done, failed });
    }
    toast(`Imported ${done}${failed ? `, ${failed} skipped` : ''}`);
    onDone();
  }
  return (
    <Modal title="Import from Excel" onClose={onClose} wide>
      {!rows ? (
        <div className="space-y-3 text-sm">
          <p>In Excel, choose <b>File › Save As › CSV UTF-8</b>, then pick the file here. The first row must have column headings like: {usable.slice(0, 5).map((f) => f.label).join(', ')}.</p>
          <input type="file" accept=".csv,text/csv" className="input" onChange={(e) => onFile(e.target.files?.[0])} />
          <button className="btn-ghost btn-sm" onClick={() => downloadText(`${resource}-template.csv`, toCsv([], usable.map((f) => ({ key: f.key, label: f.label }))), 'text/csv;charset=utf-8')}><Download size={14} /> Download empty sheet with headings</button>
        </div>
      ) : (
        <div className="space-y-3 text-sm">
          <p><b>{rows.length - 1}</b> rows found. Check which column goes where:</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {rows[0].map((h, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-32 truncate text-slate-600" title={h}>{h || `Column ${i + 1}`}</span>
                <select className="input" value={map[i] ?? ''} onChange={(e) => setMap({ ...map, [i]: e.target.value })}>
                  <option value="">— skip —</option>
                  {usable.map((f) => <option key={f.key} value={f.key}>{f.label}</option>)}
                </select>
              </div>
            ))}
          </div>
          {progress && <p className="text-slate-600">Imported {progress.done} of {rows.length - 1}{progress.failed ? `, ${progress.failed} skipped` : ''}…</p>}
          <div className="flex justify-end gap-2">
            <button className="btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn-primary" disabled={!!progress || !Object.values(map).some(Boolean)} onClick={run}>Import {rows.length - 1} rows</button>
          </div>
        </div>
      )}
    </Modal>
  );
}
