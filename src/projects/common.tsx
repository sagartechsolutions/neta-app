import { useEffect, useState } from 'react';
import { api, type Role, type Row } from '../lib/api';
import { useOffice } from '../lib/session';
import type { Lang } from '../lib/format';
import { STAGE, stageLabel } from './stages';

export const uiLang = (l: string): Lang => (l === 'mr' || l === 'hi' ? l : 'en');

export function StageChip({ stage, lang }: { stage: unknown; lang: Lang }) {
  if (!stage) return null;
  return <span className={`chip ${STAGE[String(stage)]?.tone ?? 'bg-slate-100 text-slate-700'}`}>{stageLabel(stage, lang)}</span>;
}

let fundCache: { base: string; p: Promise<Row[]> } | null = null;
/** Roles that may read fund heads (the same as `RESOURCES.funds.read` in worker/resources.ts). */
const FUND_READERS: Role[] = ['leader', 'pa', 'staff', 'accountant'];
/** Fund heads (MLA fund, DPDC…) of this office. Empty for roles that cannot see funds (they are not even asked for). */
export function useFunds(reload?: unknown) {
  const { base, role } = useOffice();
  const may = FUND_READERS.includes(role);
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
