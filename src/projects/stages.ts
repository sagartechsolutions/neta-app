// Project kinds and stages, in three languages, with the letters that usually go out at each stage.
import { daysBetween, type Lang } from '../lib/format';

type L3 = Record<Lang, string>;
const T = (en: string, mr: string, hi: string): L3 => ({ en, mr, hi });

export type Kind = 'work' | 'subject';
export const KINDS: { k: Kind; t: L3; hint: L3 }[] = [
  { k: 'work', t: T('Development work', 'विकास काम', 'विकास कार्य'), hint: T('Roads, buildings, water, any work that needs sanction and funds', 'रस्ते, इमारती, पाणी, मंजुरी व निधी लागणारे कोणतेही काम', 'सड़क, भवन, पानी, स्वीकृति व निधि वाला कोई भी कार्य') },
  { k: 'subject', t: T('Follow-up subject', 'पाठपुरावा विषय', 'अनुवर्ती विषय'), hint: T('A demand or problem you are pursuing with a department', 'विभागाकडे पाठपुरावा करायचा प्रश्न किंवा मागणी', 'विभाग से आगे बढ़ाया जाने वाला प्रश्न या मांग') },
];

// The stages a person can pick, by kind (the server checks the same lists: worker/projects.ts). Steps come in order;
// the "if stuck" ones are kept apart in every picker.
export const WORK_STAGES = ['proposal', 'recommended', 'estimate', 'technical_sanction', 'admin_approval', 'tender', 'work_order', 'in_progress', 'completed', 'handed_over'] as const;
export const WORK_SIDE = ['stalled', 'cancelled'] as const;
export const SUBJECT_STAGES = ['raised', 'reply_received', 'under_process', 'done'] as const;
export const SUBJECT_STUCK = ['no_reply', 'to_escalate', 'escalated', 'cancelled'] as const;
/** Stages that mean "stuck, push it". They are counted and filtered together. */
export const STUCK = ['no_reply', 'to_escalate', 'escalated', 'stalled'];
export const CLOSED = ['completed', 'handed_over', 'done', 'cancelled'];
/** Values saved by older app versions and the stage they show and count as. The saved value is never changed. */
export const OLD_STAGE: Record<string, string> = { with_department: 'raised' };

