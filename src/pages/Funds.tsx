import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpenCheck, ExternalLink, HardHat, IndianRupee, Pencil, Plus, Printer, Search, Send, Wallet } from 'lucide-react';
import { RecordForm, type Field } from '../components/RecordPage';
import { Empty, ErrorNote, Note, PageHeader, Segmented, Spinner, Stat, printContent, toast } from '../components/ui';
import { api, inr, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { todayIso, waLink, type Lang } from '../lib/format';
import { Letterhead } from '../letters/Sheet';
import { DOCS, SCHEMES, SCHEME_CATS, schemeText, type SchemeCat } from '../lib/schemes';
import { FUND_TYPE, FUND_TYPES, fyList, fyOf } from '../projects/stages';
import { clearFundCache, uiLang } from '../projects/common';

type Use = { n: number; est: number; sanc: number; rel: number; spent: number; done: number };
type Summary = { funds: (Row & { use: Use })[]; unlinked: { k: string; n: number; est: number; sanc: number; rel: number; spent: number }[] };

export function FundsPage() {
  const { base, can } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const nav = useNavigate();
  const [fy, setFy] = useState(fyOf(todayIso()));
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Row | Record<string, unknown> | null>(null);
  const load = useCallback(() => {
    api.get<Summary>(`${base}/funds/summary${fy ? `?fy=${fy}` : ''}`).then(setData).catch((e) => setError((e as Error).message));
  }, [base, fy]);
  useEffect(() => { load(); }, [load]);
  const writable = can(['leader', 'pa', 'staff']);
  const fields: Field[] = [
    { key: 'name', label: 'Fund head', required: true, full: true, suggest: FUND_TYPES.map((f) => FUND_TYPE[f][L]), placeholder: 'e.g. MLA local development fund' },
    { key: 'source_type', label: 'Type', type: 'select', options: FUND_TYPES, optionLabels: Object.fromEntries(FUND_TYPES.map((f) => [f, FUND_TYPE[f][L]])), default: () => 'mla_lad' },
    { key: 'financial_year', label: 'Financial year', type: 'select', options: fyList(todayIso()), default: () => fy || fyOf(todayIso()) },
    { key: 'allocation', label: 'Allocation for the year (₹)', type: 'number' },
    { key: 'authority', label: 'Sanctioning / implementing office', placeholder: 'e.g. District Planning Office' },
    { key: 'notes', label: 'Notes', type: 'textarea' },
  ];
  const t = useMemo(() => (data?.funds ?? []).reduce((a, f) => ({ alloc: a.alloc + Number(f.allocation || 0), est: a.est + f.use.est, sanc: a.sanc + f.use.sanc, spent: a.spent + f.use.spent }), { alloc: 0, est: 0, sanc: 0, spent: 0 }), [data]);

  function printReport() {
    const cell = { padding: '4px 6px', borderBottom: '1px solid #ccc' };
    printContent(
      <div className="sheet" style={{ fontFamily: 'var(--font-sans)', fontSize: '10pt' }}>
        <ReportHead title={`Fund use ${fy || '(all years)'}`} />
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>{['Fund head', 'Allocation', 'Works', 'Recommended (est.)', 'Sanctioned', 'Spent', 'Balance'].map((h) => <th key={h} style={{ ...cell, borderBottom: '1.5px solid #333', textAlign: 'left' }}>{h}</th>)}</tr></thead>
          <tbody>{(data?.funds ?? []).map((f) => (
            <tr key={f.id}><td style={cell}>{String(f.name)} {f.financial_year ? `(${f.financial_year})` : ''}</td><td style={cell}>{inr(f.allocation)}</td><td style={cell}>{f.use.n}</td><td style={cell}>{inr(f.use.est)}</td><td style={cell}>{inr(f.use.sanc)}</td><td style={cell}>{inr(f.use.spent)}</td><td style={cell}>{inr(Number(f.allocation || 0) - f.use.sanc)}</td></tr>
          ))}</tbody>
        </table>
      </div>,
    );
  }

  return (
    <div>
      <PageHeader icon={<Wallet size={22} />} title="Funds"
        subtitle="Your development fund heads for each year: how much is allotted, recommended, sanctioned and spent on works. A record for the office; no money moves here."
        actions={<>
          <button className="btn-outline" onClick={printReport} disabled={!data?.funds.length}><Printer size={16} /> Print</button>
          {writable && <button className="btn-primary" onClick={() => setEditing({})}><Plus size={16} /> Add fund head</button>}
        </>} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select className="input w-auto" value={fy} onChange={(e) => setFy(e.target.value)}>
          <option value="">All years</option>
          {fyList(todayIso()).map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
      <ErrorNote error={error} />
      {!data ? <Spinner /> : (<>
        <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat icon={<Wallet size={18} />} label="Allocation" value={inr(t.alloc)} />
          <Stat icon={<HardHat size={18} />} tone="sky" label="Recommended (estimates)" value={inr(t.est)} hint={t.alloc ? `${Math.round((t.est / t.alloc) * 100)}% of allocation` : undefined} />
          <Stat icon={<IndianRupee size={18} />} tone="violet" label="Sanctioned" value={inr(t.sanc)} />
          <Stat icon={<IndianRupee size={18} />} tone={t.alloc - t.sanc < 0 ? 'red' : 'green'} label="Still to sanction" value={inr(t.alloc - t.sanc)} hint={`Spent so far ${inr(t.spent)}`} />
        </div>
        {data.funds.length === 0 ? (
          <Empty icon={<Wallet size={22} />} action={writable ? <button className="btn-primary" onClick={() => setEditing({})}><Plus size={16} /> Add fund head</button> : undefined}>
            No fund heads for {fy || 'any year'} yet. Add your MLA / MP fund, DPDC share or Finance Commission grant with this year's allocation, then pick it on each project.
          </Empty>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {data.funds.map((f) => {
              const alloc = Number(f.allocation || 0);
              const pct = (n: number) => (alloc ? Math.min(100, Math.round((n / alloc) * 100)) : 0);
              return (
                <div key={f.id} className="card p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900">{String(f.name)}</div>
                      <div className="text-xs text-slate-500">{[f.financial_year, FUND_TYPE[String(f.source_type)]?.[L], f.authority].filter(Boolean).join(' · ')}</div>
                    </div>
                    {writable && <button className="btn-ghost btn-sm px-2" onClick={() => setEditing(f)} aria-label="Edit"><Pencil size={14} /></button>}
                  </div>
                  <div className="mt-3 text-2xl font-semibold tracking-tight">{inr(alloc)}</div>
                  <div className="relative mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="absolute inset-y-0 left-0 bg-sky-200" style={{ width: `${pct(f.use.est)}%` }} />
                    <div className="absolute inset-y-0 left-0 bg-violet-500" style={{ width: `${pct(f.use.sanc)}%` }} />
                    <div className="absolute inset-y-0 left-0 bg-emerald-500" style={{ width: `${pct(f.use.spent)}%` }} />
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-0.5 text-xs text-slate-600 sm:grid-cols-4">
                    <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-sky-300" />Recommended {inr(f.use.est)}</span>
                    <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-violet-500" />Sanctioned {inr(f.use.sanc)}</span>
                    <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-emerald-500" />Spent {inr(f.use.spent)}</span>
                    <span className={alloc - f.use.sanc < 0 ? 'font-medium text-red-600' : 'font-medium text-slate-800'}>Left {inr(alloc - f.use.sanc)}</span>
                  </div>
                  <button className="btn-ghost btn-sm mt-2 -ml-2" onClick={() => nav(`${base}/projects?tab=all&fund=${f.id}`)}><HardHat size={14} /> {f.use.n} work{f.use.n === 1 ? '' : 's'}{f.use.done ? `, ${f.use.done} completed` : ''}</button>
                </div>
              );
            })}
          </div>
        )}
        {data.unlinked.length > 0 && (
          <div className="card mt-4 p-4">
            <h3 className="mb-1 text-sm font-semibold">Works with a fund name but no fund head</h3>
            <p className="mb-2 text-xs text-slate-500">These projects name a fund in text. Create the fund head and pick it on the project to see them above.</p>
            <ul className="divide-y divide-slate-100 text-sm">
              {data.unlinked.map((u) => (
                <li key={u.k} className="flex flex-wrap items-center gap-3 py-2">
                  <span className="min-w-0 flex-1 font-medium">{u.k}</span>
                  <span className="text-xs text-slate-500">{u.n} works · est. {inr(u.est)} · sanctioned {inr(u.sanc)}</span>
                  {writable && <button className="btn-outline btn-sm" onClick={() => setEditing({ name: u.k })}><Plus size={14} /> Make fund head</button>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </>)}
      {editing && (
        <RecordForm resource="funds" title={'id' in editing ? 'Edit fund head' : 'Add fund head'} fields={fields} row={'id' in editing ? (editing as Row) : null}
          initial={'id' in editing ? undefined : editing} canDelete={can(['leader', 'pa'])}
          onClose={() => setEditing(null)} onSaved={(_, deleted) => { setEditing(null); clearFundCache(); load(); toast(deleted ? 'Deleted' : 'Saved'); }} />
      )}
    </div>
  );
}

function ReportHead({ title }: { title: string }) {
  const brand = useBrand();
  return (<>
    <Letterhead profile={brand.profile} office={brand.office} lang="en" img={brand.img} compact />
    <div style={{ fontWeight: 700, fontSize: '12pt', margin: '6px 0 8px' }}>{title}</div>
  </>);
}

export function SchemeGuidePage() {
  const { base, office } = useOffice();
  const { lang } = useSession();
  const brand = useBrand();
  const nav = useNavigate();
  const [L, setL] = useState<Lang>(uiLang(lang) === 'en' ? (brand.profile.default_lang || 'mr') : uiLang(lang));
  const mh = /maharashtra/i.test(String(office.state ?? '')) || !office.state;
  const [scope, setScope] = useState<'all' | 'central' | 'maharashtra'>(mh ? 'all' : 'central');
  const [cat, setCat] = useState<SchemeCat | ''>('');
  const [q, setQ] = useState('');
  const list = SCHEMES.filter((s) => (scope === 'all' || s.scope === scope) && (!cat || s.cat === cat) && (!q || `${s.name.en} ${s.name.mr} ${s.name.hi} ${s.who[L]}`.toLowerCase().includes(q.toLowerCase())));

  function print(s: (typeof SCHEMES)[number]) {
    printContent(
      <div className="sheet" style={{ fontFamily: 'var(--font-sans)', fontSize: '11pt', lineHeight: 1.5 }}>
        <Letterhead profile={brand.profile} office={brand.office} lang={L} img={brand.img} compact />
        <div style={{ fontWeight: 700, fontSize: '14pt', margin: '8px 0 4px' }}>{s.name[L]}</div>
        <p style={{ margin: '0 0 10px' }}>{s.who[L]}</p>
        <div style={{ fontWeight: 700 }}>{L === 'mr' ? 'लागणारी कागदपत्रे' : L === 'hi' ? 'आवश्यक दस्तावेज़' : 'Documents usually needed'}</div>
        <ol style={{ margin: '4px 0 10px 18px' }}>{s.docs.map((d) => <li key={d} style={{ padding: '2px 0' }}>☐ {DOCS[d]?.[L] ?? d}</li>)}</ol>
        <p><b>{L === 'mr' ? 'अर्ज कुठे करावा' : L === 'hi' ? 'आवेदन कहाँ करें' : 'Where to apply'}:</b> {s.where[L]}</p>
        {s.url && <p><b>{L === 'en' ? 'Official site' : L === 'hi' ? 'आधिकारिक वेबसाइट' : 'अधिकृत संकेतस्थळ'}:</b> {s.url}</p>}
        <p style={{ fontSize: '9pt', color: '#666', marginTop: 14 }}>{L === 'mr' ? 'नियम व कागदपत्रे बदलू शकतात. अर्ज करण्यापूर्वी संबंधित कार्यालयात खात्री करा.' : L === 'hi' ? 'नियम व दस्तावेज़ बदल सकते हैं. आवेदन से पहले संबंधित कार्यालय से पुष्टि करें.' : 'Rules and documents can change. Confirm with the office before applying.'}</p>
      </div>,
    );
  }

  return (
    <div>
      <PageHeader icon={<BookOpenCheck size={22} />} title="Scheme guide"
        subtitle="Common government schemes: who they are for, the documents people should bring, and where to apply. Send the checklist to a citizen on WhatsApp or print it."
        actions={<button className="btn-primary" onClick={() => nav(`${base}/m/schemes?new=1`)}><Plus size={16} /> Track an application</button>} />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          <input className="input pl-9" placeholder="Search schemes…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {mh && <Segmented size="sm" value={scope} onChange={setScope} items={[{ k: 'all', l: 'All' }, { k: 'central', l: 'Central' }, { k: 'maharashtra', l: 'Maharashtra' }]} />}
        <Segmented size="sm" value={L} onChange={setL} items={[{ k: 'mr', l: 'मराठी' }, { k: 'hi', l: 'हिंदी' }, { k: 'en', l: 'EN' }]} />
      </div>
      <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto">
        <button className={`chip cursor-pointer ${!cat ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`} onClick={() => setCat('')}>All</button>
        {SCHEME_CATS.map((c) => <button key={c.k} className={`chip shrink-0 cursor-pointer ${cat === c.k ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`} onClick={() => setCat(cat === c.k ? '' : c.k)}>{c.t[L]}</button>)}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {list.map((s) => (
          <div key={s.id} className="card flex flex-col p-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold leading-snug text-slate-900">{s.name[L]}</h3>
              <span className={`chip shrink-0 ${s.scope === 'central' ? 'bg-sky-50 text-sky-700' : 'bg-orange-50 text-orange-700'}`}>{s.scope === 'central' ? (L === 'en' ? 'Central' : 'केंद्र') : (L === 'en' ? 'Maharashtra' : 'महाराष्ट्र')}</span>
            </div>
            <p className="mt-1 text-sm text-slate-600">{s.who[L]}</p>
            <ul className="mt-2 grid gap-0.5 text-sm text-slate-700">
              {s.docs.map((d) => <li key={d} className="flex gap-1.5"><span className="text-brand-600">✓</span>{DOCS[d]?.[L] ?? d}</li>)}
            </ul>
            <p className="mt-2 text-xs text-slate-500">{s.where[L]}</p>
            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
              <a className="btn-soft btn-sm" href={waLink('', schemeText(s, L))} target="_blank" rel="noreferrer"><Send size={14} /> WhatsApp checklist</a>
              <button className="btn-outline btn-sm" onClick={() => print(s)}><Printer size={14} /> Print</button>
              {s.url && <a className="btn-ghost btn-sm" href={s.url} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Official site</a>}
            </div>
          </div>
        ))}
      </div>
      {list.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No scheme matches.</p>}
      <div className="mt-4"><Note tone="warn">Eligibility, income limits and documents change from time to time. Check the official site or the office before advising a citizen.</Note></div>
    </div>
  );
}
