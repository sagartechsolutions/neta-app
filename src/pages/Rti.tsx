import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlarmClock, CheckCircle2, FileText, Gavel, HardHat, ScrollText, Timer } from 'lucide-react';
import { RecordPage, type Field } from '../components/RecordPage';
import { Reminders } from '../components/Reminders';
import { Chip, Menu, MenuItem, Note, Stat, Tabs, toast } from '../components/ui';
import { api, label, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { useDepartments } from '../lib/departments';
import { todayIso, type Lang } from '../lib/format';
import { lhFor } from '../lib/profile';
import { RTI_STATUS, addDays, rtiNext } from '../../shared/rti';
import { T, type L3 } from '../../shared/library/types';
import { dateL, daysL, rtiNoteL } from './screenWords';

const STATUS_W: Record<string, L3> = {
  draft: T('Draft (not filed)', 'मसुदा (दाखल केलेला नाही)', 'मसौदा (दायर नहीं)'),
  filed: T('Filed, waiting for reply', 'दाखल, उत्तराची प्रतीक्षा', 'दायर, जवाब की प्रतीक्षा'),
  transferred: T('Transferred to another office', 'दुसऱ्या कार्यालयाकडे वर्ग केला', 'दूसरे कार्यालय को भेजा गया'),
  reply_received: T('Reply received', 'उत्तर मिळाले', 'जवाब मिला'),
  info_incomplete: T('Reply incomplete / refused', 'उत्तर अपूर्ण / माहिती नाकारली', 'जवाब अधूरा / जानकारी से इनकार'),
  first_appeal: T('First appeal filed', 'प्रथम अपील दाखल', 'पहली अपील दायर'),
  first_appeal_decided: T('First appeal decided', 'प्रथम अपील निकाली', 'पहली अपील पर फ़ैसला'),
  second_appeal: T('Second appeal with Commission', 'द्वितीय अपील आयोगाकडे', 'दूसरी अपील आयोग में'),
  closed: T('Closed', 'बंद', 'बंद'),
};
const statusOf = (L: Lang) => Object.fromEntries(Object.entries(STATUS_W).map(([k, v]) => [k, v[L]]));
const MODES = ['by_post', 'by_hand', 'online_portal', 'email'];
const MODE_W: Record<string, L3> = {
  by_post: T('By post', 'पोस्टाने', 'डाक से'), by_hand: T('By hand', 'समक्ष / हाताने', 'हाथों हाथ'),
  online_portal: T('Online portal', 'ऑनलाइन पोर्टलवर', 'ऑनलाइन पोर्टल पर'), email: T('Email', 'ईमेलने', 'ईमेल से'),
};
const FEE_MODES: Record<Lang, string[]> = {
  en: ['Court fee stamp', 'Indian Postal Order', 'Cash (receipt)', 'Online payment', 'Demand draft', 'BPL, no fee'],
  mr: ['कोर्ट फी स्टॅम्प', 'भारतीय पोस्टल ऑर्डर', 'रोख (पावती)', 'ऑनलाइन भरणा', 'डिमांड ड्राफ्ट', 'दारिद्र्यरेषेखालील, शुल्क नाही'],
  hi: ['कोर्ट फ़ीस स्टांप', 'भारतीय पोस्टल ऑर्डर', 'नकद (रसीद)', 'ऑनलाइन भुगतान', 'डिमांड ड्राफ्ट', 'BPL, शुल्क नहीं'],
};

/** The RTI form. `L` is the person's language (English when not given). */
export const rtiFields = (depts: string[], leader: string, L: Lang = 'en'): Field[] => {
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  return [
    { key: 'subject', label: tr('Subject (short)', 'विषय (थोडक्यात)', 'विषय (संक्षेप में)'), required: true, full: true, placeholder: tr('e.g. Estimate and measurement book of road work at Shirwade', 'उदा. शिरवाडे येथील रस्ता कामाचे अंदाजपत्रक व मोजमाप पुस्तिका', 'जैसे शिरवाडे की सड़क के काम का प्राक्कलन और माप पुस्तिका') },
    { key: 'public_authority', label: tr('Public authority (office)', 'सार्वजनिक प्राधिकरण (कार्यालय)', 'लोक प्राधिकरण (कार्यालय)'), suggest: depts, required: true, placeholder: tr('e.g. Executive Engineer, PWD East Division, Nashik', 'उदा. कार्यकारी अभियंता, सार्वजनिक बांधकाम पूर्व विभाग, नाशिक', 'जैसे कार्यकारी अभियंता, PWD पूर्व संभाग, नाशिक') },
    { key: 'department', label: tr('Department', 'विभाग', 'विभाग'), suggest: depts },
    { key: 'pio_address', label: tr('Address of the office', 'कार्यालयाचा पत्ता', 'कार्यालय का पता'), type: 'textarea' },
    { key: 'applicant_name', label: tr('Applicant name', 'अर्जदाराचे नाव', 'आवेदक का नाम'), default: () => leader },
    { key: 'application_date', label: tr('Date filed', 'दाखल केल्याची तारीख', 'दायर करने की तारीख'), type: 'date', default: todayIso },
    { key: 'status', label: tr('Status', 'स्थिती', 'स्थिति'), type: 'select', options: [...RTI_STATUS], optionLabels: statusOf(L), required: true, default: () => 'filed' },
    { key: 'mode', label: tr('Sent', 'कसा पाठवला', 'कैसे भेजा'), type: 'select', options: MODES, optionLabels: Object.fromEntries(MODES.map((k) => [k, MODE_W[k][L]])), default: () => 'by_post' },
    { key: 'information_sought', label: tr('Information asked (point-wise)', 'मागितलेली माहिती (मुद्देनिहाय)', 'माँगी गई जानकारी (बिंदुवार)'), type: 'textarea', full: true, placeholder: tr('1. Certified copy of the estimate…\n2. Copy of the work order…\n3. Measurement book entries…', '1. अंदाजपत्रकाची साक्षांकित प्रत…\n2. कार्यारंभ आदेशाची प्रत…\n3. मोजमाप पुस्तिकेतील नोंदी…', '1. प्राक्कलन की प्रमाणित प्रति…\n2. कार्यादेश की प्रति…\n3. माप पुस्तिका की प्रविष्टियाँ…') },
    { key: 'period', label: tr('Period of information', 'माहितीचा कालावधी', 'जानकारी की अवधि'), placeholder: tr('e.g. 1 April 2024 to date', 'उदा. 1 एप्रिल 2024 पासून आजपर्यंत', 'जैसे 1 अप्रैल 2024 से आज तक') },
    { key: 'fee_amount', label: tr('Fee (₹)', 'शुल्क (₹)', 'शुल्क (₹)'), type: 'number', default: () => 10 },
    { key: 'fee_mode', label: tr('Fee paid by', 'शुल्क कसे भरले', 'शुल्क कैसे भरा'), suggest: FEE_MODES[L] },
    { key: 'postal_no', label: tr('Postal / receipt / registration no.', 'पोस्ट / पावती / नोंदणी क्रमांक', 'डाक / रसीद / पंजीकरण क्रमांक') },
    { key: 'bpl', label: tr('Applicant is BPL (no fee)', 'अर्जदार दारिद्र्यरेषेखालील आहे (शुल्क नाही)', 'आवेदक BPL है (शुल्क नहीं)'), type: 'checkbox' },
    { key: 'life_liberty', label: tr('Concerns life or liberty (reply in 48 hours)', 'जीवित किंवा स्वातंत्र्याशी संबंधित (48 तासांत उत्तर)', 'जीवन या स्वतंत्रता से जुड़ा (48 घंटे में जवाब)'), type: 'checkbox' },
    { key: 'via_apio', label: tr('Filed through an Assistant PIO (+5 days)', 'सहायक जन माहिती अधिकाऱ्यामार्फत दाखल (+5 दिवस)', 'सहायक जन सूचना अधिकारी के ज़रिए दायर (+5 दिन)'), type: 'checkbox' },
    { key: 'reply_date', label: tr('Reply received on', 'उत्तर मिळाल्याची तारीख', 'जवाब मिलने की तारीख'), type: 'date' },
    { key: 'reply_summary', label: tr('What the reply said', 'उत्तरात काय म्हटले', 'जवाब में क्या कहा'), type: 'textarea' },
    { key: 'first_appeal_date', label: tr('First appeal filed on', 'प्रथम अपील दाखल केल्याची तारीख', 'पहली अपील दायर करने की तारीख'), type: 'date' },
    { key: 'faa_address', label: tr('First appellate authority', 'प्रथम अपिलीय अधिकारी', 'प्रथम अपीलीय अधिकारी'), type: 'textarea' },
    { key: 'first_appeal_order_date', label: tr('First appeal order date', 'प्रथम अपील आदेशाची तारीख', 'पहली अपील के आदेश की तारीख'), type: 'date' },
    { key: 'first_appeal_result', label: tr('First appeal order', 'प्रथम अपिलाचा आदेश', 'पहली अपील का आदेश'), type: 'textarea' },
    { key: 'second_appeal_date', label: tr('Second appeal filed on', 'द्वितीय अपील दाखल केल्याची तारीख', 'दूसरी अपील दायर करने की तारीख'), type: 'date' },
    { key: 'second_appeal_status', label: tr('Second appeal status / hearing', 'द्वितीय अपिलाची स्थिती / सुनावणी', 'दूसरी अपील की स्थिति / सुनवाई') },
    { key: 'notes', label: tr('Notes', 'नोंदी', 'नोट्स'), type: 'textarea' },
    { key: 'project_id', label: tr('Project', 'प्रकल्प', 'परियोजना'), hidden: true },
  ];
};

/** Where the application stands and what comes next, as a short list of dates. */
function RtiTimeline({ r, L }: { r: Row; L: Lang }) {
  const today = todayIso();
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  const n = rtiNext(r, today);
  const filed = String(r.application_date ?? '').slice(0, 10);
  const replyDue = filed ? addDays(filed, (Number(r.life_liberty) ? 2 : 30) + (Number(r.via_apio) || r.status === 'transferred' ? 5 : 0)) : '';
  const steps: { l: string; d?: string; done: boolean; due?: string }[] = [
    { l: tr('Application filed', 'अर्ज दाखल', 'आवेदन दायर'), d: filed, done: !!filed && r.status !== 'draft' },
    { l: tr('Reply from the Public Information Officer', 'जन माहिती अधिकाऱ्याचे उत्तर', 'जन सूचना अधिकारी का जवाब'), d: String(r.reply_date ?? ''), done: !!r.reply_date, due: replyDue },
    { l: tr('First appeal', 'प्रथम अपील', 'पहली अपील'), d: String(r.first_appeal_date ?? ''), done: !!r.first_appeal_date },
    { l: tr('First appeal order', 'प्रथम अपिलाचा आदेश', 'पहली अपील का आदेश'), d: String(r.first_appeal_order_date ?? ''), done: !!r.first_appeal_order_date, due: r.first_appeal_date ? addDays(String(r.first_appeal_date), 30) : undefined },
    { l: tr('Second appeal to the Information Commission', 'माहिती आयोगाकडे द्वितीय अपील', 'सूचना आयोग में दूसरी अपील'), d: String(r.second_appeal_date ?? ''), done: !!r.second_appeal_date },
  ];
  const left = n.due && n.due >= today ? Math.round((Date.parse(n.due) - Date.parse(today)) / 864e5) : 0;
  return (
    <div>
      {n.due && (
        <Note tone={n.due < today ? 'warn' : 'info'}>
          <b>{rtiNoteL(n.note, L)}</b>: {n.due < today
            ? tr(`was due ${dateL(n.due, L)}.`, `मुदत ${dateL(n.due, L)} रोजी संपली.`, `तारीख ${dateL(n.due, L)} को निकल गई.`)
            : tr(`by ${dateL(n.due, L)} (${daysL(left, L)} left).`, `${dateL(n.due, L)} पर्यंत (${daysL(left, L)} बाकी).`, `${dateL(n.due, L)} तक (${daysL(left, L)} बाकी).`)}
        </Note>
      )}
      <ol className="mt-3 space-y-2">
        {steps.map((s) => (
          <li key={s.l} className="flex items-start gap-2 text-sm">
            <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${s.done ? 'bg-emerald-500 text-white' : 'border-2 border-slate-200'}`}>{s.done ? <CheckCircle2 size={12} /> : null}</span>
            <span className={s.done ? 'text-slate-800' : 'text-slate-500'}>{s.l}{s.d ? ` · ${dateL(s.d, L)}` : s.due && !s.done ? ` · ${tr(`due ${dateL(s.due, L)}`, `मुदत ${dateL(s.due, L)}`, `तारीख ${dateL(s.due, L)}`)}` : ''}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-slate-500">{tr(
        'RTI Act 2005: reply in 30 days (48 hours for life or liberty, 5 more days through an Assistant PIO). First appeal within 30 days; decided in 30 to 45 days. Second appeal within 90 days.',
        'माहितीचा अधिकार अधिनियम 2005: 30 दिवसांत उत्तर (जीवित किंवा स्वातंत्र्याबाबत 48 तासांत, सहायक जन माहिती अधिकाऱ्यामार्फत 5 दिवस जास्त). प्रथम अपील 30 दिवसांत; तिचा निर्णय 30 ते 45 दिवसांत. द्वितीय अपील 90 दिवसांत.',
        'सूचना का अधिकार अधिनियम 2005: 30 दिन में जवाब (जीवन या स्वतंत्रता के मामले में 48 घंटे, सहायक जन सूचना अधिकारी के ज़रिए 5 दिन ज़्यादा). पहली अपील 30 दिन में; फ़ैसला 30 से 45 दिन में. दूसरी अपील 90 दिन में.',
      )}</p>
    </div>
  );
}

export function RtiPage() {
  const { base, mayRes } = useOffice();
  const rtiW = mayRes('rti', 'write'), lettersW = mayRes('letters', 'write'); // RTI or Letters at View: no buttons the server refuses
  const { lang } = useSession();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  const STATUS_L = statusOf(L);
  const { profile, office } = useBrand();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const depts = useDepartments();
  const [tab, setTab] = useState<'open' | 'closed' | 'all'>('open');
  const [all, setAll] = useState<Row[]>([]);
  const [reload, setReload] = useState(0);
  const project = sp.get('project');
  const deptQ = sp.get('department');
  useEffect(() => { api.get<{ items: Row[] }>(`${base}/r/rti?open=1&limit=500`).then((r) => setAll(r.items)).catch(() => {}); }, [base, reload]);
  // Keep the project / department of a deep link for the add form, even after the URL is tidied.
  const [initial] = useState(() => ({ ...(project ? { project_id: project } : {}), ...(deptQ ? { department: deptQ, public_authority: deptQ } : {}) }));
  useEffect(() => { if (project || deptQ) { sp.delete('project'); sp.delete('department'); setSp(sp, { replace: true }); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const today = todayIso();
  const counts = useMemo(() => {
    const c = { open: all.length, dueWeek: 0, late: 0, appeal: 0 };
    for (const r of all) {
      const n = rtiNext(r, today);
      if (n.due && n.due < today) c.late++;
      else if (n.due && n.due <= addDays(today, 7)) c.dueWeek++;
      if (['first_appeal', 'second_appeal'].includes(String(r.status))) c.appeal++;
    }
    return c;
  }, [all, today]);
  const query = useMemo(() => (tab === 'open' ? { open: '1' } : tab === 'closed' ? { status: 'closed' } : {}) as Record<string, string>, [tab]);
  const letterLang = profile.default_lang || 'mr';
  const leader = lhFor(profile, office, letterLang).name || office.leader_name;
  const letter = (tpl: string, r: Row) => nav(`${base}/letters/new?tpl=${tpl}&rti=${r.id}&lang=${letterLang}`);

  async function setStatus(r: Row, patch: Record<string, unknown>, reloadRow: () => void) {
    try { await api.patch(`${base}/r/rti/${r.id}`, patch); toast(tr('Updated', 'बदल जतन केला', 'बदलाव सहेजा')); reloadRow(); setReload((x) => x + 1); } catch (e) { toast((e as Error).message, 'error'); }
  }

  return (
    <div>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={<ScrollText size={18} />} label={tr('Open RTI applications', 'चालू माहिती अधिकार अर्ज', 'खुले RTI आवेदन')} value={counts.open} onClick={() => setTab('open')} />
        <Stat icon={<Timer size={18} />} tone="amber" label={tr('Deadline in next 7 days', 'पुढील 7 दिवसांत मुदत', 'अगले 7 दिन में समय-सीमा')} value={counts.dueWeek} hint={tr('Reply or appeal date coming', 'उत्तराची किंवा अपिलाची तारीख जवळ', 'जवाब या अपील की तारीख नज़दीक')} />
        <Stat icon={<AlarmClock size={18} />} tone={counts.late ? 'red' : 'green'} label={tr('Deadline passed', 'मुदत संपली', 'समय-सीमा निकल गई')} value={counts.late} hint={tr('File the appeal now', 'आता अपील दाखल करा', 'अब अपील दायर करें')} />
        <Stat icon={<Gavel size={18} />} tone="violet" label={tr('In appeal', 'अपिलात', 'अपील में')} value={counts.appeal} />
      </div>
      <Tabs value={tab} onChange={setTab} items={[{ k: 'open', l: tr('Open', 'चालू', 'खुले') }, { k: 'closed', l: tr('Closed', 'बंद', 'बंद') }, { k: 'all', l: tr('All', 'सर्व', 'सभी') }]} />
      <RecordPage
        key={tab}
        resource="rti" title={tr('RTI applications', 'माहितीचा अधिकार अर्ज', 'सूचना का अधिकार आवेदन')} singular={T('Application', 'माहिती अधिकार अर्ज', 'RTI आवेदन')} icon={<ScrollText size={22} />}
        subtitle={tr(
          'Right to Information applications and appeals. The reply and appeal deadlines are worked out for you; the letters are ready in Marathi, Hindi and English.',
          'माहितीच्या अधिकाराचे अर्ज व अपिले. उत्तराच्या व अपिलाच्या मुदती आपोआप मोजल्या जातात; पत्रे मराठी, हिंदी व इंग्रजीत तयार आहेत.',
          'सूचना के अधिकार के आवेदन और अपीलें. जवाब और अपील की समय-सीमा अपने आप गिनी जाती है; पत्र मराठी, हिंदी और अंग्रेज़ी में तैयार हैं.',
        )}
        query={query}
        reloadKey={reload}
        onChanged={() => setReload((x) => x + 1)}
        dateFilter="application_date"
        initial={() => initial}
        filters={[{ key: 'status', label: tr('Status', 'स्थिती', 'स्थिति'), options: [...RTI_STATUS], labels: STATUS_L }, { key: 'department', label: tr('Department', 'विभाग', 'विभाग'), options: depts }]}
        fields={rtiFields(depts, leader, L)}
        columns={[
          { key: 'subject', label: tr('RTI', 'अर्ज', 'आवेदन'), text: (r) => `${r.ref_no} ${r.subject}`, render: (r) => (
            <div><div className="font-medium text-slate-900">{String(r.subject)}</div><div className="text-xs text-slate-500"><span className="font-mono">{String(r.ref_no ?? '')}</span> · {String(r.public_authority || r.department || '')}</div></div>
          ) },
          { key: 'status', label: tr('Status', 'स्थिती', 'स्थिति'), text: (r) => STATUS_L[String(r.status)] ?? label(r.status), render: (r) => <Chip value={r.status} text={STATUS_L[String(r.status)]} /> },
          { key: 'application_date', label: tr('Filed', 'दाखल', 'दायर'), text: (r) => dateL(r.application_date, L) },
          { key: 'next', label: tr('What next', 'पुढे काय', 'आगे क्या'), text: (r) => { const n = rtiNext(r, today); return n.due ? `${rtiNoteL(n.note, L)}: ${dateL(n.due, L)}` : rtiNoteL(n.note, L); }, render: (r) => {
            const n = rtiNext(r, today);
            if (!n.due) return <span className="text-xs text-slate-500">{rtiNoteL(n.note, L)}</span>;
            const late = n.due < today;
            return <div className="text-xs"><div className={late ? 'font-medium text-red-600' : n.due <= addDays(today, 7) ? 'font-medium text-amber-700' : 'text-slate-700'}>{dateL(n.due, L)}{late ? ` (${tr('passed', 'उलटली', 'निकल गई')})` : ''}</div><div className="text-slate-500">{rtiNoteL(n.note, L)}</div></div>;
          } },
        ]}
        detailActions={(r, reloadRow) => (<>
          {lettersW && <Menu button={(o) => <button className="btn-primary btn-sm" onClick={o}><FileText size={14} /> {tr('Letter', 'पत्र', 'पत्र')}</button>}>
            {(close) => (<>
              <MenuItem onClick={() => { close(); letter('rti_application', r); }}>{tr('RTI application (Form A)', 'माहिती अधिकार अर्ज (नमुना अ)', 'RTI आवेदन (फ़ॉर्म A)')}</MenuItem>
              <MenuItem onClick={() => { close(); letter('rti_first_appeal', r); }}>{tr('First appeal', 'प्रथम अपील', 'पहली अपील')}</MenuItem>
              <MenuItem onClick={() => { close(); letter('rti_second_appeal', r); }}>{tr('Second appeal to the Commission', 'आयोगाकडे द्वितीय अपील', 'आयोग में दूसरी अपील')}</MenuItem>
            </>)}
          </Menu>}
          {rtiW && ['filed', 'transferred', 'draft'].includes(String(r.status)) && <button className="btn-outline btn-sm" onClick={() => setStatus(r, r.status === 'draft' ? { status: 'filed', application_date: r.application_date || today } : { status: 'reply_received', reply_date: today }, reloadRow)}>{r.status === 'draft' ? tr('Mark filed today', 'आज दाखल केला', 'आज दायर किया') : tr('Reply received today', 'आज उत्तर मिळाले', 'आज जवाब मिला')}</button>}
          {rtiW && ['filed', 'transferred', 'reply_received', 'info_incomplete'].includes(String(r.status)) && <button className="btn-outline btn-sm" onClick={() => setStatus(r, { status: 'first_appeal', first_appeal_date: today }, reloadRow)}>{tr('First appeal filed today', 'आज प्रथम अपील दाखल केली', 'आज पहली अपील दायर की')}</button>}
          {rtiW && r.status === 'first_appeal' && <button className="btn-outline btn-sm" onClick={() => setStatus(r, { status: 'first_appeal_decided', first_appeal_order_date: today }, reloadRow)}>{tr('Order received today', 'आज आदेश मिळाला', 'आज आदेश मिला')}</button>}
          {rtiW && r.status === 'first_appeal_decided' && <button className="btn-outline btn-sm" onClick={() => setStatus(r, { status: 'second_appeal', second_appeal_date: today }, reloadRow)}>{tr('Second appeal filed today', 'आज द्वितीय अपील दाखल केली', 'आज दूसरी अपील दायर की')}</button>}
          {rtiW && r.status !== 'closed' && <button className="btn-ghost btn-sm" onClick={() => setStatus(r, { status: 'closed' }, reloadRow)}><CheckCircle2 size={14} /> {tr('Close', 'बंद करा', 'बंद करें')}</button>}
          {r.project_id ? <button className="btn-ghost btn-sm" onClick={() => nav(`${base}/projects/${r.project_id}`)}><HardHat size={14} /> {tr('Project', 'प्रकल्प', 'परियोजना')}</button> : null}
        </>)}
        detail={(r) => (
          <div className="space-y-5">
            <RtiTimeline r={r} L={L} />
            {mayRes('tasks', 'read') && <div className="border-t border-slate-100 pt-4"><Reminders resource="rti" recordId={r.id} recordTitle={String(r.subject)} suggest={tr('Check if reply has come', 'उत्तर आले का ते पाहा', 'जवाब आया या नहीं देखें')} compact={false} /></div>}
          </div>
        )}
        emptyText={tr('No RTI applications yet.', 'अजून माहिती अधिकाराचे अर्ज नाहीत.', 'अभी कोई RTI आवेदन नहीं.')}
      />
      <p className="mt-3 text-xs text-slate-500">{tr(
        'Tip: open an RTI from a project (RTI tab) so it stays with the project, and use the letter button to print the application or appeal.',
        'सूचना: माहिती अधिकार अर्ज प्रकल्पातून (माहिती अधिकार टॅब) सुरू करा म्हणजे तो त्या प्रकल्पासोबत राहील. अर्ज किंवा अपील छापण्यासाठी "पत्र" बटण वापरा.',
        'सुझाव: RTI परियोजना से (RTI टैब) शुरू करें ताकि वह उसी परियोजना के साथ रहे. आवेदन या अपील छापने के लिए "पत्र" बटन इस्तेमाल करें.',
      )}</p>
    </div>
  );
}
