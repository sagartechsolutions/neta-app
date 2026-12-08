import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  BookMarked, Check, Copy, ExternalLink, FileText, HardHat, Landmark, Link2, Loader2, Plus, ScanText, Search, Send, Share2, Sparkles, Unlink, X,
} from 'lucide-react';
import { RecordPage, type Field } from '../components/RecordPage';
import { PickModal } from '../components/Pickers';
import { Empty, Menu, MenuItem, Note, PageHeader, Segmented, Spinner, Tabs, toast } from '../components/ui';
import { api, fileUrl, fmtDate, label, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { useDepartments } from '../lib/departments';
import { formatDate, todayIso, waLink, type Lang } from '../lib/format';
import { prefillLetter, uiLang } from '../projects/common';
import { GR_TOPIC_NAMES, GR_TYPE_NAMES, hasAll, searchKey, topicName, useLibrary } from '../lib/library';
import { T, type GrTopic, type L3, type LibGr } from '../../shared/library/types';

const TYPES = ['gr', 'circular', 'notification', 'order', 'act_rule', 'scheme_guideline', 'court_order', 'other'];
const VALID = ['in_force', 'amended', 'superseded', 'withdrawn'];
const VALID_W: Record<string, L3> = {
  in_force: T('In force', 'लागू', 'लागू'),
  amended: T('Amended', 'सुधारित', 'संशोधित'),
  superseded: T('Replaced by a newer one', 'नव्या निर्णयाने बदलला', 'नए निर्णय से बदला गया'),
  withdrawn: T('Withdrawn', 'रद्द केला', 'वापस लिया गया'),
};
const LIB_TYPES = ['gr', 'circular', 'notification', 'act_rule', 'scheme_guideline'];

const W = {
  title: T('GR library', 'शासन निर्णय (GR) संग्रह', 'शासन निर्णय (GR) संग्रह'),
  sub: T(
    'Government resolutions, circulars and orders your office relies on. Search any word, quote one in a letter in a click, and link it to the projects it applies to.',
    'तुमच्या कार्यालयाला लागणारे शासन निर्णय, परिपत्रके व आदेश. कोणताही शब्द शोधा, एका क्लिकमध्ये पत्रात संदर्भ द्या आणि संबंधित कामांशी जोडा.',
    'आपके कार्यालय के काम के शासन निर्णय, परिपत्र और आदेश. कोई भी शब्द खोजें, एक क्लिक में पत्र में हवाला दें और संबंधित कामों से जोड़ें.',
  ),
  ours: T('Our GRs', 'आपले GR', 'हमारे GR'),
  ready: T('Ready library', 'तयार संग्रह', 'तैयार संग्रह'),
  scan: T('Scan a GR', 'GR स्कॅन करा', 'GR स्कैन करें'),
  add: T('Add GR', 'GR जोडा', 'GR जोड़ें'),
  singular: T('GR', 'GR', 'GR'),
  // the office's own GRs
  subject: T('Subject', 'विषय', 'विषय'),
  subjectPh: T('e.g. Guidelines for MLA local development programme 2024-25', 'उदा. आमदार स्थानिक विकास कार्यक्रम 2024-25 मार्गदर्शक सूचना', 'जैसे विधायक स्थानीय विकास कार्यक्रम 2024-25 के दिशानिर्देश'),
  type: T('Type', 'प्रकार', 'प्रकार'),
  number: T('GR / order number', 'शासन निर्णय / आदेश क्रमांक', 'शासन निर्णय / आदेश क्रमांक'),
  numberPh: T('e.g. स्थाविका-2024/प्र.क्र.12/का.1481', 'उदा. स्थाविका-2024/प्र.क्र.12/का.1481', 'जैसे स्थाविका-2024/प्र.क्र.12/का.1481'),
  date: T('Date', 'दिनांक', 'दिनांक'),
  dept: T('Department', 'विभाग', 'विभाग'),
  scheme: T('Scheme / topic', 'योजना / विषय', 'योजना / विषय'),
  schemePh: T('e.g. MLA fund, PMAY, crop loss', 'उदा. आमदार निधी, घरकुल, पीक नुकसान', 'जैसे विधायक निधि, आवास, फसल नुकसान'),
  valid: T('Still valid?', 'अजून लागू आहे?', 'अभी लागू है?'),
  validity: T('Validity', 'लागू आहे का', 'लागू है या नहीं'),
  validCol: T('Valid', 'लागू?', 'लागू?'),
  summary: T('In short (what it says)', 'थोडक्यात (काय म्हटले आहे)', 'संक्षेप में (क्या कहा गया है)'),
  points: T('Key points, limits and conditions', 'मुख्य मुद्दे, मर्यादा व अटी', 'मुख्य बिंदु, सीमाएँ और शर्तें'),
  pointsPh: T('e.g. Maximum ₹25 lakh per work. Technical sanction needed before admin approval.', 'उदा. एका कामासाठी कमाल ₹25 लाख. प्रशासकीय मान्यतेपूर्वी तांत्रिक मान्यता आवश्यक.', 'जैसे एक काम के लिए अधिकतम ₹25 लाख. प्रशासकीय मंज़ूरी से पहले तकनीकी मंज़ूरी ज़रूरी.'),
  tags: T('Tags', 'टॅग', 'टैग'),
  tagsPh: T('roads, water, schools', 'रस्ते, पाणी, शाळा', 'सड़क, पानी, स्कूल'),
  link: T('Link on the government website', 'शासनाच्या संकेतस्थळावरील लिंक', 'सरकारी वेबसाइट पर लिंक'),
  file: T('PDF or scan', 'PDF किंवा स्कॅन', 'PDF या स्कैन'),
  fullText: T('Full text (makes it searchable)', 'पूर्ण मजकूर (शोधता येण्यासाठी)', 'पूरा पाठ (खोज के लिए)'),
  notes: T('Office notes', 'कार्यालयाच्या नोंदी', 'कार्यालय की टिप्पणियाँ'),
  grCol: T('GR / order', 'शासन निर्णय / आदेश', 'शासन निर्णय / आदेश'),
  no: T('No.', 'क्र.', 'क्र.'),
  quote: T('Quote', 'संदर्भ कॉपी करा', 'हवाला कॉपी करें'),
  copiedQ: T('Copied: ', 'कॉपी झाले: ', 'कॉपी हुआ: '),
  letter: T('Use in a letter', 'पत्रात वापरा', 'पत्र में इस्तेमाल करें'),
  searchable: T('Make text searchable', 'मजकूर शोधण्याजोगा करा', 'पाठ खोजने योग्य बनाएँ'),
  openSite: T('Open on site', 'संकेतस्थळावर उघडा', 'वेबसाइट पर खोलें'),
  reading: T('Reading the PDF…', 'PDF वाचत आहे…', 'PDF पढ़ रहे हैं…'),
  scanned: T(
    'This PDF is a scanned picture, so its words cannot be read here. Open Scan papers, add the pages as photos and press Read text.',
    'ही PDF स्कॅन केलेले चित्र आहे, त्यामुळे इथे शब्द वाचता येत नाहीत. "कागद स्कॅन करा" उघडा, पाने फोटो म्हणून जोडा आणि "मजकूर वाचा" दाबा.',
    'यह PDF स्कैन की हुई तस्वीर है, इसलिए यहाँ शब्द नहीं पढ़े जा सकते. "कागज़ स्कैन करें" खोलें, पन्ने फोटो के रूप में जोड़ें और "लिखावट पढ़ें" दबाएँ.',
  ),
  textSaved: T('Text saved. The GR can now be found by any word in it.', 'मजकूर जतन झाला. आता यातील कोणत्याही शब्दाने हा GR सापडेल.', 'पाठ सहेजा गया. अब इसके किसी भी शब्द से यह GR मिल जाएगा.'),
  pdfFail: T('Could not read the PDF', 'PDF वाचता आली नाही', 'PDF नहीं पढ़ी जा सकी'),
  empty: T(
    'No GRs saved yet. Pick the ones you need from the Ready library, or add your own with the PDF.',
    'अजून एकही GR जतन केलेला नाही. तयार संग्रहातून हवे ते निवडा किंवा PDF सह स्वतःचे जोडा.',
    'अभी कोई GR सहेजा नहीं गया. तैयार संग्रह से ज़रूरी चुनें या PDF के साथ अपने जोड़ें.',
  ),
  mhNote: T(
    'Maharashtra GRs can be searched and downloaded from the state\'s official GR site, {site}. Save the PDF here to keep it with your projects.',
    'महाराष्ट्राचे शासन निर्णय शासनाच्या अधिकृत संकेतस्थळावर ({site}) शोधता व डाउनलोड करता येतात. कामांसोबत ठेवण्यासाठी PDF इथे जतन करा.',
    'महाराष्ट्र के शासन निर्णय सरकार की आधिकारिक वेबसाइट ({site}) पर खोजे और डाउनलोड किए जा सकते हैं. कामों के साथ रखने के लिए PDF यहाँ सहेजें.',
  ),
  // links to projects
  used: T('Used in projects', 'कोणत्या कामांमध्ये वापरला', 'किन कामों में इस्तेमाल हुआ'),
  linkProject: T('Link to a project', 'कामाशी जोडा', 'काम से जोड़ें'),
  notLinked: T('Not linked yet. Link it to the projects that depend on it.', 'अजून कोणत्याही कामाशी जोडलेला नाही. ज्या कामांसाठी हा लागतो त्यांच्याशी जोडा.', 'अभी किसी काम से नहीं जुड़ा. जिन कामों के लिए यह ज़रूरी है उनसे जोड़ें.'),
  unlink: T('Remove link', 'जोडणी काढा', 'जोड़ हटाएँ'),
  linked: T('Linked', 'जोडले', 'जोड़ दिया'),
  record: T('Record', 'नोंद', 'प्रविष्टि'),
  // ready library
  find: T('Search title, number, department…', 'शीर्षक, क्रमांक, विभाग शोधा…', 'शीर्षक, क्रमांक, विभाग खोजें…'),
  clear: T('Clear', 'पुसा', 'मिटाएँ'),
  all: T('All', 'सर्व', 'सभी'),
  allTypes: T('All types', 'सर्व प्रकार', 'सभी प्रकार'),
  isNew: T('New', 'नवीन', 'नया'),
  open: T('Open official copy', 'अधिकृत प्रत उघडा', 'आधिकारिक प्रति खोलें'),
  save: T('Save to our GRs', 'आपल्या GR मध्ये जतन करा', 'हमारे GR में सहेजें'),
  saved: T('Saved', 'जतन केला', 'सहेजा गया'),
  savedToast: T('Saved to our GRs', 'आपल्या GR मध्ये जतन झाला', 'हमारे GR में सहेजा गया'),
  savedPhone: T('Saved on this phone. It will be added to our GRs when there is network.', 'या फोनवर जतन झाले. नेटवर्क आल्यावर आपल्या GR मध्ये जोडले जाईल.', 'इस फोन पर सहेजा गया. नेटवर्क आने पर हमारे GR में जुड़ जाएगा.'),
  share: T('Share', 'पाठवा', 'भेजें'),
  wa: T('Send on WhatsApp', 'WhatsApp वर पाठवा', 'WhatsApp पर भेजें'),
  copyText: T('Copy text', 'मजकूर कॉपी करा', 'पाठ कॉपी करें'),
  copied: T('Copied', 'कॉपी झाले', 'कॉपी हो गया'),
  copyFail: T('Could not copy on this phone', 'या फोनवर कॉपी करता आले नाही', 'इस फोन पर कॉपी नहीं हो सका'),
  checked: T('Checked on', 'तपासल्याची तारीख', 'जाँच की तारीख'),
  changed: T('Changed later', 'नंतर झालेले बदल', 'बाद में हुए बदलाव'),
  official: T('Official copy', 'अधिकृत प्रत', 'आधिकारिक प्रति'),
  dated: T('dated', 'दिनांक', 'दिनांक'),
  caution: T(
    'This is a short guide to each GR. Always check the official copy before quoting a GR in a letter or a meeting.',
    'हा प्रत्येक GR चा थोडक्यात परिचय आहे. पत्रात किंवा बैठकीत GR चा संदर्भ देण्यापूर्वी अधिकृत प्रत नक्की तपासा.',
    'यह हर GR की संक्षिप्त जानकारी है. पत्र या बैठक में GR का हवाला देने से पहले आधिकारिक प्रति ज़रूर जाँचें.',
  ),
  none: T('No GR matches your search.', 'शोधाशी जुळणारा GR नाही.', 'खोज से मेल खाता कोई GR नहीं.'),
  libEmpty: T('The ready library is being prepared. It will appear here with the next update of the app.', 'तयार संग्रह तयार होत आहे. ॲपच्या पुढच्या अपडेटमध्ये तो इथे दिसेल.', 'तैयार संग्रह बन रहा है. ऐप के अगले अपडेट में यह यहाँ दिखेगा.'),
  of: T('{n} of {m}', '{m} पैकी {n}', '{m} में से {n}'),
  fromLib: T('From the ready library. Checked on {d}.', 'तयार संग्रहातून. तपासल्याची तारीख {d}.', 'तैयार संग्रह से. जाँच की तारीख {d}.'),
  textLang: T('Text in', 'मजकूर', 'भाषा'),
};

const NAME: Record<string, Record<Lang, string>> = {
  gr: { mr: 'शासन निर्णय', hi: 'शासन निर्णय', en: 'Government Resolution' },
  circular: { mr: 'शासन परिपत्रक', hi: 'परिपत्र', en: 'Circular' },
  notification: { mr: 'अधिसूचना', hi: 'अधिसूचना', en: 'Notification' },
  order: { mr: 'शासन आदेश', hi: 'शासन आदेश', en: 'Government Order' },
};

/** "शासन निर्णय क्र. X, दिनांक Y" in the letter's language. */
export function citeGr(g: Row, L: Lang) {
  const n = NAME[String(g.doc_type)] ?? NAME.gr;
  const dept = g.department ? (L === 'en' ? `, ${g.department}` : `, ${g.department}`) : '';
  const no = g.gr_no ? (L === 'en' ? ` No. ${g.gr_no}` : ` क्रमांक ${g.gr_no}`) : '';
  const date = g.gr_date ? (L === 'en' ? ` dated ${formatDate(String(g.gr_date), 'en', 'dmy_dot')}` : `, दिनांक ${formatDate(String(g.gr_date), L, 'dmy_dot')}`) : '';
  return `${n[L]}${dept}${no}${date}`;
}

function LinkedTo({ gr, L }: { gr: Row; L: Lang }) {
  const { base, can } = useOffice();
  const nav = useNavigate();
  const [items, setItems] = useState<Row[] | null>(null);
  const [pick, setPick] = useState(false);
  const load = () => api.get<{ items: Row[] }>(`${base}/gr-links?gr_id=${gr.id}`).then((r) => setItems(r.items)).catch(() => setItems([]));
  useEffect(() => { load(); }, [gr.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const to = (l: Row) => (l.resource === 'works' ? `projects/${l.record_id}` : l.resource === 'rti' ? `rti?open=${l.record_id}` : `issues/${l.record_id}`);
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold">{W.used[L]}</h3>
        {can(['leader', 'pa', 'staff']) && <button className="btn-ghost btn-sm" onClick={() => setPick(true)}><Link2 size={14} /> {W.linkProject[L]}</button>}
      </div>
      {items && items.length === 0 && <p className="text-xs text-slate-500">{W.notLinked[L]}</p>}
      <ul className="space-y-1">
        {(items ?? []).map((l) => (
          <li key={String(l.id)} className="flex items-center gap-2 text-sm">
            <HardHat size={14} className="text-slate-400" />
            <button className="min-w-0 flex-1 truncate py-2 text-left hover:text-brand-700" onClick={() => nav(`${base}/${to(l)}`)}>{String(l.title ?? W.record[L])}</button>
            <button className="btn-ghost h-10 w-10 p-0 text-slate-300 hover:text-red-500" title={W.unlink[L]} aria-label={W.unlink[L]} onClick={async () => { await api.del(`${base}/gr-links/${l.id}`).catch((e) => toast((e as Error).message, 'error')); load(); }}><Unlink size={14} /></button>
          </li>
        ))}
      </ul>
      {pick && <PickModal resource="works" title={W.linkProject[L]} onClose={() => setPick(false)}
        render={(r) => <><div className="font-medium text-slate-900">{String(r.title)}</div><div className="text-xs text-slate-500">{[r.ref_no, r.department, r.village_ward].filter(Boolean).join(' · ')}</div></>}
        onPick={async (r) => {
          try { await api.post(`${base}/gr-links`, { gr_id: gr.id, resource: 'works', record_id: r.id }); toast(W.linked[L]); } catch (e) { toast((e as Error).message, 'error'); }
          load();
        }} />}
    </div>
  );
}

/** Pull the text out of a PDF that has a text layer, so the GR becomes searchable. Loads the reader only when used. */
async function pdfText(url: string): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const doc = await pdfjs.getDocument({ url }).promise;
  const out: string[] = [];
  for (let i = 1; i <= Math.min(doc.numPages, 40); i++) {
    const page = await doc.getPage(i);
    const c = await page.getTextContent();
    let line = '';
    let lastY: number | null = null;
    for (const it of c.items as { str: string; transform: number[]; hasEOL?: boolean }[]) {
      const y = it.transform?.[5];
      if (lastY !== null && y !== undefined && Math.abs(y - lastY) > 2) { out.push(line); line = ''; }
      line += it.str;
      if (it.hasEOL) { out.push(line); line = ''; }
      lastY = y ?? lastY;
    }
    if (line) out.push(line);
    out.push('');
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

type Saved = { id: string; gr_no: string | null; url: string | null };
type Tab = 'ours' | 'library';

export function GrsPage() {
  const { base, office, can } = useOffice();
  const { lang } = useSession();
  const { profile } = useBrand();
  const nav = useNavigate();
  const depts = useDepartments();
  const lib = useLibrary();
  const [sp, setSp] = useSearchParams();
  const [busy, setBusy] = useState<string | null>(null);
  const [saved, setSaved] = useState<Saved[] | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const UL = uiLang(lang);
  const L: Lang = profile.default_lang || 'mr';
  const mh = /maharashtra/i.test(String(office.state ?? ''));
  const writable = can(['leader', 'pa', 'staff']);

  // The tab to open with: "Our GRs", or the ready library while the office has saved none. Chosen once, so saving a GR
  // from the library does not jump to the other tab.
  const [first, setFirst] = useState<Tab | null>(null);
  const loadSaved = () => api.get<{ items: Saved[] }>(`${base}/library/saved-grs`)
    .then((r) => { setSaved(r.items); setFirst((f) => f ?? (r.items.length || !lib.grs.length ? 'ours' : 'library')); })
    .catch(() => { setSaved((s) => s ?? []); setFirst((f) => f ?? 'ours'); });
  useEffect(() => { loadSaved(); }, [base]); // eslint-disable-line react-hooks/exhaustive-deps

  const asked = sp.get('tab');
  const tab: Tab | null = asked === 'ours' || asked === 'library' ? asked : first;
  const setTab = (t: Tab) => { const n = new URLSearchParams(sp); n.set('tab', t); setSp(n, { replace: true }); };
  const addNew = () => { const n = new URLSearchParams(sp); n.set('tab', 'ours'); n.set('new', '1'); setSp(n, { replace: true }); };

  const typeL = Object.fromEntries(TYPES.map((k) => [k, GR_TYPE_NAMES[k][UL]]));
  const validL = Object.fromEntries(VALID.map((k) => [k, VALID_W[k][UL]]));
  const fields: Field[] = [
    { key: 'subject', label: W.subject[UL], required: true, full: true, placeholder: W.subjectPh[UL] },
    { key: 'doc_type', label: W.type[UL], type: 'select', options: TYPES, optionLabels: typeL, default: () => 'gr' },
    { key: 'gr_no', label: W.number[UL], placeholder: W.numberPh[UL] },
    { key: 'gr_date', label: W.date[UL], type: 'date' },
    { key: 'department', label: W.dept[UL], suggest: depts },
    { key: 'scheme', label: W.scheme[UL], placeholder: W.schemePh[UL] },
    { key: 'valid', label: W.valid[UL], type: 'select', options: VALID, optionLabels: validL, default: () => 'in_force' },
    { key: 'summary', label: W.summary[UL], type: 'textarea' },
    { key: 'key_points', label: W.points[UL], type: 'textarea', placeholder: W.pointsPh[UL] },
    { key: 'tags', label: W.tags[UL], placeholder: W.tagsPh[UL] },
    { key: 'url', label: W.link[UL], type: 'url' },
    { key: 'file', label: W.file[UL], type: 'file', full: true },
    { key: 'ocr_text', label: W.fullText[UL], type: 'textarea' },
    { key: 'notes', label: W.notes[UL], type: 'textarea' },
  ];

  async function extract(r: Row, reload: () => void) {
    setBusy(W.reading[UL]);
    try {
      const text = await pdfText(fileUrl(base, r.file_key, true));
      if (text.replace(/\s/g, '').length < 40) { toast(W.scanned[UL], 'error'); return; }
      await api.patch(`${base}/r/grs/${r.id}`, { ocr_text: text });
      toast(W.textSaved[UL]);
      reload();
    } catch (e) { toast(`${W.pdfFail[UL]}: ${(e as Error).message}`, 'error'); } finally { setBusy(null); }
  }

  const [site1, site2] = W.mhNote[UL].split('{site}');
  return (
    <div>
      <PageHeader icon={<Landmark size={22} />} title={W.title[UL]} subtitle={W.sub[UL]}
        actions={tab === 'ours' ? <>
          <button className="btn-outline" onClick={() => nav(`${base}/scan`)}><ScanText size={16} /> {W.scan[UL]}</button>
          {writable && <button className="btn-primary" onClick={addNew}><Plus size={16} /> {W.add[UL]}</button>}
        </> : undefined} />
      <Tabs value={tab ?? 'ours'} onChange={setTab} items={[
        { k: 'ours', l: <><Landmark size={15} /> {W.ours[UL]}</>, n: saved?.length },
        { k: 'library', l: <><BookMarked size={15} /> {W.ready[UL]}</>, n: lib.grs.length },
      ]} />
      {tab === null && <Spinner />}
      {tab === 'library' && <ReadyLibrary grs={lib.grs} saved={saved ?? []} writable={writable} onSaved={(s) => { setSaved((x) => [...(x ?? []), s]); setReloadKey((k) => k + 1); }} />}
      {tab === 'ours' && (
        <RecordPage
          resource="grs" title={W.title[UL]} singular={W.singular[UL]} icon={<Landmark size={22} />} hideHeader reloadKey={reloadKey}
          canWrite={['leader', 'pa', 'staff']}
          dateFilter="gr_date"
          onChanged={loadSaved}
          filters={[{ key: 'department', label: W.dept[UL], options: depts }, { key: 'doc_type', label: W.type[UL], options: TYPES, labels: typeL }, { key: 'valid', label: W.validity[UL], options: VALID, labels: validL }]}
          fields={fields}
          columns={[
            { key: 'subject', label: W.grCol[UL], text: (r) => String(r.subject), render: (r) => (
              <div><div className="font-medium text-slate-900">{String(r.subject)}</div><div className="break-words text-xs text-slate-500">{[r.gr_no ? `${W.no[UL]} ${r.gr_no}` : null, r.department, r.scheme].filter(Boolean).join(' · ')}</div></div>
            ) },
            { key: 'gr_date', label: W.date[UL], text: (r) => fmtDate(r.gr_date) },
            { key: 'doc_type', label: W.type[UL], text: (r) => typeL[String(r.doc_type)] ?? label(r.doc_type), render: (r) => <span className="text-xs text-slate-600">{typeL[String(r.doc_type)]?.replace(/ \(GR\)/, '') ?? label(r.doc_type)}</span> },
            { key: 'valid', label: W.validCol[UL], text: (r) => validL[String(r.valid)] ?? '', render: (r) => <span className={`chip ${r.valid === 'in_force' ? 'bg-emerald-100 text-emerald-800' : r.valid === 'amended' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-600'}`}>{validL[String(r.valid)] ?? '-'}</span> },
          ]}
          detailActions={(r, reload) => (<>
            <Menu button={(o) => <button className="btn-primary btn-sm" onClick={o}><Copy size={14} /> {W.quote[UL]}</button>}>
              {(close) => (['mr', 'hi', 'en'] as Lang[]).map((l) => (
                <MenuItem key={l} onClick={() => { close(); copy(citeGr(r, l), `${W.copiedQ[UL]}${citeGr(r, l)}`, UL); }}>
                  <span className="text-xs">{citeGr(r, l)}</span>
                </MenuItem>
              ))}
            </Menu>
            <button className="btn-outline btn-sm" onClick={() => { prefillLetter({}, { reference: citeGr(r, L) }); nav(`${base}/letters/new?tpl=general&lang=${L}`); }}><FileText size={14} /> {W.letter[UL]}</button>
            <a className="btn-outline btn-sm" href={waLink('', [citeGr(r, L), String(r.subject), r.summary ? String(r.summary) : '', r.url ? String(r.url) : ''].filter(Boolean).join('\n'))} target="_blank" rel="noreferrer"><Send size={14} /> WhatsApp</a>
            {r.file_key && /\.pdf$/i.test(String(r.file_name)) && !r.ocr_text ? <button className="btn-ghost btn-sm" disabled={!!busy} onClick={() => extract(r, reload)}>{busy ? <Loader2 size={14} className="animate-spin" /> : <ScanText size={14} />} {W.searchable[UL]}</button> : null}
            {r.url ? <a className="btn-ghost btn-sm" href={String(r.url)} target="_blank" rel="noreferrer"><ExternalLink size={14} /> {W.openSite[UL]}</a> : null}
          </>)}
          detail={(r) => <div className="border-t border-slate-100 pt-4"><LinkedTo gr={r} L={UL} /></div>}
          emptyText={W.empty[UL]}
          below={() => mh ? (
            <div className="mt-4"><Note>{site1}<a className="font-medium underline" href="https://gr.maharashtra.gov.in" target="_blank" rel="noreferrer">gr.maharashtra.gov.in</a>{site2}</Note></div>
          ) : null}
        />
      )}
      {busy && <div className="fixed inset-0 z-modal flex items-center justify-center bg-white/60"><div className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm shadow-xl ring-1 ring-slate-200"><Loader2 size={16} className="animate-spin" /> {busy}</div></div>}
    </div>
  );
}

async function copy(text: string, done: string, L: Lang) {
  try { await navigator.clipboard.writeText(text); toast(done); } catch { toast(W.copyFail[L], 'error'); }
}

// ---------------------------------------------------------------------------------------------------------------------
// Ready library: GRs that ship with the app (and those the platform team added since)
// ---------------------------------------------------------------------------------------------------------------------

const noKey = (s: unknown) => String(s ?? '').toLowerCase().replace(/[\s.,/\\()-]+/g, '');
/** A link counts as "the same GR" only when it points to a page or file, not just to a website's front page. */
const linkKey = (s: unknown) => {
  try {
    const u = new URL(String(s ?? ''));
    const path = (u.pathname + u.search).replace(/\/+$/, '');
    return path ? (u.hostname.replace(/^www\./, '') + path).toLowerCase() : '';
  } catch { return ''; }
};
const yearAgo = () => { const d = new Date(todayIso() + 'T00:00:00Z'); d.setUTCFullYear(d.getUTCFullYear() - 1); return d.toISOString().slice(0, 10); };

function typeLine(g: LibGr, L: Lang) {
  const parts = [GR_TYPE_NAMES[g.doc_type]?.[L].replace(/ \(GR\)$/, '') ?? ''];
  if (g.gr_no) parts.push(`${W.no[L]} ${g.gr_no}`);
  const head = parts.filter(Boolean).join(' ');
  return g.gr_date ? `${head}, ${W.dated[L]} ${formatDate(g.gr_date, L, 'dmy_dot')}` : head;
}

function shareText(g: LibGr, L: Lang) {
  return [
    `*${g.title[L]}*`, g.department[L], typeLine(g, L), '', g.summary[L],
    g.amendedNote ? `\n${W.changed[L]}: ${g.amendedNote[L]}` : '',
    '', `${W.official[L]}: ${g.url}`,
  ].join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function ReadyLibrary({ grs, saved, writable, onSaved }: { grs: LibGr[]; saved: Saved[]; writable: boolean; onSaved: (s: Saved) => void }) {
  const { base } = useOffice();
  const { lang } = useSession();
  const UL = uiLang(lang);
  const [L, setL] = useState<Lang>(UL);
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState('');
  const [type, setType] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  // Search text of every entry in all three languages, made once.
  const index = useMemo(() => grs.map((g) => ({
    g,
    key: searchKey([g.title.en, g.title.mr, g.title.hi, g.gr_no, g.unique_code, g.department.en, g.department.mr, g.department.hi,
      g.summary.en, g.summary.mr, g.summary.hi, GR_TOPIC_NAMES[g.topic]?.en, GR_TOPIC_NAMES[g.topic]?.mr, GR_TOPIC_NAMES[g.topic]?.hi].filter(Boolean).join(' ')),
  })), [grs]);
  const sq = searchKey(q);
  const searched = index.filter((x) => hasAll(x.key, sq) && (!type || x.g.doc_type === type)).map((x) => x.g);
  const counts = searched.reduce<Record<string, number>>((a, g) => { a[g.topic] = (a[g.topic] ?? 0) + 1; return a; }, {});
  const topics = [...(Object.keys(GR_TOPIC_NAMES) as GrTopic[]), ...Object.keys(counts).filter((k) => !(k in GR_TOPIC_NAMES))].filter((k) => counts[k] || k === topic);
  const list = searched.filter((g) => !topic || g.topic === topic)
    .sort((a, b) => (b.gr_date ?? '').localeCompare(a.gr_date ?? '') || a.title[L].localeCompare(b.title[L]));
  const types = LIB_TYPES.filter((k) => grs.some((g) => g.doc_type === k));
  const since = yearAgo();

  const savedNos = new Set(saved.map((s) => noKey(s.gr_no)).filter(Boolean));
  const savedLinks = new Set(saved.map((s) => linkKey(s.url)).filter(Boolean));
  const isSaved = (g: LibGr) => (!!g.gr_no && savedNos.has(noKey(g.gr_no))) || (!!linkKey(g.url) && savedLinks.has(linkKey(g.url)));

  async function save(g: LibGr) {
    setBusyId(g.id);
    try {
      const r = await api.post<{ id: string; _queued?: boolean }>(`${base}/r/grs`, {
        subject: g.title[L], gr_no: g.gr_no || null, gr_date: g.gr_date || null, department: g.department[L], summary: g.summary[L],
        key_points: g.amendedNote ? `${W.changed[L]}: ${g.amendedNote[L]}` : null, doc_type: g.doc_type, url: g.url,
        tags: topicName(g.topic, L), valid: g.amendedNote ? 'amended' : 'in_force', notes: W.fromLib[L].replace('{d}', formatDate(g.checkedOn, L)),
      });
      onSaved({ id: r.id, gr_no: g.gr_no ?? null, url: g.url });
      toast(r._queued ? W.savedPhone[UL] : W.savedToast[UL]);
    } catch (e) { toast((e as Error).message, 'error'); } finally { setBusyId(null); }
  }

  if (!grs.length) return <Empty icon={<BookMarked size={22} />}>{W.libEmpty[UL]}</Empty>;
  const chip = (on: boolean) => `chip shrink-0 cursor-pointer ${on ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`;
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 basis-60 sm:max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9 pr-10" type="text" enterKeyHint="search" data-lib-search placeholder={W.find[UL]} value={q} onChange={(e) => setQ(e.target.value)} aria-label={W.find[UL]} />
          {q && <button className="btn-ghost absolute right-0.5 top-1/2 h-9 w-9 -translate-y-1/2 p-0" onClick={() => setQ('')} aria-label={W.clear[UL]}><X size={16} /></button>}
        </div>
        {types.length > 1 && (
          <select className="input w-auto max-w-[11rem]" value={type} onChange={(e) => setType(e.target.value)} aria-label={W.type[UL]}>
            <option value="">{W.allTypes[UL]}</option>
            {types.map((k) => <option key={k} value={k}>{GR_TYPE_NAMES[k][UL]}</option>)}
          </select>
        )}
        <Segmented size="sm" value={L} onChange={setL} items={[{ k: 'mr', l: 'मराठी' }, { k: 'hi', l: 'हिंदी' }, { k: 'en', l: 'EN' }]} />
      </div>
      <div className="no-scrollbar -mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible">
        <button className={chip(!topic)} onClick={() => setTopic('')}>{W.all[UL]} <span className="opacity-70">{searched.length}</span></button>
        {topics.map((k) => <button key={k} className={chip(topic === k)} onClick={() => setTopic(topic === k ? '' : k)}>{topicName(k, UL)} <span className="opacity-70">{counts[k] ?? 0}</span></button>)}
      </div>
      <div className="mb-3"><Note tone="warn">{W.caution[UL]}</Note></div>
      {list.length === 0 ? <p className="py-8 text-center text-sm text-slate-500">{W.none[UL]}</p> : (
        <div className="grid gap-3 lg:grid-cols-2">
          {list.map((g) => {
            const done = isSaved(g);
            return (
              <article key={g.id} className="card flex flex-col p-4">
                <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                  {g.gr_date && g.gr_date >= since && <span className="chip bg-emerald-100 text-emerald-800"><Sparkles size={12} /> {W.isNew[UL]}</span>}
                  <span className="chip bg-slate-100 text-slate-600">{topicName(g.topic, L)}</span>
                </div>
                <h3 className="break-words font-semibold leading-snug text-slate-900">{g.title[L]}</h3>
                <div className="mt-0.5 break-words text-xs text-slate-500">{[g.department[L], typeLine(g, L)].filter(Boolean).join(' · ')}</div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{g.summary[L]}</p>
                {g.amendedNote && <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900"><b>{W.changed[L]}:</b> {g.amendedNote[L]}</p>}
                <div className="mt-auto pt-3">
                  <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                    <a className="btn-outline btn-sm" href={g.url} target="_blank" rel="noreferrer" data-no-viewer><ExternalLink size={14} /> {W.open[UL]}</a>
                    {writable && (done
                      ? <span className="btn-sm inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 font-medium text-emerald-800 pointer-coarse:min-h-10"><Check size={14} /> {W.saved[UL]}</span>
                      : <button className="btn-soft btn-sm" disabled={busyId === g.id} onClick={() => save(g)}>{busyId === g.id ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} {W.save[UL]}</button>)}
                    <Menu button={(o) => <button className="btn-ghost btn-sm" onClick={o}><Share2 size={14} /> {W.share[UL]}</button>}>
                      {(close) => (<>
                        <MenuItem icon={<Send size={15} />} href={waLink('', shareText(g, L))} onClick={close}>{W.wa[UL]}</MenuItem>
                        <MenuItem icon={<Copy size={15} />} onClick={() => { close(); copy(shareText(g, L), W.copied[UL], UL); }}>{W.copyText[UL]}</MenuItem>
                      </>)}
                    </Menu>
                  </div>
                  <div className="mt-2 text-[11px] text-slate-400">{W.checked[UL]}: {formatDate(g.checkedOn, UL)}</div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {list.length > 0 && <p className="mt-3 text-xs text-slate-500">{W.of[UL].replace('{n}', String(list.length)).replace('{m}', String(grs.length))}</p>}
    </div>
  );
}
