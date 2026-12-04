import { useParams, Navigate } from 'react-router-dom';
import { RecordPage, type Column, type Field } from '../components/RecordPage';
import { Chip, Stat } from '../components/ui';
import { fmtDate, fmtDateTime, inr, today, type Row, type Role } from '../lib/api';
import { useOffice } from '../lib/session';
import { MODULES, type ModuleDef } from '../../shared/modules';

export function ModuleRoute() {
  const { moduleId } = useParams();
  const m = MODULES.find((x) => x.id === moduleId);
  const { can } = useOffice();
  if (!m) return <Navigate to=".." replace />;
  if (m.read !== 'all' && !can(m.read)) return <div className="card p-8 text-center text-sm text-slate-500">Your role does not have access to {m.title}.</div>;
  return <ModulePage key={m.id} m={m} />;
}

function cell(r: Row, c: ModuleDef['columns'][number], base: string) {
  const v = r[c.key];
  let main: React.ReactNode;
  switch (c.kind) {
    case 'chip': main = <Chip value={v} />; break;
    case 'date': main = fmtDate(v); break;
    case 'datetime': main = fmtDateTime(v); break;
    case 'money': main = v === null || v === undefined || v === '' ? '' : inr(v); break;
    case 'phone': main = v ? <a className="text-brand-700 hover:underline" href={`tel:${v}`} onClick={(e) => e.stopPropagation()}>{String(v)}</a> : null; break;
    case 'file': main = r.file_key ? <a className="text-brand-700 hover:underline" href={`/api${base}/files/${encodeURIComponent(String(r.file_key))}`} onClick={(e) => e.stopPropagation()}>Download</a> : null; break;
    case 'link': main = v && /^https?:\/\//.test(String(v)) ? <a className="text-brand-700 hover:underline" href={String(v)} target="_blank" rel="noreferrer noopener" onClick={(e) => e.stopPropagation()}>Open</a> : null; break;
    default: main = String(v ?? '');
  }
  const sub = c.sub?.map((k) => r[k]).filter((x) => x !== null && x !== undefined && x !== '').map(String).join(' · ');
  if (!sub) return main;
  return <div><div className="font-medium">{main}</div><div className="text-xs text-slate-500">{sub}</div></div>;
}

export function ModulePage({ m }: { m: ModuleDef }) {
  const { base } = useOffice();
  const fields: Field[] = m.fields.map((f) => ({
    key: f.key, label: f.label, type: f.type, options: f.options, required: f.required, placeholder: f.placeholder, full: f.full,
    default: f.defaultToday ? today : f.defaultValue !== undefined ? () => f.defaultValue : undefined,
  }));
  const columns: Column[] = m.columns.map((c) => ({
    key: c.key, label: c.label, className: c.kind === 'money' ? 'text-right whitespace-nowrap' : undefined,
    render: (r: Row) => cell(r, c, base),
  }));
  const filters = (m.filters ?? []).map((k) => {
    const f = m.fields.find((x) => x.key === k);
    return f?.options ? { key: k, label: f.label, options: f.options } : null;
  }).filter(Boolean) as { key: string; label: string; options: string[] }[];

  return (
    <RecordPage
      resource={m.id} title={m.title} singular={m.singular} subtitle={m.subtitle}
      canWrite={m.write === 'all' ? undefined : (m.write as Role[])}
      canDelete={m.remove}
      fields={fields}
      columns={columns}
      filters={filters}
      header={m.totals ? (rows) => (
        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {m.totals!.map((t) => {
            const rs = rows.filter((r) => Object.entries(t.filter ?? {}).every(([k, v]) => r[k] === v));
            const val = t.field === '__count' ? rs.length : rs.reduce((a, r) => a + Number(r[t.field] || 0), 0);
            const money = m.fields.find((f) => f.key === t.field)?.label.includes('₹');
            return <Stat key={t.label} label={t.label} value={money ? inr(val) : val.toLocaleString('en-IN')} />;
          })}
        </div>
      ) : undefined}
    />
  );
}
