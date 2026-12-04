import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, label, type Row, type Role } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { Chip, Empty, ErrorNote, Modal, PageHeader, Spinner } from './ui';

export type Field = {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'number' | 'date' | 'datetime' | 'select' | 'checkbox' | 'tel' | 'email' | 'file' | 'url';
  options?: string[];
  required?: boolean;
  placeholder?: string;
  full?: boolean;
  default?: () => unknown;
};

export type Column = {
  key: string;
  label: string;
  render?: (row: Row) => ReactNode;
  chip?: boolean;
  className?: string;
};

export type RecordPageProps = {
  resource: string;
  title: string;
  subtitle?: string;
  singular: string;
  fields: Field[];
  columns: Column[];
  filters?: { key: string; label: string; options: string[]; labels?: Record<string, string> }[];
  canWrite?: Role[];
  canDelete?: Role[];
  extraActions?: ReactNode;
  rowActions?: (row: Row, reload: () => void) => ReactNode;
  onRowClick?: (row: Row) => void;
  header?: (rows: Row[]) => ReactNode;
  query?: Record<string, string>;
  emptyText?: string;
};

export function RecordPage(p: RecordPageProps) {
  const { base, can } = useOffice();
  const { t } = useSession();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const qs = useMemo(() => {
    const u = new URLSearchParams({ ...(p.query ?? {}), ...filter });
    if (q) u.set('q', q);
    return u.toString();
  }, [q, filter, p.query]);

  const load = useCallback(async () => {
    try {
      const r = await api.get<{ items: Row[] }>(`${base}/r/${p.resource}?${qs}`);
      setRows(r.items);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
      setRows([]);
    }
  }, [base, p.resource, qs]);

  useEffect(() => {
    const h = setTimeout(load, q ? 250 : 0);
    return () => clearTimeout(h);
  }, [load, q]);

  const writable = !p.canWrite || can(p.canWrite);
  const deletable = can(p.canDelete ?? ['leader', 'pa']);

  return (
    <div>
      <PageHeader
        title={p.title}
        subtitle={p.subtitle}
        actions={
          <>
            {p.extraActions}
            {writable && (
              <button className="btn-primary" onClick={() => setEditing('new')}>
                + {t('Add')} {p.singular.toLowerCase()}
              </button>
            )}
          </>
        }
      />
      {p.header && rows && p.header(rows)}
      <div className="mb-3 flex flex-wrap gap-2">
        <input className="input max-w-xs" placeholder={t('Search') + '…'} value={q} onChange={(e) => setQ(e.target.value)} />
        {p.filters?.map((f) => (
          <select key={f.key} className="input w-auto" value={filter[f.key] ?? ''} onChange={(e) => setFilter({ ...filter, [f.key]: e.target.value })}>
            <option value="">{f.label}: all</option>
            {f.options.map((o) => (
              <option key={o} value={o}>{f.labels?.[o] ?? label(o)}</option>
            ))}
          </select>
        ))}
      </div>
      <ErrorNote error={error} />
      {rows === null ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <Empty>{p.emptyText ?? `No ${p.title.toLowerCase()} yet.`}</Empty>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                {p.columns.map((c) => (
                  <th key={c.key} className={`px-3 py-2 font-medium ${c.className ?? ''}`}>{c.label}</th>
                ))}
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr
                  key={r.id}
                  className={`hover:bg-slate-50 ${p.onRowClick ? 'cursor-pointer' : ''}`}
                  onClick={() => (p.onRowClick ? p.onRowClick(r) : writable && setEditing(r))}
                >
                  {p.columns.map((c) => (
                    <td key={c.key} className={`px-3 py-2.5 align-top ${c.className ?? ''}`}>
                      {c.render ? c.render(r) : c.chip ? <Chip value={r[c.key]} /> : String(r[c.key] ?? '')}
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-3 py-2 text-right" onClick={(e) => e.stopPropagation()}>
                    {p.rowActions?.(r, load)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && (
        <RecordForm
          resource={p.resource}
          title={editing === 'new' ? `${t('Add')} ${p.singular.toLowerCase()}` : `Edit ${p.singular.toLowerCase()}`}
          fields={p.fields}
          row={editing === 'new' ? null : editing}
          canDelete={deletable}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); load(); }}
        />
      )}
    </div>
  );
}

export function RecordForm({ resource, title, fields, row, canDelete, onClose, onSaved, initial }: {
  resource: string; title: string; fields: Field[]; row: Row | null; canDelete?: boolean;
  onClose: () => void; onSaved: (id: string) => void; initial?: Record<string, unknown>;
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
        const fd = new FormData();
        fd.append('file', file);
        const up = await api.post<{ file_key: string; file_name: string }>(`${base}/files`, fd);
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
      onSaved(row.id);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose} wide={fields.length > 8}>
      <form onSubmit={save}>
        <ErrorNote error={error} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.key} className={f.full || f.type === 'textarea' ? 'sm:col-span-2' : ''}>
              {f.type !== 'checkbox' && <label className="label">{f.label}{f.required && ' *'}</label>}
              <FieldInput f={f} value={data[f.key]} onChange={(v) => set(f.key, v)} onFile={setFile} current={row?.file_name as string | undefined} />
            </div>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between gap-2">
          <div>{row && canDelete && <button type="button" className="btn-danger" onClick={remove} disabled={busy}>Delete</button>}</div>
          <div className="flex gap-2">
            <button type="button" className="btn-ghost" onClick={onClose}>{t('Cancel')}</button>
            <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : t('Save')}</button>
          </div>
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

function FieldInput({ f, value, onChange, onFile, current }: { f: Field; value: unknown; onChange: (v: unknown) => void; onFile: (f: File | null) => void; current?: string }) {
  const v = value === null || value === undefined ? '' : value;
  switch (f.type) {
    case 'textarea':
      return <textarea className="input min-h-24" value={String(v)} placeholder={f.placeholder} required={f.required} onChange={(e) => onChange(e.target.value)} />;
    case 'select':
      return (
        <select className="input" value={String(v)} required={f.required} onChange={(e) => onChange(e.target.value)}>
          {!f.required && <option value="">—</option>}
          {f.options?.map((o) => <option key={o} value={o}>{label(o)}</option>)}
        </select>
      );
    case 'checkbox':
      return (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!Number(v) || v === true} onChange={(e) => onChange(e.target.checked ? 1 : 0)} />
          {f.label}
        </label>
      );
    case 'datetime':
      return <input type="datetime-local" className="input" value={toLocalInput(v)} required={f.required} onChange={(e) => onChange(e.target.value)} />;
    case 'file':
      return (
        <div>
          <input type="file" className="input" onChange={(e) => onFile(e.target.files?.[0] ?? null)} />
          {current && <p className="mt-1 text-xs text-slate-500">Current: {current}</p>}
        </div>
      );
    default:
      return (
        <input
          type={f.type ?? 'text'}
          className="input"
          value={String(v)}
          placeholder={f.placeholder}
          required={f.required}
          step={f.type === 'number' ? 'any' : undefined}
          min={f.type === 'number' ? 0 : undefined}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
}
