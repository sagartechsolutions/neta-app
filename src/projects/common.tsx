import { useEffect, useState } from 'react';
import { api, type Row } from '../lib/api';
import { useOffice } from '../lib/session';
import type { Lang } from '../lib/format';
import { noReplyText, stageLabel, stageTone } from './stages';

export const uiLang = (l: string): Lang => (l === 'mr' || l === 'hi' ? l : 'en');

export function StageChip({ stage, lang, kind }: { stage: unknown; lang: Lang; kind?: unknown }) {
  if (!stage) return null;
  return <span className={`chip ${stageTone(stage)}`}>{stageLabel(stage, lang, kind)}</span>;
}

/** The "No reply · 32 days" hint on a follow-up subject still at Raised (see noReplyDays). */
export function NoReplyChip({ days, lang }: { days: number | null; lang: Lang }) {
  return days === null ? null : <span className="chip bg-orange-50 text-orange-800 ring-1 ring-orange-200">{noReplyText(days, lang)}</span>;
}

let fundCache: { base: string; p: Promise<Row[]> } | null = null;
/** Fund heads (MLA fund, DPDC…) of this office. Empty for people who may not read funds (they are not even asked for). */
export function useFunds(reload?: unknown) {
  const { base, mayRes } = useOffice();
  const may = mayRes('funds', 'read');
  const [items, setItems] = useState<Row[]>([]);
  useEffect(() => {
    if (!may) return;
    if (fundCache?.base !== base || reload) fundCache = { base, p: api.get<{ items: Row[] }>(`${base}/r/funds?limit=500`).then((r) => r.items).catch(() => []) };
    fundCache.p.then(setItems);
  }, [base, reload, may]);
  return may ? items : NONE;
}
const NONE: Row[] = [];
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
