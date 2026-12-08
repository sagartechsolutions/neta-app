import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpenCheck, ChevronDown, ExternalLink, HardHat, IndianRupee, Pencil, Plus, Printer, Search, Send, Wallet, X } from 'lucide-react';
import { RecordForm, type Field } from '../components/RecordPage';
import { Empty, ErrorNote, Note, PageHeader, Segmented, Spinner, Stat, printContent, toast } from '../components/ui';
import { api, inr, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { todayIso, waLink, type Lang } from '../lib/format';
import { ReportHeader } from '../letters/Sheet';
import { DOCS, SCHEME_CATS, schemeText, type Scheme } from '../lib/schemes';
import { hasAll, searchKey, useLibrary } from '../lib/library';
import { MicButton } from '../components/Voice';
import { T } from '../../shared/library/types';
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
    <ReportHeader office={brand.office} title={title} />
  </>);
}

// ---------------------------------------------------------------------------------------------------------------------
// Scheme guide (owned by the library feature): schemes for a person or family, with the documents and where to apply.
// Built for about 80 entries on a phone: search in any language (also Marathi typed in English letters), category chips
// with counts, central / Maharashtra filter, and short cards that open to the checklist. ?q= comes from the scheme finder.
// ---------------------------------------------------------------------------------------------------------------------

const SW = {
  title: T('Scheme guide', 'योजना मार्गदर्शक', 'योजना मार्गदर्शिका'),
  sub: T(
    'Common government schemes: who they are for, the documents people should bring, and where to apply. Send the checklist to a citizen on WhatsApp or print it.',
    'नेहमीच्या शासकीय योजना: त्या कोणासाठी आहेत, कोणती कागदपत्रे आणावीत आणि अर्ज कुठे करावा. ही यादी नागरिकाला WhatsApp वर पाठवा किंवा छापा.',
    'आम सरकारी योजनाएँ: किसके लिए हैं, कौन से दस्तावेज़ लाने हैं और आवेदन कहाँ करना है. यह सूची नागरिक को WhatsApp पर भेजें या प्रिंट करें.',
  ),
  track: T('Track an application', 'अर्जाची नोंद करा', 'आवेदन दर्ज करें'),
  find: T('Search scheme or who it is for…', 'योजना किंवा लाभार्थी शोधा…', 'योजना या लाभार्थी खोजें…'),
  clear: T('Clear', 'पुसा', 'मिटाएँ'),
  all: T('All', 'सर्व', 'सभी'),
  central: T('Central', 'केंद्र', 'केंद्र'),
  state: T('Maharashtra', 'महाराष्ट्र', 'महाराष्ट्र'),
  docs: T('Documents usually needed', 'लागणारी कागदपत्रे', 'आवश्यक दस्तावेज़'),
  where: T('Where to apply', 'अर्ज कुठे करावा', 'आवेदन कहाँ करें'),
  wa: T('WhatsApp checklist', 'यादी WhatsApp वर पाठवा', 'सूची WhatsApp पर भेजें'),
  print: T('Print', 'छापा', 'प्रिंट करें'),
  site: T('Official site', 'अधिकृत संकेतस्थळ', 'आधिकारिक वेबसाइट'),
  none: T('No scheme matches. Try another word or clear the filters.', 'जुळणारी योजना सापडली नाही. दुसरा शब्द वापरून पाहा किंवा निवड पुसा.', 'कोई योजना मेल नहीं खाती. दूसरा शब्द आज़माएँ या चुनाव हटाएँ.'),
  clearAll: T('Clear search and filters', 'शोध व निवड पुसा', 'खोज और चुनाव हटाएँ'),
  count: T('{n} schemes', '{n} योजना', '{n} योजनाएँ'),
  textIn: T('Language of the scheme text', 'योजनेच्या मजकुराची भाषा', 'योजना के पाठ की भाषा'),
  note: T(
    'Eligibility, income limits and documents change from time to time. Check the official site or the office before advising a citizen.',
    'पात्रता, उत्पन्न मर्यादा व कागदपत्रे वेळोवेळी बदलतात. नागरिकाला सल्ला देण्यापूर्वी अधिकृत संकेतस्थळ किंवा संबंधित कार्यालयात खात्री करा.',
    'पात्रता, आय सीमा और दस्तावेज़ समय समय पर बदलते हैं. नागरिक को सलाह देने से पहले आधिकारिक वेबसाइट या कार्यालय से पुष्टि करें.',
  ),
  confirm: T('Rules and documents can change. Confirm with the office before applying.', 'नियम व कागदपत्रे बदलू शकतात. अर्ज करण्यापूर्वी संबंधित कार्यालयात खात्री करा.', 'नियम व दस्तावेज़ बदल सकते हैं. आवेदन से पहले संबंधित कार्यालय से पुष्टि करें.'),
};
/** Marathi and Hindi words for each category as people type them in English letters ("gharkul", "vima"), for the search only. */
const CAT_ROMAN: Record<string, string> = {
  farmers: 'shetkari sheti krushi krishi kisan shet pik',
  housing: 'gharkul ghar awas aawas makan beghar',
  health: 'arogya aarogya swasthya upchar hospital davakhana dawakhana',
  women: 'mahila stri ladki bahin mulgi',
  pension: 'pension nivruttivetan niradhar vruddh vridh anudan arthsahay',
  insurance: 'vima bima',
  students: 'vidyarthi shishyavrutti chhatravritti scholarship shala college',
  business: 'swayamrojgar svayamrojgar rojgar vyavsay dhanda karj loan',
  workers: 'kamgar shramik majdur mazdoor bandhkam',
};
/** Category name, also for a category added later that this version has no name for yet. */
const catName = (k: string, L: Lang) => SCHEME_CATS.find((c) => c.k === k)?.t[L] ?? (k.charAt(0).toUpperCase() + k.slice(1)).replace(/_/g, ' ');

