// Dates in the person's language (English, Marathi, Hindi) with Western digits, for projects, letters and reminders.
import { fmtDate, fmtDateTime } from '../lib/api';
import { formatDate, type Lang } from '../lib/format';

const pad = (n: number) => String(n).padStart(2, '0');
/** A date in the person's language with Western digits: "8 Dec 2026", "8 डिसेंबर 2026". A saved time counts on this phone's own day. */
export function dateIn(v: unknown, L: Lang): string {
  const s = String(v ?? '');
  if (!s) return '';
  if (L === 'en') return fmtDate(v);
  if (s.length <= 10) return formatDate(s, L, 'long');
  const d = new Date(/[TZ]/.test(s) ? s : s.replace(' ', 'T') + 'Z');
  if (isNaN(d.getTime())) return s;
  return formatDate(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, L, 'long');
}
// Marathi and Hindi name the part of the day (सकाळी, संध्याकाळी) instead of AM / PM, as the dashboard does.
const DAY_PART: Record<'mr' | 'hi', [string, string, string, string]> = { mr: ['सकाळी', 'दुपारी', 'संध्याकाळी', 'रात्री'], hi: ['सुबह', 'दोपहर', 'शाम', 'रात'] };
/** Date and time in the person's language, e.g. "8 डिसेंबर 2026, सकाळी 10:05". */
export function dateTimeIn(v: unknown, L: Lang): string {
  if (!v) return '';
  if (L === 'en') return fmtDateTime(v);
  const d = new Date(String(v));
  if (isNaN(d.getTime())) return String(v);
  const h = d.getHours(), part = DAY_PART[L][h >= 4 && h < 12 ? 0 : h >= 12 && h < 17 ? 1 : h >= 17 && h < 20 ? 2 : 3];
  return `${dateIn(d.toISOString(), L)}, ${part} ${h % 12 || 12}:${pad(d.getMinutes())}`;
}
