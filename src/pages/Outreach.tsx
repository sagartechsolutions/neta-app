import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { ErrorNote, PageHeader, Segmented, Spinner, Stat, printContent } from '../components/ui';
import { type OfficeRef, ApiError, api, inr, label, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { levelTitle, lhFor, mainPosition } from '../lib/profile';
import { GREETINGS, fillGreeting } from '../lib/greetings';
import { downloadText, toCsv, type Lang } from '../lib/format';
import { ReportHeader } from '../letters/Sheet';
import { APP_NAME } from '../config';
import { T, type L3 } from '../../shared/library/types';
import { ISSUE_CAT_W, ISSUE_STATUS_W, word } from '../lib/words';
import { dateL, stageL } from './screenWords';

const uiLang = (l: string): Lang => (l === 'mr' || l === 'hi' ? l : 'en');
/** The leader's post ("आमदार, विधानसभा") in the person's language: the main post's own words when it has them. */
const levelL = (v: unknown, L: Lang, words?: unknown) => { const w = words && typeof words === 'object' ? words as Partial<Record<Lang, string>> : null; return w?.[L] || w?.mr || w?.en || w?.hi || levelTitle(String(v ?? ''), L) || label(v); };
const GROUP_W: Record<string, L3> = {
  personal: T('Personal', 'वैयक्तिक', 'व्यक्तिगत'), festival: T('Festivals', 'सण', 'त्योहार'),
  national: T('National days', 'राष्ट्रीय दिवस', 'राष्ट्रीय दिवस'), office: T('Office notices', 'कार्यालयीन सूचना', 'कार्यालय की सूचनाएँ'),
};

// ---------- Messages: WhatsApp one by one, or export the list ----------
export function MessagesPage() {
  const { base, mayRes } = useOffice();
  const { t } = useSession();
  const [source, setSource] = useState<'citizens' | 'karyakartas'>('citizens');
  const [rows, setRows] = useState<Row[] | null>(null);
  const [area, setArea] = useState('');
  const [text, setText] = useState('');
  const [sent, setSent] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const { lang: ui } = useSession();
  const L = uiLang(ui);
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  const { profile, office } = useBrand();
  const [gLang, setGLang] = useState<Lang>(ui === 'hi' ? 'hi' : ui === 'en' ? 'en' : 'mr');
  const leader = lhFor(profile, office, gLang).name || office.leader_name;

  useEffect(() => {
    setRows(null);
    api.get<{ items: Row[] }>(`${base}/r/${source}?limit=500`).then((r) => setRows(r.items)).catch((e) => { setError(e.message); setRows([]); });
  }, [base, source]);

  const areas = useMemo(() => [...new Set((rows ?? []).map((r) => String(r.village_ward ?? '')).filter(Boolean))].sort(), [rows]);
  // Karyakartas marked not active are left out (older entries without the mark count as active).
  const list = (rows ?? []).filter((r) => r.phone && (!area || r.village_ward === area) && !(source === 'karyakartas' && r.active !== undefined && r.active !== null && r.active !== '' && Number(r.active) === 0));
  const phone10 = (p: unknown) => String(p).replace(/\D/g, '').slice(-10);
  const personal = (r: Row) => fillGreeting(text, String(r.name ?? ''), leader);

  function exportCsv() {
    const csv = toCsv(list, [
      { key: 'name', label: tr('Name', 'नाव', 'नाम') },
      { key: 'phone', label: tr('Mobile', 'मोबाईल', 'मोबाइल'), value: (r) => phone10(r.phone) },
      { key: 'village_ward', label: tr('Village / ward', 'गाव / प्रभाग', 'गाँव / वार्ड') },
    ]);
    downloadText(`${source}-${area || 'all'}.csv`, csv, 'text/csv;charset=utf-8');
  }

  return (
    <div>
      <PageHeader title={t('Messages')} subtitle={tr(
        'Send a WhatsApp message to people in your lists, one tap per person, from your own WhatsApp. Only message people who agreed to hear from you.',
        'तुमच्या याद्यांतील लोकांना तुमच्या स्वतःच्या WhatsApp वरून, प्रत्येकाला एका टॅपने संदेश पाठवा. ज्यांनी संदेश घेण्यास संमती दिली आहे त्यांनाच पाठवा.',
        'अपनी सूचियों के लोगों को अपने WhatsApp से, हर व्यक्ति को एक टैप में संदेश भेजें. केवल उन्हीं को भेजें जिन्होंने संदेश लेने की सहमति दी है.',
      )} />
      <ErrorNote error={error} />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card space-y-3 p-4">
          <div>
            <label className="label">{tr('Send to', 'कोणाला पाठवायचे', 'किसे भेजें')}</label>
            <select className="input" value={source} onChange={(e) => { setSource(e.target.value as 'citizens' | 'karyakartas'); setArea(''); setSent(new Set()); }}>
              <option value="citizens">{tr('Citizens', 'नागरिक', 'नागरिक')}</option>
              {mayRes('karyakartas', 'read') && <option value="karyakartas">{tr('Karyakartas', 'कार्यकर्ते', 'कार्यकर्ता')}</option>}
            </select>
          </div>
          <div>
            <label className="label">{tr('Village / ward', 'गाव / प्रभाग', 'गाँव / वार्ड')}</label>
            <select className="input" value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="">{tr('All', 'सर्व', 'सभी')}</option>
              {areas.map((a) => <option key={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className="label mb-0">{tr('Ready messages', 'तयार संदेश', 'तैयार संदेश')}</label>
              <Segmented size="sm" value={gLang} onChange={setGLang} items={[{ k: 'mr', l: 'मराठी' }, { k: 'hi', l: 'हिंदी' }, { k: 'en', l: 'EN' }]} />
            </div>
            <select className="input" value="" onChange={(e) => { const g = GREETINGS.find((x) => x.id === e.target.value); if (g) setText(g.text[gLang]); }}>
              <option value="">{tr('Choose a greeting or notice…', 'शुभेच्छा किंवा सूचना निवडा…', 'शुभकामना या सूचना चुनें…')}</option>
              {(['personal', 'festival', 'national', 'office'] as const).map((grp) => (
                <optgroup key={grp} label={GROUP_W[grp][L]}>{GREETINGS.filter((g) => g.group === grp).map((g) => <option key={g.id} value={g.id}>{g.title[gLang]}</option>)}</optgroup>
              ))}
            </select>
          </div>
          <div>
            <label className="label">{tr("Message (use {name} for the person's name)", 'संदेश (व्यक्तीच्या नावासाठी {name} लिहा)', 'संदेश (व्यक्ति के नाम के लिए {name} लिखें)')}</label>
            <textarea className="input min-h-40" value={text} onChange={(e) => setText(e.target.value)} placeholder={'नमस्कार {name}, ...'} />
          </div>
          <div className="flex gap-2">
            <button className="btn-outline" onClick={exportCsv} disabled={!list.length}>{tr('Download list for Excel', 'यादी Excel साठी डाउनलोड करा', 'सूची Excel के लिए डाउनलोड करें')}</button>
          </div>
          <p className="text-xs text-slate-500">{tr(
            'Sending to many people at once through WhatsApp Business or SMS can be added once you have those accounts.',
            'WhatsApp Business किंवा SMS ची खाती असल्यास एकाच वेळी अनेकांना पाठवण्याची सोय नंतर जोडता येईल.',
            'WhatsApp Business या SMS के खाते हों तो एक साथ कई लोगों को भेजने की सुविधा बाद में जोड़ी जा सकती है.',
          )}</p>
        </div>
        <div className="card p-4 lg:col-span-2">
          <div className="mb-2 flex items-center justify-between text-sm">
            <b>{T(`${list.length} people with a mobile number`, `मोबाईल नंबर असलेले ${list.length} लोक`, `मोबाइल नंबर वाले ${list.length} लोग`)[L]}</b>
            <span className="text-slate-500">{T(`${sent.size} opened`, `${sent.size} उघडले`, `${sent.size} खोले`)[L]}</span>
          </div>
          {!rows ? <Spinner /> : list.length === 0 ? <p className="text-sm text-slate-500">{tr('No one in this list has a mobile number yet.', 'या यादीत अजून कोणाचाही मोबाईल नंबर नाही.', 'इस सूची में अभी किसी का मोबाइल नंबर नहीं.')}</p> : (
            <ul className="max-h-[60vh] divide-y divide-slate-100 overflow-y-auto">
              {list.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                  <span><b>{String(r.name)}</b> <span className="text-slate-500">{phone10(r.phone)} {r.village_ward ? `· ${r.village_ward}` : ''}</span></span>
                  <a
                    className={sent.has(r.id) ? 'btn-ghost text-xs' : 'btn-outline text-xs'}
                    href={`https://wa.me/91${phone10(r.phone)}?text=${encodeURIComponent(personal(r))}`}
                    target="_blank" rel="noreferrer"
                    onClick={() => setSent(new Set(sent).add(r.id))}
                  >{sent.has(r.id) ? `${tr('Opened', 'उघडले', 'खोला')} ✓` : 'WhatsApp'}</a>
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
  const { base, office } = useOffice();
  const { office: me, profile } = useBrand();
  const { t, lang: ui } = useSession();
  const L = uiLang(ui);
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  const y = new Date().getFullYear();
  // Gram plan: a report covers one month at a time (shared/features.ts 'reports_period').
  const [from, setFrom] = useState(office.locked?.includes('reports_period') ? new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10) : `${y}-01-01`);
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
    } catch (e) { setError(aiFail(e, L)); } finally { setBusy(false); }
  }

  return (
    <div>
      <PageHeader title={t('Reports')} subtitle={tr(
        'Your work report card for any period. Print it, or let AI write a public karyahval from it.',
        'कोणत्याही कालावधीचा तुमच्या कामाचा अहवाल. तो छापा, किंवा त्यावरून AI कडून जनतेसाठी कार्यअहवाल लिहून घ्या.',
        'किसी भी अवधि का आपके काम का ब्योरा. इसे छापें, या इससे AI से जनता के लिए कार्य रिपोर्ट लिखवाएँ.',
      )}
        actions={<>
          <input type="date" className="input w-auto" value={from} onChange={(e) => setFrom(e.target.value)} aria-label={tr('From', 'पासून', 'से')} />
          <input type="date" className="input w-auto" value={to} onChange={(e) => setTo(e.target.value)} aria-label={tr('To', 'पर्यंत', 'तक')} />
          <button className="btn-outline" disabled={!r} onClick={() => r && printContent(<ReportSheet office={me} r={r} ai={ai} L={L} />)}>{tr('Print', 'छापा', 'छापें')}</button>
        </>} />
      <ErrorNote error={error} />
      {!r ? <Spinner /> : (
        <div className="space-y-4">
          <div className="card p-4">
            <div className="text-lg font-semibold">{r.office.leader_name} · {levelL(r.office.level, L, mainPosition(me, profile).title)}</div>
            <div className="text-sm text-slate-500">{[r.office.constituency, r.office.district, r.office.state].filter(Boolean).join(', ')} · {periodL(r.from, r.to, L)}</div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label={RW.received[L]} value={r.issuesReceived} />
            <Stat label={RW.solved[L]} value={r.issuesSolved} />
            <Stat label={tr('People met at darbar', 'दरबारात भेटलेले लोक', 'दरबार में मिले लोग')} value={r.visitors} />
            <Stat label={tr('Events attended / held', 'उपस्थित / आयोजित कार्यक्रम', 'शामिल / आयोजित कार्यक्रम')} value={r.events} />
            <Stat label={RW.works[L]} value={r.worksCompleted.n} hint={inr(r.worksCompleted.amt)} />
            <Stat label={RW.camps[L]} value={r.camps.n} hint={T(`${r.camps.people} people benefited`, `${r.camps.people} लोकांना लाभ`, `${r.camps.people} लोगों को लाभ`)[L]} />
            <Stat label={tr('Scheme benefits delivered (all time)', 'योजनांचे लाभ मिळवून दिले (आतापर्यंत)', 'योजनाओं के लाभ दिलाए (अब तक)')} value={r.schemes.n} hint={inr(r.schemes.amt)} />
            {r.assemblyItems > 0 && <Stat label={tr('Assembly / Parliament items', 'विधिमंडळ / संसदेतील कामकाज', 'विधानसभा / संसद के विषय')} value={r.assemblyItems} />}
          </div>
          {r.byCategory.length > 0 && (
            <div className="card p-4">
              <h3 className="mb-2 font-semibold">{RW.byType[L]}</h3>
              <table className="w-full text-sm"><tbody>
                {r.byCategory.map((c) => (
                  <tr key={c.category} className="border-t border-slate-100"><td className="py-1.5">{word(ISSUE_CAT_W, c.category, L)}</td><td className="text-right">{recvN(c.n, L)}</td><td className="text-right text-emerald-700">{solvedN(c.solved, L)}</td></tr>
                ))}
              </tbody></table>
            </div>
          )}
          {r.works.length > 0 && (
            <div className="card p-4">
              <h3 className="mb-2 font-semibold">{RW.devWorks[L]}</h3>
              <table className="w-full text-sm"><tbody>
                {r.works.map((w, i) => (
                  <tr key={i} className="border-t border-slate-100"><td className="py-1.5">{String(w.title)}<div className="text-xs text-slate-500">{[w.location, w.fund_source].filter(Boolean).join(' · ')}</div></td><td>{stageL(w.status, L)}</td><td className="text-right">{inr(w.sanctioned_amount)}</td></tr>
                ))}
              </tbody></table>
            </div>
          )}
          <div className="card no-print space-y-2 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold">{tr('Public work report (AI)', 'जनतेसाठी कार्यअहवाल (AI)', 'जनता के लिए कार्य रिपोर्ट (AI)')}</h3>
              <select className="input w-auto" value={lang} onChange={(e) => setLang(e.target.value)} aria-label={tr('Language of the report', 'अहवालाची भाषा', 'रिपोर्ट की भाषा')}><option value="mr">मराठी</option><option value="hi">हिंदी</option><option value="en">English</option></select>
              <button className="btn-primary" onClick={write} disabled={busy}>{busy ? tr('Writing…', 'लिहीत आहे…', 'लिख रहे हैं…') : `✦ ${tr('Write report', 'अहवाल लिहा', 'रिपोर्ट लिखें')}`}</button>
            </div>
            {ai && <textarea className="input min-h-80 leading-relaxed" value={ai} onChange={(e) => setAi(e.target.value)} />}
          </div>
        </div>
      )}
    </div>
  );
}

/** A kind message when the AI report could not be written; the report card above still prints without AI. */
function aiFail(err: unknown, L: Lang): string {
  const e = err as ApiError;
  if (e?.code === 'offline' || e?.status === 0) return e.message;
  if (e?.status === 429) return T("The office has used today's AI requests. Please try again tomorrow. You can still print the report card.", 'कार्यालयाच्या आजच्या AI विनंत्या संपल्या. उद्या पुन्हा प्रयत्न करा. अहवाल मात्र आत्ताही छापता येईल.', 'कार्यालय के आज के AI अनुरोध पूरे हो गए. कल फिर कोशिश करें. रिपोर्ट अभी भी छापी जा सकती है.')[L];
  return T('AI could not write the report right now. Please try again in a little while. You can still print the report card.', 'आत्ता AI ला अहवाल लिहिता आला नाही. थोड्या वेळाने पुन्हा प्रयत्न करा. अहवाल मात्र आत्ताही छापता येईल.', 'अभी AI रिपोर्ट नहीं लिख सका. थोड़ी देर बाद फिर कोशिश करें. रिपोर्ट अभी भी छापी जा सकती है.')[L];
}

// Words shared by the report screen and its printed sheet.
const RW = {
  received: T('Issues received', 'आलेल्या तक्रारी', 'प्राप्त शिकायतें'),
  solved: T('Issues solved', 'सोडवलेल्या तक्रारी', 'हल की गई शिकायतें'),
  works: T('Works completed (all time)', 'पूर्ण झालेली कामे (आतापर्यंत)', 'पूरे हुए कार्य (अब तक)'),
  camps: T('Camps held', 'घेतलेली शिबिरे', 'लगाए गए शिविर'),
  byType: T('Issues by type', 'प्रकारानुसार तक्रारी', 'प्रकार अनुसार शिकायतें'),
  devWorks: T('Development works', 'विकासकामे', 'विकास कार्य'),
};
const recvN = (n: number, L: Lang) => T(`${n} received`, `${n} आल्या`, `${n} प्राप्त`)[L];
const solvedN = (n: number, L: Lang) => T(`${n} solved`, `${n} सुटल्या`, `${n} हल`)[L];
const periodL = (from: string, to: string, L: Lang) => T(`${dateL(from, L)} to ${dateL(to, L)}`, `${dateL(from, L)} ते ${dateL(to, L)}`, `${dateL(from, L)} से ${dateL(to, L)}`)[L];

/** Drawn by the print host, outside the office screens, so it is given the office and cannot call useBrand(). */
function ReportSheet({ office, r, ai, L }: { office: OfficeRef; r: Report; ai: string; L: Lang }) {
  const cell = { padding: '4px 8px', borderBottom: '1px solid #ddd' };
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  const stats: [string, string | number][] = [
    [RW.received[L], r.issuesReceived], [RW.solved[L], r.issuesSolved], [tr('People met at Janata Darbar', 'जनता दरबारात भेटलेले लोक', 'जनता दरबार में मिले लोग'), r.visitors], [tr('Events', 'कार्यक्रम', 'कार्यक्रम'), r.events],
    [RW.works[L], `${r.worksCompleted.n} (${inr(r.worksCompleted.amt)})`], [RW.camps[L], T(`${r.camps.n} (${r.camps.people} people)`, `${r.camps.n} (${r.camps.people} लोक)`, `${r.camps.n} (${r.camps.people} लोग)`)[L]],
    [tr('Scheme benefits delivered', 'योजनांचे लाभ मिळवून दिले', 'योजनाओं के लाभ दिलाए'), `${r.schemes.n} (${inr(r.schemes.amt)})`],
  ];
  return (
    <div className="sheet" style={{ fontFamily: 'var(--font-sans)', fontSize: '10.5pt', lineHeight: 1.5 }}>
      <ReportHeader office={office} title={tr('Work report', 'कार्यअहवाल', 'कार्य रिपोर्ट')} sub={periodL(r.from, r.to, L)} />
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14 }}><tbody>
        {stats.map(([k, v]) => <tr key={k}><td style={cell}>{k}</td><td style={{ ...cell, textAlign: 'right', fontWeight: 600 }}>{v}</td></tr>)}
      </tbody></table>
      {r.byCategory.length > 0 && (<>
        <h3 style={{ fontWeight: 700, margin: '8px 0 4px' }}>{RW.byType[L]}</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14 }}><tbody>
          {r.byCategory.map((c) => <tr key={c.category}><td style={cell}>{word(ISSUE_CAT_W, c.category, L)}</td><td style={{ ...cell, textAlign: 'right' }}>{recvN(c.n, L)}</td><td style={{ ...cell, textAlign: 'right' }}>{solvedN(c.solved, L)}</td></tr>)}
        </tbody></table>
      </>)}
      {r.works.length > 0 && (<>
        <h3 style={{ fontWeight: 700, margin: '8px 0 4px' }}>{RW.devWorks[L]}</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14 }}><tbody>
          {r.works.map((w, i) => <tr key={i}><td style={cell}>{String(w.title)}<div style={{ fontSize: '9pt', color: '#666' }}>{[w.location, w.fund_source].filter(Boolean).join(' · ')}</div></td><td style={cell}>{stageL(w.status, L)}</td><td style={{ ...cell, textAlign: 'right' }}>{inr(w.sanctioned_amount)}</td></tr>)}
        </tbody></table>
      </>)}
      {ai && <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'var(--font-serif)', fontSize: '11.5pt', marginTop: 10 }}>{ai}</div>}
    </div>
  );
}

