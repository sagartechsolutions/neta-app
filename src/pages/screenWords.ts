// Words shared by the older office screens (pending list, departments, RTI, records, module pages), in English, Marathi and Hindi.
// Dates and times use Western digits, the same way the record screens show them:
// "5 Dec 2026" in English, "5 डिसेंबर 2026" in Marathi, "5 दिसंबर 2026" in Hindi.
import { fmtDate, fmtDateTime, label } from '../lib/api';
import { formatDate } from '../lib/format';
import { STAGE, stageLabel } from '../projects/stages';
import { T, type L3, type Lang } from '../../shared/library/types';

// Marathi and Hindi name the part of the day (सकाळी, संध्याकाळी) instead of AM / PM, as the dashboard does.
const DAY_PART: Record<'mr' | 'hi', [string, string, string, string]> = { mr: ['सकाळी', 'दुपारी', 'संध्याकाळी', 'रात्री'], hi: ['सुबह', 'दोपहर', 'शाम', 'रात'] };
const pad = (n: number) => String(n).padStart(2, '0');
const isoOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** A saved time: the database writes "YYYY-MM-DD HH:MM:SS" in UTC; forms write "YYYY-MM-DDTHH:MM" on this phone's clock. */
const parse = (s: string) => new Date(/[TZ]/.test(s) ? s : s.replace(' ', 'T') + 'Z');

/** A date in the person's language. A saved time counts on this phone's own day. */
export function dateL(v: unknown, L: Lang): string {
  const s = String(v ?? '');
  if (!s || L === 'en') return fmtDate(v);
  if (s.length <= 10) return formatDate(s, L, 'long');
  const d = parse(s);
  return isNaN(d.getTime()) ? s : formatDate(isoOf(d), L, 'long');
}

/** The time of day: "4:30 pm" in English, "संध्याकाळी 4:30" in Marathi, "शाम 4:30" in Hindi. */
export function timeL(d: Date, L: Lang): string {
  if (L === 'en') return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  const h = d.getHours();
  return `${DAY_PART[L][h >= 4 && h < 12 ? 0 : h >= 12 && h < 17 ? 1 : h >= 17 && h < 20 ? 2 : 3]} ${h % 12 || 12}:${pad(d.getMinutes())}`;
}

/** Day, month and time ("5 डिसेंबर, संध्याकाळी 4:30"). English keeps the app's short style ("5 Dec, 4:30 pm"). */
export function dateTimeL(v: unknown, L: Lang): string {
  const s = String(v ?? '');
  if (!s || L === 'en') return fmtDateTime(v);
  const d = parse(s);
  if (isNaN(d.getTime())) return s;
  return `${formatDate(isoOf(d), L, 'long').replace(/ \d{4}$/, '')}, ${timeL(d, L)}`;
}

/** "5 days", "5 दिवस", "5 दिन". */
export const daysL = (n: number, L: Lang) => T(`${n} day${n === 1 ? '' : 's'}`, `${n} दिवस`, `${n} दिन`)[L];

// What comes next on an RTI application: shared/rti.ts gives an English note; these are the same notes in three languages.
const RTI_NOTE: Record<string, L3> = {
  Closed: T('Closed', 'बंद', 'बंद'),
  'Not filed yet': T('Not filed yet', 'अजून दाखल केलेला नाही', 'अभी दायर नहीं हुआ'),
  'Reply due from the Public Information Officer': T('Reply due from the Public Information Officer', 'जन माहिती अधिकाऱ्याकडून उत्तर येणे बाकी', 'जन सूचना अधिकारी से जवाब आना बाकी'),
  'No reply in time. File the first appeal': T('No reply in time. File the first appeal', 'मुदतीत उत्तर आले नाही. प्रथम अपील दाखल करा', 'समय पर जवाब नहीं आया. पहली अपील दायर करें'),
  'Information incomplete. File the first appeal': T('Information incomplete. File the first appeal', 'माहिती अपूर्ण आहे. प्रथम अपील दाखल करा', 'जानकारी अधूरी है. पहली अपील दायर करें'),
  'First appeal possible if not satisfied': T('First appeal possible if not satisfied', 'समाधान न झाल्यास प्रथम अपील करता येईल', 'संतुष्ट न हों तो पहली अपील की जा सकती है'),
  'First appeal decision due (can extend to 45 days)': T('First appeal decision due (can extend to 45 days)', 'प्रथम अपिलाचा निर्णय येणे बाकी (45 दिवसांपर्यंत लागू शकतात)', 'पहली अपील का फ़ैसला आना बाकी (45 दिन तक लग सकते हैं)'),
  'No decision in time. File the second appeal': T('No decision in time. File the second appeal', 'मुदतीत निर्णय आला नाही. द्वितीय अपील दाखल करा', 'समय पर फ़ैसला नहीं आया. दूसरी अपील दायर करें'),
  'Second appeal to the Information Commission possible': T('Second appeal to the Information Commission possible', 'माहिती आयोगाकडे द्वितीय अपील करता येईल', 'सूचना आयोग में दूसरी अपील की जा सकती है'),
  'With the Information Commission': T('With the Information Commission', 'माहिती आयोगाकडे', 'सूचना आयोग के पास'),
};
/** The RTI "what next" note in the person's language (an unknown note stays as it is). */
export const rtiNoteL = (note: string, L: Lang) => RTI_NOTE[note]?.[L] ?? note;

// Project stages, plus the status words of works saved before projects had stages (proposed, sanctioned, tendered).
const OLD_WORK: Record<string, L3> = {
  proposed: T('Proposed', 'प्रस्तावित', 'प्रस्तावित'),
  sanctioned: T('Sanctioned', 'मंजूर', 'स्वीकृत'),
  tendered: T('Tendered', 'निविदा निघाली', 'निविदा जारी'),
};
/** A project or work status in the person's language. */
export const stageL = (s: unknown, L: Lang) => (STAGE[String(s ?? '')] ? stageLabel(s, L) : OLD_WORK[String(s ?? '')]?.[L] ?? label(s));
