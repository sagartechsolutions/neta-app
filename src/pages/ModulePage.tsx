import { useParams, Navigate } from 'react-router-dom';
import { RecordPage, type Column, type Field, type PhotoSlot } from '../components/RecordPage';
import { Chip, Stat } from '../components/ui';
import { inr, today, type Row, type Role } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { MODULES, type ModuleDef } from '../../shared/modules';
import { T, type Lang } from '../../shared/library/types';
import { uiL } from '../lib/uploads';
import { modChoice, modText } from './moduleWords';
import { dateL, dateTimeL } from './screenWords';

// Small named photo places on some module records (the server allows 3 for each).
const PHOTO_SLOTS: Record<string, { tag: string; t: ReturnType<typeof T>; hint: ReturnType<typeof T> }> = {
  camps: { tag: 'camp', t: T('Camp photos', 'शिबिराचे फोटो', 'शिविर के फोटो'), hint: T('Up to 3 photos of the camp and the people who came.', 'शिबिराचे व आलेल्या लोकांचे जास्तीत जास्त 3 फोटो.', 'शिविर और आए लोगों के अधिकतम 3 फोटो.') },
  relief: { tag: 'relief', t: T('Photos of the help given', 'मदत वाटपाचे फोटो', 'सहायता वितरण के फोटो'), hint: T('Up to 3 photos, as proof that the help reached.', 'मदत पोहोचल्याचा पुरावा म्हणून जास्तीत जास्त 3 फोटो.', 'सहायता पहुँचने के सबूत के तौर पर अधिकतम 3 फोटो.') },
  hoardings: { tag: 'hoarding', t: T('Hoarding photos', 'होर्डिंगचे फोटो', 'होर्डिंग के फोटो'), hint: T('Up to 3 photos of the hoarding where it stands.', 'होर्डिंग जिथे लावले आहे तिथले जास्तीत जास्त 3 फोटो.', 'होर्डिंग जहाँ लगा है वहाँ के अधिकतम 3 फोटो.') },
};

export function ModuleRoute() {
  const { moduleId } = useParams();
  const m = MODULES.find((x) => x.id === moduleId);
  const { can } = useOffice();
  const { t, lang } = useSession();
  if (!m) return <Navigate to=".." replace />;
  const L = uiL(lang);
  const title = L !== 'en' && t(m.title) === m.title ? modText(m.title, L) : t(m.title);
  if (m.read !== 'all' && !can(m.read)) return <div className="card p-8 text-center text-sm text-slate-500">{T(`Your role does not have access to ${title}.`, `तुमच्या भूमिकेला ${title} पाहता येत नाही.`, `आपकी भूमिका को ${title} देखने की अनुमति नहीं है.`)[L]}</div>;
  return <ModulePage key={m.id} m={m} />;
}

function cell(r: Row, c: ModuleDef['columns'][number], base: string, L: Lang) {
  const v = r[c.key];
  let main: React.ReactNode;
  switch (c.kind) {
    case 'chip': main = <Chip value={v} text={modChoice(v, L)} />; break;
    case 'date': main = dateL(v, L); break;
    case 'datetime': main = dateTimeL(v, L); break;
    case 'money': main = v === null || v === undefined || v === '' ? '' : inr(v); break;
    case 'phone': main = v ? <a className="text-brand-700 hover:underline" href={`tel:${v}`} onClick={(e) => e.stopPropagation()}>{String(v)}</a> : null; break;
    case 'file': main = r.file_key ? <a className="text-brand-700 hover:underline" href={`/api${base}/files/${encodeURIComponent(String(r.file_key))}`} onClick={(e) => e.stopPropagation()}>{T('Open file', 'फाईल उघडा', 'फ़ाइल खोलें')[L]}</a> : null; break;
    case 'link': main = v && /^https?:\/\//.test(String(v)) ? <a className="text-brand-700 hover:underline" href={String(v)} target="_blank" rel="noreferrer noopener" onClick={(e) => e.stopPropagation()}>{T('Open', 'उघडा', 'खोलें')[L]}</a> : null; break;
    default: main = String(v ?? '');
  }
  const sub = c.sub?.map((k) => r[k]).filter((x) => x !== null && x !== undefined && x !== '').map(String).join(' · ');
  if (!sub) return main;
  return <div><div className="font-medium">{main}</div><div className="text-xs text-slate-500">{sub}</div></div>;
}

export function ModulePage({ m }: { m: ModuleDef }) {
  const { base } = useOffice();
  const { t, lang } = useSession();
  const L = uiL(lang);
  const choices = (opts?: string[]) => (opts ? Object.fromEntries(opts.map((o) => [o, modChoice(o, L)])) : undefined);
  const fields: Field[] = m.fields.map((f) => ({
    key: f.key, label: modText(f.label, L), type: f.type, options: f.options, optionLabels: choices(f.options), required: f.required, placeholder: modText(f.placeholder, L) || undefined, full: f.full,
    default: f.defaultToday ? today : f.defaultValue !== undefined ? () => f.defaultValue : undefined,
  }));
  const columns: Column[] = m.columns.map((c) => ({
    key: c.key, label: modText(c.label, L), className: c.kind === 'money' ? 'text-right whitespace-nowrap' : undefined,
    render: (r: Row) => cell(r, c, base, L),
    ...(c.kind === 'chip' ? { chip: true, text: (r: Row) => modChoice(r[c.key], L) } : {}),
  }));
  const filters = (m.filters ?? []).map((k) => {
    const f = m.fields.find((x) => x.key === k);
    return f?.options ? { key: k, label: modText(f.label, L), options: f.options, labels: choices(f.options) } : null;
  }).filter(Boolean) as { key: string; label: string; options: string[]; labels?: Record<string, string> }[];
  const slot = PHOTO_SLOTS[m.id];
  const photoSlots: PhotoSlot[] | undefined = slot ? [{ tag: slot.tag, label: slot.t[L], max: 3, hint: slot.hint[L] }] : undefined;
  const title = L !== 'en' && t(m.title) === m.title ? modText(m.title, L) : t(m.title);

  return (
    <RecordPage
      resource={m.id} title={title} singular={modText(m.singular, L)} subtitle={modText(m.subtitle, L)}
      emptyText={L === 'en' ? undefined : T('', 'इथे अजून काही नोंदलेले नाही.', 'यहाँ अभी कुछ दर्ज नहीं है.')[L]}
      photoSlots={photoSlots}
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
            return <Stat key={t.label} label={modText(t.label, L)} value={money ? inr(val) : val.toLocaleString('en-IN')} />;
          })}
        </div>
      ) : undefined}
    />
  );
}