// ---------- Citizen complaint link and QR ----------
export function CitizenLinkPage() {
  const { base } = useOffice();
  const { t, lang: ui } = useSession();
  const L = uiLang(ui);
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  const [info, setInfo] = useState<{ public_enabled: number; public_code: string | null } | null>(null);
  const [qr, setQr] = useState('');
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { api.get<{ office: Row }>(`${base}/info`).then((r) => setInfo({ public_enabled: Number(r.office.public_enabled || 0), public_code: (r.office.public_code as string) ?? null })).catch((e) => setError(e.message)); }, [base]);
  const url = info?.public_code ? `${location.origin}/p/${info.public_code}` : '';
  useEffect(() => { if (url) QRCode.toDataURL(url, { width: 480, margin: 1 }).then(setQr); }, [url]);

  async function set(enabled: boolean, regenerate = false) {
    if (regenerate && !confirm(tr('Make a new link? The old link and QR code will stop working.', 'नवीन लिंक बनवायची? जुनी लिंक व QR कोड चालणार नाहीत.', 'नई लिंक बनाएँ? पुरानी लिंक और QR कोड काम नहीं करेंगे.'))) return;
    try { setInfo(await api.post(`${base}/public`, { enabled, regenerate })); } catch (e) { setError((e as Error).message); }
  }

  return (
    <div>
      <PageHeader title={t('Citizen complaint link')} subtitle={tr(
        'A simple page where anyone can send you a problem from their phone, without an app or login. It arrives in Issues automatically.',
        'एक सोपे पान, जिथून कोणीही अ‍ॅप किंवा लॉगिनशिवाय आपल्या फोनवरून तुम्हाला समस्या पाठवू शकतो. ती आपोआप तक्रारींमध्ये येते.',
        'एक आसान पेज, जहाँ से कोई भी बिना ऐप या लॉगिन के अपने फोन से आपको समस्या भेज सकता है. वह अपने आप शिकायतों में आ जाती है.',
      )} />
      <ErrorNote error={error} />
      {!info ? <Spinner /> : (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card space-y-3 p-5">
            <div className="flex items-center justify-between">
              <span className="font-medium">{tr('Link is', 'लिंक', 'लिंक')} {info.public_enabled ? <span className="text-emerald-700">{tr('ON', 'चालू आहे', 'चालू है')}</span> : <span className="text-slate-500">{tr('OFF', 'बंद आहे', 'बंद है')}</span>}</span>
              <button className={info.public_enabled ? 'btn-outline' : 'btn-primary'} onClick={() => set(!info.public_enabled)}>{info.public_enabled ? tr('Turn off', 'बंद करा', 'बंद करें') : tr('Turn on', 'चालू करा', 'चालू करें')}</button>
            </div>
            {info.public_enabled && url ? (
              <>
                <input className="input font-mono text-xs" readOnly value={url} onFocus={(e) => e.target.select()} aria-label={tr('Complaint link', 'तक्रार लिंक', 'शिकायत लिंक')} />
                <div className="flex flex-wrap gap-2">
                  <button className="btn-outline" onClick={() => navigator.clipboard.writeText(url)}>{tr('Copy link', 'लिंक कॉपी करा', 'लिंक कॉपी करें')}</button>
                  <a className="btn-outline" href={url} target="_blank" rel="noreferrer">{tr('Open', 'उघडा', 'खोलें')}</a>
                  <button className="btn-ghost" onClick={() => set(true, true)}>{tr('New link', 'नवीन लिंक', 'नई लिंक')}</button>
                </div>
                <p className="text-xs text-slate-500">{tr('Each phone can send up to 5 requests a day, to keep spam out.', 'नको असलेले संदेश टाळण्यासाठी एका फोनवरून दिवसाला जास्तीत जास्त 5 तक्रारी पाठवता येतात.', 'फ़ालतू संदेश रोकने के लिए एक फोन से दिन में अधिकतम 5 शिकायतें भेजी जा सकती हैं.')}</p>
              </>
            ) : <p className="text-sm text-slate-500">{tr('Turn it on to get your link and QR code.', 'तुमची लिंक व QR कोड मिळवण्यासाठी ती चालू करा.', 'अपनी लिंक और QR कोड पाने के लिए इसे चालू करें.')}</p>}
          </div>
          {info.public_enabled && qr ? (
            <div className="card p-5 text-center">
              <img src={qr} alt={tr('QR code for the complaint link', 'तक्रार लिंकचा QR कोड', 'शिकायत लिंक का QR कोड')} className="mx-auto w-64" />
              <p className="mt-2 text-sm text-slate-600">{tr('Print this on your office board, letterhead or banners.', 'हा कार्यालयाच्या फलकावर, लेटरहेडवर किंवा बॅनरवर छापा.', 'इसे कार्यालय के बोर्ड, लेटरहेड या बैनर पर छापें.')}</p>
              <a className="btn-outline mt-3" href={qr} download="complaint-qr.png">{tr('Download QR', 'QR डाउनलोड करा', 'QR डाउनलोड करें')}</a>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

// ---------- Public page (no login) ----------
const CATS = ['water', 'roads', 'electricity', 'drainage_sanitation', 'health_medical_aid', 'education_admission', 'land_revenue', 'police', 'certificates_documents', 'pension_schemes', 'housing', 'agriculture', 'employment', 'personal_help', 'other'];
// The citizen picks the language on the page (Marathi first). The server's messages are shown in that language too.
const PW = {
  yourProblem: T('Your problem', 'तुमची समस्या / तक्रार', 'आपकी समस्या / शिकायत'),
  newC: T('New complaint', 'नवीन तक्रार', 'नई शिकायत'),
  status: T('Check status', 'स्थिती पाहा', 'स्थिति देखें'),
  ref: T('Reference no.', 'संदर्भ क्रमांक', 'संदर्भ क्रमांक'),
  last4: T('Last 4 digits of mobile', 'मोबाईलचे शेवटचे 4 अंक', 'मोबाइल के आख़िरी 4 अंक'),
  checking: T('Checking…', 'तपासत आहे…', 'जाँच रहे हैं…'),
  check: T('Check', 'तपासा', 'जाँचें'),
  statusL: T('Status', 'स्थिती', 'स्थिति'),
  received: T('Received', 'मिळाल्याची तारीख', 'मिलने की तारीख'),
  resolved: T('resolved', 'सुटल्याची तारीख', 'हल होने की तारीख'),
  lastUpdate: T('last update', 'शेवटचा बदल', 'आख़िरी बदलाव'),
  thanks: T('Received. Thank you!', 'तक्रार मिळाली. धन्यवाद!', 'शिकायत मिली. धन्यवाद!'),
  name: T('Name', 'नाव', 'नाम'),
  mobile: T('Mobile', 'मोबाईल', 'मोबाइल'),
  area: T('Village or ward', 'गाव किंवा प्रभाग', 'गाँव या वार्ड'),
  type: T('Type', 'प्रकार', 'प्रकार'),
  short: T('Problem in short', 'समस्या थोडक्यात', 'समस्या संक्षेप में'),
  details: T('Details', 'सविस्तर माहिती', 'विस्तार से'),
  sending: T('Sending…', 'पाठवत आहे…', 'भेज रहे हैं…'),
  send: T('Send', 'पाठवा', 'भेजें'),
  private: T('Your details go only to this office.', 'तुमची माहिती फक्त या कार्यालयाकडेच जाते.', 'आपकी जानकारी केवल इसी कार्यालय को जाती है.'),
  failed: T('Something went wrong. Please try again, or call the office.', 'काहीतरी चुकले. कृपया पुन्हा प्रयत्न करा किंवा कार्यालयात फोन करा.', 'कुछ गड़बड़ हुई. कृपया फिर कोशिश करें या कार्यालय में फोन करें.'),
  offline: T('Could not reach the office. Please check the internet and try again.', 'कार्यालयाशी संपर्क झाला नाही. कृपया इंटरनेट तपासून पुन्हा प्रयत्न करा.', 'कार्यालय से संपर्क नहीं हुआ. कृपया इंटरनेट जाँचकर फिर कोशिश करें.'),
};
const SERVER_MSG: Record<string, L3> = {
  'This link is not active': T('This link is not active', 'ही लिंक सध्या चालू नाही', 'यह लिंक अभी चालू नहीं है'),
  'Please enter your name and your problem': T('Please enter your name and your problem', 'कृपया तुमचे नाव व समस्या लिहा', 'कृपया अपना नाम और समस्या लिखें'),
  'Please enter a valid 10-digit mobile number': T('Please enter a valid 10-digit mobile number', 'कृपया 10 अंकी योग्य मोबाईल नंबर लिहा', 'कृपया 10 अंकों का सही मोबाइल नंबर लिखें'),
  'Too many requests from this device today. Please call the office.': T('Too many requests from this device today. Please call the office.', 'या फोनवरून आज खूप तक्रारी आल्या आहेत. कृपया कार्यालयात फोन करा.', 'इस फोन से आज बहुत शिकायतें आ चुकी हैं. कृपया कार्यालय में फोन करें.'),
  'The office is receiving too many requests right now. Please try tomorrow.': T('The office is receiving too many requests right now. Please try tomorrow.', 'कार्यालयाकडे सध्या खूप तक्रारी येत आहेत. कृपया उद्या प्रयत्न करा.', 'कार्यालय को अभी बहुत शिकायतें मिल रही हैं. कृपया कल कोशिश करें.'),
  'Enter your reference number (like ISS-00012) and the last 4 digits of your mobile': T('Enter your reference number (like ISS-00012) and the last 4 digits of your mobile', 'तुमचा संदर्भ क्रमांक (उदा. ISS-00012) व मोबाईलचे शेवटचे 4 अंक लिहा', 'अपना संदर्भ क्रमांक (जैसे ISS-00012) और मोबाइल के आख़िरी 4 अंक लिखें'),
  'No complaint found with these details': T('No complaint found with these details', 'या माहितीची तक्रार सापडली नाही', 'इस जानकारी की कोई शिकायत नहीं मिली'),
};
const pubError = (e: unknown, L: Lang) => {
  const m = (e as Error)?.message ?? '';
  if (SERVER_MSG[m]) return SERVER_MSG[m][L];
  return e instanceof ApiError && e.status > 0 ? PW.failed[L] : PW.offline[L];
};

export function PublicPortal({ code }: { code: string }) {
  const [L, setL] = useState<Lang>(() => { const l = localStorage.getItem('lang'); return l === 'en' || l === 'hi' ? l : 'mr'; });
  const [office, setOffice] = useState<Record<string, string> | null>(null);
  const [f, setF] = useState({ name: '', phone: '', area: '', category: 'other', title: '', description: '', website: '' });
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'new' | 'status'>('new');
  const [chk, setChk] = useState({ ref: '', phone: '' });
  const [status, setStatus] = useState<Record<string, string> | null>(null);
  useEffect(() => { api.get<{ office: Record<string, string> }>(`/public/${code}`).then((r) => setOffice(r.office)).catch((e) => setError(e)); }, [code]);
  async function check(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null); setStatus(null);
    try { const r = await api.get<{ issue: Record<string, string> }>(`/public/${code}/status?ref=${encodeURIComponent(chk.ref.trim())}&phone=${encodeURIComponent(chk.phone)}`); setStatus(r.issue); } catch (err) { setError(err); } finally { setBusy(false); }
  }
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const err = error ? pubError(error, L) : null;

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    try { const r = await api.post<{ ref_no: string }>(`/public/${code}/issue`, f); setDone(r.ref_no); } catch (er) { setError(er); } finally { setBusy(false); }
  }

  return (
    <div className="min-h-full bg-gradient-to-b from-brand-50 to-slate-50 p-4">
      <div className="mx-auto max-w-lg py-6">
        <div className="mb-3 flex justify-end">
          <Segmented size="sm" value={L} onChange={setL} items={[{ k: 'mr', l: 'मराठी' }, { k: 'hi', l: 'हिंदी' }, { k: 'en', l: 'English' }]} />
        </div>
        {!office ? (err ? <div className="card p-6 text-center text-sm">{err}</div> : <Spinner />) : (
          <>
            <div className="mb-4 text-center">
              <h1 className="text-xl font-semibold">{office.leader_name}</h1>
              <p className="text-sm text-slate-600">{levelL(office.level, L, office.post_title)} · {[office.constituency, office.district].filter(Boolean).join(', ')}</p>
              <p className="mt-2 text-sm">{PW.yourProblem[L]}</p>
            </div>
            <div className="mb-3 flex justify-center">
              <Segmented value={mode} onChange={(m) => { setMode(m); setError(null); }} items={[{ k: 'new', l: PW.newC[L] }, { k: 'status', l: PW.status[L] }]} />
            </div>
            {mode === 'status' ? (
              <form onSubmit={check} className="card space-y-3 p-5">
                <ErrorNote error={err} />
                <div><label className="label" htmlFor="pp-ref">{PW.ref[L]}</label><input id="pp-ref" className="input uppercase" required placeholder="ISS-00012" value={chk.ref} onChange={(e) => setChk({ ...chk, ref: e.target.value })} /></div>
                <div><label className="label" htmlFor="pp-last4">{PW.last4[L]}</label><input id="pp-last4" className="input" required inputMode="numeric" maxLength={4} value={chk.phone} onChange={(e) => setChk({ ...chk, phone: e.target.value })} /></div>
                <button className="btn-primary w-full" disabled={busy}>{busy ? PW.checking[L] : PW.check[L]}</button>
                {status && (
                  <div className="rounded-lg bg-slate-50 p-3 text-sm">
                    <div className="font-medium">{status.ref_no}: {status.title}</div>
                    <div className="mt-1">{PW.statusL[L]}: <b>{word(ISSUE_STATUS_W, status.status, L)}</b></div>
                    <div className="text-xs text-slate-500">{PW.received[L]}: {dateL(status.created_at, L)}{status.resolved_at ? ` · ${PW.resolved[L]}: ${dateL(status.resolved_at, L)}` : status.updated_at ? ` · ${PW.lastUpdate[L]}: ${dateL(status.updated_at, L)}` : ''}</div>
                  </div>
                )}
              </form>
            ) : done ? (
              <div className="card p-6 text-center">
                <div className="text-3xl">✓</div>
                <p className="mt-2 font-medium">{PW.thanks[L]}</p>
                <p className="mt-1 text-sm text-slate-600">{T('Your reference number is', 'तुमचा संदर्भ क्रमांक', 'आपका संदर्भ क्रमांक')[L]} <b>{done}</b>{T('. The office will contact you.', ' आहे. कार्यालय तुमच्याशी संपर्क करेल.', ' है. कार्यालय आपसे संपर्क करेगा.')[L]}</p>
              </div>
            ) : (
              <form onSubmit={submit} className="card space-y-3 p-5">
                <ErrorNote error={err} />
                <div><label className="label" htmlFor="pp-name">{PW.name[L]} *</label><input id="pp-name" className="input" required value={f.name} onChange={set('name')} /></div>
                <div><label className="label" htmlFor="pp-phone">{PW.mobile[L]} *</label><input id="pp-phone" className="input" type="tel" required inputMode="numeric" value={f.phone} onChange={set('phone')} /></div>
                <div><label className="label" htmlFor="pp-area">{PW.area[L]}</label><input id="pp-area" className="input" value={f.area} onChange={set('area')} /></div>
                <div><label className="label" htmlFor="pp-cat">{PW.type[L]}</label><select id="pp-cat" className="input" value={f.category} onChange={set('category')}>{CATS.map((c) => <option key={c} value={c}>{word(ISSUE_CAT_W, c, L)}</option>)}</select></div>
                <div><label className="label" htmlFor="pp-title">{PW.short[L]} *</label><input id="pp-title" className="input" required maxLength={200} value={f.title} onChange={set('title')} /></div>
                <div><label className="label" htmlFor="pp-desc">{PW.details[L]}</label><textarea id="pp-desc" className="input min-h-28" value={f.description} onChange={set('description')} /></div>
                <input className="hidden" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} aria-hidden="true" />
                <button className="btn-primary w-full" disabled={busy}>{busy ? PW.sending[L] : PW.send[L]}</button>
                <p className="text-center text-xs text-slate-500">{PW.private[L]}</p>
              </form>
            )}
            <p className="mt-6 text-center text-xs text-slate-400">{T(`Powered by ${APP_NAME}`, `${APP_NAME} ची सेवा`, `${APP_NAME} की सेवा`)[L]}</p>
          </>
        )}
      </div>
    </div>
  );
}