export const STAGE: Record<string, { t: L3; tone: string }> = {
  proposal: { t: T('Proposal', 'प्रस्ताव', 'प्रस्ताव'), tone: 'bg-slate-100 text-slate-700' },
  recommended: { t: T('Recommended / sent', 'शिफारस / पाठवले', 'अनुशंसा / भेजा'), tone: 'bg-slate-100 text-slate-700' },
  estimate: { t: T('Estimate', 'अंदाजपत्रक', 'प्राक्कलन'), tone: 'bg-sky-100 text-sky-800' },
  technical_sanction: { t: T('Technical sanction', 'तांत्रिक मान्यता', 'तकनीकी स्वीकृति'), tone: 'bg-sky-100 text-sky-800' },
  admin_approval: { t: T('Administrative approval', 'प्रशासकीय मान्यता', 'प्रशासकीय स्वीकृति'), tone: 'bg-indigo-100 text-indigo-800' },
  tender: { t: T('Tender', 'निविदा', 'निविदा'), tone: 'bg-indigo-100 text-indigo-800' },
  work_order: { t: T('Work order', 'कार्यारंभ आदेश', 'कार्यादेश'), tone: 'bg-violet-100 text-violet-800' },
  in_progress: { t: T('Work in progress', 'काम सुरू', 'कार्य प्रगति पर'), tone: 'bg-amber-100 text-amber-800' },
  completed: { t: T('Completed', 'काम पूर्ण', 'कार्य पूर्ण'), tone: 'bg-emerald-100 text-emerald-800' },
  handed_over: { t: T('Inaugurated / handed over', 'लोकार्पण / हस्तांतरण', 'लोकार्पण / हस्तांतरण'), tone: 'bg-emerald-100 text-emerald-800' },
  raised: { t: T('Raised with department', 'विभागाकडे मांडला', 'विभाग के सामने उठाया'), tone: 'bg-slate-100 text-slate-700' },
  reply_received: { t: T('Reply received', 'उत्तर मिळाले', 'जवाब मिला'), tone: 'bg-indigo-100 text-indigo-800' },
  under_process: { t: T('Action under way', 'कार्यवाही सुरू', 'कार्यवाही जारी'), tone: 'bg-amber-100 text-amber-800' },
  done: { t: T('Done', 'पूर्ण', 'पूर्ण'), tone: 'bg-emerald-100 text-emerald-800' },
  no_reply: { t: T('No reply yet', 'उत्तर आले नाही', 'जवाब नहीं आया'), tone: 'bg-orange-100 text-orange-800' },
  to_escalate: { t: T('Need to escalate', 'वरिष्ठांकडे पाठवायचे', 'वरिष्ठ को भेजना है'), tone: 'bg-red-100 text-red-700' },
  escalated: { t: T('Escalated', 'वरिष्ठांकडे पाठवले', 'वरिष्ठ को भेजा'), tone: 'bg-rose-100 text-rose-800' },
  stalled: { t: T('Stalled', 'रखडले', 'रुका हुआ'), tone: 'bg-red-100 text-red-700' },
  cancelled: { t: T('Cancelled', 'रद्द', 'रद्द'), tone: 'bg-slate-200 text-slate-600' },
  // Words for states saved before projects had stages (only shown, never offered).
  proposed: { t: T('Proposed', 'प्रस्तावित', 'प्रस्तावित'), tone: 'bg-slate-100 text-slate-700' },
  sanctioned: { t: T('Sanctioned', 'मंजूर', 'स्वीकृत'), tone: 'bg-indigo-100 text-indigo-800' },
  tendered: { t: T('Tendered', 'निविदा निघाली', 'निविदा जारी'), tone: 'bg-indigo-100 text-indigo-800' },
};
// An old value shows with the words of the stage it counts as (screens that look a code up in STAGE find it too).
for (const [o, s] of Object.entries(OLD_STAGE)) STAGE[o] = STAGE[s];

// A follow-up subject that is given up is "Dropped"; a development work is "Cancelled".
const SUBJECT_WORD: Record<string, L3> = { cancelled: T('Dropped', 'रद्द', 'रद्द') };

/** The steps of this kind, in order. */
export const stagesFor = (kind: unknown): readonly string[] => (kind === 'subject' ? SUBJECT_STAGES : WORK_STAGES);
/** The "if stuck" stages of this kind. */
export const sideStagesFor = (kind: unknown): readonly string[] => (kind === 'subject' ? SUBJECT_STUCK : WORK_SIDE);
/** The stage an old saved value shows and counts as (With department counts as Raised); any other value as it is. */
export const stageAs = (s: unknown) => OLD_STAGE[String(s ?? '')] ?? String(s ?? '');
/** The saved values that count as this stage, for filters ("Raised" also finds the old "With department"). */
export const stageGroup = (s: string) => [s, ...Object.keys(OLD_STAGE).filter((o) => OLD_STAGE[o] === s)];
export const stageLabel = (s: unknown, lang: Lang = 'en', kind?: unknown) => {
  const k = stageAs(s);
  return (kind === 'subject' ? SUBJECT_WORD[k]?.[lang] : undefined) ?? STAGE[k]?.t[lang] ?? String(s ?? '').replace(/_/g, ' ');
};
export const stageTone = (s: unknown) => STAGE[stageAs(s)]?.tone ?? 'bg-slate-100 text-slate-700';
export const isClosed = (s: unknown) => CLOSED.includes(String(s));

/**
 * The two groups a stage picker shows, for a project of this kind whose stage is now `current`. An old saved value is
 * offered only while it is the current one: With department takes the place of Raised (same words); any other old value
 * is added at the end of its group (Stalled on a subject to "If stuck", Proposed on a work to the steps).
 */
