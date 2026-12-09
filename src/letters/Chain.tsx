// Letter chains (Round 5, work part): a first letter and the reminders and escalation that follow it up.
// `follow_of` is the letter just before; `chain_id` the first letter of the chain (set by the server). Helpers: followUp.ts.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, CornerDownRight, Forward } from 'lucide-react';
import { api } from '../lib/api';
import type { Lang } from '../lib/format';
import { Menu, MenuItem } from '../components/ui';
import { dateIn } from '../projects/dates';
import { LETTER_W, word } from '../lib/words';
import { FOLLOW_STEPS, tplById } from './templates';
import { stepOf } from './model';
import { CHAIN_W, STEP_W, sentNoReply, waitingDays, type ChainLetter } from './followUp';

export function StepChip({ templateId, L, always }: { templateId?: string | null; L: Lang; always?: boolean }) {
  const s = stepOf(templateId);
  if (!s && !always) return null;
  return <span className={`chip ${s === 4 ? 'bg-red-100 text-red-800' : s ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'}`}>{STEP_W[s][L]}</span>;
}

/** The "Follow-up letter" button: the suggested next format first, the other three below. */
export function FollowMenu({ base, followId, lang, next, L, small, label }: { base: string; followId: string; lang?: string | null; next: string; L: Lang; small?: boolean; label?: string }) {
  const nav = useNavigate();
  const open = (tpl: string) => nav(`${base}/letters/new?tpl=${tpl}&follow=${encodeURIComponent(followId)}${lang ? `&lang=${lang}` : ''}`);
  const title = (id: string) => tplById(id)?.title[L] ?? id;
  return (
    <Menu button={(o) => <button className={`btn-soft btn-sm ${small ? 'px-2' : ''}`} onClick={o}><Forward size={15} /> {label ?? CHAIN_W.follow[L]}</button>}>
      {(close) => (
        <>
          <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{CHAIN_W.suggested[L]}</div>
          <MenuItem icon={<Forward size={16} />} onClick={() => { close(); open(next); }}><b>{title(next)}</b></MenuItem>
          <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{CHAIN_W.others[L]}</div>
          {FOLLOW_STEPS.filter((s) => s !== next).map((s) => <MenuItem key={s} onClick={() => { close(); open(s); }}>{title(s)}</MenuItem>)}
        </>
      )}
    </Menu>
  );
}

/** One line of a chain: step, number, date, status. */
export function ChainLine({ l, L, current, onOpen, indent }: { l: ChainLetter; L: Lang; current?: boolean; onOpen?: () => void; indent?: boolean }) {
  const wait = waitingDays(l);
  const status = wait !== null ? sentNoReply(wait, L) : word(LETTER_W, String(l.status ?? 'draft'), L);
  return (
    <button type="button" onClick={onOpen} disabled={!onOpen}
      className={`flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-sm ${current ? 'bg-brand-50 ring-1 ring-brand-200' : onOpen ? 'hover:bg-slate-50' : ''}`}>
      {indent && <CornerDownRight size={14} className="mt-0.5 shrink-0 text-slate-400" />}
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <StepChip templateId={l.template_id} L={L} always />
          <span className="font-medium text-slate-800">{l.ref_no || CHAIN_W.noNo[L]}</span>
          {l.letter_date && <span className="text-xs text-slate-500">· {dateIn(l.letter_date, L)}</span>}
          {current && <span className="text-xs font-medium text-brand-700">· {CHAIN_W.thisLetter[L]}</span>}
        </span>
        <span className={`block text-xs ${wait !== null ? 'font-medium text-amber-700' : l.status === 'cancelled' ? 'text-red-600 line-through' : 'text-slate-500'}`}>{status}</span>
      </span>
    </button>
  );
}

/** Folded card "Letters on this matter (n)" in the Composer: the whole chain, oldest first, the current letter marked. */
export function LetterChain({ base, id, followOf, L }: { base: string; id: string | null; followOf?: string | null; L: Lang }) {
  const nav = useNavigate();
  const of = id ?? followOf ?? null;
  const [got, setGot] = useState<{ of: string; items: ChainLetter[] } | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let live = true;
    if (!of) return;
    api.get<{ items: ChainLetter[] }>(`${base}/letters/${of}/chain`).then((r) => live && setGot({ of, items: r.items })).catch(() => live && setGot({ of, items: [] }));
    return () => { live = false; };
  }, [base, of]);
  const items = got && got.of === of ? got.items : [];
  const n = items.length + (id ? 0 : 1);
  if (!of || n < 2) return null;
  return (
    <div className="no-print border-b border-slate-200 bg-slate-50 px-3 py-2 sm:px-5">
      <button type="button" className="flex w-full items-center gap-1.5 text-left text-sm font-semibold text-slate-700 pointer-coarse:min-h-10" onClick={() => setOpen(!open)} aria-expanded={open}>
        {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />} {CHAIN_W.onMatter(n)[L]}
      </button>
      {open && (
        <div className="mt-1 space-y-0.5">
          {items.map((l, i) => <ChainLine key={l.id} l={l} L={L} indent={i > 0} current={l.id === id} onOpen={l.id === id ? undefined : () => nav(`${base}/letters/${l.id}`)} />)}
          {!id && <div className="flex items-center gap-2 rounded-md bg-brand-50 px-2 py-1.5 text-sm font-medium text-brand-700 ring-1 ring-brand-200"><CornerDownRight size={14} /> {CHAIN_W.newLetter[L]}</div>}
        </div>
      )}
    </div>
  );
}