export function SchemeGuidePage() {
  const { base, office } = useOffice();
  const { lang } = useSession();
  const brand = useBrand();
  const nav = useNavigate();
  const lib = useLibrary();
  const [sp, setSp] = useSearchParams();
  const UL = uiLang(lang);
  const [L, setL] = useState<Lang>(UL === 'en' ? (brand.profile.default_lang || 'mr') : UL);
  const mh = /maharashtra/i.test(String(office.state ?? '')) || !office.state;
  const [scope, setScope] = useState<'all' | 'central' | 'maharashtra'>(mh ? 'all' : 'central');
  const [cat, setCat] = useState(() => sp.get('cat') ?? '');
  const [q, setQ] = useState(() => sp.get('q') ?? '');
  const [open, setOpen] = useState<Set<string>>(() => new Set());

  // Keep the search in the address, so Back returns to the same list (and the scheme finder can link with ?q=).
  useEffect(() => {
    const n = new URLSearchParams(sp);
    if (q) n.set('q', q); else n.delete('q');
    if (cat) n.set('cat', cat); else n.delete('cat');
    if (n.toString() !== sp.toString()) setSp(n, { replace: true });
  }, [q, cat]); // eslint-disable-line react-hooks/exhaustive-deps

  const index = useMemo(() => lib.schemes.map((s) => ({
    s, key: searchKey([s.id, s.name.en, s.name.mr, s.name.hi, s.who.en, s.who.mr, s.who.hi, ...(s.keywords ?? []), catName(s.cat, 'en'), catName(s.cat, 'mr'), catName(s.cat, 'hi'), CAT_ROMAN[s.cat] ?? ''].join(' ')),
  })), [lib.schemes]);
  const sq = searchKey(q);
  const searched = index.filter((x) => (scope === 'all' || x.s.scope === scope) && hasAll(x.key, sq)).map((x) => x.s);
  const counts = searched.reduce<Record<string, number>>((a, s) => { a[s.cat] = (a[s.cat] ?? 0) + 1; return a; }, {});
  const order = [...SCHEME_CATS.map((c) => c.k as string), ...[...new Set(lib.schemes.map((s) => s.cat as string))].filter((k) => !SCHEME_CATS.some((c) => c.k === k))];
  const chips = order.filter((k) => counts[k] || k === cat);
  const list = searched.filter((s) => !cat || s.cat === cat);
  const groups = order.map((k) => ({ k, items: list.filter((s) => s.cat === k).sort((a, b) => a.name[L].localeCompare(b.name[L])) })).filter((g) => g.items.length);
  // A search that leaves one or two schemes (for example from the scheme finder) opens them straight away.
  const autoOpen = !!sq && list.length <= 2;
  const toggle = (id: string) => setOpen((o) => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const scopes = [{ k: 'all' as const, l: SW.all[UL] }, { k: 'central' as const, l: SW.central[UL] }, { k: 'maharashtra' as const, l: SW.state[UL] }];
  const chip = (on: boolean) => `chip shrink-0 cursor-pointer ${on ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`;

  function print(s: Scheme) {
    printContent(
      <div className="sheet" style={{ fontFamily: 'var(--font-sans)', fontSize: '11pt', lineHeight: 1.5 }}>
        <ReportHeader office={brand.office} title={s.name[L]} />
        <p style={{ margin: '0 0 10px' }}>{s.who[L]}</p>
        <div style={{ fontWeight: 700 }}>{SW.docs[L]}</div>
        <ol style={{ margin: '4px 0 10px 18px' }}>{s.docs.map((d) => <li key={d} style={{ padding: '2px 0' }}>☐ {DOCS[d]?.[L] ?? d}</li>)}</ol>
        <p><b>{SW.where[L]}:</b> {s.where[L]}</p>
        {s.url && <p><b>{SW.site[L]}:</b> {s.url}</p>}
        <p style={{ fontSize: '9pt', color: '#666', marginTop: 14 }}>{SW.confirm[L]}</p>
      </div>,
    );
  }

  return (
    <div>
      <PageHeader icon={<BookOpenCheck size={22} />} title={SW.title[UL]} subtitle={SW.sub[UL]}
        actions={<button className="btn-primary" onClick={() => nav(`${base}/m/schemes?new=1`)}><Plus size={16} /> {SW.track[UL]}</button>} />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="flex min-w-0 flex-1 basis-64 items-center gap-1 sm:max-w-md">
          <div className="relative min-w-0 flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9 pr-10" type="text" enterKeyHint="search" data-lib-search placeholder={SW.find[UL]} value={q} onChange={(e) => setQ(e.target.value)} aria-label={SW.find[UL]} />
            {q && <button className="btn-ghost absolute right-0.5 top-1/2 h-9 w-9 -translate-y-1/2 p-0" onClick={() => setQ('')} aria-label={SW.clear[UL]}><X size={16} /></button>}
          </div>
          <MicButton lang={L} onText={(t) => setQ(t)} />
        </div>
        {mh && <Segmented size="sm" value={scope} onChange={setScope} items={scopes} />}
        <span title={SW.textIn[UL]}><Segmented size="sm" value={L} onChange={setL} items={[{ k: 'mr', l: 'मराठी' }, { k: 'hi', l: 'हिंदी' }, { k: 'en', l: 'EN' }]} /></span>
      </div>
      <div className="no-scrollbar -mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible">
        <button className={chip(!cat)} onClick={() => setCat('')}>{SW.all[UL]} <span className="opacity-70">{searched.length}</span></button>
        {chips.map((k) => <button key={k} className={chip(cat === k)} onClick={() => setCat(cat === k ? '' : k)}>{catName(k, UL)} <span className="opacity-70">{counts[k] ?? 0}</span></button>)}
      </div>
      {list.length === 0 ? (
        <div className="py-8 text-center text-sm text-slate-500">
          <p>{SW.none[UL]}</p>
          {(q || cat || scope !== (mh ? 'all' : 'central')) && <button className="btn-outline btn-sm mt-3" onClick={() => { setQ(''); setCat(''); setScope(mh ? 'all' : 'central'); }}>{SW.clearAll[UL]}</button>}
        </div>
      ) : (
        <div className="space-y-4">
          {groups.map((g) => (
            <section key={g.k}>
              {!cat && <h2 className="mb-2 flex items-baseline gap-2 px-1 text-sm font-semibold text-slate-700">{catName(g.k, L)} <span className="text-xs font-normal text-slate-400">{g.items.length}</span></h2>}
              <div className="grid items-start gap-2 md:grid-cols-2">
                {g.items.map((s) => {
                  const on = autoOpen || open.has(s.id);
                  return (
                    <div key={s.id} className="card overflow-hidden">
                      <button type="button" className="flex w-full items-start gap-2 p-3 text-left sm:p-4" onClick={() => toggle(s.id)} aria-expanded={on}>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-semibold leading-snug text-slate-900">{s.name[L]}</h3>
                            <span className={`chip shrink-0 ${s.scope === 'central' ? 'bg-sky-50 text-sky-700' : 'bg-orange-50 text-orange-700'}`}>{s.scope === 'central' ? SW.central[L] : SW.state[L]}</span>
                          </div>
                          <p className={`mt-1 text-sm text-slate-600 ${on ? '' : 'line-clamp-2'}`}>{s.who[L]}</p>
                        </div>
                        <ChevronDown size={18} className={`mt-0.5 shrink-0 text-slate-400 transition ${on ? 'rotate-180' : ''}`} />
                      </button>
                      {on && (
                        <div className="border-t border-slate-100 px-3 pb-3 pt-2 sm:px-4 sm:pb-4">
                          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{SW.docs[L]}</div>
                          <ul className="mt-1 grid gap-0.5 text-sm text-slate-700">
                            {s.docs.map((d) => <li key={d} className="flex gap-1.5"><span className="text-brand-600">✓</span>{DOCS[d]?.[L] ?? d}</li>)}
                          </ul>
                          <p className="mt-2 text-sm text-slate-600"><span className="font-medium text-slate-700">{SW.where[L]}:</span> {s.where[L]}</p>
                          <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                            <a className="btn-wa btn-sm" href={waLink('', schemeText(s, L))} target="_blank" rel="noreferrer"><Send size={14} /> {SW.wa[UL]}</a>
                            <button className="btn-outline btn-sm" onClick={() => print(s)}><Printer size={14} /> {SW.print[UL]}</button>
                            {s.url && <a className="btn-ghost btn-sm" href={s.url} target="_blank" rel="noreferrer"><ExternalLink size={14} /> {SW.site[UL]}</a>}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
      {list.length > 0 && <p className="mt-3 px-1 text-xs text-slate-500">{SW.count[UL].replace('{n}', String(list.length))}</p>}
      <div className="mt-4"><Note tone="warn">{SW.note[UL]}</Note></div>
    </div>
  );
}
