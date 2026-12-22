import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Building2, ClipboardList, FileInput, Flag, HardHat, Landmark, Mail, Pencil, Phone, Plus, Printer, ScrollText, Search, Send, Type, Users } from 'lucide-react';
import { RecordForm, type Field } from '../components/RecordPage';
import { Chip, Empty, ErrorNote, KV, Modal, PageHeader, Segmented, Spinner, Tabs, toast } from '../components/ui';
import { api, inr, label, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { COMMON_DEPARTMENTS, DEPT_LEVELS, refreshDepartments } from '../lib/departments';
import { todayIso, waLink, type Lang } from '../lib/format';
import { rtiNext } from '../../shared/rti';
import { NoReplyChip, StageChip, uiLang } from '../projects/common';
import { noReplyDays } from '../projects/stages';
import { PendingList, pendingText, printAgenda, usePending } from './Pending';
import { T, type L3 } from '../../shared/library/types';
import { DOC_W, ISSUE_STATUS_W, LETTER_W, RTI_W, word } from '../lib/words';
import { dateL, rtiNoteL } from './screenWords';
import { useRefresh } from '../lib/refresh';

type Overview = { id: string | null; name: string; short_name?: string; level?: string; head_designation?: string; phone?: string; listed: boolean; projects: number; active: number; issues: number; papers: number; letters: number; rti: number; officers: number };

const LEVEL_W: Record<string, L3> = {
  village: T('Village', 'गाव', 'गाँव'), block: T('Taluka / block', 'तालुका', 'तहसील / ब्लॉक'), city: T('City', 'शहर', 'शहर'), district: T('District', 'जिल्हा', 'ज़िला'),
  division: T('Division', 'महसूल विभाग', 'संभाग'), state: T('State', 'राज्य', 'राज्य'), central: T('Central', 'केंद्र', 'केंद्र'),
};
const levelL = (v: unknown, L: Lang) => LEVEL_W[String(v ?? '')]?.[L] ?? label(v);

/** The department form in the person's language. */
function deptFields(L: Lang): Field[] {
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  return [
    { key: 'name', label: tr('Department / office name', 'विभाग / कार्यालयाचे नाव', 'विभाग / कार्यालय का नाम'), required: true, full: true, placeholder: tr('e.g. Public Works Department (PWD), Nashik East division', 'उदा. सार्वजनिक बांधकाम विभाग, नाशिक पूर्व', 'जैसे लोक निर्माण विभाग (PWD), नाशिक पूर्व संभाग') },
    { key: 'short_name', label: tr('Short name', 'लहान नाव', 'छोटा नाम'), placeholder: tr('e.g. PWD', 'उदा. सा.बां.', 'जैसे PWD') },
    { key: 'level', label: tr('Level', 'स्तर', 'स्तर'), type: 'select', options: DEPT_LEVELS, optionLabels: Object.fromEntries(DEPT_LEVELS.map((k) => [k, levelL(k, L)])) },
    { key: 'head_designation', label: tr('Head of office (post)', 'कार्यालय प्रमुख (पद)', 'कार्यालय प्रमुख (पद)'), placeholder: tr('e.g. Executive Engineer', 'उदा. कार्यकारी अभियंता', 'जैसे कार्यकारी अभियंता') },
    { key: 'phone', label: tr('Office phone', 'कार्यालयाचा फोन', 'कार्यालय का फोन'), type: 'tel' },
    { key: 'email', label: tr('Office email', 'कार्यालयाचा ईमेल', 'कार्यालय का ईमेल'), type: 'email' },
    { key: 'website', label: tr('Website', 'संकेतस्थळ', 'वेबसाइट'), type: 'url' },
    { key: 'address', label: tr('Address (used on letters)', 'पत्ता (पत्रांवर वापरला जातो)', 'पता (पत्रों पर लिखा जाता है)'), type: 'textarea' },
    { key: 'notes', label: tr('Notes', 'नोंदी', 'नोट्स'), type: 'textarea' },
  ];
}
/** The department form in English (kept for other screens). */
export const DEPT_FIELDS: Field[] = deptFields('en');

// Words of the department screens.
const D = {
  title: T('Departments', 'विभाग', 'विभाग'),
  sub: T(
    'Every government office you deal with. Open one to see its projects, papers, letters, RTI, officers and everything pending with it.',
    'तुमचा संबंध येणारी सर्व शासकीय कार्यालये. एखादे उघडून त्याचे प्रकल्प, कागदपत्रे, पत्रे, माहिती अधिकार अर्ज, अधिकारी आणि त्याच्याकडे प्रलंबित सर्व काही पाहा.',
    'जिन सरकारी कार्यालयों से आपका काम पड़ता है. किसी को खोलकर उसकी परियोजनाएँ, कागज़, पत्र, RTI, अधिकारी और उसके पास लंबित सब कुछ देखें.',
  ),
  addCommon: T('Add common departments', 'नेहमीचे विभाग जोडा', 'आम विभाग जोड़ें'),
  add: T('Add department', 'विभाग जोडा', 'विभाग जोड़ें'),
  edit: T('Edit department', 'विभाग बदला', 'विभाग बदलें'),
  search: T('Search departments…', 'विभाग शोधा…', 'विभाग खोजें…'),
  mostPending: T('Most pending first', 'जास्त प्रलंबित आधी', 'ज़्यादा लंबित पहले'),
  az: T('A to Z', 'नावानुसार', 'नाम अनुसार'),
  empty: T(
    'No departments yet. Add the common ones in one click (PWD, Zilla Parishad, Tahsil, MSEDCL…), then add your own.',
    'अजून विभाग नाहीत. नेहमीचे विभाग (सार्वजनिक बांधकाम, जिल्हा परिषद, तहसील, महावितरण…) एका क्लिकमध्ये जोडा, मग तुमचे स्वतःचे जोडा.',
    'अभी कोई विभाग नहीं. आम विभाग (PWD, ज़िला परिषद, तहसील, बिजली वितरण…) एक क्लिक में जोड़ें, फिर अपने जोड़ें.',
  ),
  notListed: T('Used on records, not in your list', 'नोंदींमध्ये वापरलेला, तुमच्या यादीत नाही', 'प्रविष्टियों में इस्तेमाल, आपकी सूची में नहीं'),
  addToList: T('Add to my list', 'माझ्या यादीत जोडा', 'मेरी सूची में जोड़ें'),
  tip: T(
    'Tip: “Add common departments” adds PWD, ZP, Tahsil, MSEDCL and 30 more in one go.',
    'सूचना: “नेहमीचे विभाग जोडा” वापरल्यास सार्वजनिक बांधकाम, जिल्हा परिषद, तहसील, महावितरण आणि आणखी 30 विभाग एकदम जोडले जातात.',
    'सुझाव: “आम विभाग जोड़ें” से PWD, ज़िला परिषद, तहसील, बिजली वितरण और 30 और विभाग एक साथ जुड़ जाते हैं.',
  ),
  added: T('Department added', 'विभाग जोडला', 'विभाग जोड़ा गया'),
  clearAll: T('Clear all', 'सर्व काढा', 'सब हटाएँ'),
  selectAll: T('Select all', 'सर्व निवडा', 'सब चुनें'),
  cancel: T('Cancel', 'रद्द करा', 'रद्द करें'),
  allIn: T('All common departments are already in your list.', 'सर्व नेहमीचे विभाग आधीच तुमच्या यादीत आहेत.', 'सभी आम विभाग पहले से आपकी सूची में हैं.'),
  untick: T(
    'Untick the ones you do not deal with. You can rename them later, for example to add your division or taluka.',
    'ज्यांच्याशी तुमचा संबंध येत नाही त्यांच्यावरील खूण काढा. नंतर नाव बदलता येईल, उदा. तुमचा विभाग किंवा तालुका जोडण्यासाठी.',
    'जिनसे आपका काम नहीं पड़ता उनका निशान हटाएँ. बाद में नाम बदल सकते हैं, जैसे अपना संभाग या तहसील जोड़ने के लिए.',
  ),
  all: T('All departments', 'सर्व विभाग', 'सभी विभाग'),
  notInList: T('Not in your department list yet.', 'अजून तुमच्या विभाग यादीत नाही.', 'अभी आपकी विभाग सूची में नहीं.'),
  askMeeting: T('Ask for a meeting', 'बैठकीची मागणी करा', 'बैठक का अनुरोध करें'),
  writeLetter: T('Write letter', 'पत्र लिहा', 'पत्र लिखें'),
  agenda: T('Meeting agenda', 'बैठकीची विषयसूची', 'बैठक की कार्यसूची'),
  waList: T('WhatsApp list', 'यादी WhatsApp वर', 'सूची WhatsApp पर'),
  editBtn: T('Edit', 'बदला', 'बदलें'),
  rename: T('Rename', 'नाव बदला', 'नाम बदलें'),
  renameAsk: T(
    'New name for this department. Every project, paper, letter and officer that uses the old name is updated too.',
    'या विभागाचे नवीन नाव. जुने नाव वापरणारे सर्व प्रकल्प, कागदपत्रे, पत्रे आणि अधिकारी यांच्यातही ते बदलले जाईल.',
    'इस विभाग का नया नाम. पुराना नाम इस्तेमाल करने वाली सभी परियोजनाओं, कागज़ों, पत्रों और अधिकारियों में भी यह बदल जाएगा.',
  ),
  renamed: T('Renamed everywhere', 'सगळीकडे नाव बदलले', 'हर जगह नाम बदल गया'),
  pending: T('Pending', 'प्रलंबित', 'लंबित'),
  projects: T('Projects', 'प्रकल्प', 'परियोजनाएँ'),
  officers: T('Officers', 'अधिकारी', 'अधिकारी'),
  papers: T('Papers', 'कागदपत्रे', 'कागज़'),
  letters: T('Letters', 'पत्रे', 'पत्र'),
  rti: T('RTI', 'माहिती अधिकार', 'RTI'),
  grs: T('GR / orders', 'शासन निर्णय / आदेश', 'शासनादेश / आदेश'),
  issues: T('Open issues', 'चालू तक्रारी', 'खुली शिकायतें'),
  issuesShort: T('Issues', 'तक्रारी', 'शिकायतें'),
  nothingPending: T('Nothing pending with this department.', 'या विभागाकडे काहीही प्रलंबित नाही.', 'इस विभाग के पास कुछ भी लंबित नहीं.'),
  addProject: T('Add project', 'प्रकल्प जोडा', 'परियोजना जोड़ें'),
  noProjects: T('No projects with this department.', 'या विभागाकडे एकही प्रकल्प नाही.', 'इस विभाग के पास कोई परियोजना नहीं.'),
  addOfficer: T('Add officer', 'अधिकारी जोडा', 'अधिकारी जोड़ें'),
  noOfficers: T('No officers saved for this department.', 'या विभागाचे अधिकारी अजून जतन केलेले नाहीत.', 'इस विभाग के अधिकारी अभी सहेजे नहीं गए.'),
  call: T('Call', 'फोन करा', 'फोन करें'),
  noPapers: T('No papers from or to this department. Give papers a department in Inward / outward.', 'या विभागाकडून आलेली किंवा त्याला पाठवलेली कागदपत्रे नाहीत. आवक / जावक मध्ये कागदपत्रांना विभाग द्या.', 'इस विभाग से आए या उसे भेजे गए कागज़ नहीं. आवक / जावक में कागज़ों को विभाग दें.'),
  noLetters: T('No letters to this department yet.', 'या विभागाला अजून पत्र पाठवलेले नाही.', 'इस विभाग को अभी कोई पत्र नहीं भेजा.'),
  newRti: T('New RTI', 'नवा माहिती अधिकार अर्ज', 'नया RTI आवेदन'),
  noRti: T('No RTI applications to this department.', 'या विभागाकडे माहिती अधिकाराचे अर्ज नाहीत.', 'इस विभाग को कोई RTI आवेदन नहीं.'),
  noGrs: T('No GRs of this department in your library.', 'तुमच्या संग्रहात या विभागाचे शासन निर्णय नाहीत.', 'आपके संग्रह में इस विभाग के शासनादेश नहीं.'),
  noIssues: T('No open issues with this department.', 'या विभागाकडे चालू तक्रारी नाहीत.', 'इस विभाग के पास कोई खुली शिकायत नहीं.'),
  notes: T('Notes', 'नोंदी', 'नोट्स'),
  officerAdded: T('Officer added', 'अधिकारी जोडले', 'अधिकारी जोड़ा गया'),
};
/** "No. 123" in the person's language. */
const noL = (v: unknown, L: Lang) => `${T('No.', 'क्र.', 'क्र.')[L]} ${v}`;

export function DepartmentsPage() {
  const { base, mayRes } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const nav = useNavigate();
  const [items, setItems] = useState<Overview[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<'pending' | 'name'>('pending');
  const [adding, setAdding] = useState<Record<string, unknown> | null>(null);
  const [seeding, setSeeding] = useState(false);
  const load = useCallback(() => {
    api.get<{ items: Overview[] }>(`${base}/departments/overview`).then((r) => setItems(r.items)).catch((e) => setError((e as Error).message));
  }, [base]);
  useEffect(() => { load(); }, [load]);
  useRefresh(load);
  const pending = (d: Overview) => d.active + d.issues + d.papers + d.letters + d.rti;
  const shown = useMemo(() => (items ?? [])
    .filter((d) => !q || `${d.name} ${d.short_name ?? ''} ${d.head_designation ?? ''}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : pending(b) - pending(a) || a.name.localeCompare(b.name))), [items, q, sort]);
  const writable = mayRes('departments', 'write');
  const listed = (items ?? []).filter((d) => d.listed).length;

  return (
    <div>
      <PageHeader icon={<Building2 size={22} />} title={D.title[L]}
        subtitle={D.sub[L]}
        actions={writable ? <>
          <button className="btn-outline" onClick={() => setSeeding(true)}><Plus size={16} /> {D.addCommon[L]}</button>
          <button className="btn-primary" onClick={() => setAdding({})}><Plus size={16} /> {D.add[L]}</button>
        </> : undefined} />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          <input className="input pl-9" placeholder={D.search[L]} aria-label={D.search[L]} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Segmented size="sm" value={sort} onChange={setSort} items={[{ k: 'pending', l: D.mostPending[L] }, { k: 'name', l: D.az[L] }]} />
      </div>
      <ErrorNote error={error} />
      {!items ? <Spinner /> : items.length === 0 ? (
        <Empty icon={<Building2 size={22} />} action={writable ? <button className="btn-primary" onClick={() => setSeeding(true)}><Plus size={16} /> {D.addCommon[L]}</button> : undefined}>
          {D.empty[L]}
        </Empty>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((d) => {
            const p = pending(d);
            return (
              <div key={d.name} className="card flex flex-col p-4 transition hover:border-brand-200 hover:shadow-sm">
                <button className="flex items-start gap-3 text-left" onClick={() => nav(`${base}/departments/view?name=${encodeURIComponent(d.name)}`)}>
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${p ? 'bg-brand-50 text-brand-700' : 'bg-slate-100 text-slate-400'}`}><Building2 size={18} /></div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold leading-snug text-slate-900">{d.name}</div>
                    <div className="text-xs text-slate-500">{[d.head_designation, d.level ? levelL(d.level, L) : null].filter(Boolean).join(' · ') || (d.listed ? '' : D.notListed[L])}</div>
                  </div>
                  {p > 0 && <span className="chip bg-amber-100 text-amber-800">{p} {D.pending[L].toLowerCase()}</span>}
                </button>
                <div className="mt-3 grid grid-cols-3 gap-1.5 text-center text-xs">
                  {[
                    { k: 'projects', n: d.active, l: D.projects[L], icon: HardHat },
                    { k: 'papers', n: d.papers, l: D.papers[L], icon: FileInput },
                    { k: 'letters', n: d.letters, l: D.letters[L], icon: Mail },
                    { k: 'issues', n: d.issues, l: D.issuesShort[L], icon: Flag },
                    { k: 'rti', n: d.rti, l: D.rti[L], icon: ScrollText },
                    { k: 'officers', n: d.officers, l: D.officers[L], icon: Users },
                  ].map((x) => (
                    <div key={x.k} className={`rounded-lg px-1 py-1.5 ${x.n ? 'bg-slate-50 text-slate-800' : 'text-slate-400'}`}>
                      <div className="text-base font-semibold">{x.n}</div>
                      <div className="flex items-center justify-center gap-1"><x.icon size={11} className="shrink-0" /><span className="truncate">{x.l}</span></div>
                    </div>
                  ))}
                </div>
                {!d.listed && writable && <button className="btn-ghost btn-sm mt-2 self-start" onClick={() => setAdding({ name: d.name })}><Plus size={14} /> {D.addToList[L]}</button>}
              </div>
            );
          })}
        </div>
      )}
      {listed > 0 && listed < 6 && writable && <p className="mt-4 text-xs text-slate-500">{D.tip[L]}</p>}
      {adding && <RecordForm resource="departments" title={D.add[L]} fields={deptFields(L)} row={null} initial={adding} onClose={() => setAdding(null)}
        onSaved={() => { setAdding(null); refreshDepartments(); load(); toast(D.added[L]); }} />}
      {seeding && <SeedModal have={(items ?? []).filter((d) => d.listed).map((d) => d.name.toLowerCase())} onClose={() => setSeeding(false)} onDone={() => { setSeeding(false); refreshDepartments(); load(); }} />}
    </div>
  );
}

