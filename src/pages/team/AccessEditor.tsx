// What a team member can see: seven parts of the app, each None / View / Add & edit (shared/access.ts). A part left unset
// follows the role's usual rules; a part the editor taps is kept for this person. Someone who is not the leader cannot give
// more than they have themselves (those buttons are greyed; the server checks it too).
import { ACCESS_PARTS, ACCESS_LEVELS, roleLevel, type Access, type AccessLevel, type AccessPart, type Role } from '../../../shared/access';
import { levelIn } from './rules';
import type { Lang } from '../../../shared/library/types';
import { LEVEL_W, PART_W, W } from './words';

export function AccessEditor({ role, value, onChange, usual, cap, govt, L }: {
  role: Role; value: Access | null; onChange: (a: Access | null) => void;
  /** "Back to the usual": the start access for this role and staff type. */
  usual: Access | null;
  cap: Record<AccessPart, AccessLevel> | null; govt: boolean; L: Lang;
}) {
  const set = (p: AccessPart, v: AccessLevel) => onChange({ ...(value ?? {}), [p]: v });
  const allNone = ACCESS_PARTS.every((p) => levelIn(role, value, p) === 0);
  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
      {govt && <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">{W.govtNote[L]}</p>}
      {ACCESS_PARTS.map((p) => {
        const now = levelIn(role, value, p);
        const usualHere = roleLevel(role, p);
        return (
          <div key={p} role="group" aria-label={PART_W[p].name[L]}>
            <div className="text-sm font-semibold text-slate-800">{PART_W[p].name[L]}</div>
            <div className="mb-1.5 text-xs leading-snug text-slate-500">{PART_W[p].inside[L]}</div>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-0.5">
              {ACCESS_LEVELS.map((v) => {
                const over = !!cap && v > cap[p];
                return (
                  <button key={v} type="button" disabled={over} aria-pressed={now === v} onClick={() => set(p, v)}
                    className={`min-h-10 rounded-md px-1 text-[13px] font-medium leading-tight transition ${now === v ? 'bg-white text-slate-900 shadow-sm ring-1 ring-brand-200' : over ? 'cursor-not-allowed text-slate-300' : 'text-slate-600 hover:text-slate-900'}`}>
                    {LEVEL_W[v].name[L]}
                    {v === usualHere && <span className="block text-[10.5px] font-normal text-slate-400">{W.usual[L]}</span>}
                  </button>
                );
              })}
            </div>
            <div className="mt-1 text-xs text-slate-600">{LEVEL_W[now].about[L]}</div>
          </div>
        );
      })}
      {allNone && <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">{W.allNone[L]}</p>}
      {cap && <p className="text-xs text-slate-500">{W.aboveOwn[L]}</p>}
      <button type="button" className="btn-ghost btn-sm min-h-10" onClick={() => onChange(usual)}>{W.backToUsual[L]}</button>
    </div>
  );
}
