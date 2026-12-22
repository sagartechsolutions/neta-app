import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle, ArrowLeft, ArrowRight, Check, CheckCircle2, ExternalLink, FileText, Images, IndianRupee, Landmark, Link2, Mail, MailCheck, MessageCircle, Pencil,
  Phone, Plus, Printer, ScanLine, ScrollText, Send, Unlink, UserSearch,
} from 'lucide-react';
import { RecordForm } from '../components/RecordPage';
import { Attachments } from '../components/Attachments';
import { PhotoStrip } from '../components/PhotoStrip';
import { Reminders } from '../components/Reminders';
import { PickModal } from '../components/Pickers';
import { Chip, ErrorNote, KV, Menu, MenuItem, Modal, Segmented, Spinner, Tabs, printContent, toast } from '../components/ui';
import { api, fileUrl, inr, label, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { canTake, useMembers } from '../lib/members';
import { useDepartments } from '../lib/departments';
import { daysBetween, todayIso, waLink, type Lang } from '../lib/format';
import { lhFor } from '../lib/profile';
import { ReportHeader } from '../letters/Sheet';
import { TEMPLATES, CATEGORIES } from '../letters/templates';
import { docFields } from '../pages/Records';
import { addDays, rtiNext } from '../../shared/rti';
import { CLOSED, GROUP_WORDS, KINDS, MARK_NO_REPLY, STAGE_LETTERS, STUCK, UPDATE_KIND, isClosed, noReplyDays, projectShareText, stageAs, stageLabel, stagePicker, stageSince, stagesFor } from './stages';
import { T, type L3 } from '../../shared/library/types';
import { DOC_W, LETTER_W, PRIORITY_W, RTI_W, word } from '../lib/words';
import { NoReplyChip, StageChip, fundName, mailto, prefillLetter, uiLang, useFunds } from './common';
import { moveStage, stageError } from './stageApi';
import { dateIn } from './dates';
import { ProjectForm } from './ProjectForm';
import { InquiriesTab, INQUIRY_W } from './Inquiries';
import { ESCALATE_TO, ESC_W, INQUIRY_MODE_W, OTHERS_LETTERS, WHOSE_Q, WHOSE_W, escalationText, whoseOf, whoseText } from './stages';
import { ChainLine, FollowMenu } from '../letters/Chain';
import { STEP_W, groupChains, latestOf, newestLetter, nextStep, waitingDays, type ChainLetter } from '../letters/followUp';
import { stepOf } from '../letters/model';
import { useRefresh } from '../lib/refresh';

type Full = { project: Row; updates: Row[]; documents: Row[]; letters: Row[]; tasks: Row[]; rti: Row[]; grs: Row[]; fund: Row | null; inquiries?: Row[] | null };
type DTab = 'timeline' | 'inquiries' | 'papers' | 'letters' | 'rti' | 'grs' | 'photos';

const tplTitle = (id: string, L: Lang) => TEMPLATES.find((t) => t.id === id)?.title[L] ?? label(id);

// What is due next on an RTI application (shared/rti.ts gives an English note).
const RTI_NOTE: Record<string, L3> = {
  'Reply due from the Public Information Officer': T('Reply due from the Public Information Officer', 'जन माहिती अधिकाऱ्याकडून उत्तराची मुदत', 'जन सूचना अधिकारी से जवाब की तारीख'),
  'No reply in time. File the first appeal': T('No reply in time. File the first appeal', 'वेळेत उत्तर नाही. प्रथम अपील करा', 'समय पर जवाब नहीं. पहली अपील करें'),
  'Information incomplete. File the first appeal': T('Information incomplete. File the first appeal', 'माहिती अपूर्ण. प्रथम अपील करा', 'जानकारी अधूरी. पहली अपील करें'),
  'First appeal possible if not satisfied': T('First appeal possible if not satisfied', 'समाधान न झाल्यास प्रथम अपील करता येते', 'संतुष्ट न हों तो पहली अपील कर सकते हैं'),
  'First appeal decision due (can extend to 45 days)': T('First appeal decision due (can extend to 45 days)', 'प्रथम अपिलाच्या निर्णयाची मुदत (45 दिवसांपर्यंत वाढू शकते)', 'पहली अपील पर फ़ैसले की तारीख (45 दिन तक बढ़ सकती है)'),
  'No decision in time. File the second appeal': T('No decision in time. File the second appeal', 'वेळेत निर्णय नाही. द्वितीय अपील करा', 'समय पर फ़ैसला नहीं. दूसरी अपील करें'),
  'Second appeal to the Information Commission possible': T('Second appeal to the Information Commission possible', 'माहिती आयोगाकडे द्वितीय अपील करता येते', 'सूचना आयोग में दूसरी अपील कर सकते हैं'),
};
/** Note for the project's history when a reply to one of its letters comes, in the language of the person writing it. */
const replyNote = (l: Row, L: Lang) => T(`Reply received to letter ${l.ref_no ? `No. ${l.ref_no} ` : ''}"${l.subject}"`, `पत्राला उत्तर आले${l.ref_no ? ` (जा.क्र. ${l.ref_no})` : ''}: "${l.subject}"`, `पत्र का जवाब आया${l.ref_no ? ` (क्र. ${l.ref_no})` : ''}: "${l.subject}"`)[L];

// Photo places on a development work (at most 3 each). Which ones show near the top depends on the stage.
const PHOTO_PLACES = {
  status: { t: T('Work status photos', 'कामाच्या सद्यस्थितीचे फोटो', 'कार्य की स्थिति के फोटो'), hint: T('How the work looks on site now.', 'जागेवर काम आता कसे दिसते.', 'साइट पर कार्य अभी कैसा दिखता है.') },
  completion: { t: T('Completion photos', 'काम पूर्ण झाल्याचे फोटो', 'कार्य पूर्ण होने के फोटो'), hint: T('The finished work, for the record and for press notes.', 'पूर्ण झालेले काम, नोंदीसाठी व प्रसिद्धीसाठी.', 'पूरा हुआ कार्य, रिकॉर्ड और प्रेस नोट के लिए.') },
  inauguration: { t: T('Bhoomipujan / inauguration photos', 'भूमिपूजन / लोकार्पण फोटो', 'भूमिपूजन / लोकार्पण फोटो'), hint: T('Ground-breaking at the start, inauguration at the end.', 'सुरुवातीचे भूमिपूजन, शेवटी लोकार्पण.', 'शुरुआत में भूमिपूजन, अंत में लोकार्पण.') },
} as const;
type Place = keyof typeof PHOTO_PLACES;
// What to do while a project is stuck, shown under the stage.
const STUCK_HINT: Record<string, L3> = {
  stalled: T('Write a delay letter or ask for a meeting to restart it.', 'विलंबाचे पत्र लिहा किंवा काम पुन्हा सुरू करण्यासाठी बैठक मागा.', 'देरी का पत्र लिखें या काम फिर शुरू करने के लिए बैठक माँगें.'),
  no_reply: T('Send a reminder letter or call the officer.', 'स्मरणपत्र पाठवा किंवा अधिकाऱ्यांना फोन करा.', 'स्मरण पत्र भेजें या अधिकारी को फोन करें.'),
  to_escalate: T('Write to the senior officer about it.', 'याबाबत वरिष्ठ अधिकाऱ्यांना पत्र लिहा.', 'इस बारे में वरिष्ठ अधिकारी को पत्र लिखें.'),
  escalated: T('Wait for their reply. Send a reminder if it does not come.', 'त्यांच्या उत्तराची वाट पाहा. उत्तर न आल्यास स्मरणपत्र पाठवा.', 'उनके जवाब की प्रतीक्षा करें. जवाब न आए तो स्मरण पत्र भेजें.'),
};
/** The last step a stuck project had reached, from its stage history (newest first); a stuck subject was at least raised. */
const lastStep = (updates: Row[], stages: readonly string[], kind: string, status: string) => {
  for (const u of updates) if (u.kind === 'stage') { const i = stages.indexOf(stageAs(u.stage)); if (i >= 0) return i; }
  return kind === 'subject' && STUCK.includes(status) ? 0 : -1;
};

const placesFor = (status: string): Place[] =>
  status === 'handed_over' ? ['inauguration', 'completion'] : status === 'completed' ? ['completion', 'status'] : ['in_progress', 'stalled'].includes(status) ? ['status', 'inauguration'] : status === 'work_order' ? ['inauguration'] : [];

export function ProjectDetail() {
  const { projectId } = useParams();
  const { base, mayRes } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  const fmtDate = (v: unknown) => dateIn(v, L);
  const { profile, office } = useBrand();
  const nav = useNavigate();
  const members = useMembers();
  const depts = useDepartments();
  const [data, setData] = useState<Full | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<DTab>('timeline');
  const [editing, setEditing] = useState(false);
  const [stageTo, setStageTo] = useState<string | null>(null);
  const [marking, setMarking] = useState(false);
  const [money, setMoney] = useState(false);
  const [addPaper, setAddPaper] = useState<null | 'inward' | 'outward'>(null);
  const [linking, setLinking] = useState<null | 'documents' | 'letters' | 'rti' | 'grs'>(null);
  const writable = mayRes('works', 'write');
  const lettersW = mayRes('letters', 'write');
  const docsW = mayRes('documents', 'write'), rtiW = mayRes('rti', 'write');
  const [stageNote, setStageNote] = useState('');
  const [cancelNote, setCancelNote] = useState<string | null>(null); // a reply note kept in the history if the stage is not changed
  const opened = useRef<string | null>(null);

  const load = useCallback(async () => {
    try { const d = await api.get<Full>(`${base}/projects/${projectId}/full`); setData(d); return d; } catch (e) { setError((e as Error).message); return null; }
  }, [base, projectId]);
  // Round 5, first load of a project only: others' works open on their inquiries; `?stage=&note=` (from Pending or a reply
  // marked on a letter) opens the stage dialog, and `reply=1` keeps the reply in the history if the dialog is cancelled.
  function firstLoad(d: Full) {
    if (opened.current === projectId) return;
    opened.current = projectId ?? null;
    if (whoseOf(d.project) === 'others' && d.inquiries) setTab('inquiries');
    const q = new URLSearchParams(window.location.search), st = q.get('stage');
    if (!st) return;
    if (/^[a-z_]+$/.test(st) && writable) { setStageNote(q.get('note') ?? ''); setStageTo(st); if (q.get('reply') === '1' && q.get('note')) setCancelNote(q.get('note')); }
    nav(window.location.pathname, { replace: true });
  }
  useEffect(() => { load().then((d) => { if (d) firstLoad(d); }); }, [load]); // eslint-disable-line react-hooks/exhaustive-deps
  useRefresh(load);
  const stepRef = useRef<HTMLOListElement>(null);
  const curStage = data ? String(data.project.status) : '';
  useEffect(() => {
    // On a phone the stepper scrolls sideways: bring the current stage into view.
    const ol = stepRef.current; const li = ol?.querySelector<HTMLElement>('[data-cur]');
    if (ol && li) ol.scrollLeft += li.getBoundingClientRect().left - ol.getBoundingClientRect().left - ol.clientWidth / 2 + li.clientWidth / 2;
  }, [curStage]);


  if (!data) return error ? <ErrorNote error={error} /> : <Spinner />;
  const timeline = timelineOf(data, L);
  const p = data.project;
  const kind = p.kind === 'subject' ? 'subject' : 'work';
  const work = kind === 'work';
  const stages = stagesFor(kind);
  const status = String(p.status || stages[0]);
  const idx = stages.indexOf(stageAs(status));
  // Stuck (or at an old value): the steps still show how far it had got.
  const reached = idx >= 0 ? idx : lastStep(data.updates, stages, kind, status);
  const closed = isClosed(status);
  const next = idx >= 0 && idx < stages.length - 1 ? stages[idx + 1] : null;
  const today = todayIso();
  const noReply = noReplyDays(p, today);
  // Round 5: whose work, letters waiting past their reply-by date, and where a stuck project was before.
  const others = work && whoseOf(p) === 'others';
  const lettersLate = data.letters.reduce<number | null>((m, l) => { const w = waitingDays(l as ChainLetter, today); return w !== null && (m === null || w > m) ? w : m; }, null);
  const histStep = (() => { for (const u of data.updates) if (u.kind === 'stage') { const i = stages.indexOf(stageAs(u.stage)); if (i >= 0) return i; } return -1; })();
  // Escalated: "Escalated to X on <date>." replaces "Escalated since <date>." (the stage day stands in for a missing date).
  const escText = escalationText(status === 'escalated' ? { ...p, escalated_on: p.escalated_on || p.stage_changed_at } : p, L, fmtDate);
  async function markNoReply() {
    setMarking(true);
    try { await moveStage(base, p.id, 'no_reply', stageLabel('no_reply', L)); await load(); toast(`${tr('Stage', 'टप्पा', 'चरण')}: ${stageLabel('no_reply', L)}`); }
    catch (e) { toast(stageError(e, L), 'error'); } finally { setMarking(false); }
  }
  const late = !!(!closed && p.next_followup && String(p.next_followup) <= today);
  const inStage = Math.max(0, daysBetween(stageSince(p), today));
  const stageDates: Record<string, string> = {};
  for (const u of [...data.updates].reverse()) if (u.kind === 'stage' && u.stage) stageDates[stageAs(u.stage)] = String(u.update_date || u.created_at).slice(0, 10);
  const fundTxt = data.fund ? fundName(data.fund) : String(p.fund_source ?? '');
  const amountTxt = p.sanctioned_amount ? Number(p.sanctioned_amount).toLocaleString('en-IN') : undefined;
  const share = (l: Lang) => projectShareText(l, { title: String(p.title), location: String(p.village_ward || p.location || ''), stage: status, leader: lhFor(profile, office, l).name || office.leader_name, amount: amountTxt });
  const letterLang = (profile.default_lang as Lang) || 'mr';
  const writeLetter = (tpl: string) => nav(`${base}/letters/new?tpl=${tpl}&project=${p.id}&lang=${letterLang}`);
  /** The escalation letter: a follow-up of the project's latest sent letter, to the senior it is escalated to. */
  const writeEscalation = (to?: string | null) => {
    const sent = newestLetter(data.letters.filter((l) => l.status === 'sent' || l.status === 'replied'));
    const addressee = (to ?? String(p.escalated_to ?? '')).trim();
    prefillLetter({}, addressee ? { to: addressee, to_auto: false } : {});
    nav(sent ? `${base}/letters/new?tpl=escalation&follow=${sent.id}&lang=${sent.lang || letterLang}` : `${base}/letters/new?tpl=escalation&project=${p.id}&lang=${letterLang}`);
  };
  /** A reply came to a letter: every sent letter of its chain is marked replied; a subject moves to Reply received. */
  async function replyReceived(l: Row) {
    try { await api.patch(`${base}/r/letters/${l.id}`, { status: 'replied', followup_date: null }); } catch (e) { toast((e as Error).message, 'error'); return; }
    if (kind === 'subject' && writable && status !== 'reply_received') { setCancelNote(replyNote(l, L)); setStageNote(replyNote(l, L)); setStageTo('reply_received'); load(); return; }
    // The note in the project's history needs Projects Add & edit; the reply is saved either way (as in the letter screen).
    if (writable) await api.post(`${base}/r/project_updates`, { project_id: p.id, kind: 'reply_received', note: replyNote(l, L), update_date: today }).catch(() => {});
    toast(tr('Marked as replied', 'उत्तर मिळाल्याची नोंद केली', 'जवाब मिलना दर्ज किया')); load();
  }
  const suggested = others ? OTHERS_LETTERS : STAGE_LETTERS[status] ?? [];
  const projectLetters = TEMPLATES.filter((t) => t.cat === 'project' && !suggested.includes(t.id));
  const openPapers = data.documents.filter((d) => d.direction === 'inward' && ['open', 'pending_reply'].includes(String(d.status)));
  const waitingLetters = data.letters.filter((l) => l.status === 'sent' && l.followup_date);
  const balance = Number(p.sanctioned_amount || 0) - Number(p.spent_amount || 0);
  // A short email to the officer, in the person's language (they can change it in their mail app).
  const sender = lhFor(profile, office, L).name || office.leader_name;
  const emailBody = [
    tr('Respected Sir / Madam,', 'आदरणीय महोदय / महोदया,', 'आदरणीय महोदय / महोदया,'), '',
    `${tr('Subject', 'विषय', 'विषय')}: ${p.title}${p.village_ward ? `, ${p.village_ward}` : ''}`,
    `${tr('Our ref.', 'आमचा संदर्भ', 'हमारा संदर्भ')}: ${p.ref_no}${p.sanction_no ? ` · ${tr('Sanction no.', 'मंजुरी क्र.', 'स्वीकृति क्र.')} ${p.sanction_no}` : ''}`, '',
    T(`This is regarding the above ${work ? 'work' : 'subject'}, presently at the stage "${stageLabel(status, 'en', kind)}". Kindly let us know the present position and the expected date of the next step.`,
      `वरील ${work ? 'काम' : 'विषय'} सध्या "${stageLabel(status, 'mr', kind)}" या टप्प्यावर आहे. कृपया सद्यस्थिती व पुढील टप्प्याची अपेक्षित तारीख कळवावी.`,
      `उपरोक्त ${work ? 'कार्य' : 'विषय'} अभी "${stageLabel(status, 'hi', kind)}" चरण पर है. कृपया वर्तमान स्थिति और अगले चरण की अपेक्षित तारीख बताएँ.`)[L], '',
    tr('Regards,', 'आपला,', 'सादर,'), T(`Office of ${sender}`, `${sender} यांचे कार्यालय`, `${sender} का कार्यालय`)[L], profile.phone || office.phone || '',
  ].join('\n');
  const officerWa = T(`Namaskar. Regarding "${p.title}" (${p.ref_no}). `, `नमस्कार. "${p.title}" (${p.ref_no}) याबाबत. `, `नमस्कार. "${p.title}" (${p.ref_no}) के बारे में. `)[L];

  async function setFollowup(date: string | null) {
    try { await api.edit(`${base}/r/works/${p.id}`, p, { next_followup: date }); toast(date ? `${tr('Next follow-up', 'पुढील पाठपुरावा', 'अगला अनुवर्तन')} ${fmtDate(date)}` : tr('Follow-up date removed', 'पाठपुराव्याची तारीख काढली', 'अनुवर्तन की तारीख हटाई')); load(); } catch (e) { toast((e as Error).message, 'error'); }
  }
  async function assign(userId: string) {
    try { await api.edit(`${base}/r/works/${p.id}`, p, { assigned_to: userId || null }); load(); } catch (e) { toast((e as Error).message, 'error'); }
  }
  async function unlinkPaper(id: string, resource: 'documents' | 'letters' | 'rti') {
    if (!confirm(tr('Remove the link to this project? The record itself stays.', 'या प्रकल्पाशी असलेली जोडणी काढायची? मूळ नोंद तशीच राहील.', 'इस परियोजना से जुड़ाव हटाएँ? मूल रिकॉर्ड बना रहेगा.'))) return;
    await api.patch(`${base}/r/${resource}/${id}`, { project_id: null }).catch((e) => toast((e as Error).message, 'error'));
    load();
  }
  async function unlinkGr(linkId: string) {
    await api.del(`${base}/gr-links/${linkId}`).catch((e) => toast((e as Error).message, 'error'));
    load();
  }

  function printSummary() {
    const cell = { padding: '3px 6px', borderBottom: '1px solid #ddd', verticalAlign: 'top' as const };
    const since = fmtDate(p.stage_changed_at || p.created_at);
    const rows: [string, unknown][] = [
      [tr('Project no.', 'प्रकल्प क्र.', 'परियोजना क्र.'), p.ref_no], [tr('Type', 'प्रकार', 'प्रकार'), KINDS.find((k) => k.k === kind)!.t[L]],
      [tr('Stage', 'टप्पा', 'चरण'), T(`${stageLabel(status, 'en', kind)} (since ${since})`, `${stageLabel(status, 'mr', kind)} (${since} पासून)`, `${stageLabel(status, 'hi', kind)} (${since} से)`)[L]],
      [tr('Department', 'विभाग', 'विभाग'), p.department], [tr('Village / ward', 'गाव / प्रभाग', 'गाँव / वार्ड'), p.village_ward], [tr('Place', 'ठिकाण', 'स्थान'), p.location],
      [tr('Fund / scheme', 'निधी / योजना', 'निधि / योजना'), fundTxt], [tr('Financial year', 'आर्थिक वर्ष', 'वित्तीय वर्ष'), p.financial_year],
      [tr('Estimated cost', 'अंदाजित खर्च', 'अनुमानित लागत'), p.estimated_cost ? inr(p.estimated_cost) : ''], [tr('Sanctioned', 'मंजूर', 'स्वीकृत'), p.sanctioned_amount ? inr(p.sanctioned_amount) : ''],
      [tr('Released', 'वितरित', 'जारी'), p.released_amount ? inr(p.released_amount) : ''], [tr('Spent', 'खर्च', 'खर्च'), p.spent_amount ? inr(p.spent_amount) : ''],
      [tr('Progress', 'प्रगती', 'प्रगति'), p.progress ? `${p.progress}%` : ''], [tr('Sanction no. / date', 'मंजुरी क्र. / दिनांक', 'स्वीकृति क्र. / तारीख'), [p.sanction_no, fmtDate(p.sanction_date)].filter(Boolean).join(' / ')],
      [tr('Work order no. / date', 'कार्यारंभ आदेश क्र. / दिनांक', 'कार्यादेश क्र. / तारीख'), [p.work_order_no, fmtDate(p.work_order_date)].filter(Boolean).join(' / ')],
      [tr('Contractor', 'ठेकेदार', 'ठेकेदार'), p.contractor], [tr('Officer', 'अधिकारी', 'अधिकारी'), [p.officer_name, p.officer_phone].filter(Boolean).join(' · ')],
      [tr('Next follow-up', 'पुढील पाठपुरावा', 'अगला अनुवर्तन'), fmtDate(p.next_followup)],
      [WHOSE_Q[L], work ? (others ? whoseText(p, L) : WHOSE_W.ours[L]) : ''], [ESC_W.to[L].replace(/ \(.*\)$/, ''), p.escalated_to ? [p.escalated_to, fmtDate(p.escalated_on)].filter(Boolean).join(' · ') : ''],
    ];
    const inq = inquiryRows(data!.inquiries ?? [], L);
    printContent(
      <div className="sheet" style={{ fontFamily: 'var(--font-sans)', fontSize: '10pt', lineHeight: 1.45 }}>
        <ReportHeader office={office} title={String(p.title)} sub={`${String(p.ref_no ?? '')} · ${fmtDate(todayIso())}`} />
        {p.description ? <p style={{ margin: '0 0 8px', whiteSpace: 'pre-wrap' }}>{String(p.description)}</p> : null}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 10 }}><tbody>
          {rows.filter(([, v]) => v).map(([k, v]) => <tr key={k}><td style={{ ...cell, width: '30%', color: '#555' }}>{k}</td><td style={cell}>{String(v)}</td></tr>)}
        </tbody></table>
        {inq.length > 0 && (<>
          <div style={{ fontWeight: 700, margin: '8px 0 4px' }}>{INQUIRY_W.title[L]}</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 10 }}><tbody>
            {inq.map((r, i) => <tr key={i}><td style={{ ...cell, width: '16%', whiteSpace: 'nowrap' }}>{r[0]}</td><td style={{ ...cell, width: '18%' }}>{[r[2], r[1]].filter(Boolean).join(' · ')}</td><td style={cell}>{r[3]}{r[4] ? <div style={{ color: '#444', fontSize: '9pt' }}>{INQUIRY_W.answer[L]}: {r[4]}</div> : null}</td></tr>)}
          </tbody></table>
        </>)}
        <div style={{ fontWeight: 700, margin: '8px 0 4px' }}>{tr('History', 'इतिहास', 'इतिहास')}</div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}><tbody>
          {timeline.map((x, i) => <tr key={i}><td style={{ ...cell, width: '16%', whiteSpace: 'nowrap' }}>{fmtDate(x.date)}</td><td style={{ ...cell, width: '18%' }}>{kindName(x.kind, L)}</td><td style={cell}>{x.title}{x.sub ? <div style={{ color: '#666', fontSize: '9pt' }}>{x.sub}</div> : null}</td></tr>)}
        </tbody></table>
        <div style={{ marginTop: 10, fontSize: '9pt', color: '#666' }}>{tr('Printed on', 'छापल्याचा दिनांक:', 'छापने की तारीख:')} {fmtDate(today)}</div>
      </div>,
    );
  }

  const linkRender = (r: Row) => (
    <>
      <div className="font-medium text-slate-900">{String(r.subject ?? r.title ?? '')}</div>
      <div className="text-xs text-slate-500">{[r.ref_no, r.gr_no, fmtDate(r.doc_date || r.letter_date || r.application_date || r.gr_date), r.from_to || r.addressed_to || r.department, r.project_id ? tr('linked to a project', 'प्रकल्पाशी जोडलेले', 'परियोजना से जुड़ा') : null].filter(Boolean).join(' · ')}</div>
    </>
  );

  return (
    <div>
      <button className="btn-ghost -ml-2 mb-2" onClick={() => nav(`${base}/projects`)}><ArrowLeft size={16} /> {tr('All projects', 'सर्व प्रकल्प', 'सभी परियोजनाएँ')}</button>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-mono text-slate-500">{String(p.ref_no ?? '')}</span>
            <StageChip stage={status} lang={L} kind={kind} />
            <NoReplyChip days={noReply ?? lettersLate} lang={L} />
            {others && <span className="chip max-w-full whitespace-normal bg-slate-200 text-slate-700 wrap-anywhere">{whoseText(p, L)}</span>}
            {kind === 'subject' && <span className="chip bg-sky-50 text-sky-700">{KINDS[1].t[L]}</span>}
            {['high', 'urgent'].includes(String(p.priority)) && <Chip value={p.priority} text={word(PRIORITY_W, p.priority, L)} />}
            {late && <span className="chip bg-red-100 text-red-700">{tr('Follow-up due', 'पाठपुरावा बाकी', 'अनुवर्तन बाकी')}</span>}
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{String(p.title)}</h1>
          <div className="mt-1 text-sm text-slate-500">{[p.village_ward || p.location, p.department, fundTxt, p.financial_year].filter(Boolean).join(' · ') || tr('Add department and place with Edit', '"बदला" वापरून विभाग व ठिकाण जोडा', '"बदलें" से विभाग व स्थान जोड़ें')}</div>
        </div>
        <div className="flex flex-wrap gap-2">
          {writable && <button className="btn-primary" onClick={() => setStageTo(next ?? status)}><ArrowRight size={16} /> {tr('Change stage', 'टप्पा बदला', 'चरण बदलें')}</button>}
          {lettersW && (
            <Menu button={(o) => <button className="btn-outline" onClick={o}><Mail size={16} /> {tr('Write letter', 'पत्र लिहा', 'पत्र लिखें')}</button>}>
              {(close) => (<div className="max-h-[60vh] overflow-y-auto">
                {suggested.length > 0 && <div className="px-3 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wide text-brand-700">{tr('For this stage', 'या टप्प्यासाठी', 'इस चरण के लिए')}</div>}
                {suggested.map((id) => <MenuItem key={id} icon={<FileText size={15} className="text-brand-600" />} onClick={() => { close(); writeLetter(id); }}>{tplTitle(id, L)}</MenuItem>)}
                <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{CATEGORIES.find((c) => c.k === 'project')?.t[L] ?? tr('Projects', 'प्रकल्प', 'परियोजनाएँ')}</div>
                {projectLetters.map((t) => <MenuItem key={t.id} onClick={() => { close(); writeLetter(t.id); }}>{t.title[L]}</MenuItem>)}
                <div className="my-1 border-t border-slate-100" />
                {['reminder', 'meeting_request', 'general'].filter((id) => !suggested.includes(id)).map((id) => <MenuItem key={id} onClick={() => { close(); writeLetter(id); }}>{tplTitle(id, L)}</MenuItem>)}
              </div>)}
            </Menu>
          )}
          <Menu button={(o) => <button className="btn-outline" onClick={o}><MessageCircle size={16} /> {tr('Share', 'पाठवा', 'भेजें')}</button>}>
            {(close) => (<>
              {p.officer_email ? <MenuItem icon={<Mail size={15} />} href={mailto(p.officer_email, `${p.title} (${p.ref_no})`, emailBody)} onClick={close}>{tr('Email the officer', 'अधिकाऱ्यांना ईमेल करा', 'अधिकारी को ईमेल करें')}</MenuItem> : null}
              {p.officer_phone ? <MenuItem icon={<Phone size={15} />} href={`tel:${p.officer_phone}`} onClick={close}>{tr('Call the officer', 'अधिकाऱ्यांना फोन करा', 'अधिकारी को फोन करें')}</MenuItem> : null}
              {!others && (['mr', 'hi', 'en'] as Lang[]).map((l) => <MenuItem key={l} icon={<Send size={15} />} href={waLink('', share(l))} onClick={close}>{tr('WhatsApp update in', 'WhatsApp संदेश:', 'WhatsApp संदेश:')} {l === 'mr' ? 'मराठी' : l === 'hi' ? 'हिंदी' : 'English'}</MenuItem>)}
              <MenuItem icon={<Mail size={15} />} href={mailto('', `${p.title} (${p.ref_no})`, emailBody)} onClick={close}>{tr('Email (choose recipient)', 'ईमेल (कोणाला ते निवडा)', 'ईमेल (किसे, यह चुनें)')}</MenuItem>
            </>)}
          </Menu>
          <button className="btn-outline" onClick={printSummary}><Printer size={16} /> {tr('Print', 'छापा', 'प्रिंट')}</button>
          {writable && <button className="btn-outline" onClick={() => setEditing(true)}><Pencil size={16} /> {tr('Edit', 'बदला', 'बदलें')}</button>}
        </div>
      </div>
      <ErrorNote error={error} />

      {/* Stage by stage */}
      <div className="card mb-4 p-4">
        {(STUCK.includes(status) || status === 'cancelled') && (
          <div className={`mb-3 rounded-lg px-3 py-2 text-sm ${status !== 'cancelled' ? 'bg-red-50 text-red-800' : 'bg-slate-100 text-slate-700'}`}>
            <div className="flex items-start gap-2">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <span className="min-w-0 flex-1">
                {status === 'escalated' && escText ? '' : `${T(`${stageLabel(status, L, kind)} since ${fmtDate(p.stage_changed_at)}.`, `${fmtDate(p.stage_changed_at)} पासून ${stageLabel(status, L, kind)}.`, `${fmtDate(p.stage_changed_at)} से ${stageLabel(status, L, kind)}.`)[L]} `}{escText ? `${escText} ` : ''}{STUCK_HINT[status]?.[L] ?? ''}
                {histStep >= 0 && status !== 'cancelled' && <span className="block text-xs opacity-80">{ESC_W.wasAt[L]}: {stageLabel(stages[histStep], L, kind)}</span>}
              </span>
            </div>
            {/* The buttons go under the whole text, so on a phone with big text the words keep the full width. */}
            {(status === 'to_escalate' || status === 'escalated') && (lettersW || (kind === 'subject' && writable)) && (
              <div className="mt-2 flex flex-wrap gap-1.5 pl-6">
                {lettersW && <button className="btn-outline btn-sm bg-white" onClick={() => writeEscalation()}><Mail size={14} /> {status === 'to_escalate' ? ESC_W.write[L] : ESC_W.writeTo[L]}</button>}
                {kind === 'subject' && writable && <button className="btn-outline btn-sm bg-white" onClick={() => setStageTo('reply_received')}><MailCheck size={14} /> {tr('Reply received', 'उत्तर मिळाले', 'जवाब मिला')}</button>}
              </div>
            )}
          </div>
        )}
        <ol ref={stepRef} className="no-scrollbar flex items-start gap-0 overflow-x-auto pb-1">
          {stages.map((s, i) => {
            const done = idx >= 0 ? idx > i : i <= reached;
            const cur = idx === i;
            return (
              <li key={s} data-cur={cur ? 1 : undefined} className="flex min-w-[92px] flex-1 flex-col items-center text-center">
                <div className="flex w-full items-center">
                  <div className={`h-0.5 flex-1 ${i === 0 ? 'invisible' : done || cur ? 'bg-brand-500' : 'bg-slate-200'}`} />
                  <button disabled={!writable} onClick={() => setStageTo(s)} title={`${tr('Move to', 'या टप्प्यावर न्या', 'इस चरण पर ले जाएँ')}: ${stageLabel(s, L)}`} className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition ${cur ? 'bg-brand-600 text-white ring-4 ring-brand-100' : done ? 'bg-brand-500 text-white' : 'border-2 border-slate-200 bg-white text-slate-400 group-hover:border-brand-300'}`}>
                      {done ? <Check size={14} /> : i + 1}
                    </span>
                  </button>
                  <div className={`h-0.5 flex-1 ${i === stages.length - 1 ? 'invisible' : done ? 'bg-brand-500' : 'bg-slate-200'}`} />
                </div>
                <div className={`mt-0.5 px-1 text-[11.5px] leading-tight ${cur ? 'font-semibold text-brand-800' : done ? 'text-slate-700' : 'text-slate-400'}`}>{stageLabel(s, L)}</div>
                {stageDates[s] && <div className="text-[10.5px] text-slate-400">{fmtDate(stageDates[s])}</div>}
              </li>
            );
          })}
        </ol>
        {noReply !== null && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg bg-orange-50 px-3 py-2 text-sm text-orange-900">
            <AlertTriangle size={16} className="shrink-0" />
            <span className="min-w-0 flex-1">{T(`Raised ${noReply} days ago. No reply has come yet.`, `${noReply} दिवसांपूर्वी मांडला. अजून उत्तर आलेले नाही.`, `${noReply} दिन पहले उठाया. अभी तक जवाब नहीं आया.`)[L]}</span>
            {writable && <button className="btn-outline btn-sm" disabled={marking} onClick={markNoReply}>{MARK_NO_REPLY[L]}</button>}
          </div>
        )}
        {!closed && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-sm">
            <span className="text-slate-500">{tr('In this stage for', 'या टप्प्यात', 'इस चरण में')} <b className={inStage > 60 ? 'text-amber-700' : 'text-slate-800'}>{inStage} {tr('days', 'दिवस', 'दिन')}</b>.</span>
            {next && <span className="text-slate-500">{tr('Next:', 'पुढे:', 'अगला:')} <b className="text-slate-800">{stageLabel(next, L)}</b>.</span>}
            {lettersW && suggested.slice(0, 3).map((id) => (
              <button key={id} className="btn-soft btn-sm" onClick={() => writeLetter(id)}><FileText size={14} /> {tplTitle(id, L)}</button>
            ))}
            {writable && next && <button className="btn-outline btn-sm ml-auto" onClick={() => setStageTo(next)}>{tr('Done, move to', 'झाले, पुढे:', 'हो गया, आगे:')} {stageLabel(next, L)} <ArrowRight size={14} /></button>}
          </div>
        )}
      </div>

      {work && tab !== 'photos' && placesFor(status).length > 0 && (
        <div className="card mb-4 p-4">
          <div className="grid gap-5 sm:grid-cols-2">
            {placesFor(status).map((k) => <PhotoStrip key={k} resource="works" recordId={p.id} tag={k} label={PHOTO_PLACES[k].t[L]} hint={PHOTO_PLACES[k].hint[L]} max={3} canWrite={writable} />)}
          </div>
          <button className="mt-3 inline-flex min-h-10 items-center text-sm font-medium text-brand-700 hover:underline" onClick={() => setTab('photos')}>{tr('All photos and files of this work', 'या कामाचे सर्व फोटो व फाईल', 'इस कार्य के सभी फोटो व फ़ाइलें')}</button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 space-y-4">
          {(openPapers.length > 0 || waitingLetters.length > 0) && (
            <div className="card border-amber-200 bg-amber-50/50 p-4">
              <h3 className="mb-2 text-sm font-semibold text-amber-900">{tr('Waiting for action', 'कारवाई बाकी', 'कार्रवाई बाकी')}</h3>
              <ul className="space-y-1.5 text-sm">
                {openPapers.map((d) => (
                  <li key={d.id} className="flex items-start gap-2">
                    <span className="chip shrink-0 bg-sky-100 text-sky-800">{tr('Reply', 'उत्तर द्या', 'जवाब दें')}</span>
                    <button className="min-w-0 text-left hover:text-brand-700" onClick={() => nav(lettersW ? `${base}/letters/new?tpl=reply_ack&doc=${d.id}&project=${p.id}&lang=${letterLang}` : `${base}/documents?open=${d.id}`)}>
                      {String(d.subject)} <span className="text-xs text-slate-500">· {T(`from ${String(d.from_to ?? '')}`, `${String(d.from_to ?? '')} कडून`, `${String(d.from_to ?? '')} से`)[L]} · {fmtDate(d.doc_date)}</span>
                    </button>
                  </li>
                ))}
                {waitingLetters.map((l) => (
                  <li key={l.id} className="flex items-start gap-2">
                    <span className={`chip shrink-0 ${String(l.followup_date) <= today ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>{tr('Their reply', 'त्यांचे उत्तर', 'उनका जवाब')}</span>
                    <button className="min-w-0 text-left hover:text-brand-700" onClick={() => nav(`${base}/letters/${l.id}`)}>
                      {String(l.subject)} <span className="text-xs text-slate-500">· {tr('sent', 'पाठवले', 'भेजा')} {fmtDate(l.letter_date)} · {tr('follow up', 'पाठपुरावा', 'अनुवर्तन')} {fmtDate(l.followup_date)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {work && (
            <div className="card p-4">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-semibold"><IndianRupee size={15} className="text-emerald-600" /> {tr('Money', 'रक्कम', 'राशि')}</h3>
                {writable && <button className="btn-ghost btn-sm" onClick={() => setMoney(true)}><Pencil size={13} /> {tr('Update', 'बदला', 'बदलें')}</button>}
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {[[tr('Estimated', 'अंदाजित', 'अनुमानित'), p.estimated_cost], [tr('Sanctioned', 'मंजूर', 'स्वीकृत'), p.sanctioned_amount], [tr('Released', 'वितरित', 'जारी'), p.released_amount], [tr('Spent', 'खर्च', 'खर्च'), p.spent_amount]].map(([k, v]) => (
                  <div key={String(k)} className="rounded-lg bg-slate-50 px-2.5 py-1.5">
                    <div className="text-[11px] text-slate-500">{String(k)}</div>
                    <div className="font-semibold text-slate-900">{v ? inr(v) : '-'}</div>
                  </div>
                ))}
              </div>
              {Number(p.sanctioned_amount) > 0 && (
                <div className="mt-2 text-xs text-slate-500">{tr('Balance from sanction:', 'मंजुरीतून शिल्लक:', 'स्वीकृति में से शेष:')} <b className={balance < 0 ? 'text-red-600' : 'text-slate-800'}>{inr(balance)}</b>
                  {Number(p.released_amount) > 0 ? ` · ${Math.round((Number(p.released_amount) / Number(p.sanctioned_amount)) * 100)}% ${tr('released', 'वितरित', 'जारी')}` : ''}</div>
              )}
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-xs text-slate-500"><span>{tr('Work done on site', 'जागेवर झालेले काम', 'साइट पर हुआ काम')}</span><span>{Number(p.progress || 0)}%</span></div>
                <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-emerald-500" style={{ width: `${Math.min(100, Number(p.progress || 0))}%` }} /></div>
              </div>
            </div>
          )}

          <div className="card p-4">
            <div className="divide-y divide-slate-100">
              <KV k={tr('Department', 'विभाग', 'विभाग')} v={p.department ? <button className="text-brand-700 hover:underline" onClick={() => nav(`${base}/departments/view?name=${encodeURIComponent(String(p.department))}`)}>{String(p.department)}</button> : null} />
              <KV k={tr('Village / ward', 'गाव / प्रभाग', 'गाँव / वार्ड')} v={p.village_ward as string} />
              <KV k={tr('Place', 'ठिकाण', 'स्थान')} v={p.location as string} />
              <KV k={tr('Fund / scheme', 'निधी / योजना', 'निधि / योजना')} v={fundTxt} />
              <KV k={tr('Financial year', 'आर्थिक वर्ष', 'वित्तीय वर्ष')} v={p.financial_year as string} />
              <KV k={tr('Sanction', 'मंजुरी', 'स्वीकृति')} v={[p.sanction_no, fmtDate(p.sanction_date)].filter(Boolean).join(' · ')} />
              <KV k={tr('Work order', 'कार्यारंभ आदेश', 'कार्यादेश')} v={[p.work_order_no, fmtDate(p.work_order_date)].filter(Boolean).join(' · ')} />
              <KV k={tr('Contractor', 'ठेकेदार', 'ठेकेदार')} v={p.contractor as string} />
              <KV k={tr('Started', 'सुरुवात', 'शुरुआत')} v={fmtDate(p.start_date)} />
              <KV k={tr('Target', 'लक्ष्य तारीख', 'लक्ष्य तिथि')} v={p.end_date ? <span className={!closed && String(p.end_date) < today ? 'font-medium text-red-600' : ''}>{fmtDate(p.end_date)}{!closed && String(p.end_date) < today ? ` (${tr('passed', 'उलटून गेली', 'निकल गई')})` : ''}</span> : null} />
              <KV k={tr('Completed', 'पूर्ण', 'पूर्ण')} v={fmtDate(p.completed_date)} />
              <div className="grid grid-cols-[minmax(7rem,35%)_1fr] items-center gap-3 py-1.5 text-sm">
                <div className="text-slate-500">{tr('Handled by', 'जबाबदारी', 'ज़िम्मेदार')}</div>
                <select className="input py-1" disabled={!writable} value={String(p.assigned_to ?? '')} onChange={(e) => assign(e.target.value)}>
                  <option value="">{tr('Nobody', 'कोणी नाही', 'कोई नहीं')}</option>
                  {members.filter(canTake('works', p.assigned_to)).map((m) => <option key={String(m.user_id)} value={String(m.user_id)}>{String(m.full_name)}</option>)}
                </select>
              </div>
            </div>
            {p.description ? <div className="mt-3 border-t border-slate-100 pt-3"><div className="mb-1 text-xs text-slate-500">{tr('Details', 'तपशील', 'विवरण')}</div><p className="whitespace-pre-wrap text-sm">{String(p.description)}</p></div> : null}
            {p.notes ? <div className="mt-3 border-t border-slate-100 pt-3"><div className="mb-1 text-xs text-slate-500">{tr('Office notes', 'कार्यालयीन नोंदी', 'कार्यालय नोट्स')}</div><p className="whitespace-pre-wrap text-sm">{String(p.notes)}</p></div> : null}
          </div>

          <div className="card p-4">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold"><UserSearch size={15} className="text-sky-600" /> {tr('Officer', 'अधिकारी', 'अधिकारी')}</h3>
            {p.officer_name || p.officer_phone ? (
              <>
                <div className="text-sm font-medium text-slate-900">{String(p.officer_name ?? '')}</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {p.officer_phone ? <a className="btn-outline btn-sm" href={`tel:${p.officer_phone}`}><Phone size={14} /> {String(p.officer_phone)}</a> : null}
                  {p.officer_phone ? <a className="btn-outline btn-sm" href={waLink(p.officer_phone, officerWa)} target="_blank" rel="noreferrer"><MessageCircle size={14} /> WhatsApp</a> : null}
                  {p.officer_email ? <a className="btn-outline btn-sm" href={mailto(p.officer_email, `${p.title} (${p.ref_no})`, emailBody)}><Mail size={14} /> {tr('Email', 'ईमेल', 'ईमेल')}</a> : null}
                </div>
              </>
            ) : <p className="text-xs text-slate-500">{work ? tr('No officer added. Use Edit to add the officer handling this work.', 'अधिकारी जोडलेले नाहीत. हे काम पाहणारे अधिकारी जोडण्यासाठी "बदला" वापरा.', 'कोई अधिकारी नहीं जोड़ा. यह कार्य देखने वाले अधिकारी को जोड़ने के लिए "बदलें" दबाएँ.') : tr('No officer added. Use Edit to add the officer handling this subject.', 'अधिकारी जोडलेले नाहीत. हा विषय पाहणारे अधिकारी जोडण्यासाठी "बदला" वापरा.', 'कोई अधिकारी नहीं जोड़ा. यह विषय देखने वाले अधिकारी को जोड़ने के लिए "बदलें" दबाएँ.')}</p>}
          </div>

          <div className="card p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-slate-500">{tr('Next follow-up:', 'पुढील पाठपुरावा:', 'अगला अनुवर्तन:')}</span>
              <input type="date" className={`input w-auto py-1 ${late ? 'border-red-300 text-red-700' : ''}`} disabled={!writable} value={String(p.next_followup ?? '')} onChange={(e) => setFollowup(e.target.value || null)} />
              {writable && [7, 15].map((d) => <button key={d} className="btn-ghost btn-sm border border-slate-200 px-2" onClick={() => setFollowup(addDays(today, d))}>+{d} {tr('days', 'दिवस', 'दिन')}</button>)}
            </div>
            <Reminders resource="works" recordId={p.id} recordTitle={String(p.title)} suggest={next ? T(`Follow up for ${stageLabel(next, 'en')}`, `${stageLabel(next, 'mr')} साठी पाठपुरावा`, `${stageLabel(next, 'hi')} के लिए अनुवर्तन`)[L] : tr('Follow up with the department', 'विभागाकडे पाठपुरावा', 'विभाग से अनुवर्तन')} onChange={load} />
          </div>
        </div>

        <div className="min-w-0 lg:col-span-2">
          <Tabs value={tab} onChange={setTab} items={[
            ...(others && data.inquiries ? [{ k: 'inquiries' as DTab, l: INQUIRY_W.title[L], n: data.inquiries.length }] : []),
            { k: 'timeline', l: tr('History', 'इतिहास', 'इतिहास'), n: timeline.length },
            ...(!others && data.inquiries ? [{ k: 'inquiries' as DTab, l: INQUIRY_W.title[L], n: data.inquiries.length }] : []),
            ...(mayRes('documents', 'read') ? [{ k: 'papers' as DTab, l: tr('Papers', 'कागदपत्रे', 'कागज़ात'), n: data.documents.length }] : []),
            ...(mayRes('letters', 'read') ? [{ k: 'letters' as DTab, l: tr('Letters', 'पत्रे', 'पत्र'), n: data.letters.length }] : []),
            ...(mayRes('rti', 'read') ? [{ k: 'rti' as DTab, l: tr('RTI', 'माहिती अधिकार', 'RTI'), n: data.rti.length }] : []),
            { k: 'grs', l: tr('GR / orders', 'शासन निर्णय / आदेश', 'शासनादेश / आदेश'), n: data.grs.length },
            { k: 'photos', l: tr('Photos & files', 'फोटो व फाईल', 'फोटो व फ़ाइलें') },
          ]} />
          <div className="card p-4">
            {tab === 'timeline' && (<>
              {writable && <AddUpdate project={p} letters={data.letters} onDone={load} />}
              <ol className="relative mt-4 space-y-3.5 border-l-2 border-slate-100 pl-5">
                {timeline.map((x, i) => (
                  <li key={i} className="relative text-sm">
                    <span className={`absolute -left-[27px] top-1 h-3.5 w-3.5 rounded-full ring-4 ring-white ${x.tone}`} />
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{fmtDate(x.date)}</span>
                      <span className="font-medium text-slate-600">{kindName(x.kind, L)}</span>
                      {x.stage ? <StageChip stage={x.stage} lang={L} kind={kind} /> : null}
                    </div>
                    {x.to ? (
                      <button className="text-left text-slate-800 hover:text-brand-700" onClick={() => nav(`${base}/${x.to}`)}>{x.title} <ExternalLink size={11} className="inline text-slate-400" /></button>
                    ) : <p className="whitespace-pre-wrap text-slate-800">{x.title}</p>}
                    {x.sub ? <div className="text-xs text-slate-500">{x.sub}</div> : null}
                  </li>
                ))}
              </ol>
            </>)}

            {tab === 'inquiries' && data.inquiries && <InquiriesTab project={p} inquiries={data.inquiries} letters={data.letters} rti={data.rti} onChange={load} />}

            {tab === 'papers' && (<>
              <div className="mb-3 flex flex-wrap gap-2">
                {docsW && <button className="btn-primary btn-sm" onClick={() => setAddPaper('inward')}><Plus size={14} /> {tr('Paper received', 'आलेले पत्र', 'आया पत्र')}</button>}
                {docsW && <button className="btn-outline btn-sm" onClick={() => setAddPaper('outward')}><Plus size={14} /> {tr('Paper sent', 'पाठवलेले पत्र', 'भेजा पत्र')}</button>}
                {docsW && <button className="btn-outline btn-sm" onClick={() => nav(`${base}/scan?project=${p.id}`)}><ScanLine size={14} /> {tr('Scan a paper', 'कागद स्कॅन करा', 'कागज़ स्कैन करें')}</button>}
                {docsW && <button className="btn-ghost btn-sm" onClick={() => setLinking('documents')}><Link2 size={14} /> {tr('Link from register', 'नोंदवहीतून जोडा', 'रजिस्टर से जोड़ें')}</button>}
              </div>
              {data.documents.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">{!docsW ? tr('No papers yet.', 'अजून कागदपत्रे नाहीत.', 'अभी कोई कागज़ात नहीं.') : work ? tr('No papers yet. Add estimates, sanction orders, replies and letters received for this work.', 'अजून कागदपत्रे नाहीत. या कामाची अंदाजपत्रके, मंजुरी आदेश, उत्तरे व आलेली पत्रे जोडा.', 'अभी कोई कागज़ात नहीं. इस कार्य के प्राक्कलन, स्वीकृति आदेश, जवाब और आए पत्र जोड़ें.') : tr('No papers yet. Add replies and letters received for this subject.', 'अजून कागदपत्रे नाहीत. या विषयाची उत्तरे व आलेली पत्रे जोडा.', 'अभी कोई कागज़ात नहीं. इस विषय के जवाब और आए पत्र जोड़ें.')}</p> : (
                <ul className="divide-y divide-slate-100">
                  {data.documents.map((d) => (
                    <li key={d.id} className="flex items-start gap-3 py-2.5 text-sm">
                      <Chip value={d.direction} text={word(DOC_W, d.direction, L)} />
                      <div className="min-w-0 flex-1">
                        <button className="text-left font-medium text-slate-900 hover:text-brand-700" onClick={() => nav(`${base}/documents?open=${d.id}`)}>{String(d.subject)}</button>
                        <div className="text-xs text-slate-500">{[fmtDate(d.doc_date), d.from_to, d.ref_no ? `${tr('No.', 'क्र.', 'क्र.')} ${d.ref_no}` : null].filter(Boolean).join(' · ')}</div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <Chip value={d.status} text={word(DOC_W, d.status, L)} />
                          {d.file_key ? <a className="text-xs text-brand-700 hover:underline" href={fileUrl(base, d.file_key, true)} target="_blank" rel="noreferrer">{tr('Open file', 'फाईल उघडा', 'फ़ाइल खोलें')}</a> : null}
                          {d.direction === 'inward' && ['open', 'pending_reply'].includes(String(d.status)) && lettersW && (
                            <button className="text-xs font-medium text-brand-700 hover:underline" onClick={() => nav(`${base}/letters/new?tpl=reply_ack&doc=${d.id}&project=${p.id}&lang=${letterLang}`)}>{tr('Write reply', 'उत्तर लिहा', 'जवाब लिखें')}</button>
                          )}
                          {d.direction === 'inward' && ['open', 'pending_reply'].includes(String(d.status)) && docsW && (
                            <button className="text-xs text-slate-500 hover:text-emerald-700" onClick={async () => { try { await api.patch(`${base}/r/documents/${d.id}`, { status: 'replied' }); } catch (e) { toast((e as Error).message, 'error'); } load(); }}>{tr('Mark replied', 'उत्तर दिले', 'जवाब दिया')}</button>
                          )}
                        </div>
                      </div>
                      {docsW && <button className="text-slate-300 hover:text-red-500" title={tr('Remove link', 'जोडणी काढा', 'जुड़ाव हटाएँ')} onClick={() => unlinkPaper(d.id, 'documents')}><Unlink size={14} /></button>}
                    </li>
                  ))}
                </ul>
              )}
            </>)}

            {tab === 'letters' && (<>
              {lettersW && <div className="mb-3 flex flex-wrap gap-2">
                {suggested.slice(0, 2).map((id) => <button key={id} className="btn-primary btn-sm" onClick={() => writeLetter(id)}><Plus size={14} /> {tplTitle(id, L)}</button>)}
                {!suggested.slice(0, 2).includes('reminder') && <button className="btn-outline btn-sm" onClick={() => writeLetter('reminder')}><Plus size={14} /> {tplTitle('reminder', L)}</button>}
                <button className="btn-ghost btn-sm" onClick={() => setLinking('letters')}><Link2 size={14} /> {tr('Link a letter', 'पत्र जोडा', 'पत्र जोड़ें')}</button>
              </div>}
              {data.letters.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">{lettersW ? tr('No letters yet. Every letter you write from here is kept with this project.', 'अजून पत्रे नाहीत. इथून लिहिलेले प्रत्येक पत्र या प्रकल्पासोबत ठेवले जाते.', 'अभी कोई पत्र नहीं. यहाँ से लिखा हर पत्र इस परियोजना के साथ रखा जाता है.') : tr('No letters yet.', 'अजून पत्रे नाहीत.', 'अभी कोई पत्र नहीं.')}</p> : (
                <ul className="divide-y divide-slate-100">
                  {/* Round 5: letters grouped by chain (first letter, then its follow-ups), one follow-up and one reply button per chain */}
                  {groupChains(data.letters as (Row & ChainLetter)[]).map((g) => {
                    const latest = latestOf(g) as Row & ChainLetter;
                    const waiting = g.find((l) => l.status === 'sent');
                    return (
                      <li key={g[0].id} className="py-2.5 text-sm">
                        {g.map((l, i) => (
                          <div key={l.id} className={`flex items-start gap-3 ${i > 0 ? 'mt-1.5 pl-6' : ''}`}>
                            {i === 0 ? <Mail size={16} className="mt-0.5 shrink-0 text-violet-500" /> : null}
                            <div className="min-w-0 flex-1">
                              {i === 0 && <button className="text-left font-medium text-slate-900 hover:text-brand-700" onClick={() => nav(`${base}/letters/${l.id}`)}>{String(l.subject)}</button>}
                              {i === 0 && <div className="text-xs text-slate-500">{[l.addressed_to].filter(Boolean).join(' · ')}</div>}
                              <ChainLine l={l} L={L} indent={i > 0} onOpen={() => nav(`${base}/letters/${l.id}`)} />
                            </div>
                            {lettersW && <button className="text-slate-300 hover:text-red-500" title={tr('Remove link', 'जोडणी काढा', 'जुड़ाव हटाएँ')} onClick={() => unlinkPaper(l.id, 'letters')}><Unlink size={14} /></button>}
                          </div>
                        ))}
                        {(lettersW || waiting) && (
                          <div className="mt-2 flex flex-wrap items-center gap-2 pl-7">
                            {waiting?.followup_date ? <span className={`text-xs ${String(waiting.followup_date) <= today ? 'font-medium text-red-600' : 'text-slate-500'}`}>{tr('Reply expected by', 'उत्तर अपेक्षित:', 'जवाब अपेक्षित:')} {fmtDate(waiting.followup_date)}</span> : null}
                            {lettersW && latest && (latest.status === 'sent' || latest.status === 'replied') && <FollowMenu base={base} followId={latest.id} lang={latest.lang} next={nextStep(g)} L={L} small />}
                            {lettersW && waiting && <button className="btn-ghost btn-sm text-emerald-700" onClick={() => replyReceived(waiting)}><MailCheck size={14} /> {tr('Reply received', 'उत्तर मिळाले', 'जवाब मिला')}</button>}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </>)}

            {tab === 'rti' && (<>
              {rtiW && <div className="mb-3 flex flex-wrap gap-2">
                <button className="btn-primary btn-sm" onClick={() => nav(`${base}/rti?new=1&project=${p.id}`)}><Plus size={14} /> {work ? tr('New RTI for this work', 'या कामासाठी नवा माहिती अधिकार अर्ज', 'इस कार्य के लिए नया RTI आवेदन') : tr('New RTI for this subject', 'या विषयासाठी नवा माहिती अधिकार अर्ज', 'इस विषय के लिए नया RTI आवेदन')}</button>
                <button className="btn-ghost btn-sm" onClick={() => setLinking('rti')}><Link2 size={14} /> {tr('Link an RTI', 'माहिती अधिकार अर्ज जोडा', 'RTI आवेदन जोड़ें')}</button>
              </div>}
              <p className="mb-3 text-xs text-slate-500">{tr('When a department does not share the estimate, sanction or reason for delay, ask for it under the RTI Act. Deadlines are tracked for you.', 'विभाग अंदाजपत्रक, मंजुरी किंवा विलंबाचे कारण देत नसेल तर माहिती अधिकार कायद्याखाली मागा. मुदतींचा हिशोब ॲप ठेवते.', 'विभाग प्राक्कलन, स्वीकृति या देरी का कारण नहीं बताता तो सूचना का अधिकार कानून के तहत माँगें. समय सीमा का हिसाब ऐप रखता है.')}</p>
              {data.rti.length === 0 ? <p className="py-4 text-center text-sm text-slate-500">{tr('No RTI application for this project.', 'या प्रकल्पासाठी माहिती अधिकार अर्ज नाही.', 'इस परियोजना के लिए कोई RTI आवेदन नहीं.')}</p> : (
                <ul className="divide-y divide-slate-100">
                  {data.rti.map((r) => {
                    const n = rtiNext(r, today);
                    return (
                      <li key={r.id} className="flex items-start gap-3 py-2.5 text-sm">
                        <ScrollText size={16} className="mt-0.5 shrink-0 text-amber-500" />
                        <div className="min-w-0 flex-1">
                          <button className="text-left font-medium text-slate-900 hover:text-brand-700" onClick={() => nav(`${base}/rti?open=${r.id}`)}>{String(r.subject)}</button>
                          <div className="text-xs text-slate-500">{String(r.ref_no)} · {tr('filed', 'दाखल', 'दायर')} {fmtDate(r.application_date)} · {word(RTI_W, r.status, L)}</div>
                          {n.due && <div className={`text-xs ${n.due < today ? 'font-medium text-red-600' : 'text-amber-700'}`}>{RTI_NOTE[n.note]?.[L] ?? n.note}: {fmtDate(n.due)}</div>}
                        </div>
                        {rtiW && <button className="text-slate-300 hover:text-red-500" title={tr('Remove link', 'जोडणी काढा', 'जुड़ाव हटाएँ')} onClick={() => unlinkPaper(r.id, 'rti')}><Unlink size={14} /></button>}
                      </li>
                    );
                  })}
                </ul>
              )}
            </>)}

            {tab === 'grs' && (<>
              <div className="mb-3 flex flex-wrap gap-2">
                {writable && <button className="btn-primary btn-sm" onClick={() => setLinking('grs')}><Link2 size={14} /> {tr('Link a GR / order', 'शासन निर्णय / आदेश जोडा', 'शासनादेश / आदेश जोड़ें')}</button>}
                {writable && <button className="btn-outline btn-sm" onClick={() => nav(`${base}/grs?new=1`)}><Plus size={14} /> {tr('Add to GR library', 'GR संग्रहात जोडा', 'GR संग्रह में जोड़ें')}</button>}
              </div>
              <p className="mb-3 text-xs text-slate-500">{tr('Keep the government resolution, circular or sanction order this depends on. Quote it in letters.', 'ज्या शासन निर्णय, परिपत्रक किंवा मंजुरी आदेशावर हे अवलंबून आहे तो इथे ठेवा. पत्रांत त्याचा संदर्भ द्या.', 'जिस शासनादेश, परिपत्र या स्वीकृति आदेश पर यह निर्भर है, उसे यहाँ रखें. पत्रों में उसका हवाला दें.')}</p>
              {data.grs.length === 0 ? <p className="py-4 text-center text-sm text-slate-500">{tr('No GR linked.', 'कोणताही शासन निर्णय जोडलेला नाही.', 'कोई शासनादेश नहीं जुड़ा.')}</p> : (
                <ul className="divide-y divide-slate-100">
                  {data.grs.map((g) => (
                    <li key={String(g.link_id)} className="flex items-start gap-3 py-2.5 text-sm">
                      <Landmark size={16} className="mt-0.5 shrink-0 text-slate-500" />
                      <div className="min-w-0 flex-1">
                        <button className="text-left font-medium text-slate-900 hover:text-brand-700" onClick={() => nav(`${base}/grs?open=${g.id}`)}>{String(g.subject)}</button>
                        <div className="text-xs text-slate-500">{[g.gr_no ? `${tr('No.', 'क्र.', 'क्र.')} ${g.gr_no}` : null, fmtDate(g.gr_date), g.department].filter(Boolean).join(' · ')}</div>
                      </div>
                      {writable && <button className="text-slate-300 hover:text-red-500" title={tr('Remove link', 'जोडणी काढा', 'जुड़ाव हटाएँ')} onClick={() => unlinkGr(String(g.link_id))}><Unlink size={14} /></button>}
                    </li>
                  ))}
                </ul>
              )}
            </>)}

            {tab === 'photos' && (<>
              {work && (
                <div className="mb-5 grid gap-5 border-b border-slate-100 pb-5 sm:grid-cols-2">
                  {(Object.keys(PHOTO_PLACES) as Place[]).map((k) => <PhotoStrip key={k} resource="works" recordId={p.id} tag={k} label={PHOTO_PLACES[k].t[L]} hint={PHOTO_PLACES[k].hint[L]} max={3} canWrite={writable} />)}
                </div>
              )}
              <p className="mb-3 flex items-center gap-1.5 text-xs text-slate-500"><Images size={14} /> {work ? tr('Other site photos, and the estimate or sanction PDF.', 'इतर जागेचे फोटो, आणि अंदाजपत्रक किंवा मंजुरीची PDF.', 'साइट के अन्य फोटो, और प्राक्कलन या स्वीकृति की PDF.') : tr('Photos and papers for this subject.', 'या विषयाचे फोटो व कागदपत्रे.', 'इस विषय के फोटो व कागज़ात.')}</p>
              <Attachments resource="works" recordId={p.id} canWrite={writable} title={work ? tr('More photos & files', 'इतर फोटो व फाईल', 'अन्य फोटो व फ़ाइलें') : undefined} />
            </>)}
          </div>
        </div>
      </div>

      {editing && <ProjectForm row={p} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); load(); toast(tr('Saved', 'जतन केले', 'सहेजा गया')); }} />}
      {stageTo && <StageModal project={p} initial={stageTo} note={stageNote} canWrite={lettersW} onClose={() => {
        // A reply was marked but the stage was not changed: keep the reply in the history.
        if (cancelNote) api.post(`${base}/r/project_updates`, { project_id: p.id, kind: 'reply_received', note: cancelNote, update_date: today }).then(load).catch(() => {});
        setStageTo(null); setStageNote(''); setCancelNote(null);
      }} onDone={(s, writeTo) => {
        setStageTo(null); setStageNote(''); setCancelNote(null); load(); toast(`${tr('Stage', 'टप्पा', 'चरण')}: ${stageLabel(s, L, kind)}`);
        if (writeTo !== undefined) writeEscalation(writeTo);
      }} />}
      {money && <MoneyModal project={p} onClose={() => setMoney(false)} onDone={() => { setMoney(false); load(); }} />}
      {addPaper && (
        <RecordForm resource="documents" title={addPaper === 'inward' ? tr('Paper received for this project', 'या प्रकल्पासाठी आलेले पत्र', 'इस परियोजना के लिए आया पत्र') : tr('Paper sent for this project', 'या प्रकल्पासाठी पाठवलेले पत्र', 'इस परियोजना के लिए भेजा पत्र')} fields={docFields(depts, true, L)}
          row={null} initial={{ direction: addPaper, project_id: p.id, department: p.department ?? '', status: addPaper === 'inward' ? 'open' : 'closed' }}
          onClose={() => setAddPaper(null)} onSaved={() => { setAddPaper(null); load(); toast(tr('Paper added', 'पत्र जोडले', 'पत्र जोड़ा')); }} />
      )}
      {linking && linking !== 'grs' && (
        <PickModal resource={linking} title={linking === 'documents' ? tr('Link a paper from the register', 'नोंदवहीतील पत्र जोडा', 'रजिस्टर से पत्र जोड़ें') : linking === 'letters' ? tr('Link a letter', 'पत्र जोडा', 'पत्र जोड़ें') : tr('Link an RTI application', 'माहिती अधिकार अर्ज जोडा', 'RTI आवेदन जोड़ें')}
          render={linkRender} onClose={() => setLinking(null)}
          onPick={async (r) => { try { await api.patch(`${base}/r/${linking}/${r.id}`, { project_id: p.id }); toast(tr('Linked', 'जोडले', 'जोड़ा गया')); } catch (e) { toast((e as Error).message, 'error'); } load(); }} />
      )}
      {linking === 'grs' && (
        <PickModal resource="grs" title={tr('Link a GR / order', 'शासन निर्णय / आदेश जोडा', 'शासनादेश / आदेश जोड़ें')} render={linkRender} onClose={() => setLinking(null)}
          onPick={async (r) => { try { await api.post(`${base}/gr-links`, { gr_id: r.id, resource: 'works', record_id: p.id }); toast(tr('Linked', 'जोडले', 'जोड़ा गया')); } catch (e) { toast((e as Error).message, 'error'); } load(); }} />
      )}
    </div>
  );
}

/** Inquiries for the printed project summary: date, to, how, question, answer. */
const inquiryRows = (inquiries: Row[], L: Lang) => inquiries.map((i) => [dateIn(i.inquiry_date || i.created_at, L), String(i.asked_to ?? ''), INQUIRY_MODE_W[String(i.mode)]?.[L] ?? String(i.mode ?? ''), String(i.question), String(i.answer ?? '')]);

/** The project's history, newest first: updates, papers, letters (with their follow-up step), inquiries, RTI. */
function timelineOf(data: Full, L: Lang) {
  const t: { date: string; kind: string; title: string; sub?: string; tone: string; to?: string; stage?: string }[] = [];
  for (const u of data.updates) t.push({ date: String(u.update_date || u.created_at).slice(0, 10), kind: String(u.kind || 'update'), title: String(u.note), tone: u.kind === 'stage' ? 'bg-brand-600' : u.kind === 'reply_received' ? 'bg-emerald-500' : 'bg-slate-300', stage: u.stage as string });
  const no = T('No.', 'क्र.', 'क्र.')[L];
  for (const d of data.documents) t.push({ date: String(d.doc_date || d.created_at).slice(0, 10), kind: d.direction === 'inward' ? 'paper_in' : 'paper_out', title: String(d.subject), sub: [d.from_to, d.ref_no ? `${no} ${d.ref_no}` : null].filter(Boolean).join(' · '), tone: d.direction === 'inward' ? 'bg-sky-500' : 'bg-violet-500', to: `documents?open=${d.id}` });
  for (const l of data.letters) t.push({ date: String(l.letter_date || l.created_at).slice(0, 10), kind: 'letter', title: String(l.subject), sub: [stepOf(l.template_id as string) ? STEP_W[stepOf(l.template_id as string)][L] : null, l.addressed_to, l.ref_no ? `${no} ${l.ref_no}` : null, word(LETTER_W, l.status, L)].filter(Boolean).join(' · '), tone: 'bg-violet-500', to: `letters/${l.id}` });
  for (const q of data.inquiries ?? []) t.push({ date: String(q.inquiry_date || q.created_at).slice(0, 10), kind: 'inquiry', title: String(q.question), sub: [INQUIRY_MODE_W[String(q.mode)]?.[L], q.asked_to, q.answer ? `${T('Answer', 'उत्तर', 'जवाब')[L]}: ${String(q.answer)}` : null].filter(Boolean).join(' · '), tone: 'bg-teal-500' });
  for (const r of data.rti) t.push({ date: String(r.application_date || '').slice(0, 10), kind: 'rti', title: String(r.subject), sub: `${r.ref_no} · ${word(RTI_W, r.status, L)}`, tone: 'bg-amber-500', to: `rti?open=${r.id}` });
  t.push({ date: String(data.project.created_at).slice(0, 10), kind: 'created', title: T('Project added', 'प्रकल्प जोडला', 'परियोजना जोड़ी')[L], tone: 'bg-slate-400' });
  return t.filter((x) => x.date).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

function kindName(k: string, L: Lang) {
  const extra: Record<string, [string, string, string]> = {
    paper_in: ['Paper received', 'आवक पत्र', 'आवक पत्र'], paper_out: ['Paper sent', 'जावक पत्र', 'जावक पत्र'], letter: ['Letter', 'पत्र', 'पत्र'],
    rti: ['RTI', 'माहिती अधिकार', 'सूचना का अधिकार'], created: ['Added', 'नोंद', 'दर्ज'], inquiry: ['Inquiry', 'चौकशी', 'पूछताछ'],
  };
  if (extra[k]) return extra[k][L === 'mr' ? 1 : L === 'hi' ? 2 : 0];
  return UPDATE_KIND[k]?.[L] ?? label(k);
}

/** Add a note, call, meeting, site visit or reply to the history. */
function AddUpdate({ project, letters, onDone }: { project: Row; letters: Row[]; onDone: () => void }) {
  const { base, mayRes } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const [kind, setKind] = useState('update');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayIso());
  const [letterId, setLetterId] = useState('');
  const [busy, setBusy] = useState(false);
  const sent = mayRes('letters', 'write') ? letters.filter((l) => l.status === 'sent') : [];
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  const hints: Record<string, string> = {
    update: tr('What happened? e.g. File is with the Deputy Engineer for checking', 'काय झाले? उदा. फाईल तपासणीसाठी उपअभियंत्यांकडे आहे', 'क्या हुआ? जैसे फ़ाइल जाँच के लिए उप अभियंता के पास है'),
    call: tr('Whom did you call and what did they say?', 'कोणाला फोन केला आणि ते काय म्हणाले?', 'किसे फोन किया और उन्होंने क्या कहा?'),
    meeting: tr('Who attended, what was decided?', 'कोण उपस्थित होते, काय ठरले?', 'कौन आए, क्या तय हुआ?'),
    site_visit: tr('What did you see on site? Add photos under Photos & files.', 'जागेवर काय दिसले? फोटो "फोटो व फाईल" मध्ये जोडा.', 'साइट पर क्या दिखा? फोटो "फोटो व फ़ाइलें" में जोड़ें.'),
    reply_received: tr('What did the department reply?', 'विभागाने काय उत्तर दिले?', 'विभाग ने क्या जवाब दिया?'),
  };
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const l = sent.find((x) => x.id === letterId);
    const text = note.trim() || (l ? replyNote(l, L) : '');
    if (!text) return;
    setBusy(true);
    // The letter first: if it is refused nothing is saved. A note refused after the letter was marked says so.
    try { if (l) await api.patch(`${base}/r/letters/${l.id}`, { status: 'replied', followup_date: null }); }
    catch (err) { toast((err as Error).message, 'error'); setBusy(false); return; }
    try {
      await api.post(`${base}/r/project_updates`, { project_id: project.id, kind, note: text, update_date: date });
      setNote(''); setLetterId('');
      toast(tr('Added to history', 'इतिहासात जोडले', 'इतिहास में जोड़ा'));
      onDone();
    } catch (err) {
      toast(l ? `${tr('The letter is marked replied, but the note was not added.', 'पत्राला उत्तर मिळाल्याची नोंद झाली, पण इतिहासात टीप जोडली नाही.', 'पत्र का जवाब मिलना दर्ज हुआ, पर इतिहास में टिप्पणी नहीं जुड़ी.')} ${(err as Error).message}` : (err as Error).message, 'error');
      if (l) { setLetterId(''); onDone(); }
    } finally { setBusy(false); }
  }
  return (
    <form onSubmit={save} className="space-y-2 rounded-xl bg-slate-50 p-3">
      <div className="no-scrollbar overflow-x-auto">
        <Segmented size="sm" value={kind} onChange={setKind} items={['update', 'call', 'meeting', 'site_visit', 'reply_received'].map((k) => ({ k, l: UPDATE_KIND[k][L] }))} />
      </div>
      <textarea className="input min-h-16 bg-white" placeholder={hints[kind]} value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="flex flex-wrap items-center gap-2">
        <input type="date" className="input w-auto bg-white py-1.5" value={date} onChange={(e) => setDate(e.target.value)} />
        {kind === 'reply_received' && sent.length > 0 && (
          <select className="input w-auto bg-white py-1.5" value={letterId} onChange={(e) => setLetterId(e.target.value)}>
            <option value="">{tr('Reply to which letter? (optional)', 'कोणत्या पत्राचे उत्तर? (ऐच्छिक)', 'किस पत्र का जवाब? (वैकल्पिक)')}</option>
            {sent.map((l) => <option key={l.id} value={l.id}>{String(l.subject).slice(0, 60)}{l.ref_no ? ` (${tr('No.', 'क्र.', 'क्र.')} ${l.ref_no})` : ''}</option>)}
          </select>
        )}
        <button className="btn-primary btn-sm ml-auto" disabled={busy || (!note.trim() && !letterId)}>{tr('Add to history', 'इतिहासात जोडा', 'इतिहास में जोड़ें')}</button>
      </div>
    </form>
  );
}

/** Move the project to a stage, with the details that stage brings and a reminder for the next step. */
function StageModal({ project, initial, note: note0, canWrite, onClose, onDone }: { project: Row; initial: string; note?: string; canWrite?: boolean; onClose: () => void; onDone: (stage: string, writeEscalationTo?: string) => void }) {
  const { base } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const funds = useFunds();
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  const kind = project.kind === 'subject' ? 'subject' : 'work';
  // Steps, then "If stuck". An old saved stage is offered only while it is the current one (With department as Raised).
  const picker = stagePicker(kind, project.status);
  const [stage, setStage] = useState(stageAs(initial) === stageAs(project.status) ? String(project.status) : initial);
  const [date, setDate] = useState(todayIso());
  const [note, setNote] = useState(note0 ?? '');
  const [x, setX] = useState<Record<string, string>>({});
  const [escTo, setEscTo] = useState(String(project.escalated_to ?? ''));
  const [savedEsc, setSavedEsc] = useState<string | null>(null);
  const escalating = stage === 'to_escalate' || stage === 'escalated';
  const [remind, setRemind] = useState(15);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const closed = CLOSED.includes(stage);
  const v = (k: string) => x[k] ?? String(project[k] ?? '');
  const field = (k: string, l: string, type = 'text'): ReactNode => (
    <div key={k}>
      <label className="label">{l}</label>
      <input className="input" type={type} value={v(k)} onChange={(e) => setX((o) => ({ ...o, [k]: e.target.value }))} inputMode={type === 'number' ? 'decimal' : undefined} />
    </div>
  );
  const extra: Record<string, ReactNode[]> = {
    estimate: [field('estimated_cost', tr('Estimate amount (₹)', 'अंदाजपत्रकीय रक्कम (₹)', 'प्राक्कलन राशि (₹)'), 'number')],
    technical_sanction: [field('estimated_cost', tr('Technically sanctioned amount (₹)', 'तांत्रिक मान्यता रक्कम (₹)', 'तकनीकी स्वीकृत राशि (₹)'), 'number')],
    admin_approval: [field('sanction_no', tr('Approval / sanction no.', 'मान्यता / मंजुरी क्रमांक', 'स्वीकृति क्रमांक')), field('sanction_date', tr('Sanction date', 'मंजुरी दिनांक', 'स्वीकृति दिनांक'), 'date'), field('sanctioned_amount', tr('Sanctioned amount (₹)', 'मंजूर रक्कम (₹)', 'स्वीकृत राशि (₹)'), 'number'),
      funds.length ? (
        <div key="fund"><label className="label">{tr('Fund', 'निधी', 'निधि')}</label>
          <select className="input" value={v('fund_id')} onChange={(e) => setX((o) => ({ ...o, fund_id: e.target.value }))}>
            <option value="">-</option>{funds.map((f) => <option key={f.id} value={f.id}>{fundName(f)}</option>)}
          </select></div>
      ) : field('fund_source', tr('Fund / scheme', 'निधी / योजना', 'निधि / योजना'))],
    work_order: [field('work_order_no', tr('Work order no.', 'कार्यारंभ आदेश क्रमांक', 'कार्यादेश क्रमांक')), field('work_order_date', tr('Work order date', 'कार्यारंभ आदेश दिनांक', 'कार्यादेश दिनांक'), 'date'), field('contractor', tr('Contractor / agency', 'ठेकेदार / संस्था', 'ठेकेदार / एजेंसी'))],
    in_progress: [field('start_date', tr('Work started on', 'काम सुरू झाले', 'कार्य शुरू हुआ'), 'date'), field('end_date', tr('Target completion', 'पूर्ण होण्याची लक्ष्य तारीख', 'पूरा होने की लक्ष्य तिथि'), 'date'), field('progress', tr('Progress %', 'प्रगती %', 'प्रगति %'), 'number')],
    completed: [field('spent_amount', tr('Total spent (₹)', 'एकूण खर्च (₹)', 'कुल खर्च (₹)'), 'number')],
    raised: [field('department', tr('Department', 'विभाग', 'विभाग')), field('officer_name', tr('Officer handling it', 'हाताळणारे अधिकारी', 'देखने वाले अधिकारी'))],
  };
  extra.with_department = extra.raised;
  const placeholder: Record<string, string> = {
    stalled: tr('Why is it stuck? e.g. Land dispute, funds not released', 'का अडले? उदा. जमिनीचा वाद, निधी मिळाला नाही', 'क्यों रुका? जैसे ज़मीन विवाद, निधि जारी नहीं हुई'),
    cancelled: tr('Why was it dropped?', 'का रद्द झाले?', 'क्यों रद्द हुआ?'),
    no_reply: tr('e.g. Letter given on 2 December, no reply yet', 'उदा. 2 डिसेंबरला पत्र दिले, अजून उत्तर नाही', 'जैसे 2 दिसंबर को पत्र दिया, अभी तक जवाब नहीं'),
    to_escalate: tr('To whom should it go? e.g. Collector', 'कोणाकडे पाठवायचे? उदा. जिल्हाधिकारी', 'किसके पास भेजना है? जैसे कलेक्टर'),
    escalated: tr('Sent to whom? e.g. Collector, Nashik', 'कोणाकडे पाठवले? उदा. जिल्हाधिकारी, नाशिक', 'किसको भेजा? जैसे कलेक्टर, नासिक'),
    reply_received: tr('What did the department reply?', 'विभागाने काय उत्तर दिले?', 'विभाग ने क्या जवाब दिया?'),
    completed: tr('e.g. Work completed and checked on site', 'उदा. काम पूर्ण झाले व जागेवर तपासले', 'जैसे कार्य पूरा हुआ और साइट पर जाँचा गया'),
  };
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const patch: Record<string, unknown> = {};
      for (const [k, val] of Object.entries(x)) patch[k] = val === '' ? null : ['estimated_cost', 'sanctioned_amount', 'spent_amount', 'progress'].includes(k) ? Number(val) : val;
      if (patch.fund_id) patch.fund_source = funds.find((f) => f.id === patch.fund_id)?.name ?? null;
      if (stage === 'in_progress' && !v('start_date')) patch.start_date = date;
      const follow = !closed && remind ? addDays(todayIso(), remind) : null;
      patch.next_followup = follow;
      // The stage first: it needs the network, and without it nothing of this form may be half saved.
      await moveStage(base, project.id, stage, note.trim() || stageLabel(stage, L, kind), date, escalating ? { escalated_to: escTo.trim() || null } : undefined);
      await api.edit(`${base}/r/works/${project.id}`, project, patch);
      if (escalating && canWrite) setSavedEsc(escTo.trim());
      else onDone(stage);
    } catch (err) { setError(stageError(err, L)); } finally { setBusy(false); }
  }
  if (savedEsc !== null) {
    // After saving "Need to escalate" or "Escalated": offer the escalation letter (not a checkbox before saving).
    return (
      <Modal title={tr('Change stage', 'टप्पा बदला', 'चरण बदलें')} onClose={() => onDone(stage)}
        footer={<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => onDone(stage)}>{ESC_W.later[L]}</button><button type="button" className="btn-primary" onClick={() => onDone(stage, savedEsc)}><FileText size={15} /> {ESC_W.write[L]}</button></div>}>
        <p className="flex items-center gap-2 text-sm text-slate-700"><CheckCircle2 size={18} className="text-emerald-600" /> {ESC_W.saved[L]} {escalationText({ ...project, status: stage, escalated_to: savedEsc, escalated_on: stage === 'escalated' ? date : null }, L, (d) => dateIn(d, L))}</p>
      </Modal>
    );
  }
  return (
    <Modal title={tr('Change stage', 'टप्पा बदला', 'चरण बदलें')} onClose={onClose}
      footer={<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>{tr('Cancel', 'रद्द करा', 'रद्द करें')}</button><button className="btn-primary" form="stage-form" disabled={busy}>{busy ? tr('Saving…', 'जतन होत आहे…', 'सहेज रहे हैं…') : tr('Save stage', 'टप्पा जतन करा', 'चरण सहेजें')}</button></div>}>
      <form id="stage-form" onSubmit={save} className="space-y-3">
        <ErrorNote error={error} />
        {([['steps', picker.steps], ['stuck', picker.stuck]] as const).map(([g, list]) => (
          <div key={g}>
            <div className={`mb-1 text-[11px] font-semibold uppercase tracking-wide ${g === 'stuck' ? 'text-red-700' : 'text-slate-500'}`}>{GROUP_WORDS[g][L]}</div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {list.map((s) => (
                <button type="button" key={s} onClick={() => setStage(s)} aria-pressed={stage === s}
                  className={`min-h-10 rounded-lg border px-2 py-1.5 text-left text-xs font-medium ${stage === s ? 'border-brand-500 bg-brand-50 text-brand-800 ring-1 ring-brand-500' : s === project.status ? 'border-slate-300 bg-slate-50 text-slate-600' : 'border-slate-200 text-slate-700 hover:border-slate-300'}`}>
                  {stageLabel(s, L, kind)}{s === project.status ? ` (${tr('now', 'सध्या', 'अभी')})` : ''}
                </button>
              ))}
            </div>
          </div>
        ))}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div><label className="label">{stage === 'escalated' ? ESC_W.on[L] : tr('Date', 'दिनांक', 'दिनांक')}</label><input type="date" className="input" min="2000-01-01" max={todayIso()} value={date} onChange={(e) => setDate(e.target.value)} /></div>
          {extra[stage]}
        </div>
        {escalating && (
          <div>
            <label className="label">{stage === 'escalated' ? ESC_W.to[L] : ESC_W.plan[L]}</label>
            <input className="input" value={escTo} onChange={(e) => setEscTo(e.target.value)} maxLength={300} />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {ESCALATE_TO.map((t) => (
                <button type="button" key={t.en} onClick={() => setEscTo(t[L])} className={`min-h-9 rounded-full border px-2.5 py-1 text-xs pointer-coarse:min-h-10 ${escTo === t[L] ? 'border-brand-500 bg-brand-50 text-brand-800' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}>{t[L]}</button>
              ))}
            </div>
          </div>
        )}
        <div>
          <label className="label">{tr('Note', 'नोंद', 'टिप्पणी')}</label>
          <textarea className="input min-h-16" value={note} onChange={(e) => setNote(e.target.value)} placeholder={placeholder[stage] ?? tr('Optional. e.g. Order received from the Executive Engineer', 'ऐच्छिक. उदा. कार्यकारी अभियंत्यांकडून आदेश आला', 'वैकल्पिक. जैसे कार्यकारी अभियंता से आदेश मिला')} />
        </div>
        {!closed && (
          <label className="flex flex-wrap items-center gap-2 text-sm">
            <CheckCircle2 size={16} className="text-amber-500" /> {tr('Remind to follow up after', 'पाठपुराव्याची आठवण:', 'अनुवर्तन की याद:')}
            <select className="input w-auto py-1" value={remind} onChange={(e) => setRemind(Number(e.target.value))}>
              <option value={0}>{tr('no reminder', 'आठवण नको', 'याद नहीं')}</option>
              {[3, 7, 15, 30, 45, 60].map((d) => <option key={d} value={d}>{T(`${d} days`, `${d} दिवसांनी`, `${d} दिन बाद`)[L]}</option>)}
            </select>
          </label>
        )}
      </form>
    </Modal>
  );
}

function MoneyModal({ project, onClose, onDone }: { project: Row; onClose: () => void; onDone: () => void }) {
  const { base } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  const keys: [string, string][] = [['estimated_cost', tr('Estimated (₹)', 'अंदाजित (₹)', 'अनुमानित (₹)')], ['sanctioned_amount', tr('Sanctioned (₹)', 'मंजूर (₹)', 'स्वीकृत (₹)')], ['released_amount', tr('Released so far (₹)', 'आतापर्यंत वितरित (₹)', 'अब तक जारी (₹)')], ['spent_amount', tr('Spent so far (₹)', 'आतापर्यंत खर्च (₹)', 'अब तक खर्च (₹)')], ['progress', tr('Work done on site (%)', 'जागेवर झालेले काम (%)', 'साइट पर हुआ काम (%)')]];
  const [x, setX] = useState<Record<string, string>>(() => Object.fromEntries(keys.map(([k]) => [k, project[k] === null || project[k] === undefined ? '' : String(project[k])])));
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.edit(`${base}/r/works/${project.id}`, project, Object.fromEntries(keys.map(([k]) => [k, x[k] === '' ? null : Number(x[k])])));
      const changes = keys.filter(([k]) => String(project[k] ?? '') !== x[k]).map(([k, l]) => `${l.replace(/ \(.*\)/, '')}: ${k === 'progress' ? `${x[k]}%` : inr(x[k])}`);
      if (changes.length || note.trim()) await api.post(`${base}/r/project_updates`, { project_id: project.id, kind: 'update', note: [note.trim(), changes.join(', ')].filter(Boolean).join('\n'), update_date: todayIso() });
      toast(tr('Money updated', 'रक्कम अद्ययावत केली', 'राशि अपडेट की'));
      onDone();
    } catch (err) { toast((err as Error).message, 'error'); } finally { setBusy(false); }
  }
  return (
    <Modal title={tr('Update money and progress', 'रक्कम व प्रगती बदला', 'राशि व प्रगति बदलें')} onClose={onClose}
      footer={<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>{tr('Cancel', 'रद्द करा', 'रद्द करें')}</button><button className="btn-primary" form="money-form" disabled={busy}>{tr('Save', 'जतन करा', 'सहेजें')}</button></div>}>
      <form id="money-form" onSubmit={save} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {keys.map(([k, l]) => (
          <div key={k}><label className="label">{l}</label><input className="input" type="number" min={0} step="any" inputMode="decimal" value={x[k]} onChange={(e) => setX((o) => ({ ...o, [k]: e.target.value }))} /></div>
        ))}
        <div className="sm:col-span-2"><label className="label">{tr('Note (optional)', 'नोंद (ऐच्छिक)', 'टिप्पणी (वैकल्पिक)')}</label><input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder={tr('e.g. Second instalment released', 'उदा. दुसरा हप्ता मिळाला', 'जैसे दूसरी किस्त जारी हुई')} /></div>
        <p className="text-xs text-slate-500 sm:col-span-2">{tr('This is a record for your office only. No money is moved.', 'ही फक्त तुमच्या कार्यालयाची नोंद आहे. कोणतेही पैसे हलवले जात नाहीत.', 'यह केवल आपके कार्यालय का रिकॉर्ड है. कोई पैसा नहीं भेजा जाता.')}</p>
      </form>
    </Modal>
  );
}
