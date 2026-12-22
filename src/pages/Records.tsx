import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeftRight, Ban, Briefcase, CalendarDays, Check, ChevronLeft, ChevronRight, Contact, DoorOpen, Flag, HardHat, IndianRupee, List, ListChecks, Loader2,
  Cake, Copy, Printer, ScanLine, ScanText, UserPlus, UsersRound, X,
} from 'lucide-react';
import { RecordPage, greetMsgs, type Field } from '../components/RecordPage';
import { WaQuick } from '../components/WhatsApp';
import { VoiceAddButton } from '../components/Voice';
import { Chip, Modal, Segmented, Spinner, Stat, Tabs, printContent, toast } from '../components/ui';
import { PickContact } from '../components/PickContact';
import { ApiError, CHANGED_EVENT, api, fileUrl, fmtDate, inr, today, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { canTake, useMembers } from '../lib/members';
import { useDepartments } from '../lib/departments';
import { formatDate, phone10, rupeesInWords, waLink, type Lang } from '../lib/format';
import { GREETINGS, fillGreeting } from '../lib/greetings';
import { lhFor } from '../lib/profile';
import { ReportHeader } from '../letters/Sheet';
import { openViewer } from '../components/Viewer';
import { CATEGORIES as ISSUE_CATS } from './Issues';
import { T } from '../../shared/library/types';
import { BOOK_W, DOC_W, ISSUE_STATUS_W, DONE_W, EVENT_W, GENDER_W, MODE_W, MONEY_DIR_W, PRIORITY_W, VISIT_CAT_W, VISIT_STATUS_W, word, wordsOf } from '../lib/words';
import { chipCol } from '../lib/chips';
import { dateL, dateTimeL, timeL } from './screenWords';
import { useRefresh } from '../lib/refresh';

const uiL = (lang: string): Lang => (lang === 'mr' || lang === 'hi' ? lang : 'en');
const useTr = () => { const { lang } = useSession(); const L = uiL(lang); return { L, tr: (en: string, mr: string, hi: string) => T(en, mr, hi)[L] }; };

const PHONE = (r: Row) => (r.phone ? <span className="inline-flex items-center gap-1"><a className="text-brand-700 hover:underline" href={`tel:${r.phone}`} onClick={(e) => e.stopPropagation()}>{String(r.phone)}</a><WaQuick phone={r.phone} /></span> : null);
const VISIT_CATS = ['complaint', 'work_request', 'recommendation_letter', 'medical_help', 'invitation', 'meeting', 'greeting', 'party_work', 'other'];

// ---------- Janata Darbar: token queue ----------
export function DarbarPage() {
  const [sp, setSp] = useSearchParams();
  const view = sp.get('view') === 'register' ? 'register' : 'queue';
  const { t } = useSession();
  const { L, tr } = useTr();
  const fields: Field[] = [
    { key: 'visit_date', label: tr('Date', 'दिनांक', 'दिनांक'), type: 'date', default: today },
    { key: 'name', label: tr('Visitor name', 'भेटायला आलेल्याचे नाव', 'आगंतुक का नाम'), required: true },
    { key: 'phone', label: tr('Mobile', 'मोबाईल', 'मोबाइल'), type: 'tel' },
    { key: 'village_ward', label: tr('Village / ward', 'गाव / प्रभाग', 'गाँव / वार्ड') },
    { key: 'category', label: tr('Came for', 'कशासाठी आले', 'किस लिए आए'), type: 'select', options: VISIT_CATS, optionLabels: wordsOf(VISIT_CAT_W, L) },
    { key: 'visit_status', label: tr('Status', 'स्थिती', 'स्थिति'), type: 'select', options: ['waiting', 'meeting', 'done', 'left'], optionLabels: wordsOf(VISIT_STATUS_W, L), default: () => 'waiting' },
    { key: 'purpose', label: tr('Purpose of visit', 'भेटीचा उद्देश', 'आने का उद्देश्य'), type: 'textarea' },
    { key: 'outcome', label: tr('Outcome / what was promised', 'निष्कर्ष / काय आश्वासन दिले', 'नतीजा / क्या आश्वासन दिया'), type: 'textarea' },
  ];
  return (
    <div>
      <Tabs value={view} onChange={(k) => { if (k === 'register') sp.set('view', k); else sp.delete('view'); setSp(sp, { replace: true }); }}
        items={[{ k: 'queue', l: <><UsersRound size={15} /> {tr("Today's queue", 'आजची रांग', 'आज की कतार')}</> }, { k: 'register', l: <><List size={15} /> {tr('Visitor register', 'भेट नोंदवही', 'आगंतुक रजिस्टर')}</> }]} />
      {view === 'queue' ? <DarbarQueue /> : (
        <RecordPage
          resource="visitors" emptyText={tr('No visitors yet.', 'अजून भेटी नोंदलेल्या नाहीत.', 'अभी कोई आगंतुक दर्ज नहीं.')} title={t('Janata Darbar')} singular={tr('Visitor', 'भेट', 'आगंतुक')} icon={<UsersRound size={22} />}
          subtitle={tr('Everyone who came to meet you, by date. Search by name, mobile or village.', 'तुम्हाला भेटायला आलेले सर्व, तारखेनुसार. नाव, मोबाईल किंवा गावाने शोधा.', 'आपसे मिलने आए सभी लोग, तारीख के अनुसार. नाम, मोबाइल या गाँव से खोजें.')}
          fields={fields} dateFilter="visit_date"
          whatsapp={(r, sign) => r.phone ? { phone: String(r.phone), title: tr('Message the visitor', 'भेट दिलेल्यांना संदेश', 'आगंतुक को संदेश'), messages: greetMsgs(String(r.name ?? ''), sign, {
            mr: `आपण ${r.visit_date ? formatDate(String(r.visit_date), 'mr', 'long') : ''} रोजी कार्यालयात भेट दिली, त्याबद्दल धन्यवाद.${r.purpose ? `\nविषय: ${r.purpose}` : ''}\nआपल्या कामाचा पाठपुरावा सुरू आहे. काही माहिती लागल्यास कळवू.`,
            hi: `आप ${r.visit_date ? formatDate(String(r.visit_date), 'hi', 'long') : ''} को कार्यालय आए, इसके लिए धन्यवाद.${r.purpose ? `\nविषय: ${r.purpose}` : ''}\nआपके काम पर कार्यवाही चल रही है. कोई जानकारी चाहिए तो हम संपर्क करेंगे.`,
            en: `Thank you for visiting the office on ${r.visit_date ? formatDate(String(r.visit_date), 'en', 'long') : ''}.${r.purpose ? `\nSubject: ${r.purpose}` : ''}\nWe are following up on your work and will contact you if anything is needed.`,
          }) } : null}
          filters={[{ key: 'visit_status', label: tr('Status', 'स्थिती', 'स्थिति'), options: ['waiting', 'meeting', 'done', 'left'], labels: wordsOf(VISIT_STATUS_W, L) }]}
          columns={[
            { key: 'visit_date', label: tr('Date', 'दिनांक', 'दिनांक'), text: (r) => dateL(r.visit_date, L) },
            { key: 'name', label: tr('Visitor', 'भेट', 'आगंतुक'), render: (r) => <div><div className="font-medium">{r.token_no ? <span className="mr-1 text-xs text-slate-400">#{String(r.token_no)}</span> : null}{String(r.name)}</div><div className="text-xs text-slate-500">{String(r.village_ward ?? '')}</div></div>, text: (r) => String(r.name) },
            { key: 'phone', label: tr('Mobile', 'मोबाईल', 'मोबाइल'), render: PHONE, text: (r) => String(r.phone ?? '') },
            { key: 'purpose', label: tr('Purpose', 'उद्देश', 'उद्देश्य'), className: 'max-w-sm' },
            chipCol('visit_status', tr('Status', 'स्थिती', 'स्थिति'), VISIT_STATUS_W, L),
          ]}
        />
      )}
    </div>
  );
}

function DarbarQueue() {
  const { base, mayRes } = useOffice();
  // Darbar at View: the queue only, no token form or status buttons (the server refuses them).
  const canWrite = mayRes('visitors', 'write');
  const { L, tr } = useTr();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const [date, setDate] = useState(today());
  const [rows, setRows] = useState<Row[] | null>(null);
  const [f, setF] = useState({ name: '', phone: '', village_ward: '', purpose: '', category: 'complaint' });
  const [hist, setHist] = useState<{ issues: Row[]; visits: Row[] } | null>(null);
  const [busy, setBusy] = useState(false);
  // Visits being saved to citizens or turned into an issue (one tap only), and visits already saved to citizens.
  const [working, setWorking] = useState<Set<string>>(() => new Set());
  const [saved, setSaved] = useState<Set<string>>(() => new Set());
  const inFlight = useRef(new Set<string>());
  const once = async (key: string, fn: () => Promise<void>) => {
    if (inFlight.current.has(key)) return;
    inFlight.current.add(key); setWorking(new Set(inFlight.current));
    try { await fn(); } catch (err) { toast((err as Error).message, 'error'); } finally { inFlight.current.delete(key); setWorking(new Set(inFlight.current)); }
  };
  const load = useCallback(() => {
    api.get<{ items: Row[] }>(`${base}/r/visitors?visit_date=${date}&limit=500`).then((r) => setRows(r.items)).catch(() => setRows((x) => x ?? []));
  }, [base, date]);
  useEffect(() => { load(); const h = setInterval(load, 30000); return () => clearInterval(h); }, [load]);
  useRefresh(load);
  useEffect(() => { if (sp.get('new') === '1') { document.getElementById('darbar-name')?.focus(); sp.delete('new'); setSp(sp, { replace: true }); } }, [sp, setSp]);
  useEffect(() => {
    const p = phone10(f.phone);
    if (p.length !== 10) { setHist(null); return; }
    api.get<{ issues: Row[]; visits: Row[] }>(`${base}/citizen-history?phone=${p}`).then(setHist).catch(() => setHist(null));
    api.get<{ items: Row[] }>(`${base}/r/citizens?q=${p}&limit=1`).then((r) => {
      const c = r.items[0];
      if (c) setF((x) => ({ ...x, name: x.name || String(c.name ?? ''), village_ward: x.village_ward || String(c.village_ward ?? '') }));
    }).catch(() => {});
  }, [f.phone, base]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim() || inFlight.current.has('token')) return;
    inFlight.current.add('token');
    setBusy(true);
    try {
      const r = await api.post<{ id: string; token_no: number }>(`${base}/r/visitors`, { ...f, visit_date: date });
      toast(T(`Token ${r.token_no} given to ${f.name}`, `${f.name} यांना टोकन ${r.token_no} दिले`, `${f.name} को टोकन ${r.token_no} दिया`)[L]);
      setF({ name: '', phone: '', village_ward: '', purpose: '', category: 'complaint' });
      document.getElementById('darbar-name')?.focus();
      load();
    } catch (err) { toast((err as Error).message, 'error'); } finally { inFlight.current.delete('token'); setBusy(false); }
  }
  async function setStatus(r: Row, s: string) {
    let outcome: string | null = null;
    if (s === 'done') { outcome = prompt(tr('What was decided or promised? (optional)', 'काय ठरले किंवा काय आश्वासन दिले? (ऐच्छिक)', 'क्या तय हुआ या क्या आश्वासन दिया? (वैकल्पिक)'), String(r.outcome ?? '')); if (outcome === null) return; }
    await api.post(`${base}/darbar/${r.id}/status`, { status: s });
    if (outcome) await api.patch(`${base}/r/visitors/${r.id}`, { outcome });
    load();
  }
  const toIssue = (r: Row) => once('issue:' + r.id, async () => {
    const res = await api.post<{ id: string }>(`${base}/r/issues`, {
      title: String(r.purpose || T(`Request from ${r.name}`, `${r.name} यांची मागणी`, `${r.name} की माँग`)[L]).slice(0, 140), description: r.purpose, source: 'janata_darbar',
      citizen_name: r.name, citizen_phone: r.phone, area: r.village_ward, category: ISSUE_CATS.includes(String(r.category)) ? r.category : 'other',
    });
    await api.patch(`${base}/r/visitors/${r.id}`, { issue_id: res.id });
    nav(`${base}/issues/${res.id}`);
  });
  // The same person (name + mobile, or name + village) is never added twice: the server answers citizen_exists.
  const saveCitizen = (r: Row) => once('cit:' + r.id, async () => {
    try {
      await api.post(`${base}/r/citizens`, { name: r.name, phone: r.phone, village_ward: r.village_ward });
      toast(tr('Added to citizens', 'नागरिकांमध्ये जोडले', 'नागरिकों में जोड़ा'));
    } catch (err) {
      if (!(err instanceof ApiError && err.code === 'citizen_exists')) throw err;
      toast(tr('Already in citizens', 'आधीच नागरिकांमध्ये आहे', 'पहले से नागरिकों में हैं'));
    }
    setSaved((s) => new Set(s).add(String(r.id)));
  });

  const by = (s: string) => (rows ?? []).filter((r) => (r.visit_status || 'waiting') === s);
  const waiting = by('waiting'), meeting = by('meeting'), done = [...by('done'), ...by('left')];
  const isToday = date === today();

  const Card = ({ r }: { r: Row }) => (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-base font-bold text-brand-700">{String(r.token_no ?? '-')}</div>
        <div className="min-w-0 flex-1">
          <div className="truncate font-medium text-slate-900">{String(r.name)}</div>
          <div className="truncate text-xs text-slate-500">{[r.village_ward, r.phone, r.category ? word(VISIT_CAT_W, r.category, L) : null].filter(Boolean).join(' · ')}</div>
          {r.purpose ? <p className="mt-1 line-clamp-2 text-sm text-slate-700">{String(r.purpose)}</p> : null}
          {r.outcome ? <p className="mt-1 text-xs text-emerald-700">✓ {String(r.outcome)}</p> : null}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {canWrite && (r.visit_status || 'waiting') === 'waiting' && <button className="btn-primary btn-sm" onClick={() => setStatus(r, 'meeting')}><DoorOpen size={14} /> {tr('Call in', 'आत बोलवा', 'अंदर बुलाएँ')}</button>}
        {canWrite && r.visit_status === 'meeting' && <button className="btn-primary btn-sm" onClick={() => setStatus(r, 'done')}><Check size={14} /> {tr('Done', 'झाले', 'हो गया')}</button>}
        {canWrite && ['waiting', 'meeting', undefined, null, ''].includes(r.visit_status as string) && <button className="btn-ghost btn-sm" onClick={() => setStatus(r, 'left')}><X size={14} /> {tr('Left', 'निघून गेले', 'चले गए')}</button>}
        {r.issue_id
          ? <button className="btn-ghost btn-sm" onClick={() => nav(`${base}/issues/${r.issue_id}`)}><Flag size={14} /> {tr('View issue', 'तक्रार पाहा', 'शिकायत देखें')}</button>
          : canWrite && mayRes('issues', 'write') && <button className="btn-outline btn-sm" disabled={working.has('issue:' + r.id)} onClick={() => toIssue(r)}><Flag size={14} /> {tr('Make issue', 'तक्रार नोंदवा', 'शिकायत दर्ज करें')}</button>}
        {r.phone && mayRes('citizens', 'write') ? saved.has(String(r.id))
          ? <span className="btn-ghost btn-sm pointer-events-none text-emerald-700" title={tr('In citizens', 'नागरिकांमध्ये आहे', 'नागरिकों में है')}><Check size={14} /></span>
          : <button className="btn-ghost btn-sm" disabled={working.has('cit:' + r.id)} onClick={() => saveCitizen(r)} title={tr('Save to citizens', 'नागरिकांमध्ये जतन करा', 'नागरिकों में सहेजें')} aria-label={tr('Save to citizens', 'नागरिकांमध्ये जतन करा', 'नागरिकों में सहेजें')}><UserPlus size={14} /></button> : null}
      </div>
    </div>
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{tr('Janata Darbar', 'जनता दरबार', 'जनता दरबार')}</h1>
          <p className="text-sm text-slate-500">{tr('Give a token, call people in order, and turn requests into tracked issues.', 'टोकन द्या, क्रमाने लोकांना बोलवा, आणि मागण्यांची तक्रार म्हणून नोंद करून पाठपुरावा करा.', 'टोकन दें, क्रम से लोगों को बुलाएँ, और माँगों को शिकायत बनाकर आगे बढ़ाएँ.')}</p>
        </div>
        <div className="flex items-center gap-1">
          <button className="btn-ghost px-2" onClick={() => setDate(new Date(Date.parse(date) - 864e5).toISOString().slice(0, 10))} aria-label={tr('Previous day', 'मागील दिवस', 'पिछला दिन')}><ChevronLeft size={18} /></button>
          <input type="date" className="input w-auto" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
          <button className="btn-ghost px-2" onClick={() => setDate(new Date(Date.parse(date) + 864e5).toISOString().slice(0, 10))} aria-label={tr('Next day', 'पुढील दिवस', 'अगला दिन')}><ChevronRight size={18} /></button>
          {!isToday && <button className="btn-ghost btn-sm" onClick={() => setDate(today())}>{tr('Today', 'आज', 'आज')}</button>}
        </div>
      </div>
      {canWrite && <form onSubmit={add} className="card mb-4 grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_2fr_auto]">
        <input id="darbar-name" className="input" placeholder={`${tr('Visitor name', 'भेटायला आलेल्याचे नाव', 'आगंतुक का नाम')} *`} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
        <div className="flex items-center gap-1">
          <input className="input" placeholder={tr('Mobile', 'मोबाईल', 'मोबाइल')} inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
          <PickContact L={L} onPick={(c) => setF((x) => ({ ...x, phone: c.phone, name: x.name || c.name }))} />
        </div>
        <input className="input" placeholder={tr('Village / ward', 'गाव / प्रभाग', 'गाँव / वार्ड')} value={f.village_ward} onChange={(e) => setF({ ...f, village_ward: e.target.value })} />
        <select className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{VISIT_CATS.map((c) => <option key={c} value={c}>{word(VISIT_CAT_W, c, L)}</option>)}</select>
        <input className="input" placeholder={tr('Purpose of visit', 'भेटीचा उद्देश', 'आने का उद्देश्य')} value={f.purpose} onChange={(e) => setF({ ...f, purpose: e.target.value })} />
        <button className="btn-primary" disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />} {tr('Give token', 'टोकन द्या', 'टोकन दें')}</button>
        {hist && (hist.visits.length > 0 || hist.issues.length > 0) && (
          <div className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-900 sm:col-span-2 lg:col-span-6">
            {(() => { const openN = hist.issues.filter((i) => !['resolved', 'closed', 'rejected'].includes(String(i.status))).length; const v = hist.visits.length, n = hist.issues.length;
              return T(`Known visitor: ${v} earlier visit${v === 1 ? '' : 's'}${n ? `, ${n} issue${n === 1 ? '' : 's'} (${openN} open)` : ''}.`, `ओळखीचे: आधी ${v} भेटी${n ? `, ${n} तक्रारी (${openN} प्रलंबित)` : ''}.`, `पहचाने हुए: पहले ${v} बार आए${n ? `, ${n} शिकायतें (${openN} खुली)` : ''}.`)[L]; })()}
            {hist.issues[0] ? <> {tr('Latest:', 'शेवटची:', 'पिछली:')} <button type="button" className="font-medium underline" onClick={() => nav(`${base}/issues/${hist.issues[0].id}`)}>{String(hist.issues[0].ref_no)} {String(hist.issues[0].title)}</button></> : null}
          </div>
        )}
      </form>}
      {!rows ? <Spinner /> : (
        <div className="grid gap-4 lg:grid-cols-3">
          {[
            { k: tr('Waiting', 'प्रतीक्षेत', 'प्रतीक्षा में'), items: waiting, tone: 'bg-amber-400' },
            { k: tr('With leader', 'भेटीत', 'मुलाक़ात में'), items: meeting, tone: 'bg-sky-500' },
            { k: tr('Done', 'झाले', 'हो गया'), items: done, tone: 'bg-emerald-500' },
          ].map((col) => (
            <div key={col.k} className="rounded-2xl bg-slate-200/50 p-3">
              <div className="mb-2 flex items-center gap-2 px-1 text-sm font-semibold text-slate-700"><span className={`h-2.5 w-2.5 rounded-full ${col.tone}`} />{col.k}<span className="text-slate-400">{col.items.length}</span></div>
              <div className="space-y-2">
                {col.items.length === 0 ? <div className="rounded-xl border border-dashed border-slate-300 py-6 text-center text-xs text-slate-400">{tr('No one', 'कोणी नाही', 'कोई नहीं')}</div> : col.items.map((r) => <Card key={r.id} r={r} />)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Citizens ----------
export function CitizensPage() {
  const { t, lang } = useSession();
  const { profile, office } = useBrand();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'mr';
  const { L: UL, tr } = useTr();
  const leader = lhFor(profile, office, L).name || office.leader_name;
  const nav = useNavigate();
  const { base, mayRes } = useOffice();
  const [dups, setDups] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  return (<>
    {dups && <CitizenRepeats onClose={() => setDups(false)} onMerged={() => setReloadKey((k) => k + 1)} />}
    <RecordPage
      resource="citizens" reloadKey={reloadKey}
      extraActions={mayRes('citizens', 'remove') ? <button className="btn-ghost btn-sm min-h-10" onClick={() => setDups(true)} title={tr('Find the same person saved twice', 'दोनदा जतन झालेली एकच व्यक्ती शोधा', 'दो बार सहेजा गया एक ही व्यक्ति खोजें')}><Copy size={15} /><span className="hidden sm:inline">{tr('Repeats', 'दुबार नोंदी', 'दोहरी प्रविष्टियाँ')}</span></button> : null}
      emptyText={tr('No citizens yet.', 'अजून नागरिक नोंदलेले नाहीत.', 'अभी कोई नागरिक दर्ज नहीं.')} title={t('Citizens')} singular={tr('Citizen', 'नागरिक', 'नागरिक')} icon={<Contact size={22} />}
      subtitle={tr('Your own contact book of people in your area. Keep only what people have agreed to share.', 'तुमच्या भागातील लोकांची तुमची स्वतःची संपर्क वही. लोकांनी देण्यास संमती दिलेलीच माहिती ठेवा.', 'आपके क्षेत्र के लोगों की आपकी अपनी संपर्क पुस्तिका. वही जानकारी रखें जो लोगों ने देने की सहमति दी है.')}
      importable
      fields={[
        { key: 'name', label: tr('Name', 'नाव', 'नाम'), required: true },
        { key: 'phone', label: tr('Mobile', 'मोबाईल', 'मोबाइल'), type: 'tel' },
        { key: 'village_ward', label: tr('Village / ward', 'गाव / प्रभाग', 'गाँव / वार्ड') },
        { key: 'gender', label: tr('Gender', 'लिंग', 'लिंग'), type: 'select', options: ['female', 'male', 'other'], optionLabels: wordsOf(GENDER_W, UL) },
        { key: 'dob', label: tr('Date of birth', 'जन्मतारीख', 'जन्म तिथि'), type: 'date', hint: tr('Used for birthday reminders on the dashboard', 'डॅशबोर्डवर वाढदिवसाची आठवण देण्यासाठी', 'डैशबोर्ड पर जन्मदिन की याद के लिए') },
        { key: 'anniversary', label: tr('Wedding anniversary', 'लग्नाचा वाढदिवस', 'शादी की सालगिरह'), type: 'date' },
        { key: 'occupation', label: tr('Occupation', 'व्यवसाय', 'व्यवसाय'), suggest: UL === 'mr' ? ['शेतकरी', 'व्यवसाय', 'नोकरी', 'विद्यार्थी', 'गृहिणी', 'मजूर', 'निवृत्त', 'व्यावसायिक'] : UL === 'hi' ? ['किसान', 'व्यापार', 'नौकरी', 'विद्यार्थी', 'गृहिणी', 'मज़दूर', 'सेवानिवृत्त', 'पेशेवर'] : ['Farmer', 'Business', 'Service', 'Student', 'Homemaker', 'Labour', 'Retired', 'Professional'] },
        { key: 'email', label: tr('Email', 'ईमेल', 'ईमेल'), type: 'email' },
        { key: 'tags', label: tr('Tags', 'ओळख खुणा', 'टैग'), placeholder: tr('e.g. senior citizen, SHG, youth, influencer', 'उदा. ज्येष्ठ नागरिक, बचत गट, युवा, प्रभावी व्यक्ती', 'जैसे वरिष्ठ नागरिक, स्वयं सहायता समूह, युवा, प्रभावशाली') },
        { key: 'address', label: tr('Address', 'पत्ता', 'पता'), full: true },
        { key: 'notes', label: tr('Notes', 'नोंदी', 'नोट्स'), type: 'textarea' },
      ]}
      filters={[{ key: 'gender', label: tr('Gender', 'लिंग', 'लिंग'), options: ['female', 'male', 'other'], labels: wordsOf(GENDER_W, UL) }]}
      columns={[
        { key: 'name', label: tr('Name', 'नाव', 'नाम'), render: (r) => <div><div className="font-medium">{String(r.name)}</div><div className="text-xs text-slate-500">{[r.occupation, r.tags].filter(Boolean).join(' · ')}</div></div>, text: (r) => String(r.name) },
        { key: 'phone', label: tr('Mobile', 'मोबाईल', 'मोबाइल'), render: PHONE, text: (r) => String(r.phone ?? '') },
        { key: 'village_ward', label: tr('Village / ward', 'गाव / प्रभाग', 'गाँव / वार्ड') },
        { key: 'dob', label: tr('Birthday', 'वाढदिवस', 'जन्मदिन'), text: (r) => (r.dob ? formatDate(String(r.dob), UL, 'long').replace(/ \d{4}$/, '') : '') },
      ]}
      detailActions={(r) => (<>
        {r.phone && r.dob ? <a className="btn-outline btn-sm" target="_blank" rel="noreferrer" href={waLink(r.phone, fillGreeting(GREETINGS[0].text[L], String(r.name), leader))}><Cake size={14} /> {tr('Birthday wish', 'वाढदिवसाच्या शुभेच्छा', 'जन्मदिन की बधाई')}</a> : null}
        <button className="btn-outline btn-sm" onClick={() => nav(`${base}/issues?new=1`)}><Flag size={14} /> {tr('New issue', 'नवी तक्रार', 'नई शिकायत')}</button>
      </>)}
      detail={(r) => <CitizenHistory phone={r.phone as string} />}
    />
  </>);
}

/** The same person saved more than once (same name, and same mobile, or no mobile and same village): join them into one. */
function CitizenRepeats({ onClose, onMerged }: { onClose: () => void; onMerged: () => void }) {
  const { base } = useOffice();
  const { L, tr } = useTr();
  const [groups, setGroups] = useState<Row[][] | null>(null);
  const [keep, setKeep] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState<number | null>(null);
  const load = useCallback(() => {
    api.get<{ groups: Row[][] }>(`${base}/citizens/duplicates`).then((r) => { setGroups(r.groups); setKeep({}); }).catch((e) => { toast((e as Error).message, 'error'); setGroups([]); });
  }, [base]);
  useEffect(load, [load]);
  // By default keep the entry with the most details filled in.
  const filled = (r: Row) => ['phone', 'email', 'village_ward', 'address', 'gender', 'occupation', 'dob', 'anniversary', 'tags', 'notes'].filter((k) => r[k]).length;
  const best = (g: Row[]) => String([...g].sort((a, b) => filled(b) - filled(a))[0].id);
  async function merge(i: number, g: Row[]) {
    if (busy !== null) return;
    const k = keep[i] ?? best(g);
    setBusy(i);
    try {
      await api.post(`${base}/citizens/merge`, { keep: k, remove: g.map((r) => String(r.id)).filter((id) => id !== k) });
      toast(tr('Joined into one entry', 'एकाच नोंदीत जोडले', 'एक प्रविष्टि में जोड़ा'));
      onMerged();
      load();
    } catch (e) { toast((e as Error).message, 'error'); } finally { setBusy(null); }
  }
  return (
    <Modal title={tr('Same person saved more than once', 'एकच व्यक्ती अनेकदा जतन', 'एक ही व्यक्ति कई बार सहेजा')} onClose={onClose} wide>
      {!groups ? <Spinner /> : !groups.length ? (
        <p className="py-6 text-center text-sm text-slate-500">{tr('No repeats found. Every citizen is saved once.', 'दुबार नोंदी नाहीत. प्रत्येक नागरिक एकदाच जतन आहे.', 'कोई दोहरी प्रविष्टि नहीं. हर नागरिक एक बार सहेजा है.')}</p>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-slate-600">{tr('Choose the entry to keep. Details missing in it are copied from the others, then the others are removed.', 'ठेवायची नोंद निवडा. तिच्यात नसलेली माहिती इतर नोंदींतून घेतली जाईल, मग इतर नोंदी काढल्या जातील.', 'रखने वाली प्रविष्टि चुनें. उसमें न हो वह जानकारी बाकी से ली जाएगी, फिर बाकी हटा दी जाएँगी.')}</p>
          {groups.map((g, i) => {
            const k = keep[i] ?? best(g);
            return (
              <div key={String(g[0].id)} className="rounded-xl border border-slate-200 p-3">
                {g.map((r) => (
                  <label key={String(r.id)} className="flex cursor-pointer items-start gap-2 py-1 text-sm">
                    <input type="radio" className="mt-1" name={`keep-${i}`} checked={k === r.id} onChange={() => setKeep((x) => ({ ...x, [i]: String(r.id) }))} />
                    <span><span className="font-medium">{String(r.name)}</span>
                      <span className="text-slate-500"> · {[r.phone, r.village_ward, r.occupation].filter(Boolean).join(' · ') || '—'} · {dateL(String(r.created_at ?? '').slice(0, 10), L)}</span></span>
                  </label>
                ))}
                <div className="mt-2 flex justify-end"><button className="btn-primary btn-sm" disabled={busy !== null} onClick={() => merge(i, g)}>{busy === i ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} {tr(`Join ${g.length} into one`, `${g.length} नोंदी एकत्र करा`, `${g.length} को एक करें`)}</button></div>
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}

function CitizenHistory({ phone }: { phone?: string }) {
  const { base } = useOffice();
  const { L, tr } = useTr();
  const nav = useNavigate();
  const [h, setH] = useState<{ issues: Row[]; visits: Row[] } | null>(null);
  useEffect(() => { if (phone) api.get<{ issues: Row[]; visits: Row[] }>(`${base}/citizen-history?phone=${encodeURIComponent(phone)}`).then(setH).catch(() => {}); }, [base, phone]);
  if (!phone || !h || (!h.issues.length && !h.visits.length)) return null;
  return (
    <div className="rounded-xl border border-slate-200 p-3">
      <h4 className="mb-2 text-sm font-semibold text-slate-700">{tr('History', 'इतिहास', 'इतिहास')}</h4>
      <ul className="space-y-1.5 text-sm">
        {h.issues.map((i) => <li key={i.id}><button className="text-left hover:text-brand-700" onClick={() => nav(`${base}/issues/${i.id}`)}><span className="font-mono text-xs text-slate-400">{String(i.ref_no)}</span> {String(i.title)} <Chip value={i.status} text={word(ISSUE_STATUS_W, i.status, L)} /></button></li>)}
        {h.visits.slice(0, 5).map((v) => <li key={v.id} className="text-xs text-slate-500">{tr('Darbar visit', 'दरबार भेट', 'दरबार भेंट')} {dateL(v.visit_date, L)}: {String(v.purpose ?? '')}</li>)}
      </ul>
    </div>
  );
}

// ---------- Development works ----------
const WORK_STATUS = ['proposed', 'sanctioned', 'tendered', 'in_progress', 'completed', 'stalled'];
const FUNDS = ['MLA LAD', 'MP LAD', 'DPDC', '15th Finance Commission', 'Gram Panchayat fund', 'Zilla Parishad cess', 'State scheme', 'Central scheme', 'CSR', 'Municipal fund'];
export function WorksPage() {
  const { t } = useSession();
  return (
    <RecordPage
      resource="works" title={t('Development works')} singular="Work" icon={<HardHat size={22} />}
      subtitle="Track every road, building and scheme work from proposal to completion. Add before/after photos to each work."
      filters={[{ key: 'status', label: 'Status', options: WORK_STATUS }]}
      header={(rows) => {
        const s = rows.reduce((a, r) => ({ sanc: a.sanc + Number(r.sanctioned_amount || 0), spent: a.spent + Number(r.spent_amount || 0) }), { sanc: 0, spent: 0 });
        return (
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Works shown" value={rows.length} />
            <Stat label="Completed" value={rows.filter((r) => r.status === 'completed').length} tone="green" />
            <Stat label="Sanctioned" value={inr(s.sanc)} />
            <Stat label="Spent" value={inr(s.spent)} hint={s.sanc ? `${Math.round((s.spent / s.sanc) * 100)}% of sanctioned` : undefined} />
          </div>
        );
      }}
      fields={[
        { key: 'title', label: 'Work name', required: true, full: true },
        { key: 'location', label: 'Location' },
        { key: 'fund_source', label: 'Fund source', suggest: FUNDS },
        { key: 'sanctioned_amount', label: 'Sanctioned amount (₹)', type: 'number' },
        { key: 'spent_amount', label: 'Spent so far (₹)', type: 'number' },
        { key: 'status', label: 'Status', type: 'select', options: WORK_STATUS, required: true, default: () => 'proposed' },
        { key: 'progress', label: 'Progress %', type: 'number' },
        { key: 'department', label: 'Department / agency' },
        { key: 'contractor', label: 'Contractor' },
        { key: 'start_date', label: 'Start date', type: 'date' },
        { key: 'end_date', label: 'Target end date', type: 'date' },
        { key: 'notes', label: 'Notes', type: 'textarea' },
      ]}
      columns={[
        { key: 'title', label: 'Work', render: (r) => <div><div className="font-medium">{String(r.title)}</div><div className="text-xs text-slate-500">{[r.location, r.fund_source].filter(Boolean).join(' · ')}</div></div>, text: (r) => String(r.title) },
        { key: 'status', label: 'Status', chip: true },
        { key: 'progress', label: 'Progress', text: (r) => `${Number(r.progress || 0)}%`, render: (r) => (
          <div className="w-24"><div className="h-1.5 rounded bg-slate-200"><div className="h-1.5 rounded bg-brand-500" style={{ width: `${Math.min(100, Number(r.progress || 0))}%` }} /></div><div className="mt-0.5 text-xs text-slate-500">{Number(r.progress || 0)}%</div></div>
        ) },
        { key: 'sanctioned_amount', label: 'Sanctioned', text: (r) => inr(r.sanctioned_amount), className: 'text-right whitespace-nowrap' },
        { key: 'end_date', label: 'Target', text: (r) => fmtDate(r.end_date) },
      ]}
    />
  );
}

// ---------- Inward / outward register ----------
export const DOC_STATUS = ['open', 'pending_reply', 'replied', 'closed'];
export const docFields = (depts: string[], hideProject = true, L: Lang = 'en'): Field[] => {
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  return [
    { key: 'direction', label: tr('Type', 'प्रकार', 'प्रकार'), type: 'select', options: ['inward', 'outward', 'internal'], optionLabels: wordsOf(DOC_W, L), required: true, default: () => 'inward' },
    { key: 'doc_date', label: tr('Date', 'दिनांक', 'दिनांक'), type: 'date', default: today },
    { key: 'subject', label: tr('Subject', 'विषय', 'विषय'), required: true, full: true },
    { key: 'from_to', label: tr('From / to', 'कडून / कडे', 'से / को') },
    { key: 'ref_no', label: tr('Their letter no. / reference', 'त्यांचा पत्र क्रमांक / संदर्भ', 'उनका पत्र क्रमांक / संदर्भ') },
    { key: 'department', label: tr('Department', 'विभाग', 'विभाग'), suggest: depts },
    { key: 'category', label: tr('Category', 'वर्गवारी', 'श्रेणी'), suggest: L === 'mr' ? ['शासकीय पत्र', 'शासन निर्णय / परिपत्रक', 'अर्ज', 'तक्रार', 'निमंत्रण', 'न्यायालयीन', 'बिल / पावती', 'पत्र', 'अंदाजपत्रक', 'मंजुरी आदेश', 'कार्यारंभ आदेश', 'उत्तर'] : L === 'hi' ? ['सरकारी पत्र', 'शासनादेश / परिपत्र', 'आवेदन', 'शिकायत', 'निमंत्रण', 'न्यायालय / कानूनी', 'बिल / रसीद', 'पत्र', 'प्राक्कलन', 'स्वीकृति आदेश', 'कार्यादेश', 'जवाब'] : ['Government letter', 'GR / Circular', 'Application', 'Complaint', 'Invitation', 'Court / legal', 'Bill / receipt', 'Letter', 'Estimate', 'Sanction order', 'Work order', 'Reply'] },
    { key: 'status', label: tr('Status', 'स्थिती', 'स्थिति'), type: 'select', options: DOC_STATUS, optionLabels: wordsOf(DOC_W, L), required: true, default: () => 'open' },
    { key: 'due_date', label: tr('Reply by', 'उत्तर देण्याची तारीख', 'जवाब देने की तिथि'), type: 'date' },
    { key: 'notes', label: tr('Notes', 'नोंदी', 'नोट्स'), type: 'textarea' },
    { key: 'ocr_text', label: tr('Text of the paper (searchable)', 'कागदावरील मजकूर (शोधता येतो)', 'कागज़ का टेक्स्ट (खोजा जा सकता है)'), type: 'textarea' },
    { key: 'file', label: tr('Scanned copy (PDF or photo, made smaller before upload)', 'स्कॅन प्रत (PDF किंवा फोटो, अपलोडपूर्वी लहान केली जाते)', 'स्कैन प्रति (PDF या फोटो, अपलोड से पहले छोटी की जाती है)'), type: 'file', full: true },
    { key: 'project_id', label: tr('Project', 'प्रकल्प', 'परियोजना'), hidden: hideProject },
  ];
};

export function DocumentsPage() {
  const { base, mayDo, mayRes } = useOffice();
  const { t } = useSession();
  const { L, tr } = useTr();
  const nav = useNavigate();
  const depts = useDepartments();
  const S = DOC_STATUS;
  return (
    <RecordPage
      resource="documents" emptyText={tr('No papers yet.', 'अजून पत्रे नोंदलेली नाहीत.', 'अभी कोई पत्र दर्ज नहीं.')} title={t('Inward / outward')} singular={tr('Paper', 'पत्र', 'पत्र')} icon={<ArrowLeftRight size={22} />}
      subtitle={tr('Register of letters and papers received and sent. Scan a paper with the phone camera and its text becomes searchable.', 'आलेल्या व पाठवलेल्या पत्रांची नोंदवही. फोनच्या कॅमेऱ्याने कागद स्कॅन केल्यास त्यातील मजकूर शोधता येतो.', 'आए और भेजे गए पत्रों का रजिस्टर. फोन कैमरे से कागज़ स्कैन करें तो उसका टेक्स्ट खोजा जा सकता है.')}
      dateFilter="doc_date"
      extraActions={<button className="btn-outline" onClick={() => nav(`${base}/scan`)}><ScanLine size={16} /> {tr('Scan paper', 'कागद स्कॅन करा', 'कागज़ स्कैन करें')}</button>}
      filters={[{ key: 'direction', label: tr('Type', 'प्रकार', 'प्रकार'), options: ['inward', 'outward', 'internal'], labels: wordsOf(DOC_W, L) }, { key: 'status', label: tr('Status', 'स्थिती', 'स्थिति'), options: [...S, 'cancelled'], labels: wordsOf(DOC_W, L) }, { key: 'department', label: tr('Department', 'विभाग', 'विभाग'), options: depts }]}
      fields={docFields(depts, true, L)}
      columns={[
        { key: 'reg_no', label: tr('Register no.', 'नोंद क्रमांक', 'रजिस्टर क्रमांक'), text: (r) => String(r.reg_no ?? ''), render: (r) => r.reg_no ? <span className={`font-mono text-xs font-medium ${r.status === 'cancelled' ? 'text-slate-400 line-through' : r.direction === 'inward' ? 'text-sky-700' : 'text-violet-700'}`}>{String(r.reg_no)}</span> : null },
        { key: 'doc_date', label: tr('Date', 'दिनांक', 'दिनांक'), text: (r) => dateL(r.doc_date, L) },
        chipCol('direction', tr('Type', 'प्रकार', 'प्रकार'), DOC_W, L),
        { key: 'subject', label: tr('Subject', 'विषय', 'विषय'), render: (r) => <div><div className="font-medium">{String(r.subject)}</div><div className="text-xs text-slate-500">{[r.from_to, r.ref_no, r.category].filter(Boolean).join(' · ')}</div></div>, text: (r) => String(r.subject) },
        chipCol('status', tr('Status', 'स्थिती', 'स्थिति'), DOC_W, L),
        { key: 'file_name', label: tr('File', 'फाईल', 'फ़ाइल'), text: (r) => (r.file_key ? tr('Has file', 'फाईल आहे', 'फ़ाइल है') : ''), render: (r) => r.file_key ? <a className="inline-flex min-h-10 items-center text-brand-700 hover:underline" href={fileUrl(base, r.file_key, true)} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>{tr('Open', 'उघडा', 'खोलें')}</a> : null },
      ]}
      detailActions={(r, reload) => (<>
        {r.project_id ? <button className="btn-outline btn-sm" onClick={() => nav(`${base}/projects/${r.project_id}`)}><HardHat size={14} /> {tr('Open project', 'प्रकल्प उघडा', 'परियोजना खोलें')}</button> : null}
        {r.direction === 'inward' && r.status !== 'replied' && mayRes('letters', 'write') && (
          <button className="btn-outline btn-sm" onClick={() => nav(`${base}/letters/new?tpl=reply_ack&doc=${r.id}`)}>{tr('Write reply', 'उत्तर लिहा', 'जवाब लिखें')}</button>
        )}
        {r.status !== 'replied' && r.status !== 'cancelled' && r.direction === 'inward' && mayRes('documents', 'write') && <button className="btn-ghost btn-sm" onClick={async () => { try { await api.patch(`${base}/r/documents/${r.id}`, { status: 'replied' }); } catch (e) { toast((e as Error).message, 'error'); return; } reload(); }}><Check size={14} /> {tr('Mark replied', 'उत्तर दिले', 'जवाब दिया')}</button>}
        {r.status !== 'cancelled' && mayDo('papers.cancel') && <button className="btn-ghost btn-sm text-red-600" onClick={async () => {
          const reason = prompt(tr('Register entries are never deleted. Why is this entry cancelled?', 'नोंदवहीतील नोंदी कधीही पुसल्या जात नाहीत. ही नोंद रद्द का करत आहात?', 'रजिस्टर की प्रविष्टियाँ कभी नहीं मिटाई जातीं. यह प्रविष्टि क्यों रद्द कर रहे हैं?'));
          if (!reason?.trim()) return;
          try { await api.patch(`${base}/r/documents/${r.id}`, { status: 'cancelled', cancel_reason: reason.trim() }); toast(tr('Entry marked cancelled', 'नोंद रद्द केली', 'प्रविष्टि रद्द की')); reload(); } catch (e) { toast((e as Error).message, 'error'); }
        }}><Ban size={14} /> {tr('Cancel entry', 'नोंद रद्द करा', 'प्रविष्टि रद्द करें')}</button>}
      </>)}
      detail={(r) => r.status === 'cancelled' ? <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800"><b>{tr('Cancelled.', 'रद्द.', 'रद्द.')}</b> {String(r.cancel_reason ?? '')}</div> : r.file_key && /\.(jpe?g|png|webp)$/i.test(String(r.file_name)) ? <button type="button" className="block w-full" onClick={() => openViewer({ url: fileUrl(base, r.file_key, true), name: String(r.file_name ?? '') })}><img src={fileUrl(base, r.file_key, true)} alt="" className="max-h-96 w-full rounded-lg border border-slate-200 object-contain" /></button> : r.ocr_text ? <div className="flex items-center gap-1 text-xs text-slate-500"><ScanText size={13} /> {tr('Text of this paper is saved and searchable.', 'या कागदावरील मजकूर जतन केला आहे व शोधता येतो.', 'इस कागज़ का टेक्स्ट सहेजा गया है और खोजा जा सकता है.')}</div> : null}
    />
  );
}

// ---------- Tasks ----------
export function TasksPage() {
  const { base, mayRes } = useOffice();
  const nav = useNavigate();
  const { t, me } = useSession();
  const { L, tr } = useTr();
  const members = useMembers();
  const [who, setWho] = useState<'all' | 'mine'>('all');
  const names = useMemo(() => Object.fromEntries(members.map((m) => [String(m.user_id), String(m.full_name)])), [members]);
  const query = useMemo<Record<string, string>>(() => { const q: Record<string, string> = {}; if (who === 'mine' && me?.user) q.assigned_to = String(me.user.id); return q; }, [who, me?.user]);
  return (
    <RecordPage
      key={who}
      resource="tasks" emptyText={tr('No tasks yet.', 'अजून कामे नाहीत.', 'अभी कोई कार्य नहीं.')} title={t('Tasks & reminders')} singular={tr('Task', 'काम', 'कार्य')} icon={<ListChecks size={22} />}
      subtitle={tr('The office to-do list and every follow-up reminder set on projects, RTI and papers. Assign work and set a due date.', 'कार्यालयाची कामांची यादी आणि प्रकल्प, माहिती अधिकार व पत्रांवरील प्रत्येक पाठपुराव्याची आठवण. काम सोपवा व तारीख ठरवा.', 'कार्यालय की कार्य सूची और परियोजना, RTI व पत्रों पर हर अनुवर्तन रिमाइंडर. काम सौंपें और तारीख तय करें.')}
      query={query}
      extraActions={<><VoiceAddButton kind="task" /><Segmented value={who} onChange={setWho} items={[{ k: 'all', l: tr('All', 'सर्व', 'सभी') }, { k: 'mine', l: tr('Mine', 'माझी', 'मेरे') }]} /></>}
      filters={[{ key: 'done', label: tr('Status', 'स्थिती', 'स्थिति'), options: ['0', '1'], labels: wordsOf(DONE_W, L) }, { key: 'priority', label: tr('Priority', 'प्राधान्य', 'प्राथमिकता'), options: ['low', 'normal', 'high', 'urgent'], labels: wordsOf(PRIORITY_W, L) }]}
      fields={[
        { key: 'title', label: tr('Task', 'काम', 'कार्य'), required: true, full: true },
        { key: 'assigned_to', label: tr('Assign to', 'कोणाकडे सोपवायचे', 'किसे सौंपें'), type: 'select', options: members.filter(canTake('tasks')).map((m) => String(m.user_id)), optionLabels: names },
        { key: 'priority', label: tr('Priority', 'प्राधान्य', 'प्राथमिकता'), type: 'select', options: ['low', 'normal', 'high', 'urgent'], optionLabels: wordsOf(PRIORITY_W, L), default: () => 'normal' },
        { key: 'due_date', label: tr('Due date', 'अंतिम तारीख', 'नियत तिथि'), type: 'date' },
        { key: 'done', label: tr('Done', 'झाले', 'पूरा'), type: 'checkbox' },
        { key: 'notes', label: tr('Notes', 'नोंदी', 'नोट्स'), type: 'textarea' },
      ]}
      columns={[
        { key: 'title', label: tr('Task', 'काम', 'कार्य'), render: (r) => (
          <div>
            <span className={Number(r.done) ? 'text-slate-400 line-through' : 'font-medium'}>{String(r.title)}</span>
            {r.link_title ? <div className="text-xs"><button className="text-brand-700 hover:underline" onClick={(e) => { e.stopPropagation(); nav(`${base}/${r.link_resource === 'works' ? `projects/${r.link_id}` : r.link_resource === 'rti' ? `rti?open=${r.link_id}` : `documents?open=${r.link_id}`}`); }}>{r.link_resource === 'works' ? tr('Project', 'प्रकल्प', 'परियोजना') : r.link_resource === 'rti' ? tr('RTI', 'माहिती अधिकार', 'RTI') : tr('Paper', 'पत्र', 'पत्र')}: {String(r.link_title)}</button></div> : null}
            {r.assigned_to ? <div className="text-xs text-slate-500">→ {names[String(r.assigned_to)] ?? tr('Team member', 'टीम सदस्य', 'टीम सदस्य')}</div> : null}
          </div>
        ), text: (r) => `${r.title}${r.link_title ? ` (${r.link_title})` : ''}` },
        chipCol('priority', tr('Priority', 'प्राधान्य', 'प्राथमिकता'), PRIORITY_W, L),
        { key: 'due_date', label: tr('Due', 'अंतिम तारीख', 'नियत तिथि'), text: (r) => dateL(r.due_date, L), render: (r) => <span className={!Number(r.done) && r.due_date && String(r.due_date) < today() ? 'font-medium text-red-600' : ''}>{dateL(r.due_date, L)}</span> },
      ]}
      rowActions={mayRes('tasks', 'write') ? (r, reload) => (
        <button className={Number(r.done) ? 'btn-ghost btn-sm' : 'btn-outline btn-sm'} onClick={async () => { await api.patch(`${base}/r/tasks/${r.id}`, { done: Number(r.done) ? 0 : 1 }); reload(); }}>
          {Number(r.done) ? tr('Reopen', 'पुन्हा उघडा', 'फिर खोलें') : <><Check size={14} /> {tr('Done', 'झाले', 'पूरा')}</>}
        </button>
      ) : undefined}
    />
  );
}

// ---------- Calendar & events ----------
const EVENT_KINDS = ['meeting', 'janata_darbar', 'program', 'inauguration', 'wedding', 'funeral', 'festival', 'visit', 'party', 'other'];
const KIND_TONE: Record<string, string> = { meeting: 'bg-sky-500', janata_darbar: 'bg-brand-600', program: 'bg-violet-500', inauguration: 'bg-emerald-500', wedding: 'bg-pink-500', funeral: 'bg-slate-500', festival: 'bg-amber-500', visit: 'bg-teal-500', party: 'bg-orange-500', other: 'bg-slate-400' };
export function EventsPage() {
  const { t } = useSession();
  const { L, tr } = useTr();
  const [sp, setSp] = useSearchParams();
  const [view, setView] = useState<'month' | 'list'>(() => (sp.get('new') || sp.get('open') ? 'list' : 'month'));
  const [range, setRange] = useState<'upcoming' | 'past'>('upcoming');
  const fields: Field[] = [
    { key: 'title', label: tr('Title', 'शीर्षक', 'शीर्षक'), required: true, full: true },
    { key: 'kind', label: tr('Type', 'प्रकार', 'प्रकार'), type: 'select', options: EVENT_KINDS, optionLabels: wordsOf(EVENT_W, L), required: true, default: () => 'meeting' },
    { key: 'starts_at', label: tr('Date and time', 'दिनांक व वेळ', 'दिनांक व समय'), type: 'datetime', required: true },
    { key: 'place', label: tr('Place', 'ठिकाण', 'स्थान') },
    { key: 'host_name', label: tr('Host / family name', 'यजमान / कुटुंबाचे नाव', 'मेज़बान / परिवार का नाम') },
    { key: 'gift_note', label: tr('Gift / shawl / aher given', 'भेट / शाल / आहेर दिला', 'भेंट / शॉल / उपहार दिया') },
    { key: 'attended', label: tr('Attended', 'उपस्थित राहिलो', 'उपस्थित रहे'), type: 'checkbox' },
    { key: 'notes', label: tr('Notes', 'नोंदी', 'नोट्स'), type: 'textarea' },
  ];
  return (
    <div>
      <div className="mb-3 flex justify-end"><Segmented value={view} onChange={setView} items={[{ k: 'month', l: <span className="flex items-center gap-1"><CalendarDays size={14} /> {tr('Month', 'महिना', 'महीना')}</span> }, { k: 'list', l: <span className="flex items-center gap-1"><List size={14} /> {tr('List', 'यादी', 'सूची')}</span> }]} /></div>
      {view === 'month' ? <MonthCalendar onAdd={() => { sp.set('new', '1'); setSp(sp); setView('list'); }} /> : (
        <RecordPage
          key={range}
          resource="events" emptyText={tr('No events here.', 'इथे कार्यक्रम नाहीत.', 'यहाँ कोई कार्यक्रम नहीं.')} title={t('Calendar & events')} singular={tr('Event', 'कार्यक्रम', 'कार्यक्रम')} icon={<CalendarDays size={22} />}
          subtitle={tr('Meetings, programmes and social obligations: weddings, funerals, festivals. Keep a note of gifts given.', 'बैठका, कार्यक्रम आणि सामाजिक जबाबदाऱ्या: लग्न, अंत्यविधी, सण. दिलेल्या भेटींची नोंद ठेवा.', 'बैठकें, कार्यक्रम और सामाजिक दायित्व: विवाह, अंतिम संस्कार, त्योहार. दी गई भेंटों का रिकॉर्ड रखें.')}
          photoSlots={[{ tag: 'event', label: tr('Programme photos', 'कार्यक्रमाचे फोटो', 'कार्यक्रम के फोटो'), max: 3, hint: tr('Up to 3 photos, for the record and for press notes.', 'जास्तीत जास्त 3 फोटो, नोंदीसाठी व प्रसिद्धीसाठी.', 'अधिकतम 3 फोटो, रिकॉर्ड और प्रेस नोट के लिए.') }]}
          query={range === 'upcoming' ? { from: today() } : { to: today() }}
          extraActions={<><VoiceAddButton kind="event" /><Segmented value={range} onChange={setRange} items={[{ k: 'upcoming', l: tr('Upcoming', 'येणारे', 'आने वाले') }, { k: 'past', l: tr('Past', 'झालेले', 'बीते') }]} /></>}
          filters={[{ key: 'kind', label: tr('Type', 'प्रकार', 'प्रकार'), options: EVENT_KINDS, labels: wordsOf(EVENT_W, L) }]}
          fields={fields}
          whatsapp={(r, sign) => {
            const when = (l: Lang) => `${formatDate(String(r.starts_at).slice(0, 10), l, 'long_day')}${String(r.starts_at).length > 10 ? `, ${String(r.starts_at).slice(11, 16)}` : ''}`;
            const place = r.place ? String(r.place) : '';
            return { title: tr('Invite on WhatsApp', 'WhatsApp वर निमंत्रण', 'WhatsApp पर निमंत्रण'), messages: {
              mr: `🙏 सस्नेह निमंत्रण 🙏\n\n*${r.title}*\n📅 ${when('mr')}${place ? `\n📍 ${place}` : ''}\n\nआपण अवश्य उपस्थित राहावे ही विनंती.\n\n- ${sign}`,
              hi: `🙏 सादर आमंत्रण 🙏\n\n*${r.title}*\n📅 ${when('hi')}${place ? `\n📍 ${place}` : ''}\n\nआप अवश्य पधारें.\n\n- ${sign}`,
              en: `🙏 Invitation 🙏\n\n*${r.title}*\n📅 ${when('en')}${place ? `\n📍 ${place}` : ''}\n\nWe look forward to seeing you.\n\n- ${sign}`,
            } };
          }}
          columns={[
            { key: 'starts_at', label: tr('When', 'केव्हा', 'कब'), text: (r) => dateTimeL(r.starts_at, L) },
            { key: 'title', label: tr('Event', 'कार्यक्रम', 'कार्यक्रम'), render: (r) => <div><div className="font-medium">{String(r.title)}</div><div className="text-xs text-slate-500">{[r.place, r.host_name].filter(Boolean).join(' · ')}</div></div>, text: (r) => String(r.title) },
            chipCol('kind', tr('Type', 'प्रकार', 'प्रकार'), EVENT_W, L),
            { key: 'gift_note', label: tr('Gift', 'भेट', 'भेंट') },
            { key: 'attended', label: tr('Attended', 'उपस्थित', 'उपस्थित'), text: (r) => (Number(r.attended) ? '✓' : '') },
          ]}
        />
      )}
    </div>
  );
}

function MonthCalendar({ onAdd }: { onAdd: () => void }) {
  const { base, mayRes } = useOffice();
  const { L, tr } = useTr();
  const [month, setMonth] = useState(() => today().slice(0, 7));
  const [rows, setRows] = useState<Row[] | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  const y = Number(month.slice(0, 4)), m = Number(month.slice(5, 7));
  const first = new Date(Date.UTC(y, m - 1, 1));
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7; // Monday first
  const load = useCallback(() => {
    const from = `${month}-01`, to = `${month}-${String(days).padStart(2, '0')}`;
    api.get<{ items: Row[] }>(`${base}/r/events?from=${from}&to=${to}&limit=500`).then((r) => setRows(r.items)).catch(() => setRows((x) => x ?? []));
  }, [base, month, days]);
  useEffect(() => { load(); }, [load]);
  useRefresh(load);
  // An event saved elsewhere (voice entry, a form, upload after reconnect) shows here without a reload.
  useEffect(() => {
    const h = (e: Event) => { if ((e as CustomEvent<{ resource?: string }>).detail?.resource === 'events') load(); };
    window.addEventListener(CHANGED_EVENT, h);
    return () => window.removeEventListener(CHANGED_EVENT, h);
  }, [load]);
  const shift = (d: number) => { const dt = new Date(Date.UTC(y, m - 1 + d, 1)); setMonth(dt.toISOString().slice(0, 7)); };
  const byDay = (d: number) => (rows ?? []).filter((r) => new Date(String(r.starts_at)).getDate() === d && new Date(String(r.starts_at)).getMonth() === m - 1);
  const t0 = today();
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button className="btn-ghost px-2" onClick={() => shift(-1)} aria-label={tr('Previous month', 'मागील महिना', 'पिछला महीना')}><ChevronLeft size={18} /></button>
          <h2 className="w-44 text-center text-lg font-semibold">{formatDate(`${month}-01`, L, 'long').replace(/^[1१] /, '')}</h2>
          <button className="btn-ghost px-2" onClick={() => shift(1)} aria-label={tr('Next month', 'पुढील महिना', 'अगला महीना')}><ChevronRight size={18} /></button>
          <button className="btn-ghost btn-sm" onClick={() => setMonth(t0.slice(0, 7))}>{tr('Today', 'आज', 'आज')}</button>
        </div>
        {mayRes('events', 'write') && <div className="flex flex-wrap gap-2"><VoiceAddButton kind="event" /><button className="btn-primary" onClick={onAdd}>{tr('Add event', 'कार्यक्रम जोडा', 'कार्यक्रम जोड़ें')}</button></div>}
      </div>
      <div className="card overflow-hidden">
        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          {(L === 'mr' ? ['सोम', 'मंगळ', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि'] : L === 'hi' ? ['सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']).map((d) => <div key={d} className="py-2">{d}</div>)}
        </div>
        {!rows ? <Spinner /> : (
          <div className="grid grid-cols-7">
            {Array.from({ length: lead }).map((_, i) => <div key={'b' + i} className="min-h-20 border-b border-r border-slate-100 bg-slate-50/50 sm:min-h-28" />)}
            {Array.from({ length: days }).map((_, i) => {
              const d = i + 1;
              const iso = `${month}-${String(d).padStart(2, '0')}`;
              const ev = byDay(d);
              return (
                <button key={d} onClick={() => setPick(iso)} className={`min-h-20 border-b border-r border-slate-100 p-1 text-left align-top hover:bg-brand-50/40 sm:min-h-28 sm:p-1.5 ${pick === iso ? 'bg-brand-50' : ''}`}>
                  <div className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs ${iso === t0 ? 'bg-brand-600 font-semibold text-white' : 'text-slate-600'}`}>{d}</div>
                  <div className="space-y-0.5">
                    {ev.slice(0, 3).map((e) => (
                      <div key={e.id} className="flex items-center gap-1 truncate text-[11px] text-slate-700"><span className={`h-1.5 w-1.5 shrink-0 rounded-full ${KIND_TONE[String(e.kind)] ?? 'bg-slate-400'}`} /><span className="hidden sm:inline">{timeL(new Date(String(e.starts_at)), L)}</span> <span className="truncate">{String(e.title)}</span></div>
                    ))}
                    {ev.length > 3 && <div className="text-[10px] text-slate-400">+{ev.length - 3} {tr('more', 'आणखी', 'और')}</div>}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
      {pick && (
        <div className="card mt-4 p-4">
          <h3 className="mb-2 font-semibold">{formatDate(pick, L, 'long_day')}</h3>
          {byDay(Number(pick.slice(8))).length === 0 ? <p className="text-sm text-slate-500">{tr('Nothing on this day.', 'या दिवशी काही नाही.', 'इस दिन कुछ नहीं.')}</p> : (
            <ul className="divide-y divide-slate-100">
              {byDay(Number(pick.slice(8))).map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                  <span><b>{String(e.title)}</b> <span className="text-slate-500">{timeL(new Date(String(e.starts_at)), L)}{e.place ? ` · ${e.place}` : ''}</span></span>
                  <Chip value={e.kind} text={word(EVENT_W, e.kind, L)} />
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-xs text-slate-500">{tr('To add or change events, use the List view.', 'कार्यक्रम जोडण्यासाठी किंवा बदलण्यासाठी "यादी" वापरा.', 'कार्यक्रम जोड़ने या बदलने के लिए "सूची" देखें.')}</p>
        </div>
      )}
    </div>
  );
}

// ---------- Officers ----------
const DESIGNATIONS: Record<Lang, string[]> = {
  en: ['Collector', 'CEO, Zilla Parishad', 'Tahsildar', 'BDO', 'Executive Engineer, PWD', 'Deputy Engineer', 'Police Inspector', 'SDO', 'Gram Sevak', 'Talathi', 'Municipal Commissioner', 'Medical Officer'],
  mr: ['जिल्हाधिकारी', 'मुख्य कार्यकारी अधिकारी, जिल्हा परिषद', 'तहसीलदार', 'गटविकास अधिकारी', 'कार्यकारी अभियंता, सार्वजनिक बांधकाम', 'उप अभियंता', 'पोलीस निरीक्षक', 'उपविभागीय अधिकारी', 'ग्रामसेवक', 'तलाठी', 'महापालिका आयुक्त', 'वैद्यकीय अधिकारी'],
  hi: ['ज़िलाधिकारी', 'मुख्य कार्यपालन अधिकारी, ज़िला परिषद', 'तहसीलदार', 'खंड विकास अधिकारी', 'कार्यपालक अभियंता, PWD', 'उप अभियंता', 'पुलिस निरीक्षक', 'उपविभागीय अधिकारी', 'ग्राम सेवक', 'पटवारी / तलाठी', 'नगर आयुक्त', 'चिकित्सा अधिकारी'],
};
export function OfficersPage() {
  const { t } = useSession();
  const { L, tr } = useTr();
  return (
    <RecordPage
      resource="officers" emptyText={tr('No officers yet.', 'अजून अधिकारी नोंदलेले नाहीत.', 'अभी कोई अधिकारी दर्ज नहीं.')} title={t('Officer contacts')} singular={tr('Officer', 'अधिकारी', 'अधिकारी')} icon={<Briefcase size={22} />}
      subtitle={tr('Government officers you follow up with, by department. Pick them as the recipient when writing a letter.', 'ज्यांच्याकडे पाठपुरावा करता ते सरकारी अधिकारी, विभागानुसार. पत्र लिहिताना त्यांना प्राप्तकर्ता म्हणून निवडा.', 'जिनसे अनुवर्तन करते हैं वे सरकारी अधिकारी, विभाग के अनुसार. पत्र लिखते समय उन्हें प्राप्तकर्ता चुनें.')}
      whatsapp={(r, sign) => r.phone ? { phone: String(r.phone), title: tr('Message the officer', 'अधिकाऱ्यांना संदेश', 'अधिकारी को संदेश'), messages: {
        mr: `नमस्कार ${r.designation ? `${r.designation} ` : ''}साहेब,\n\n\n\n- ${sign}`,
        hi: `नमस्कार ${r.designation ? `${r.designation} ` : ''}महोदय,\n\n\n\n- ${sign}`,
        en: `Namaskar ${r.name ? `${r.name} ji` : 'Sir/Madam'},\n\n\n\n- ${sign}`,
      } } : null}
      importable
      fields={[
        { key: 'name', label: tr('Name', 'नाव', 'नाम'), required: true },
        { key: 'designation', label: tr('Designation', 'पद', 'पद'), suggest: DESIGNATIONS[L] },
        { key: 'department', label: tr('Department / office', 'विभाग / कार्यालय', 'विभाग / कार्यालय') },
        { key: 'phone', label: tr('Phone', 'फोन', 'फोन'), type: 'tel' },
        { key: 'email', label: tr('Email', 'ईमेल', 'ईमेल'), type: 'email' },
        { key: 'notes', label: tr('Notes', 'नोंदी', 'नोट्स'), type: 'textarea' },
      ]}
      columns={[
        { key: 'name', label: tr('Name', 'नाव', 'नाम'), className: 'font-medium' },
        { key: 'designation', label: tr('Designation', 'पद', 'पद') },
        { key: 'department', label: tr('Department', 'विभाग', 'विभाग') },
        { key: 'phone', label: tr('Phone', 'फोन', 'फोन'), render: PHONE, text: (r) => String(r.phone ?? '') },
      ]}
    />
  );
}

// ---------- Cash book (tracker only) ----------
const BOOKS = ['office', 'events', 'social', 'donations', 'karyakarta', 'vehicles', 'election', 'personal', 'other'];
const LEDGER_CATS: Record<Lang, string[]> = {
  en: ['Office rent', 'Electricity / phone', 'Stationery & printing', 'Fuel & travel', 'Staff', 'Tea & refreshments', 'Programme expenses', 'Social help', 'Donation received', 'Advertisement', 'Repairs', 'Other'],
  mr: ['कार्यालय भाडे', 'वीज / फोन', 'स्टेशनरी व छपाई', 'इंधन व प्रवास', 'कर्मचारी पगार', 'चहा-नाश्ता', 'कार्यक्रम खर्च', 'सामाजिक मदत', 'मिळालेली देणगी', 'जाहिरात', 'दुरुस्ती', 'इतर'],
  hi: ['कार्यालय किराया', 'बिजली / फोन', 'स्टेशनरी व छपाई', 'ईंधन व यात्रा', 'कर्मचारी वेतन', 'चाय-नाश्ता', 'कार्यक्रम खर्च', 'सामाजिक सहायता', 'प्राप्त दान', 'विज्ञापन', 'मरम्मत', 'अन्य'],
};
export function LedgerPage() {
  const { t } = useSession();
  const { L, tr } = useTr();
  const { office } = useBrand();
  function voucher(r: Row) {
    const isIn = r.direction === 'in';
    printContent(
      <div className="sheet" style={{ minHeight: 0, fontFamily: 'var(--font-sans)', fontSize: '11pt' }}>
        <div style={{ border: '1.5px solid #333', borderRadius: 6, padding: 16 }}>
          <ReportHeader office={office} center />
          <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '14pt', letterSpacing: L === 'en' ? 1 : 0, margin: '4px 0 12px' }}>{isIn ? tr('RECEIPT VOUCHER', 'जमा पावती', 'रसीद वाउचर') : tr('PAYMENT VOUCHER', 'खर्च व्हाउचर', 'भुगतान वाउचर')}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}><span>{tr('No.', 'क्र.', 'क्र.')} <b>{String(r.voucher_no ?? '')}</b></span><span>{tr('Date:', 'दिनांक:', 'दिनांक:')} <b>{formatDate(String(r.entry_date), L, 'dmy_slash')}</b></span></div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              {[[isIn ? tr('Received from', 'कोणाकडून मिळाले', 'किससे मिला') : tr('Paid to', 'कोणाला दिले', 'किसे दिया'), r.party], [tr('Towards', 'कशासाठी', 'किस मद में'), [r.category, r.note].filter(Boolean).join(', ')], [tr('Book', 'खाते', 'खाता'), word(BOOK_W, r.book, L)], [tr('Mode', 'पद्धत', 'तरीका'), word(MODE_W, r.mode, L)], [tr('Amount', 'रक्कम', 'राशि'), inr(r.amount)], [tr('In words', 'अक्षरी', 'शब्दों में'), rupeesInWords(Number(r.amount))]].map(([k, v]) => (
                <tr key={String(k)}><td style={{ padding: '6px 8px', border: '1px solid #ccc', width: '30%', color: '#444' }}>{String(k)}</td><td style={{ padding: '6px 8px', border: '1px solid #ccc', fontWeight: 600 }}>{String(v ?? '')}</td></tr>
              ))}
            </tbody>
          </table>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 46, fontSize: '10pt' }}><span>{isIn ? tr("Payer's signature", 'देणाऱ्याची सही', 'देने वाले के हस्ताक्षर') : tr("Receiver's signature", 'घेणाऱ्याची सही', 'लेने वाले के हस्ताक्षर')}</span><span>{tr('Prepared by', 'तयार करणार', 'तैयार करने वाले')}</span><span>{tr('Authorised signatory', 'अधिकृत सही', 'अधिकृत हस्ताक्षर')}</span></div>
          <p style={{ marginTop: 12, fontSize: '8.5pt', color: '#666' }}>{tr('Office record only.', 'फक्त कार्यालयीन नोंदीसाठी.', 'केवल कार्यालय के रिकॉर्ड के लिए.')} {office.name}.</p>
        </div>
      </div>,
    );
  }
  return (
    <RecordPage
      resource="ledger" emptyText={tr('No entries yet.', 'अजून नोंदी नाहीत.', 'अभी कोई प्रविष्टि नहीं.')} title={t('Cash book')} singular={tr('Entry', 'नोंद', 'प्रविष्टि')} icon={<IndianRupee size={22} />}
      subtitle={tr('Record-keeping only: no money is held or moved. Each entry gets a voucher number you can print. Visible only to the leader and accountant.', 'फक्त नोंदीसाठी: इथे पैसे ठेवले किंवा पाठवले जात नाहीत. प्रत्येक नोंदीला छापता येणारा व्हाउचर क्रमांक मिळतो. फक्त नेते व लेखापालांना दिसते.', 'केवल रिकॉर्ड के लिए: यहाँ पैसा रखा या भेजा नहीं जाता. हर प्रविष्टि को छापने योग्य वाउचर नंबर मिलता है. केवल नेता व लेखाकार को दिखता है.')}
      attachments
      dateFilter="entry_date"
      filters={[
        { key: 'book', label: tr('Book', 'खाते', 'खाता'), options: BOOKS, labels: wordsOf(BOOK_W, L) },
        { key: 'mode', label: tr('Mode', 'पद्धत', 'तरीका'), options: ['cash', 'bank'], labels: wordsOf(MODE_W, L) },
        { key: 'direction', label: tr('In/out', 'जमा/खर्च', 'जमा/खर्च'), options: ['in', 'out'], labels: wordsOf(MONEY_DIR_W, L) },
      ]}
      header={(rows) => {
        const sum = (mode: string) => rows.filter((r) => r.mode === mode).reduce((a, r) => a + (r.direction === 'in' ? 1 : -1) * Number(r.amount || 0), 0);
        const inn = rows.filter((r) => r.direction === 'in').reduce((a, r) => a + Number(r.amount || 0), 0);
        const out = rows.filter((r) => r.direction === 'out').reduce((a, r) => a + Number(r.amount || 0), 0);
        return (
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label={word(MONEY_DIR_W, 'in', L)} value={inr(inn)} tone="green" hint={tr('Entries shown', 'दाखवलेल्या नोंदी', 'दिखाई गई प्रविष्टियाँ')} />
            <Stat label={word(MONEY_DIR_W, 'out', L)} value={inr(out)} tone="red" hint={tr('Entries shown', 'दाखवलेल्या नोंदी', 'दिखाई गई प्रविष्टियाँ')} />
            <Stat label={tr('Cash balance', 'रोख शिल्लक', 'नकद शेष')} value={inr(sum('cash'))} tone="amber" />
            <Stat label={tr('Bank balance', 'बँक शिल्लक', 'बैंक शेष')} value={inr(sum('bank'))} tone="sky" />
          </div>
        );
      }}
      fields={[
        { key: 'entry_date', label: tr('Date', 'दिनांक', 'दिनांक'), type: 'date', default: today },
        { key: 'direction', label: tr('Money in or out', 'जमा की खर्च', 'जमा या खर्च'), type: 'select', options: ['in', 'out'], optionLabels: { in: tr('Money in (receipt)', 'जमा (पावती)', 'जमा (रसीद)'), out: tr('Money out (payment)', 'खर्च (भरणा)', 'खर्च (भुगतान)') }, required: true, default: () => 'out' },
        { key: 'amount', label: tr('Amount (₹)', 'रक्कम (₹)', 'राशि (₹)'), type: 'number', required: true },
        { key: 'mode', label: tr('Cash or bank', 'रोख की बँक', 'नकद या बैंक'), type: 'select', options: ['cash', 'bank'], optionLabels: wordsOf(MODE_W, L), required: true, default: () => 'cash' },
        { key: 'party', label: tr('Paid to / received from', 'कोणाला दिले / कोणाकडून आले', 'किसे दिया / किससे मिला') },
        { key: 'category', label: tr('Head / category', 'खर्चाचा प्रकार', 'मद / श्रेणी'), suggest: LEDGER_CATS[L] },
        { key: 'book', label: tr('Book', 'खाते', 'खाता'), type: 'select', options: BOOKS, optionLabels: wordsOf(BOOK_W, L), required: true, default: () => 'office' },
        { key: 'voucher_no', label: tr('Voucher no.', 'व्हाउचर क्र.', 'वाउचर नं.'), placeholder: tr('Given automatically', 'आपोआप दिला जातो', 'अपने आप मिलता है') },
        { key: 'note', label: tr('Note', 'टीप', 'टिप्पणी'), type: 'textarea' },
      ]}
      columns={[
        { key: 'entry_date', label: tr('Date', 'दिनांक', 'दिनांक'), text: (r) => dateL(r.entry_date, L) },
        { key: 'party', label: tr('Party / head', 'व्यक्ती / प्रकार', 'पक्ष / मद'), render: (r) => <div><div>{String(r.party ?? '')}</div><div className="text-xs text-slate-500">{[r.voucher_no, r.category, r.note].filter(Boolean).join(' · ')}</div></div>, text: (r) => `${r.party ?? ''} ${r.category ?? ''}` },
        { key: 'book', label: tr('Book', 'खाते', 'खाता'), text: (r) => word(BOOK_W, r.book, L) },
        chipCol('mode', tr('Mode', 'पद्धत', 'तरीका'), MODE_W, L),
        { key: 'amount', label: tr('Amount', 'रक्कम', 'राशि'), className: 'text-right whitespace-nowrap', text: (r) => `${r.direction === 'in' ? '+' : '-'}${inr(r.amount)}`, render: (r) => (
          <span className={r.direction === 'in' ? 'font-medium text-emerald-700' : 'font-medium text-red-700'}>{r.direction === 'in' ? '+' : '−'}{inr(r.amount)}</span>
        ) },
      ]}
      detailActions={(r) => <button className="btn-outline btn-sm" onClick={() => voucher(r)}><Printer size={14} /> {tr('Print voucher', 'व्हाउचर छापा', 'वाउचर छापें')}</button>}
      rowActions={(r) => <button className="btn-ghost btn-sm" onClick={() => voucher(r)} title={tr('Print voucher', 'व्हाउचर छापा', 'वाउचर छापें')} aria-label={tr('Print voucher', 'व्हाउचर छापा', 'वाउचर छापें')}><Printer size={14} /></button>}
    />
  );
}