function SeedModal({ have, onClose, onDone }: { have: string[]; onClose: () => void; onDone: () => void }) {
  const { base } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const avail = COMMON_DEPARTMENTS.filter((d) => !have.includes(d.name.toLowerCase()));
  const [sel, setSel] = useState<Set<string>>(() => new Set(avail.map((d) => d.name)));
  const [busy, setBusy] = useState(false);
  async function save() {
    setBusy(true);
    try {
      const r = await api.post<{ added: number }>(`${base}/departments/seed`, { items: avail.filter((d) => sel.has(d.name)).map((d) => ({ name: d.name, short_name: d.short, level: d.level, head_designation: d.head })) });
      toast(T(`${r.added} departments added`, `${r.added} विभाग जोडले`, `${r.added} विभाग जोड़े गए`)[L]);
      onDone();
    } catch (e) { toast((e as Error).message, 'error'); } finally { setBusy(false); }
  }
  return (
    <Modal title={D.addCommon[L]} onClose={onClose} wide
      footer={<div className="flex items-center justify-between gap-2">
        <button className="btn-ghost btn-sm" onClick={() => setSel(sel.size ? new Set() : new Set(avail.map((d) => d.name)))}>{sel.size ? D.clearAll[L] : D.selectAll[L]}</button>
        <div className="flex gap-2"><button className="btn-ghost" onClick={onClose}>{D.cancel[L]}</button><button className="btn-primary" disabled={busy || !sel.size} onClick={save}>{T(`Add ${sel.size}`, `${sel.size} जोडा`, `${sel.size} जोड़ें`)[L]}</button></div>
      </div>}>
      {avail.length === 0 ? <p className="text-sm text-slate-500">{D.allIn[L]}</p> : (<>
        <p className="mb-3 text-sm text-slate-600">{D.untick[L]}</p>
        <div className="grid gap-1 sm:grid-cols-2">
          {avail.map((d) => (
            <label key={d.name} className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50">
              <input type="checkbox" className="mt-0.5" checked={sel.has(d.name)} onChange={(e) => { const n = new Set(sel); if (e.target.checked) n.add(d.name); else n.delete(d.name); setSel(n); }} />
              <span><span className="font-medium text-slate-800">{d.name}</span><span className="block text-xs text-slate-500">{d.head}</span></span>
            </label>
          ))}
        </div>
      </>)}
    </Modal>
  );
}