export function stagePicker(kind: unknown, current: unknown) {
  const cur = String(current ?? '');
  const swap = (list: readonly string[]) => list.map((s) => (cur && OLD_STAGE[cur] === s ? cur : s));
  const steps = swap(stagesFor(kind)), stuck = swap(sideStagesFor(kind));
  if (cur && !steps.includes(cur) && !stuck.includes(cur)) (STUCK.includes(cur) ? stuck : steps).push(cur);
  return { steps, stuck };
}
export const GROUP_WORDS = { steps: T('Steps', 'टप्पे', 'चरण'), stuck: T('If stuck', 'अडले असल्यास', 'अटका हो तो') };

/**
 * The day (YYYY-MM-DD, by this phone's clock, as todayIso counts) a project reached its present stage, or was added. The
 * server saves these times in UTC: their first ten letters alone are the day before from midnight to 5:30 in India.
 */
export function stageSince(r: Record<string, unknown>): string {
  const s = String(r.stage_changed_at || r.created_at || '');
  const d = s.length > 10 ? new Date(/[TZ]/.test(s) ? s : s.replace(' ', 'T') + 'Z') : null;
  if (!d || Number.isNaN(d.getTime())) return s.slice(0, 10);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

/** After this many days at "Raised with department" a follow-up subject shows the "No reply" hint. */
export const NO_REPLY_AFTER = 15;
/**
 * Days a follow-up subject has waited at "Raised with department" with no reply, or null when there is no hint to show
 * (another stage, a development work, or fewer than 15 days). Counted from the day it was raised: `stage_changed_at`,
 * which is the day the subject was added or the date given when it was moved to Raised.
 */
export function noReplyDays(r: Record<string, unknown>, today: string): number | null {
  if (r.kind !== 'subject' || stageAs(r.status) !== 'raised') return null;
  const from = stageSince(r);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from)) return null;
  const n = daysBetween(from, today);
  return n >= NO_REPLY_AFTER ? n : null;
}
export const noReplyText = (n: number, lang: Lang) => T(`No reply · ${n} days`, `उत्तर नाही · ${n} दिवस`, `जवाब नहीं · ${n} दिन`)[lang];
export const MARK_NO_REPLY = T('Mark as No reply yet', '"उत्तर आले नाही" असे नोंदवा', '"जवाब नहीं आया" दर्ज करें');

/** Letters that usually go out at each stage, best first. */
export const STAGE_LETTERS: Record<string, string[]> = {
  proposal: ['fund_recommend', 'fund_demand', 'estimate_req'],
  recommended: ['estimate_req', 'reminder', 'meeting_request'],
  estimate: ['tech_sanction_req', 'reminder'],
  technical_sanction: ['admin_approval_req', 'reminder'],
  admin_approval: ['fund_release_req', 'work_order_req'],
  tender: ['work_order_req', 'reminder'],
  work_order: ['work_start_req', 'reminder'],
  in_progress: ['work_delay', 'quality_complaint', 'fund_release_req'],
  completed: ['completion_req', 'invitation', 'thank_you'],
  handed_over: ['thank_you', 'press_note'],
  stalled: ['work_delay', 'reminder', 'meeting_request'],
  raised: ['forward_complaint', 'meeting_request'],
  with_department: ['reminder', 'meeting_request'],
  no_reply: ['reminder', 'meeting_request'],
  to_escalate: ['meeting_request', 'reminder'],
  escalated: ['reminder'],
  under_process: ['reminder'],
  reply_received: ['action_taken', 'thank_you'],
  done: ['action_taken', 'thank_you'],
};

