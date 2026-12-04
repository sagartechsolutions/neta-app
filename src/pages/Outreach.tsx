import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { ErrorNote, PageHeader, Segmented, Spinner, Stat, printContent } from '../components/ui';
import { api, fmtDate, inr, label, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { lhFor } from '../lib/profile';
import { GREETINGS, fillGreeting } from '../lib/greetings';
import type { Lang } from '../lib/format';
import { Letterhead } from '../letters/Sheet';
import { APP_NAME } from '../config';

// ---------- Messages: WhatsApp one by one, or export the list ----------
export function MessagesPage() {
  const { base, can } = useOffice();
  const { t } = useSession();
  const [source, setSource] = useState<'citizens' | 'karyakartas'>('citizens');
  const [rows, setRows] = useState<Row[] | null>(null);
  const [area, setArea] = useState('');
  const [text, setText] = useState('');
  const [sent, setSent] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const { lang: ui } = useSession();
  const { profile, office } = useBrand();
  const [gLang, setGLang] = useState<Lang>(ui === 'hi' ? 'hi' : ui === 'en' ? 'en' : 'mr');
  const leader = lhFor(profile, office, gLang).name || office.leader_name;

  useEffect(() => {
    setRows(null);
    api.get<{ items: Row[] }>(`${base}/r/${source}?limit=500`).then((r) => setRows(r.items)).catch((e) => { setError(e.message); setRows([]); });
  }, [base, source]);

  const areas = useMemo(() => [...new Set((rows ?? []).map((r) => String(r.village_ward ?? '')).filter(Boolean))].sort(), [rows]);
  const list = (rows ?? []).filter((r) => r.phone && (!area || r.village_ward === area));
  const phone10 = (p: unknown) => String(p).replace(/\D/g, '').slice(-10);
  const personal = (r: Row) => fillGreeting(text, String(r.name ?? ''), leader);

  function exportCsv() {
    const csv = 'name,phone,village_ward\n' + list.map((r) => [r.name, phone10(r.phone), r.village_ward ?? ''].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `${source}-${area || 'all'}.csv`;
    a.click();
  }

  return (
    <div>
      <PageHeader title={t('Messages')} subtitle="Send a WhatsApp message to people in your lists, one tap per person, from your own WhatsApp. Only message people who agreed to hear from you." />
      <ErrorNote error={error} />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card space-y-3 p-4">
          <div>
            <label className="label">Send to</label>
            <select className="input" value={source} onChange={(e) => { setSource(e.target.value as 'citizens' | 'karyakartas'); setArea(''); setSent(new Set()); }}>
              <option value="citizens">Citizens</option>
              {can(['leader', 'pa', 'staff']) && <option value="karyakartas">Karyakartas</option>}
            </select>
          </div>
          <div>
            <label className="label">Village / ward</label>
            <select className="input" value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="">All</option>
              {areas.map((a) => <option key={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className="label mb-0">Ready messages</label>
              <Segmented size="sm" value={gLang} onChange={setGLang} items={[{ k: 'mr', l: 'मराठी' }, { k: 'hi', l: 'हिंदी' }, { k: 'en', l: 'EN' }]} />
            </div>
            <select className="input" value="" onChange={(e) => { const g = GREETINGS.find((x) => x.id === e.target.value); if (g) setText(g.text[gLang]); }}>
              <option value="">Choose a greeting or notice…</option>
              {(['personal', 'festival', 'national', 'office'] as const).map((grp) => (
                <optgroup key={grp} label={label(grp)}>{GREETINGS.filter((g) => g.group === grp).map((g) => <option key={g.id} value={g.id}>{g.title[gLang]}</option>)}</optgroup>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Message (use {'{name}'} for the person's name)</label>
            <textarea className="input min-h-40" value={text} onChange={(e) => setText(e.target.value)} placeholder={'नमस्कार {name}, ...'} />
          </div>
          <div className="flex gap-2">
            <button className="btn-outline" onClick={exportCsv} disabled={!list.length}>Export list (CSV)</button>
          </div>
          <p className="text-xs text-slate-500">Bulk sending through the WhatsApp Business API or SMS (DLT templates) can be added once you have those accounts.</p>
        </div>
        <div className="card p-4 lg:col-span-2">
          <div className="mb-2 flex items-center justify-between text-sm">
            <b>{list.length} people with a mobile number</b>
            <span className="text-slate-500">{sent.size} opened</span>
          </div>
          {!rows ? <Spinner /> : list.length === 0 ? <p className="text-sm text-slate-500">No one in this list has a mobile number yet.</p> : (
            <ul className="max-h-[60vh] divide-y divide-slate-100 overflow-y-auto">
              {list.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                  <span><b>{String(r.name)}</b> <span className="text-slate-500">{phone10(r.phone)} {r.village_ward ? `· ${r.village_ward}` : ''}</span></span>
                  <a
                    className={sent.has(r.id) ? 'btn-ghost text-xs' : 'btn-outline text-xs'}
                    href={`https://wa.me/91${phone10(r.phone)}?text=${encodeURIComponent(personal(r))}`}
                    target="_blank" rel="noreferrer"
                    onClick={() => setSent(new Set(sent).add(r.id))}
                  >{sent.has(r.id) ? 'Opened ✓' : 'WhatsApp'}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------- Reports ----------
type Report = {
  office: Record<string, string>; from: string; to: string;
  issuesReceived: number; issuesSolved: number; byCategory: { category: string; n: number; solved: number }[];
  works: Row[]; worksCompleted: { n: number; amt: number };
  visitors: number; camps: { n: number; people: number }; schemes: { n: number; amt: number }; events: number; assemblyItems: number;
};

export function ReportsPage() {
  const { base } = useOffice();
  const { t } = useSession();
  const y = new Date().getFullYear();
  const [from, setFrom] = useState(`${y}-01-01`);
  const [to, setTo] = useState(new Date().toISOString().slice(0, 10));
  const [r, setR] = useState<Report | null>(null);
  const [ai, setAi] = useState('');
  const [lang, setLang] = useState('mr');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { setR(null); api.get<Report>(`${base}/report?from=${from}&to=${to}`).then(setR).catch((e) => setError(e.message)); }, [base, from, to]);

  async function write() {
    if (!r) return;
    setBusy(true); setError(null);
    try {
      const { office: _o, works, ...stats } = r;
      void _o;
      const input = JSON.stringify({ ...stats, works: works.slice(0, 20) });
      const res = await api.post<{ text: string }>(`${base}/ai`, { task: 'report', lang, input });
      setAi(res.text);
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <div>
      <PageHeader title={t('Reports')} subtitle="Your work report card for any period. Print it, or let AI write a public karyahval from it."
        actions={<>
          <input type="date" className="input w-auto" value={from} onChange={(e) => setFrom(e.target.value)} />
          <input type="date" className="input w-auto" value={to} onChange={(e) => setTo(e.target.value)} />
          <button className="btn-outline" disabled={!r} onClick={() => r && printContent(<ReportSheet r={r} ai={ai} />)}>Print</button>
        </>} />
      <ErrorNote error={error} />
      {!r ? <Spinner /> : (
        <div className="space-y-4">
          <div className="card p-4">
            <div className="text-lg font-semibold">{r.office.leader_name} · {label(r.office.level)}</div>
            <div className="text-sm text-slate-500">{[r.office.constituency, r.office.district, r.office.state].filter(Boolean).join(', ')} · {fmtDate(r.from)} to {fmtDate(r.to)}</div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Issues received" value={r.issuesReceived} />
            <Stat label="Issues solved" value={r.issuesSolved} />
            <Stat label="People met at darbar" value={r.visitors} />
            <Stat label="Events attended / held" value={r.events} />
            <Stat label="Works completed (all time)" value={r.worksCompleted.n} hint={inr(r.worksCompleted.amt)} />
            <Stat label="Camps held" value={r.camps.n} hint={`${r.camps.people} people benefited`} />
            <Stat label="Scheme benefits delivered (all time)" value={r.schemes.n} hint={inr(r.schemes.amt)} />
            {r.assemblyItems > 0 && <Stat label="Assembly / Parliament items" value={r.assemblyItems} />}
          </div>
          {r.byCategory.length > 0 && (
            <div className="card p-4">
              <h3 className="mb-2 font-semibold">Issues by type</h3>
              <table className="w-full text-sm"><tbody>
                {r.byCategory.map((c) => (
                  <tr key={c.category} className="border-t border-slate-100"><td className="py-1.5">{label(c.category)}</td><td className="text-right">{c.n} received</td><td className="text-right text-emerald-700">{c.solved} solved</td></tr>
                ))}
              </tbody></table>
            </div>
          )}
          {r.works.length > 0 && (
            <div className="card p-4">
              <h3 className="mb-2 font-semibold">Development works</h3>
              <table className="w-full text-sm"><tbody>
                {r.works.map((w, i) => (
                  <tr key={i} className="border-t border-slate-100"><td className="py-1.5">{String(w.title)}<div className="text-xs text-slate-500">{[w.location, w.fund_source].filter(Boolean).join(' · ')}</div></td><td>{label(w.status)}</td><td className="text-right">{inr(w.sanctioned_amount)}</td></tr>
                ))}
              </tbody></table>
            </div>
          )}
          <div className="card no-print space-y-2 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold">Public work report (AI)</h3>
              <select className="input w-auto" value={lang} onChange={(e) => setLang(e.target.value)}><option value="mr">मराठी</option><option value="hi">हिंदी</option><option value="en">English</option></select>
              <button className="btn-primary" onClick={write} disabled={busy}>{busy ? 'Writing…' : '✦ Write report'}</button>
            </div>
            {ai && <textarea className="input min-h-80 leading-relaxed" value={ai} onChange={(e) => setAi(e.target.value)} />}
          </div>
        </div>
      )}
    </div>
  );
}

function ReportSheet({ r, ai }: { r: Report; ai: string }) {
  const { profile, img, office } = useBrand();
  const cell = { padding: '4px 8px', borderBottom: '1px solid #ddd' };
  const stats: [string, string | number][] = [
    ['Issues received', r.issuesReceived], ['Issues solved', r.issuesSolved], ['People met at Janata Darbar', r.visitors], ['Events', r.events],
    ['Works completed (all time)', `${r.worksCompleted.n} (${inr(r.worksCompleted.amt)})`], ['Camps held', `${r.camps.n} (${r.camps.people} people)`],
    ['Scheme benefits delivered', `${r.schemes.n} (${inr(r.schemes.amt)})`],
  ];
  return (
    <div className="sheet" style={{ fontFamily: 'var(--font-sans)', fontSize: '10.5pt', lineHeight: 1.5 }}>
      <Letterhead profile={profile} office={office} lang="en" img={img} />
      <h2 style={{ fontSize: '15pt', fontWeight: 700, margin: '0 0 2px' }}>Work report</h2>
      <div style={{ color: '#555', marginBottom: 12 }}>{fmtDate(r.from)} to {fmtDate(r.to)}</div>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14 }}><tbody>
        {stats.map(([k, v]) => <tr key={k}><td style={cell}>{k}</td><td style={{ ...cell, textAlign: 'right', fontWeight: 600 }}>{v}</td></tr>)}
      </tbody></table>
      {r.byCategory.length > 0 && (<>
        <h3 style={{ fontWeight: 700, margin: '8px 0 4px' }}>Issues by type</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14 }}><tbody>
          {r.byCategory.map((c) => <tr key={c.category}><td style={cell}>{label(c.category)}</td><td style={{ ...cell, textAlign: 'right' }}>{c.n} received</td><td style={{ ...cell, textAlign: 'right' }}>{c.solved} solved</td></tr>)}
        </tbody></table>
      </>)}
      {r.works.length > 0 && (<>
        <h3 style={{ fontWeight: 700, margin: '8px 0 4px' }}>Development works</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14 }}><tbody>
          {r.works.map((w, i) => <tr key={i}><td style={cell}>{String(w.title)}<div style={{ fontSize: '9pt', color: '#666' }}>{[w.location, w.fund_source].filter(Boolean).join(' · ')}</div></td><td style={cell}>{label(w.status)}</td><td style={{ ...cell, textAlign: 'right' }}>{inr(w.sanctioned_amount)}</td></tr>)}
        </tbody></table>
      </>)}
      {ai && <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'var(--font-serif)', fontSize: '11.5pt', marginTop: 10 }}>{ai}</div>}
    </div>
  );
}

// ---------- Citizen complaint link and QR ----------
export function CitizenLinkPage() {
  const { base } = useOffice();
  const { t } = useSession();
  const [info, setInfo] = useState<{ public_enabled: number; public_code: string | null } | null>(null);
  const [qr, setQr] = useState('');
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { api.get<{ office: Row }>(`${base}/info`).then((r) => setInfo({ public_enabled: Number(r.office.public_enabled || 0), public_code: (r.office.public_code as string) ?? null })).catch((e) => setError(e.message)); }, [base]);
  const url = info?.public_code ? `${location.origin}/p/${info.public_code}` : '';
  useEffect(() => { if (url) QRCode.toDataURL(url, { width: 480, margin: 1 }).then(setQr); }, [url]);

  async function set(enabled: boolean, regenerate = false) {
    if (regenerate && !confirm('Make a new link? The old link and QR code will stop working.')) return;
    try { setInfo(await api.post(`${base}/public`, { enabled, regenerate })); } catch (e) { setError((e as Error).message); }
  }

  return (
    <div>
      <PageHeader title={t('Citizen complaint link')} subtitle="A simple page where anyone can send you a problem from their phone, without an app or login. It arrives in Issues automatically." />
      <ErrorNote error={error} />
      {!info ? <Spinner /> : (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card space-y-3 p-5">
            <div className="flex items-center justify-between">
              <span className="font-medium">Link is {info.public_enabled ? <span className="text-emerald-700">ON</span> : <span className="text-slate-500">OFF</span>}</span>
              <button className={info.public_enabled ? 'btn-outline' : 'btn-primary'} onClick={() => set(!info.public_enabled)}>{info.public_enabled ? 'Turn off' : 'Turn on'}</button>
            </div>
            {info.public_enabled && url ? (
              <>
                <input className="input font-mono text-xs" readOnly value={url} onFocus={(e) => e.target.select()} />
                <div className="flex flex-wrap gap-2">
                  <button className="btn-outline" onClick={() => navigator.clipboard.writeText(url)}>Copy link</button>
                  <a className="btn-outline" href={url} target="_blank" rel="noreferrer">Open</a>
                  <button className="btn-ghost" onClick={() => set(true, true)}>New link</button>
                </div>
                <p className="text-xs text-slate-500">Each phone can send up to 5 requests a day, to keep spam out.</p>
              </>
            ) : <p className="text-sm text-slate-500">Turn it on to get your link and QR code.</p>}
          </div>
          {info.public_enabled && qr ? (
            <div className="card p-5 text-center">
              <img src={qr} alt="QR code for the complaint link" className="mx-auto w-64" />
              <p className="mt-2 text-sm text-slate-600">Print this on your office board, letterhead or banners.</p>
              <a className="btn-outline mt-3" href={qr} download="complaint-qr.png">Download QR</a>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

// ---------- Public page (no login) ----------
const CATS = ['water', 'roads', 'electricity', 'drainage_sanitation', 'health_medical_aid', 'education_admission', 'land_revenue', 'police', 'certificates_documents', 'pension_schemes', 'housing', 'agriculture', 'employment', 'personal_help', 'other'];
export function PublicPortal({ code }: { code: string }) {
  const [office, setOffice] = useState<Record<string, string> | null>(null);
  const [f, setF] = useState({ name: '', phone: '', area: '', category: 'other', title: '', description: '', website: '' });
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'new' | 'status'>('new');
  const [chk, setChk] = useState({ ref: '', phone: '' });
  const [status, setStatus] = useState<Record<string, string> | null>(null);
  useEffect(() => { api.get<{ office: Record<string, string> }>(`/public/${code}`).then((r) => setOffice(r.office)).catch((e) => setError(e.message)); }, [code]);
  async function check(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null); setStatus(null);
    try { const r = await api.get<{ issue: Record<string, string> }>(`/public/${code}/status?ref=${encodeURIComponent(chk.ref.trim())}&phone=${encodeURIComponent(chk.phone)}`); setStatus(r.issue); } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    try { const r = await api.post<{ ref_no: string }>(`/public/${code}/issue`, f); setDone(r.ref_no); } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  return (
    <div className="min-h-full bg-gradient-to-b from-brand-50 to-slate-50 p-4">
      <div className="mx-auto max-w-lg py-6">
        {!office ? (error ? <div className="card p-6 text-center text-sm">{error}</div> : <Spinner />) : (
          <>
            <div className="mb-4 text-center">
              <h1 className="text-xl font-semibold">{office.leader_name}</h1>
              <p className="text-sm text-slate-600">{label(office.level)} · {[office.constituency, office.district].filter(Boolean).join(', ')}</p>
              <p className="mt-2 text-sm">तुमची समस्या / शिकायत / Your problem</p>
            </div>
            <div className="mb-3 flex justify-center">
              <Segmented value={mode} onChange={(m) => { setMode(m); setError(null); }} items={[{ k: 'new', l: 'New complaint / नवीन तक्रार' }, { k: 'status', l: 'Check status / स्थिती' }]} />
            </div>
            {mode === 'status' ? (
              <form onSubmit={check} className="card space-y-3 p-5">
                <ErrorNote error={error} />
                <div><label className="label">Reference no. / संदर्भ क्रमांक</label><input className="input uppercase" required placeholder="ISS-00012" value={chk.ref} onChange={(e) => setChk({ ...chk, ref: e.target.value })} /></div>
                <div><label className="label">Last 4 digits of mobile / मोबाईलचे शेवटचे ४ अंक</label><input className="input" required inputMode="numeric" maxLength={4} value={chk.phone} onChange={(e) => setChk({ ...chk, phone: e.target.value })} /></div>
                <button className="btn-primary w-full" disabled={busy}>{busy ? 'Checking…' : 'Check / तपासा'}</button>
                {status && (
                  <div className="rounded-lg bg-slate-50 p-3 text-sm">
                    <div className="font-medium">{status.ref_no}: {status.title}</div>
                    <div className="mt-1">Status / स्थिती: <b>{label(status.status)}</b></div>
                    <div className="text-xs text-slate-500">Received {fmtDate(status.created_at)}{status.resolved_at ? ` · resolved ${fmtDate(status.resolved_at)}` : status.updated_at ? ` · last update ${fmtDate(status.updated_at)}` : ''}</div>
                  </div>
                )}
              </form>
            ) : done ? (
              <div className="card p-6 text-center">
                <div className="text-3xl">✓</div>
                <p className="mt-2 font-medium">Received. धन्यवाद!</p>
                <p className="mt-1 text-sm text-slate-600">Your reference number is <b>{done}</b>. The office will contact you.</p>
              </div>
            ) : (
              <form onSubmit={submit} className="card space-y-3 p-5">
                <ErrorNote error={error} />
                <div><label className="label">Name / नाव *</label><input className="input" required value={f.name} onChange={set('name')} /></div>
                <div><label className="label">Mobile / मोबाईल *</label><input className="input" type="tel" required inputMode="numeric" value={f.phone} onChange={set('phone')} /></div>
                <div><label className="label">Village or ward / गाव किंवा प्रभाग</label><input className="input" value={f.area} onChange={set('area')} /></div>
                <div><label className="label">Type / प्रकार</label><select className="input" value={f.category} onChange={set('category')}>{CATS.map((c) => <option key={c} value={c}>{label(c)}</option>)}</select></div>
                <div><label className="label">Problem in short / समस्या थोडक्यात *</label><input className="input" required maxLength={200} value={f.title} onChange={set('title')} /></div>
                <div><label className="label">Details / सविस्तर</label><textarea className="input min-h-28" value={f.description} onChange={set('description')} /></div>
                <input className="hidden" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} aria-hidden="true" />
                <button className="btn-primary w-full" disabled={busy}>{busy ? 'Sending…' : 'Send / पाठवा'}</button>
                <p className="text-center text-xs text-slate-500">Your details go only to this office.</p>
              </form>
            )}
            <p className="mt-6 text-center text-xs text-slate-400">Powered by {APP_NAME}</p>
          </>
        )}
      </div>
    </div>
  );
}