type View = { department: Row | null; officers: Row[]; projects: Row[]; documents: Row[]; letters: Row[]; rti: Row[]; grs: Row[]; issues: Row[] };
type VTab = 'pending' | 'projects' | 'officers' | 'papers' | 'letters' | 'rti' | 'grs' | 'issues';

export function DepartmentView() {
  const { base, mayRes } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const brand = useBrand();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const name = sp.get('name') || '';
  const [v, setV] = useState<View | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<VTab>('pending');
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const [addOfficer, setAddOfficer] = useState(false);
  const pend = usePending(name);
  const load = useCallback(() => {
    api.get<View>(`${base}/departments/view?name=${encodeURIComponent(name)}`).then(setV).catch((e) => setError((e as Error).message));
  }, [base, name]);
  useEffect(() => { load(); }, [load]);
  useRefresh(load);
  const writable = mayRes('departments', 'write');
  const today = todayIso();
  const letterLang = brand.profile.default_lang || 'mr';

  async function rename() {
    if (!v?.department) return;
    const to = prompt(D.renameAsk[L], String(v.department.name));
    if (!to || to.trim() === v.department.name) return;
    try {
      await api.post(`${base}/departments/${v.department.id}/rename`, { name: to.trim() });
      refreshDepartments();
      toast(D.renamed[L]);
      nav(`${base}/departments/view?name=${encodeURIComponent(to.trim())}`, { replace: true });
    } catch (e) { toast((e as Error).message, 'error'); }
  }
  function letter(tpl: string) {
    const d = v?.department;
    sessionStorage.setItem('neta_prefill', JSON.stringify({ values: {}, doc: { to: [d?.head_designation ? `${d.head_designation},` : '', name, d?.address ?? ''].filter(Boolean).join('\n'), to_auto: false, department: name } }));
    nav(`${base}/letters/new?tpl=${tpl}&lang=${letterLang}`);
  }

  if (!v) return error ? <ErrorNote error={error} /> : <Spinner />;
  const d = v.department;
  const pendingItems = pend.items ?? [];
  const active = v.projects.filter((p) => !['completed', 'handed_over', 'done', 'cancelled'].includes(String(p.status)));
  const row = (title: string, sub: string, onClick: () => void, right?: React.ReactNode, key?: string) => (
    <li key={key ?? title + sub} className="flex items-start gap-3 py-2.5 text-sm">
      <button className="min-w-0 flex-1 text-left" onClick={onClick}>
        <div className="font-medium text-slate-900 hover:text-brand-700">{title}</div>
        <div className="text-xs text-slate-500">{sub}</div>
      </button>
      {right}
    </li>
  );

  return (
    <div>
      <button className="btn-ghost -ml-2 mb-2" onClick={() => nav(`${base}/departments`)}><ArrowLeft size={16} /> {D.all[L]}</button>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{name}</h1>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-500">
            {d?.head_designation ? <span>{String(d.head_designation)}</span> : null}
            {d?.phone ? <a className="inline-flex items-center gap-1 text-brand-700" href={`tel:${d.phone}`}><Phone size={13} />{String(d.phone)}</a> : null}
            {d?.email ? <a className="inline-flex items-center gap-1 text-brand-700" href={`mailto:${d.email}`}><Mail size={13} />{String(d.email)}</a> : null}
            {!d && <span>{D.notInList[L]}</span>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {writable && <button className="btn-outline" onClick={() => letter('meeting_request')}><Mail size={16} /> {D.askMeeting[L]}</button>}
          {writable && <button className="btn-outline" onClick={() => letter('general')}><Mail size={16} /> {D.writeLetter[L]}</button>}
          <button className="btn-outline" onClick={() => printAgenda(pendingItems, name, brand, L)} disabled={!pendingItems.length}><Printer size={16} /> {D.agenda[L]}</button>
          <a className="btn-outline" href={waLink('', pendingText(pendingItems, name, L))} target="_blank" rel="noreferrer"><Send size={16} /> {D.waList[L]}</a>
          {writable && (d ? <>
            <button className="btn-outline" onClick={() => setEditing(d)}><Pencil size={16} /> {D.editBtn[L]}</button>
            <button className="btn-ghost" onClick={rename}><Type size={16} /> {D.rename[L]}</button>
          </> : <button className="btn-primary" onClick={() => setEditing('new')}><Plus size={16} /> {D.addToList[L]}</button>)}
        </div>
      </div>
      {d?.address ? <p className="mb-4 whitespace-pre-wrap text-sm text-slate-600">{String(d.address)}</p> : null}

      <Tabs value={tab} onChange={setTab} items={[
        { k: 'pending', l: D.pending[L], n: pendingItems.filter((i) => i.kind !== 'reminder').length },
        { k: 'projects', l: D.projects[L], n: active.length },
        { k: 'officers', l: D.officers[L], n: v.officers.length },
        { k: 'papers', l: D.papers[L], n: v.documents.length },
        { k: 'letters', l: D.letters[L], n: v.letters.length },
        { k: 'rti', l: D.rti[L], n: v.rti.length },
        { k: 'grs', l: D.grs[L], n: v.grs.length },
        { k: 'issues', l: D.issues[L], n: v.issues.length },
      ]} />

      {tab === 'pending' && (!pend.items ? <Spinner /> : pendingItems.length === 0 ? <Empty icon={<ClipboardList size={22} />}>{D.nothingPending[L]}</Empty> : <PendingList items={pendingItems} onChange={() => { pend.load(); load(); }} showDept={false} />)}

      {tab !== 'pending' && (
        <div className="card p-4">
          {tab === 'projects' && (<>
            {writable && <button className="btn-primary btn-sm mb-2" onClick={() => nav(`${base}/projects?new=1`)}><Plus size={14} /> {D.addProject[L]}</button>}
            {v.projects.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">{D.noProjects[L]}</p> : (
              <ul className="divide-y divide-slate-100">
                {v.projects.map((p) => row(String(p.title), [p.ref_no, p.location, p.sanctioned_amount ? inr(p.sanctioned_amount) : p.estimated_cost ? T(`${inr(p.estimated_cost)} est.`, `अंदाजे ${inr(p.estimated_cost)}`, `अनुमानित ${inr(p.estimated_cost)}`)[L] : null, p.next_followup ? T(`follow up ${dateL(p.next_followup, L)}`, `पाठपुरावा ${dateL(p.next_followup, L)}`, `अनुवर्तन ${dateL(p.next_followup, L)}`)[L] : null].filter(Boolean).join(' · '),
                  () => nav(`${base}/projects/${p.id}`), <div className="flex flex-col items-end gap-1"><StageChip stage={p.status} lang={L} kind={p.kind} /><NoReplyChip days={noReplyDays(p, today)} lang={L} /></div>, p.id))}
              </ul>
            )}
          </>)}
          {tab === 'officers' && (<>
            {writable && <button className="btn-primary btn-sm mb-2" onClick={() => setAddOfficer(true)}><Plus size={14} /> {D.addOfficer[L]}</button>}
            {v.officers.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">{D.noOfficers[L]}</p> : (
              <ul className="divide-y divide-slate-100">
                {v.officers.map((o) => row(String(o.name), [o.designation, o.phone, o.email].filter(Boolean).join(' · '), () => nav(`${base}/officers?open=${o.id}`),
                  <div className="flex gap-1">{o.phone ? <a className="btn-ghost btn-sm px-2" href={`tel:${o.phone}`} aria-label={D.call[L]}><Phone size={14} /></a> : null}{o.phone ? <a className="btn-ghost btn-sm px-2" href={waLink(o.phone, T('Namaskar. ', 'नमस्कार. ', 'नमस्कार. ')[L])} target="_blank" rel="noreferrer" aria-label="WhatsApp"><Send size={14} /></a> : null}</div>, o.id))}
              </ul>
            )}
          </>)}
          {tab === 'papers' && (v.documents.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">{D.noPapers[L]}</p> : (
            <ul className="divide-y divide-slate-100">
              {v.documents.map((x) => row(String(x.subject), [dateL(x.doc_date, L), x.from_to, x.ref_no ? noL(x.ref_no, L) : null].filter(Boolean).join(' · '), () => nav(`${base}/documents?open=${x.id}`), <div className="flex gap-1"><Chip value={x.direction} text={word(DOC_W, x.direction, L)} /><Chip value={x.status} text={word(DOC_W, x.status, L)} /></div>, x.id))}
            </ul>
          ))}
          {tab === 'letters' && (v.letters.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">{D.noLetters[L]}</p> : (
            <ul className="divide-y divide-slate-100">
              {v.letters.map((x) => row(String(x.subject), [dateL(x.letter_date, L), x.ref_no ? noL(x.ref_no, L) : null, x.followup_date && x.status === 'sent' ? T(`reply expected ${dateL(x.followup_date, L)}`, `${dateL(x.followup_date, L)} पर्यंत उत्तर अपेक्षित`, `${dateL(x.followup_date, L)} तक जवाब अपेक्षित`)[L] : null].filter(Boolean).join(' · '), () => nav(`${base}/letters/${x.id}`), <Chip value={x.status} text={word(LETTER_W, x.status, L)} />, x.id))}
            </ul>
          ))}
          {tab === 'rti' && (<>
            {writable && <button className="btn-primary btn-sm mb-2" onClick={() => nav(`${base}/rti?new=1&department=${encodeURIComponent(name)}`)}><Plus size={14} /> {D.newRti[L]}</button>}
            {v.rti.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">{D.noRti[L]}</p> : (
              <ul className="divide-y divide-slate-100">
                {v.rti.map((x) => { const n = rtiNext(x, today); return row(String(x.subject), [x.ref_no, T(`filed ${dateL(x.application_date, L)}`, `दाखल ${dateL(x.application_date, L)}`, `दायर ${dateL(x.application_date, L)}`)[L], n.due ? T(`${n.note} by ${dateL(n.due, L)}`, `${rtiNoteL(n.note, L)}: ${dateL(n.due, L)} पर्यंत`, `${rtiNoteL(n.note, L)}: ${dateL(n.due, L)} तक`)[L] : null].filter(Boolean).join(' · '), () => nav(`${base}/rti?open=${x.id}`), <Chip value={x.status} text={word(RTI_W, x.status, L)} />, x.id); })}
              </ul>
            )}
          </>)}
          {tab === 'grs' && (v.grs.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">{D.noGrs[L]}</p> : (
            <ul className="divide-y divide-slate-100">
              {v.grs.map((x) => row(String(x.subject), [x.gr_no ? noL(x.gr_no, L) : null, dateL(x.gr_date, L)].filter(Boolean).join(' · '), () => nav(`${base}/grs?open=${x.id}`), <Landmark size={14} className="text-slate-400" />, x.id))}
            </ul>
          ))}
          {tab === 'issues' && (v.issues.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">{D.noIssues[L]}</p> : (
            <ul className="divide-y divide-slate-100">
              {v.issues.map((x) => row(String(x.title), [x.ref_no, x.citizen_name, T(`since ${dateL(x.created_at, L)}`, `${dateL(x.created_at, L)} पासून`, `${dateL(x.created_at, L)} से`)[L]].filter(Boolean).join(' · '), () => nav(`${base}/issues/${x.id}`), <Chip value={x.status} text={word(ISSUE_STATUS_W, x.status, L)} />, x.id))}
            </ul>
          ))}
        </div>
      )}
      {d && (d.notes ? <div className="card mt-4 p-4"><KV k={D.notes[L]} v={String(d.notes)} /></div> : null)}

      {editing && <RecordForm resource="departments" title={editing === 'new' ? D.add[L] : D.edit[L]} fields={deptFields(L)} row={editing === 'new' ? null : editing}
        initial={editing === 'new' ? { name } : undefined} canDelete={mayRes('departments', 'remove')}
        onClose={() => setEditing(null)} onSaved={(_, deleted) => { setEditing(null); refreshDepartments(); if (deleted) nav(`${base}/departments`); else load(); }} />}
      {addOfficer && <RecordForm resource="officers" title={D.addOfficer[L]} row={null} initial={{ department: name }} onClose={() => setAddOfficer(false)}
        fields={[
          { key: 'name', label: T('Name', 'नाव', 'नाम')[L], required: true }, { key: 'designation', label: T('Designation', 'पद', 'पद')[L] }, { key: 'department', label: T('Department', 'विभाग', 'विभाग')[L] },
          { key: 'phone', label: T('Phone', 'फोन', 'फोन')[L], type: 'tel' }, { key: 'email', label: T('Email', 'ईमेल', 'ईमेल')[L], type: 'email' }, { key: 'notes', label: D.notes[L], type: 'textarea' },
        ]}
        onSaved={() => { setAddOfficer(false); load(); toast(D.officerAdded[L]); }} />}
    </div>
  );
}
