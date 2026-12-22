import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlarmClock, ArrowDown, ArrowLeftRight, ArrowRight, ArrowUp, Cake, CalendarDays, Heart, HardHat, ListChecks, Megaphone, MessageCircle,
  Pencil, Plus, UsersRound, AlertTriangle, Check, X, CalendarClock, MailQuestion, TrendingUp, CheckCircle2, Construction, ClipboardList, Eye,
} from 'lucide-react';
import { STAGE, stageLabel } from '../projects/stages';
import { Chip, ErrorNote, Modal, Spinner, Stat, toast } from '../components/ui';
import { ShortcutTile } from '../components/CreateSheet';
import { api, label } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { formatDate, waLink } from '../lib/format';
import { areaName, lhFor } from '../lib/profile';
import { GREETINGS, fillGreeting } from '../lib/greetings';
import { MAX_SHORTCUTS, canOpen, useRunShortcut, useShortcuts, visibleCreate, type Shortcut } from '../lib/shortcuts';
import { T, type L3, type Lang } from '../../shared/library/types';
import { useRefresh } from '../lib/refresh';

type Num = number | null;
type EventRow = { id: string; title: string; kind: string; starts_at: string; place: string };
/** The three home-screen cards (worker/projects.ts WorkSummary); a part is null when the person may not read its records. */
type Work = {
  follow: { dueToday: number; overdue: number; noReply: Num; toEscalate: Num; escalated: Num } | null;
  works: { completed: number; completedThisYear: number; going: number; active?: number; subjectsOpen: number; others: number; othersInquiries: Num } | null;
  today: { events: EventRow[] | null; visitors: Num; waiting: Num; openTasks: Num; papersToReply: Num };
};
type Summary = {
  deadlines: { kind: string; title: string; due: string; path: string }[];
  issues: { status: string; n: number }[];
  visitorsToday: number;
  openTasks: number;
  upcoming: EventRow[];
  work?: Work;
  openIssues: { id: string; ref_no: string; title: string; status: string; priority: string; created_at: string }[];
  celebrations: { id: string; name: string; phone: string; village_ward: string; d: string; kind: 'birthday' | 'anniversary'; who: string }[];
  today: string;
  overdueIssues: number;
  darbarWaiting: number;
  pendingReplies: number;
  announcements: { id: string; title: string; body: string; tone: string }[];
  openByCategory: { category: string; n: number }[];
};

