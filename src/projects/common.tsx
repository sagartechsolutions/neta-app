import { useEffect, useState } from 'react';
import { api, fmtDate, fmtDateTime, type Row } from '../lib/api';
import { useOffice } from '../lib/session';
import { formatDate, type Lang } from '../lib/format';
import { STAGE, stageLabel } from './stages';

export const uiLang = (l: string): Lang => (l === 'mr' || l === 'hi' ? l : 'en');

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

export function StageChip({ stage, lang }: { stage: unknown; lang: Lang }) {
  if (!stage) return null;
  return <span className={`chip ${STAGE[String(stage)]?.tone ?? 'bg-slate-100 text-slate-700'}`}>{stageLabel(stage, lang)}</span>;
}

let fundCache: { base: string; p: Promise<Row[]> } | null = null;
/** Fund heads (MLA fund, DPDC…) of this office. Empty for roles that cannot see funds. */
export function useFunds(reload?: unknown) {
  const { base } = useOffice();
  const [items, setItems] = useState<Row[]>([]);
  useEffect(() => {
    if (fundCache?.base !== base || reload) fundCache = { base, p: api.get<{ items: Row[] }>(`${base}/r/funds?limit=500`).then((r) => r.items).catch(() => []) };
    fundCache.p.then(setItems);
  }, [base, reload]);
  return items;
}
export const clearFundCache = () => { fundCache = null; };

export const fundName = (f: Row | undefined) => (f ? `${String(f.name)}${f.financial_year ? ` (${String(f.financial_year)})` : ''}` : '');

/** Open the letter studio with values filled in. */
export function prefillLetter(values: Record<string, unknown>, doc?: Record<string, unknown>) {
  const v: Record<string, string> = {};
  for (const [k, x] of Object.entries(values)) if (x !== null && x !== undefined && x !== '') v[k] = String(x);
  sessionStorage.setItem('neta_prefill', JSON.stringify({ values: v, doc: doc ?? {} }));
}

export const mailto = (to: unknown, subject: string, body: string) =>
  `mailto:${encodeURIComponent(String(to ?? ''))}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