export const FUND_TYPES = ['mla_lad', 'mp_lads', 'dpdc', 'state_scheme', 'central_scheme', 'finance_commission', 'zp_fund', 'municipal_fund', 'gram_panchayat', 'csr', 'other'];
export const FUND_TYPE: Record<string, L3> = {
  mla_lad: T('MLA local development fund', 'आमदार स्थानिक विकास निधी', 'विधायक स्थानीय क्षेत्र विकास निधि'),
  mp_lads: T('MPLADS', 'खासदार स्थानिक विकास निधी (MPLADS)', 'सांसद स्थानीय क्षेत्र विकास निधि (MPLADS)'),
  dpdc: T('District planning (DPDC)', 'जिल्हा नियोजन समिती (DPDC)', 'जिला योजना समिति (DPDC)'),
  state_scheme: T('State scheme', 'राज्य योजना', 'राज्य योजना'),
  central_scheme: T('Central scheme', 'केंद्र योजना', 'केंद्रीय योजना'),
  finance_commission: T('Finance Commission grant', 'वित्त आयोग अनुदान', 'वित्त आयोग अनुदान'),
  zp_fund: T('Zilla Parishad fund', 'जिल्हा परिषद निधी', 'जिला परिषद निधि'),
  municipal_fund: T('Municipal fund', 'नगरपरिषद / महापालिका निधी', 'नगर निकाय निधि'),
  gram_panchayat: T('Gram Panchayat fund', 'ग्रामपंचायत निधी', 'ग्राम पंचायत निधि'),
  csr: T('CSR / donation', 'CSR / देणगी', 'CSR / दान'),
  other: T('Other', 'इतर', 'अन्य'),
};

/** Financial year (April to March) for a date, e.g. 2026-27. */
export function fyOf(iso: string) {
  const y = Number(iso.slice(0, 4)), m = Number(iso.slice(5, 7));
  const s = m >= 4 ? y : y - 1;
  return `${s}-${String((s + 1) % 100).padStart(2, '0')}`;
}
export function fyList(iso: string, back = 4, ahead = 1) {
  const cur = Number(fyOf(iso).slice(0, 4));
  const out: string[] = [];
  for (let y = cur + ahead; y >= cur - back; y--) out.push(`${y}-${String((y + 1) % 100).padStart(2, '0')}`);
  return out;
}

/** A short WhatsApp update for citizens or karyakartas about a project's stage. */
export function projectShareText(lang: Lang, p: { title: string; location?: string; stage: string; leader: string; amount?: string }) {
  const st = stageLabel(p.stage, lang);
  const where = p.location ? (lang === 'en' ? ` at ${p.location}` : ` (${p.location})`) : '';
  const amt = p.amount ? (lang === 'en' ? ` Sanctioned: ₹${p.amount}.` : lang === 'mr' ? ` मंजूर रक्कम: ₹${p.amount}.` : ` स्वीकृत राशि: ₹${p.amount}.`) : '';
  if (lang === 'mr') return `नमस्कार,\n"${p.title}"${where} या कामाची सद्यस्थिती: ${st}.${amt}\nपुढील पाठपुरावा सुरू आहे.\n- ${p.leader} यांचे कार्यालय`;
  if (lang === 'hi') return `नमस्कार,\n"${p.title}"${where} कार्य की वर्तमान स्थिति: ${st}.${amt}\nआगे का अनुवर्तन जारी है।\n- ${p.leader} का कार्यालय`;
  return `Namaskar,\nUpdate on "${p.title}"${where}: ${st}.${amt}\nWe are following it up.\n- Office of ${p.leader}`;
}

export const UPDATE_KINDS = ['update', 'call', 'meeting', 'site_visit', 'letter_sent', 'reply_received', 'stage'];
export const UPDATE_KIND: Record<string, L3> = {
  update: T('Note', 'नोंद', 'टिप्पणी'),
  call: T('Phone call', 'फोन', 'फोन'),
  meeting: T('Meeting', 'बैठक', 'बैठक'),
  site_visit: T('Site visit', 'स्थळ पाहणी', 'स्थल निरीक्षण'),
  letter_sent: T('Letter sent', 'पत्र पाठवले', 'पत्र भेजा'),
  reply_received: T('Reply received', 'उत्तर मिळाले', 'जवाब मिला'),
  stage: T('Stage changed', 'टप्पा बदलला', 'चरण बदला'),
};