const TX = {
  openIssues: T('Open issues', 'खुल्या तक्रारी', 'खुली शिकायतें'),
  issuesShort: T('issues', 'तक्रारी', 'शिकायतें'),
  openIssuesLc: T('open issues', 'खुल्या तक्रारी', 'खुली शिकायतें'),
  waitingShort: T('waiting', 'प्रतीक्षेत', 'प्रतीक्षा में'),
  waitingDarbar: T('waiting in darbar', 'दरबारात प्रतीक्षेत', 'दरबार में प्रतीक्षा में'),
  toReplyShort: T('to reply', 'उत्तर बाकी', 'जवाब बाकी'),
  lettersToReplyLc: T('letters to reply', 'उत्तर द्यायची पत्रे', 'जवाब देने वाले पत्र'),
  shortcuts: T('Your shortcuts', 'तुमचे शॉर्टकट', 'आपके शॉर्टकट'),
  edit: T('Change', 'बदला', 'बदलें'),
  notVerified: T(
    'Your office is not yet verified. You can use every feature now; verification adds a badge and is needed before party or public features later.',
    'तुमच्या कार्यालयाची पडताळणी अजून झालेली नाही. सर्व सुविधा आत्ताही वापरता येतील; पडताळणीनंतर बिल्ला मिळतो आणि पुढे पक्ष किंवा सार्वजनिक सुविधांसाठी ती लागेल.',
    'आपके कार्यालय का सत्यापन अभी नहीं हुआ है. सभी सुविधाएँ अभी भी इस्तेमाल कर सकते हैं; सत्यापन के बाद बैज मिलता है और आगे पार्टी या सार्वजनिक सुविधाओं के लिए यह ज़रूरी होगा.'),
  darbarToday: T('Janata Darbar today', 'आजचा जनता दरबार', 'आज का जनता दरबार'),
  noneWaiting: T('No one waiting', 'कोणीही प्रतीक्षेत नाही', 'कोई प्रतीक्षा में नहीं'),
  lettersToReply: T('Letters to reply', 'उत्तर द्यायची पत्रे', 'जवाब देने वाले पत्र'),
  lettersHint: T('Inward papers waiting for a reply', 'उत्तर बाकी असलेली आवक पत्रे', 'जवाब बाकी वाले आवक पत्र'),
  pendingTasks: T('Pending tasks', 'बाकी कामे', 'बाकी कार्य'),
  projects: T('Projects & works', 'प्रकल्प व कामे', 'परियोजनाएँ व काम'),
  attention: T('Needs attention', 'याकडे लक्ष द्या', 'इन पर ध्यान दें'),
  allIssues: T('All issues', 'सर्व तक्रारी', 'सभी शिकायतें'),
  nothingOpen: T('Nothing open. Add issues as people bring them to you.', 'एकही तक्रार खुली नाही. लोक समस्या घेऊन आले की इथे नोंदवा.', 'कोई शिकायत खुली नहीं है. लोग समस्या लेकर आएँ तो यहाँ दर्ज करें.'),
  byType: T('Open issues by type', 'प्रकारानुसार खुल्या तक्रारी', 'प्रकार के अनुसार खुली शिकायतें'),
  noOpen: T('No open issues.', 'खुल्या तक्रारी नाहीत.', 'कोई खुली शिकायत नहीं.'),
  dueSoon: T('Due soon', 'लवकरच मुदत', 'जल्द देय'),
  nothingDue: T('Nothing due in the next 14 days.', 'पुढील 14 दिवसांत कोणतीही मुदत नाही.', 'अगले 14 दिनों में कुछ देय नहीं.'),
  today: T('Today', 'आज', 'आज'),
  comingUp: T('Coming up', 'आगामी कार्यक्रम', 'आने वाले कार्यक्रम'),
  calendar: T('Calendar', 'दिनदर्शिका', 'कैलेंडर'),
  noEvents: T('No upcoming events.', 'आगामी कार्यक्रम नाहीत.', 'कोई आने वाला कार्यक्रम नहीं.'),
  addOne: T('Add one', 'नवीन जोडा', 'नया जोड़ें'),
  celebrations: T('Birthdays & anniversaries', 'वाढदिवस व लग्नाचे वाढदिवस', 'जन्मदिन व सालगिरह'),
  noCelebrations: T(
    'None in the next 7 days. Add dates of birth to citizens and karyakartas to get reminders here.',
    'पुढील 7 दिवसांत कोणाचाही नाही. नागरिक व कार्यकर्त्यांची जन्मतारीख नोंदवा, म्हणजे इथे आठवण मिळेल.',
    'अगले 7 दिनों में कोई नहीं. नागरिकों और कार्यकर्ताओं की जन्मतिथि दर्ज करें, तो यहाँ याद दिलाया जाएगा.'),
  wish: T('Wish', 'शुभेच्छा', 'बधाई'),
  atTheDoor: T('Someone at the door? Add their issue in 20 seconds', 'कोणी भेटायला आले आहे? त्यांची तक्रार 20 सेकंदांत नोंदवा', 'कोई मिलने आया है? उनकी शिकायत 20 सेकंड में दर्ज करें'),
  followUp: T('Follow up today', 'आजचा पाठपुरावा', 'आज का फॉलो-अप'),
  allPending: T('All pending', 'सर्व प्रलंबित', 'सभी लंबित'),
  reminder: T('Reminder', 'स्मरण', 'रिमाइंडर'),
  project: T('Project', 'प्रकल्प', 'परियोजना'),
  letter: T('Letter', 'पत्र', 'पत्र'),
  checkReply: T('check for their reply', 'उत्तर आले का पाहा', 'जवाब आया या नहीं देखें'),
  markDone: T('Mark as done', 'झाले म्हणून नोंदवा', 'हो गया दर्ज करें'),
  no: T('No.', 'क्र.', 'क्र.'),
  rti: T('RTI', 'आरटीआय', 'आरटीआई'),
  // Round 5: the three cards
  dueToday: T('Due today', 'आज करायचे', 'आज करना है'),
  overdue: T('Overdue', 'मुदत उलटलेले', 'समय निकल चुका'),
  noReply: T('No reply yet', 'उत्तर आले नाही', 'जवाब नहीं आया'),
  nothingToday: T('Nothing due today.', 'आज काहीही बाकी नाही.', 'आज कुछ बाकी नहीं.'),
  works: T('Development works', 'विकासकामे', 'विकास कार्य'),
  completed: T('Completed', 'पूर्ण झालेली', 'पूरे हुए'),
  going: T('Going on', 'सुरू असलेली', 'चल रहे'),
  subjects: T('Follow-up subjects', 'पाठपुराव्याचे विषय', 'अनुवर्तन के विषय'),
  noWorks: T('No works added yet. Add each work you got sanctioned and follow it up stage by stage.', 'अजून कामे जोडलेली नाहीत. मंजूर करून घेतलेले प्रत्येक काम जोडा आणि टप्प्याटप्प्याने पाठपुरावा करा.', 'अभी कोई कार्य नहीं जोड़ा. स्वीकृत कराया हर कार्य जोड़ें और चरण दर चरण अनुवर्तन करें.'),
  addWork: T('Add a work', 'काम जोडा', 'कार्य जोड़ें'),
  noEventsToday: T('No events today.', 'आज कार्यक्रम नाहीत.', 'आज कोई कार्यक्रम नहीं.'),
  events: T('Events', 'कार्यक्रम', 'कार्यक्रम'),
  // Shortcut editor
  edTitle: T('Your shortcuts', 'तुमचे शॉर्टकट', 'आपके शॉर्टकट'),
  edIntro: T(
    'Choose up to 8. They stay in this order on the home screen and in the + sheet.',
    'जास्तीत जास्त 8 निवडा. मुख्यपानावर आणि + मध्ये ते याच क्रमाने दिसतील.',
    'अधिकतम 8 चुनें. होम स्क्रीन और + में ये इसी क्रम में दिखेंगे.'),
  edChosen: T('Chosen', 'निवडलेले', 'चुने हुए'),
  edNone: T('Nothing chosen. The app will show what you use most.', 'काहीही निवडलेले नाही. तुम्ही जास्त वापरता ते ॲप दाखवेल.', 'कुछ चुना नहीं है. आप जो ज़्यादा इस्तेमाल करते हैं वह ऐप दिखाएगा.'),
  edFill: T('Empty places show what you use most.', 'रिकाम्या जागी तुम्ही जास्त वापरता ते दिसेल.', 'खाली जगहों पर वह दिखेगा जो आप ज़्यादा इस्तेमाल करते हैं.'),
  edAdd: T('Add more', 'आणखी जोडा', 'और जोड़ें'),
  edFull: T('8 chosen. Remove one to add another.', '8 निवडले आहेत. नवीन जोडण्यासाठी एक काढा.', '8 चुन लिए हैं. नया जोड़ने के लिए एक हटाएँ.'),
  edAddNew: T('Add new', 'नवीन जोडा', 'नया जोड़ें'),
  edUp: T('Move up', 'वर न्या', 'ऊपर करें'),
  edDown: T('Move down', 'खाली न्या', 'नीचे करें'),
  edRemove: T('Remove', 'काढा', 'हटाएँ'),
  edPick: T('Add', 'जोडा', 'जोड़ें'),
  edAuto: T('Show what I use most', 'जास्त वापरातले आपोआप दाखवा', 'ज़्यादा इस्तेमाल वाले अपने आप दिखाएँ'),
  edSave: T('Save', 'जतन करा', 'सहेजें'),
  edCancel: T('Cancel', 'रद्द करा', 'रद्द करें'),
};
// Words that come from the office's records (kinds, types, states), shown in the person's language. Anything new falls back to English.
const WORDS: Record<string, L3> = {
  // what is due
  'Hearing': T('Hearing', 'सुनावणी', 'सुनवाई'), 'Hoarding permission ends': T('Hoarding permission ends', 'होर्डिंग परवानगी संपते', 'होर्डिंग अनुमति खत्म'),
  'Renewal': T('Renewal', 'नूतनीकरण', 'नवीनीकरण'), 'Work deadline': T('Work deadline', 'कामाची मुदत', 'काम की आख़िरी तारीख'),
  'Follow-up': T('Follow-up', 'पाठपुरावा', 'फॉलो-अप'), 'Reply due': T('Reply due', 'उत्तर बाकी', 'जवाब बाकी'), 'Task': T('Task', 'काम', 'कार्य'),
  // issue types
  water: T('Water', 'पाणी', 'पानी'), roads: T('Roads', 'रस्ते', 'सड़कें'), electricity: T('Electricity', 'वीज', 'बिजली'),
  drainage_sanitation: T('Drainage and cleanliness', 'गटार व स्वच्छता', 'नाली व सफ़ाई'), health_medical_aid: T('Health and medical help', 'आरोग्य व वैद्यकीय मदत', 'स्वास्थ्य व इलाज में मदद'),
  education_admission: T('Education and admission', 'शिक्षण व प्रवेश', 'शिक्षा व दाख़िला'), land_revenue: T('Land and revenue', 'जमीन व महसूल', 'ज़मीन व राजस्व'),
  police: T('Police', 'पोलीस', 'पुलिस'), certificates_documents: T('Certificates and papers', 'दाखले व कागदपत्रे', 'प्रमाणपत्र व कागज़ात'),
  pension_schemes: T('Pension and schemes', 'पेन्शन व योजना', 'पेंशन व योजनाएँ'), housing: T('Housing', 'घरकुल', 'आवास'), agriculture: T('Farming', 'शेती', 'खेती'),
  employment: T('Jobs', 'रोजगार', 'रोज़गार'), personal_help: T('Personal help', 'वैयक्तिक मदत', 'व्यक्तिगत मदद'), other: T('Other', 'इतर', 'अन्य'),
  // events
  meeting: T('Meeting', 'बैठक', 'बैठक'), janata_darbar: T('Janata Darbar', 'जनता दरबार', 'जनता दरबार'), program: T('Programme', 'कार्यक्रम', 'कार्यक्रम'),
  inauguration: T('Inauguration', 'उद्घाटन', 'उद्घाटन'), wedding: T('Wedding', 'लग्न', 'शादी'), funeral: T('Funeral', 'अंत्यविधी', 'अंतिम संस्कार'),
  festival: T('Festival', 'सण-उत्सव', 'त्योहार'), visit: T('Visit', 'भेट', 'दौरा'), party: T('Party', 'पक्षाचा कार्यक्रम', 'पार्टी कार्यक्रम'),
  // people, issue states and urgency
  citizen: T('Citizen', 'नागरिक', 'नागरिक'), karyakarta: T('Karyakarta', 'कार्यकर्ता', 'कार्यकर्ता'),
  new: T('New', 'नवीन', 'नई'), in_progress: T('In progress', 'काम सुरू', 'काम जारी'), with_department: T('With department', 'विभागाकडे', 'विभाग के पास'),
  urgent: T('Urgent', 'तातडीचे', 'बहुत ज़रूरी'), high: T('High', 'महत्त्वाचे', 'ज़रूरी'), normal: T('Normal', 'साधारण', 'सामान्य'), low: T('Low', 'कमी', 'कम'),
  // states of works saved before projects had stages
  proposed: T('Proposed', 'प्रस्तावित', 'प्रस्तावित'), sanctioned: T('Sanctioned', 'मंजूर', 'मंजूर'), tendered: T('Tendered', 'निविदा निघाली', 'निविदा जारी'),
};
// What is due next on an RTI application (the server sends a code and an English note).
const RTI_NEXT: Record<string, L3> = {
  reply: T('Reply due from the Information Officer', 'जन माहिती अधिकाऱ्याकडून उत्तराची मुदत', 'जन सूचना अधिकारी से जवाब की तारीख'),
  first_appeal: T('Last date for the first appeal', 'प्रथम अपिलाची शेवटची तारीख', 'पहली अपील की आख़िरी तारीख'),
  faa_decision: T('First appeal decision due', 'प्रथम अपिलाच्या निर्णयाची मुदत', 'पहली अपील पर फ़ैसले की तारीख'),
  second_appeal: T('Last date for the second appeal', 'द्वितीय अपिलाची शेवटची तारीख', 'दूसरी अपील की आख़िरी तारीख'),
};
const word = (v: unknown, L: Lang) => WORDS[String(v ?? '')]?.[L] ?? label(v);
const LOCALE: Record<Lang, string> = { en: 'en-IN', mr: 'mr-IN-u-nu-latn', hi: 'hi-IN-u-nu-latn' };
const dayMonth = (iso: unknown, L: Lang) => formatDate(String(iso ?? '').slice(0, 10), L, 'long').replace(/ \d{4}$/, '');
// Marathi and Hindi name the part of the day (सकाळी, संध्याकाळी) instead of AM / PM.
const DAY_PART: Record<'mr' | 'hi', [string, string, string, string]> = { mr: ['सकाळी', 'दुपारी', 'संध्याकाळी', 'रात्री'], hi: ['सुबह', 'दोपहर', 'शाम', 'रात'] };
const dateTime = (s: unknown, L: Lang) => {
  const d = new Date(String(s));
  if (isNaN(d.getTime())) return String(s ?? '');
  if (L === 'en') return d.toLocaleString(LOCALE[L], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  const h = d.getHours(), part = DAY_PART[L][h >= 4 && h < 12 ? 0 : h >= 12 && h < 17 ? 1 : h >= 17 && h < 20 ? 2 : 3];
  return `${d.toLocaleDateString(LOCALE[L], { day: 'numeric', month: 'short' })}, ${part} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
};

const worksIn = (area: string, L: Lang) => (area ? T(`Works in ${area}`, `${area} येथील विकासकामे`, `${area} के विकास कार्य`)[L] : TX.works[L]);
const thisYear = (n: number, L: Lang) => T(`${n} this year`, `या वर्षी ${n}`, `इस वर्ष ${n}`)[L];
const escalatedN = (n: number, L: Lang) => `${stageLabel('escalated', L)}: ${n}`;
const othersLine = (n: number, L: Lang) => T(`Opponent's or others' works: ${n}`, `विरोधकांची किंवा इतरांची कामे: ${n}`, `विपक्ष या अन्य के कार्य: ${n}`)[L];
const othersInq = (n: number, L: Lang) => (n === 1 ? T('1 inquiry awaiting answer', '1 चौकशीचे उत्तर बाकी', '1 पूछताछ का जवाब बाकी') : T(`${n} inquiries awaiting answer`, `${n} चौकशींचे उत्तर बाकी`, `${n} पूछताछ का जवाब बाकी`))[L];
const darbarLine = (n: number, w: number, L: Lang) => T(`${n} came · ${w} waiting`, `${n} आले · ${w} प्रतीक्षेत`, `${n} आए · ${w} प्रतीक्षा में`)[L];
const timeOf = (s: unknown, L: Lang) => {
  const d = new Date(String(s));
  if (isNaN(d.getTime())) return '';
  const h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0');
  if (L === 'en') return `${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`;
  return `${DAY_PART[L][h >= 4 && h < 12 ? 0 : h >= 12 && h < 17 ? 1 : h >= 17 && h < 20 ? 2 : 3]} ${h % 12 || 12}:${m}`;
};

export function Dashboard() {
  const { base, office, who, mayDo, mayRes } = useOffice();
  const { me, lang, t } = useSession();
  const { profile } = useBrand();
  const [s, setS] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  useEffect(() => { api.get<Summary>(`${base}/summary`).then(setS).catch((e) => setError(e.message)); }, [base]);
  useRefresh(() => { api.get<Summary>(`${base}/summary`).then(setS).catch(() => {}); });

  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const shortcuts = useShortcuts(office.id, who, office.level);
  const run = useRunShortcut();
  const n = (st: string[]) => s?.issues.filter((i) => st.includes(i.status)).reduce((a, i) => a + i.n, 0) ?? 0;
  const hour = new Date().getHours();
  const greet = L === 'mr' ? 'नमस्कार' : L === 'hi' ? 'नमस्कार' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const leaderSign = lhFor(profile, office, L).name || office.leader_name;
  const maxCat = Math.max(1, ...(s?.openByCategory.map((c) => c.n) ?? [1]));
  const open = n(['new', 'in_progress', 'with_department']);
  // Links only to screens this person may open (an associate does not see the inward / outward register).
  const may = (to: string) => canOpen(to, who, office.level);
  const canAddEvent = visibleCreate(who).some((a) => a.id === 'event');
  // "Coming up" starts tomorrow when the Today card lists today's events.
  const later = (s?.upcoming ?? []).filter((e) => !(s?.work?.today.events && String(e.starts_at).slice(0, 10) <= (s?.today ?? '')));

  return (
    <div>
      <section className="hero-panel relative mb-5 overflow-hidden rounded-3xl px-4 pb-4 pt-5 text-white shadow-lg shadow-brand-900/10 sm:px-7 sm:pt-6">
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-3 px-1 sm:px-0">
          <div className="min-w-0">
            <div className="text-[13px] text-white/75">{formatDate(s?.today ?? new Date().toISOString().slice(0, 10), L, 'long_day')}</div>
            <h1 className="mt-0.5 break-words text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{greet}, {me?.user?.full_name?.split(' ')[0] ?? ''} <span className="inline-block origin-bottom-right animate-[wave_1.6s_ease-in-out_1]">🙏</span></h1>
            <div className="mt-0.5 line-clamp-2 break-words text-sm text-white/80">{office.name}</div>
          </div>
          {s && (
            <div className="flex flex-wrap gap-2 text-xs">
              {[
                { n: open, l: TX.openIssuesLc[L], s: TX.issuesShort[L], to: 'issues' },
                { n: s.darbarWaiting, l: TX.waitingDarbar[L], s: TX.waitingShort[L], to: 'darbar' },
                { n: s.pendingReplies, l: TX.lettersToReplyLc[L], s: TX.toReplyShort[L], to: 'documents' },
              ].filter((x) => may(x.to)).map((x) => (
                <Link key={x.to} to={`${base}/${x.to}`} className="flex min-h-9 items-center pointer-coarse:min-h-10 gap-1 rounded-xl bg-white/12 px-2.5 py-1 ring-1 ring-white/20 backdrop-blur-sm transition hover:bg-white/20 sm:px-3 sm:py-1.5">
                  <b className="text-sm font-semibold sm:text-base">{x.n}</b> <span className="text-white/80 sm:hidden">{x.s}</span><span className="hidden text-white/80 sm:inline">{x.l}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
        {/* The person's own shortcuts: pinned first, then what they use most. Four in a row on a phone, eight on a wide screen. */}
        <div className="relative z-10 mt-4 flex items-center justify-between gap-2 px-1 sm:px-0">
          <h2 className="text-[13px] font-medium text-white/85">{TX.shortcuts[L]}</h2>
          <button type="button" onClick={() => setEditing(true)} className="-mr-1 flex min-h-9 items-center pointer-coarse:min-h-10 gap-1.5 rounded-full px-3 text-xs font-medium text-white/90 ring-1 ring-white/25 transition hover:bg-white/15"><Pencil size={13} /> {TX.edit[L]}</button>
        </div>
        <div className="relative z-10 mt-2 grid grid-cols-4 gap-2 sm:gap-2.5 lg:grid-cols-8" data-shortcuts>
          {shortcuts.items.map((q) => (
            <ShortcutTile key={q.id} s={q} lang={L} onClick={() => run(q)} className="bg-white/95 text-slate-700 shadow-sm ring-1 ring-slate-900/5 hover:-translate-y-0.5 hover:shadow-md" />
          ))}
        </div>
      </section>
      {editing && <ShortcutEditor all={shortcuts.all} shown={shortcuts.items} lang={L} groupName={(g) => (g === 'Add new' ? TX.edAddNew[L] : t(g))} onClose={() => setEditing(false)} onSave={(pins) => { shortcuts.setPins(pins); setEditing(false); }} />}

      {office.verification_status === 'pending' && mayDo('office.details') && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{TX.notVerified[L]}</div>
      )}
      {s?.announcements.map((a) => (
        <div key={a.id} className={`mb-3 flex gap-3 rounded-xl border px-4 py-3 text-sm ${a.tone === 'warning' ? 'border-amber-200 bg-amber-50 text-amber-900' : a.tone === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-brand-100 bg-brand-50 text-brand-900'}`}>
          <Megaphone size={18} className="mt-0.5 shrink-0" />
          <div className="min-w-0 break-words"><b>{a.title}</b>{a.body ? <div className="mt-0.5 whitespace-pre-wrap opacity-90">{a.body}</div> : null}</div>
        </div>
      ))}
      <ErrorNote error={error} />
      {!s ? (error ? null : <Spinner />) : (
        <>
          {s.work && <WorkCards w={s.work} area={areaName(office, profile, L)} />}

          {mayRes('issues', 'read') && <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <div className="card min-w-0 p-4 lg:col-span-2">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <h3 className="flex items-center gap-2 font-semibold"><AlertTriangle size={17} className="shrink-0 text-amber-500" /> {TX.attention[L]}</h3>
                <Link to={`${base}/issues`} className="flex min-h-9 items-center pointer-coarse:min-h-10 gap-1 text-sm text-brand-700 hover:underline">{TX.allIssues[L]} <ArrowRight size={14} /></Link>
              </div>
              {/* Round 5: the open-issues count that was a tile before the three cards */}
              {open > 0 && (
                <Link to={`${base}/issues${s.overdueIssues ? '?tab=overdue' : ''}`} className="-mt-1 mb-2 flex min-h-9 flex-wrap items-center gap-x-2 text-sm text-slate-600 hover:text-brand-700 pointer-coarse:min-h-10">
                  <span>{TX.openIssues[L]}: <b className="text-slate-900">{open}</b></span>
                  {s.overdueIssues ? <span className="font-medium text-red-600">· {T(`${s.overdueIssues} past follow-up date`, `मुदत उलटलेल्या: ${s.overdueIssues}`, `तारीख निकल चुकी: ${s.overdueIssues}`)[L]}</span> : null}
                </Link>
              )}
              {s.openIssues.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">{TX.nothingOpen[L]}</p> : (
                <ul className="divide-y divide-slate-100">
                  {s.openIssues.map((i) => (
                    <li key={i.id}>
                      <Link to={`${base}/issues/${i.id}`} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2.5 text-sm hover:text-brand-700">
                        <span className="min-w-0 flex-1 basis-40 truncate"><span className="mr-1.5 font-mono text-xs text-slate-400">{i.ref_no}</span>{i.title}</span>
                        <span className="flex shrink-0 items-center gap-1.5"><Chip value={i.priority} text={word(i.priority, L)} /><Chip value={i.status} text={word(i.status, L)} /></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="card min-w-0 p-4">
              <h3 className="mb-3 font-semibold">{TX.byType[L]}</h3>
              {s.openByCategory.length === 0 ? <p className="text-sm text-slate-500">{TX.noOpen[L]}</p> : (
                <div className="space-y-2.5">
                  {s.openByCategory.map((c) => (
                    <Link key={c.category} to={`${base}/issues?category=${c.category}`} className="block py-0.5 text-sm hover:text-brand-700">
                      <div className="flex justify-between gap-2"><span className="min-w-0 break-words">{word(c.category, L)}</span><span className="text-slate-500">{c.n}</span></div>
                      <div className="mt-1 h-1.5 rounded bg-slate-100"><div className="h-1.5 rounded bg-brand-500" style={{ width: `${(c.n / maxCat) * 100}%` }} /></div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>}

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <div className="card min-w-0 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-semibold"><AlarmClock size={17} className="shrink-0 text-brand-600" /> {TX.dueSoon[L]}</h3>
              </div>
              {s.deadlines.length === 0 ? <p className="text-sm text-slate-500">{TX.nothingDue[L]}</p> : (
                <ul className="divide-y divide-slate-100">
                  {s.deadlines.map((d, i) => (
                    <li key={i}>
                      <Link to={`${base}/${['legal', 'hoardings', 'family'].includes(d.path) ? 'm/' + d.path : d.path}`} className="flex items-center justify-between gap-2 py-2.5 text-sm hover:text-brand-700">
                        <span className="min-w-0 truncate"><span className="text-xs text-slate-400">{word(d.kind, L)}</span> {d.title}</span>
                        <span className={`shrink-0 text-xs font-medium ${d.due <= s.today ? 'text-red-600' : 'text-amber-700'}`}>{d.due === s.today ? TX.today[L] : dayMonth(d.due, L)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {mayRes('events', 'read') && <div className="card min-w-0 p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 font-semibold"><CalendarDays size={17} className="shrink-0 text-brand-600" /> {TX.comingUp[L]}</h3>
                <Link to={`${base}/events`} className="flex min-h-9 items-center pointer-coarse:min-h-10 text-sm text-brand-700 hover:underline">{TX.calendar[L]}</Link>
              </div>
              {later.length === 0 ? <p className="text-sm text-slate-500">{TX.noEvents[L]} {canAddEvent && <Link className="font-medium text-brand-700 hover:underline" to={`${base}/events?new=1`}>{TX.addOne[L]}</Link>}</p> : (
                <ul className="divide-y divide-slate-100">
                  {later.map((e) => (
                    <li key={e.id} className="py-2 text-sm">
                      <div className="truncate font-medium text-slate-800">{e.title}</div>
                      <div className="break-words text-xs text-slate-500">{dateTime(e.starts_at, L)} · {word(e.kind, L)}{e.place ? ` · ${e.place}` : ''}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>}
            {(mayRes('citizens', 'read') || mayRes('karyakartas', 'read')) && <div className="card min-w-0 p-4">
              <h3 className="mb-3 flex items-center gap-2 font-semibold"><Cake size={17} className="shrink-0 text-pink-500" /> {TX.celebrations[L]}</h3>
              {s.celebrations.length === 0 ? (
                <p className="text-sm text-slate-500">{TX.noCelebrations[L]}</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {s.celebrations.map((c) => {
                    const isToday = c.d.slice(5, 10) === s.today.slice(5, 10);
                    const g = GREETINGS.find((x) => x.id === c.kind)!;
                    return (
                      <li key={c.kind + c.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                        <span className="min-w-0">
                          <span className="flex items-center gap-1.5 font-medium">{c.kind === 'birthday' ? <Cake size={14} className="shrink-0 text-pink-500" /> : <Heart size={14} className="shrink-0 text-rose-500" />}<span className="min-w-0 break-words">{c.name}</span></span>
                          <span className="text-xs text-slate-500">{isToday ? TX.today[L] : dayMonth(s.today.slice(0, 4) + c.d.slice(4, 10), L)} · {word(c.who, L)}{c.village_ward ? ` · ${c.village_ward}` : ''}</span>
                        </span>
                        {c.phone ? (
                          <a className="btn-soft btn-sm shrink-0" target="_blank" rel="noreferrer" href={waLink(c.phone, fillGreeting(g.text[L], c.name, leaderSign))}><MessageCircle size={14} /> {TX.wish[L]}</a>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>}
          </div>
          {mayRes('issues', 'write') && <div className="mt-6 flex justify-center">
            <Link to={`${base}/issues?new=1`} className="btn-ghost h-auto text-center text-sm"><Plus size={15} className="shrink-0" /> {TX.atTheDoor[L]}</Link>
          </div>}
        </>
      )}
    </div>
  );
}

/** Choose, order and remove shortcuts. Everything the person is allowed to use can be picked. */
function ShortcutEditor({ all, shown, lang: L, groupName, onSave, onClose }: {
  all: Shortcut[]; shown: Shortcut[]; lang: Lang; groupName: (g: string) => string; onSave: (pins: string[] | null) => void; onClose: () => void;
}) {
  // Start from what is on the screen now, so saving keeps exactly what the person sees.
  const [pins, setPins] = useState<string[]>(() => shown.map((s) => s.id));
  const byId = new Map(all.map((s) => [s.id, s]));
  const chosen = pins.map((id) => byId.get(id)).filter((s): s is Shortcut => !!s);
  const rest = all.filter((s) => !pins.includes(s.id));
  const groups = [...new Set(rest.map((s) => s.group))];
  const full = chosen.length >= MAX_SHORTCUTS;
  const move = (i: number, by: number) => setPins((p) => { const q = [...p]; const j = i + by; if (j < 0 || j >= q.length) return p; [q[i], q[j]] = [q[j], q[i]]; return q; });
  const icon = (s: Shortcut) => (
    <span className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white ${s.tone}`}>
      <s.icon size={17} />
      {s.kind === 'create' && <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white text-slate-700 ring-1 ring-slate-900/10"><Plus size={10} /></span>}
    </span>
  );
  const tool = 'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30';
  return (
    <Modal title={TX.edTitle[L]} onClose={onClose}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" className="btn-ghost h-auto px-2 text-left text-xs leading-tight" onClick={() => onSave(null)}>{TX.edAuto[L]}</button>
          <div className="ml-auto flex gap-2">
            <button type="button" className="btn-ghost" onClick={onClose}>{TX.edCancel[L]}</button>
            <button type="button" className="btn-primary" onClick={() => onSave(pins.length ? pins : null)}>{TX.edSave[L]}</button>
          </div>
        </div>
      }>
      <p className="text-sm text-slate-600">{TX.edIntro[L]}</p>
      <div className="mb-1.5 mt-4 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500"><span>{TX.edChosen[L]}</span><span>{chosen.length} / {MAX_SHORTCUTS}</span></div>
      {chosen.length === 0 ? <p className="rounded-xl bg-slate-50 px-3 py-3 text-sm text-slate-500">{TX.edNone[L]}</p> : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200" data-chosen>
          {chosen.map((s, i) => (
            <li key={s.id} className="flex items-center gap-2 py-1 pl-2.5 pr-1">
              {icon(s)}
              <span className="min-w-0 flex-1 break-words text-sm font-medium leading-tight text-slate-800">{s.label[L]}</span>
              <button type="button" className={tool} disabled={i === 0} onClick={() => move(i, -1)} aria-label={TX.edUp[L]} title={TX.edUp[L]}><ArrowUp size={17} /></button>
              <button type="button" className={tool} disabled={i === chosen.length - 1} onClick={() => move(i, 1)} aria-label={TX.edDown[L]} title={TX.edDown[L]}><ArrowDown size={17} /></button>
              <button type="button" className={`${tool} text-red-600 hover:bg-red-50`} onClick={() => setPins((p) => p.filter((x) => x !== s.id))} aria-label={TX.edRemove[L]} title={TX.edRemove[L]}><X size={17} /></button>
            </li>
          ))}
        </ul>
      )}
      {chosen.length > 0 && chosen.length < MAX_SHORTCUTS && <p className="mt-1.5 text-xs text-slate-500">{TX.edFill[L]}</p>}
      <div className="mb-1 mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">{TX.edAdd[L]}</div>
      {full && <p className="mb-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">{TX.edFull[L]}</p>}
      {groups.map((g) => (
        <div key={g} className="mt-2">
          <div className="mb-1 text-[11px] font-medium text-slate-400">{groupName(g)}</div>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {rest.filter((s) => s.group === g).map((s) => (
              <button type="button" key={s.id} disabled={full} onClick={() => setPins((p) => (p.length >= MAX_SHORTCUTS ? p : [...p, s.id]))}
                className="flex min-h-12 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-left transition hover:border-brand-200 hover:bg-brand-50/50 disabled:opacity-45">
                {icon(s)}
                <span className="min-w-0 flex-1 break-words text-sm leading-tight text-slate-800">{s.label[L]}</span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700" title={TX.edPick[L]}><Plus size={16} /></span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </Modal>
  );
}

type Follow = {
  reminders: { id: string; title: string; due_date: string; link_resource: string | null; link_id: string | null; link_title: string | null }[];
  projects: { id: string; ref_no: string; title: string; status: string; next_followup: string; department: string | null }[];
  letters: { id: string; ref_no: string | null; subject: string; followup_date: string; department: string | null }[];
  rti: { id: string; ref_no: string; subject: string; next: { what?: string; note: string; due: string } }[];
  today: string;
};

/** Everything whose follow-up date has come: reminders, projects, letters awaiting reply and RTI deadlines. */
function FollowUps() {
  const { base, office, who, mayRes } = useOffice();
  const { lang } = useSession();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const [f, setF] = useState<Follow | null>(null);
  const load = () => api.get<Follow>(`${base}/followups`).then(setF).catch(() => {});
  useEffect(() => { load(); }, [base]); // eslint-disable-line react-hooks/exhaustive-deps
  useRefresh(load);
  if (!f) return <Spinner />;
  const may = (to: string) => canOpen(to, who, office.level);
  // A reminder opens what it is about, or the reminder itself when this person may not open that screen.
  const route = (r: Follow['reminders'][number]) => {
    const to = r.link_resource === 'works' ? `projects/${r.link_id}` : r.link_resource === 'rti' ? `rti?open=${r.link_id}` : r.link_resource === 'documents' ? `documents?open=${r.link_id}` : '';
    return to && r.link_id && may(to) ? to : `tasks?open=${r.id}`;
  };
  const items = [
    ...f.reminders.map((r) => ({ key: 't' + r.id, to: route(r), title: r.title, sub: r.link_title ?? TX.reminder[L], due: r.due_date, tone: 'bg-amber-100 text-amber-800', tag: TX.reminder[L], done: r.id })),
    ...f.projects.map((p) => ({ key: 'p' + p.id, to: `projects/${p.id}`, title: p.title, sub: [p.ref_no, STAGE[p.status] ? stageLabel(p.status, L) : word(p.status, L), p.department].filter(Boolean).join(' · '), due: p.next_followup, tone: 'bg-brand-100 text-brand-800', tag: TX.project[L], done: null })),
    ...f.letters.map((l) => ({ key: 'l' + l.id, to: `letters/${l.id}`, title: l.subject, sub: [l.ref_no ? `${TX.no[L]} ${l.ref_no}` : null, l.department, TX.checkReply[L]].filter(Boolean).join(' · '), due: l.followup_date, tone: 'bg-violet-100 text-violet-800', tag: TX.letter[L], done: null })),
    ...f.rti.map((r) => ({ key: 'r' + r.id, to: `rti?open=${r.id}`, title: r.subject, sub: `${r.ref_no} · ${RTI_NEXT[r.next.what ?? '']?.[L] ?? r.next.note}`, due: r.next.due, tone: 'bg-orange-100 text-orange-800', tag: TX.rti[L], done: null })),
  ].sort((a, b) => (a.due < b.due ? -1 : 1));
  // Inside the "Follow-up today" card: what is due by today, 6 on a phone and 12 on a wide screen.
  if (!items.length) return <p className="py-3 text-center text-sm text-slate-500">{TX.nothingToday[L]}</p>;
  return (
    <div className="min-w-0">
      <ul className="divide-y divide-slate-100">
        {items.slice(0, 12).map((i, k) => (
          <li key={i.key} className={`${k >= 6 ? 'hidden lg:flex' : 'flex'} items-center gap-2.5 py-2 text-sm sm:gap-3`}>
            <span className={`chip w-[4.5rem] shrink-0 justify-center ${i.tone}`}>{i.tag}</span>
            <Link to={`${base}/${i.to}`} className="min-w-0 flex-1 hover:text-brand-700">
              <div className="truncate font-medium text-slate-900">{i.title}</div>
              <div className="truncate text-xs text-slate-500">{i.sub}</div>
            </Link>
            <span className={`shrink-0 text-xs ${i.due < f.today ? 'font-medium text-red-600' : 'text-slate-500'}`}>{i.due === f.today ? TX.today[L] : dayMonth(i.due, L)}</span>
            {i.done && mayRes('tasks', 'write') && <button className="btn-ghost btn-sm shrink-0 px-2" title={TX.markDone[L]} aria-label={TX.markDone[L]} onClick={async () => { try { await api.patch(`${base}/r/tasks/${i.done}`, { done: 1 }); } catch (e) { toast((e as Error).message, 'error'); } load(); }}><Check size={15} /></button>}
          </li>
        ))}
      </ul>
      {may('pending') && items.length > 6 && <Link to={`${base}/pending`} className="mt-1 flex min-h-9 items-center justify-center gap-1 text-sm text-brand-700 hover:underline pointer-coarse:min-h-10 lg:hidden">{TX.allPending[L]} ({items.length}) <ArrowRight size={14} /></Link>}
    </div>
  );
}

/** Home screen (Round 5): "Follow-up today", "Works in <area>" and "Today". A card or tile shows only when its part came. */
function WorkCards({ w, area }: { w: Work; area: string }) {
  const { base, office, who, mayRes } = useOffice();
  const { lang } = useSession();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const nav = useNavigate();
  const may = (to: string) => canOpen(to, who, office.level);
  const go = (to: string) => (may(to.split('?')[0]) ? () => nav(`${base}/${to}`) : undefined);
  const f = w.follow, k = w.works, t = w.today;
  const noWorks = k && k.completed + (k.active ?? k.going) + k.subjectsOpen + k.others === 0;
  const todayParts = [t.events, t.visitors, t.openTasks, t.papersToReply].some((x) => x !== null);
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {f && (
        <section className="card min-w-0 border-amber-200 p-4 lg:col-span-2 lg:row-span-2" data-card="follow">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <h2 className="flex items-center gap-2 font-semibold"><AlarmClock size={17} className="shrink-0 text-amber-600" /> {TX.followUp[L]}</h2>
            {may('pending') && <Link to={`${base}/pending`} className="flex min-h-9 items-center gap-1 text-sm text-brand-700 hover:underline pointer-coarse:min-h-10">{TX.allPending[L]} <ArrowRight size={14} /></Link>}
          </div>
          <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Stat icon={<CalendarClock size={18} />} tone="brand" label={TX.dueToday[L]} value={f.dueToday} onClick={go('pending?due=today')} />
            <Stat icon={<AlertTriangle size={18} />} tone={f.overdue ? 'red' : 'brand'} label={TX.overdue[L]} value={f.overdue} onClick={go('pending?due=late')} />
            {f.noReply !== null && <Stat icon={<MailQuestion size={18} />} tone="amber" label={TX.noReply[L]} value={f.noReply} onClick={go('pending?due=noreply')} />}
            {f.toEscalate !== null && <Stat icon={<TrendingUp size={18} />} tone="violet" label={stageLabel('to_escalate', L)} value={f.toEscalate}
              hint={f.escalated ? escalatedN(f.escalated, L) : undefined} onClick={go('projects?stages=to_escalate,stalled')} />}
          </div>
          <FollowUps />
        </section>
      )}
      {k && (
        <section className="card min-w-0 p-4" data-card="works">
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><HardHat size={17} className="shrink-0 text-emerald-600" /> <span className="min-w-0 break-words">{worksIn(area, L)}</span></h2>
          {noWorks ? (
            <div className="py-2 text-sm text-slate-500">
              <p>{TX.noWorks[L]}</p>
              {mayRes('works', 'write') && <button className="btn-primary btn-sm mt-3" onClick={() => nav(`${base}/projects?new=1`)}><Plus size={14} /> {TX.addWork[L]}</button>}
            </div>
          ) : (<>
            {/* Three tiles in a row; with big text on a narrow phone two, so a long word ("पाठपुराव्याचे") never breaks. */}
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,calc(2.25rem_+_3.25rem_*_var(--ts))),1fr))] gap-2">
              {[
                { l: TX.completed[L], v: k.completed, h: thisYear(k.completedThisYear, L), to: 'projects?tab=completed&kind=work', icon: <CheckCircle2 size={15} className="text-emerald-600" /> },
                { l: TX.going[L], v: k.going, to: 'projects?stage=in_progress&kind=work', icon: <Construction size={15} className="text-amber-600" /> },
                { l: TX.subjects[L], v: k.subjectsOpen, to: 'projects?tab=subjects', icon: <ClipboardList size={15} className="text-sky-600" /> },
              ].map((x) => (
                <button key={x.to} type="button" onClick={() => nav(`${base}/${x.to}`)} className="min-w-0 rounded-xl bg-slate-50 px-2.5 py-2 text-left transition hover:bg-slate-100">
                  <div className="flex items-start gap-1 text-[11px] font-medium leading-snug text-slate-500">{x.icon}<span className="min-w-0 break-words">{x.l}</span></div>
                  <div className="text-xl font-semibold text-slate-900">{x.v}</div>
                  {x.h && <div className="text-[11px] text-slate-500">{x.h}</div>}
                </button>
              ))}
            </div>
            {k.others > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-slate-100 pt-2.5 text-sm">
                <Eye size={15} className="shrink-0 text-slate-400" />
                <Link to={`${base}/projects?side=others`} className="inline-flex items-center text-slate-700 hover:text-brand-700 pointer-coarse:min-h-10">{othersLine(k.others, L)}</Link>
                {k.othersInquiries ? <Link to={`${base}/projects?side=others&inq=1`} className="inline-flex items-center pointer-coarse:min-h-10"><span className="chip bg-amber-100 text-amber-800">{othersInq(k.othersInquiries, L)}</span></Link> : null}
              </div>
            )}
          </>)}
        </section>
      )}
      {todayParts && (
        <section className="card min-w-0 p-4" data-card="today">
          <h2 className="mb-2 flex items-center gap-2 font-semibold"><CalendarDays size={17} className="shrink-0 text-brand-600" /> {TX.today[L]}</h2>
          <ul className="divide-y divide-slate-100 text-sm">
            {t.events !== null && (
              <li className="py-2">
                <div className="mb-1 text-xs font-medium text-slate-500">{TX.events[L]}</div>
                {t.events.length === 0 ? <p className="text-slate-500">{TX.noEventsToday[L]}</p> : t.events.map((e) => (
                  <Link key={e.id} to={`${base}/events`} className="flex items-center gap-2 py-0.5 hover:text-brand-700 pointer-coarse:min-h-10"><span className="w-20 shrink-0 text-xs text-slate-500">{timeOf(e.starts_at, L)}</span><span className="min-w-0 truncate">{e.title}{e.place ? <span className="text-xs text-slate-500"> · {e.place}</span> : null}</span></Link>
                ))}
              </li>
            )}
            {t.visitors !== null && (
              <li><Link to={`${base}/darbar`} className="flex items-center justify-between gap-2 py-2 hover:text-brand-700 pointer-coarse:min-h-10"><span className="flex items-center gap-2"><UsersRound size={15} className="text-sky-600" /> {TX.darbarToday[L]}</span><span className={`text-xs ${t.waiting ? 'font-medium text-amber-700' : 'text-slate-500'}`}>{darbarLine(t.visitors, t.waiting ?? 0, L)}</span></Link></li>
            )}
            {t.openTasks !== null && (
              <li><Link to={`${base}/tasks`} className="flex items-center justify-between gap-2 py-2 hover:text-brand-700 pointer-coarse:min-h-10"><span className="flex items-center gap-2"><ListChecks size={15} className="text-violet-600" /> {TX.pendingTasks[L]}</span><b>{t.openTasks}</b></Link></li>
            )}
            {t.papersToReply !== null && may('documents') && (
              <li><Link to={`${base}/documents`} className="flex items-center justify-between gap-2 py-2 hover:text-brand-700 pointer-coarse:min-h-10"><span className="flex items-center gap-2"><ArrowLeftRight size={15} className="text-amber-600" /> {TX.lettersToReply[L]}</span><b>{t.papersToReply}</b></Link></li>
            )}
          </ul>
        </section>
      )}
    </div>
  );
}
