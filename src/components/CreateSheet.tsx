// The "+" sheet: everything a person can add, one tap away. A sheet from the bottom on phones, a small panel under the
// "New" button on a desktop. On top: speak to add, ask the assistant, and the person's own shortcuts.
import { createPortal } from 'react-dom';
import { Mic, Plus, Sparkles, X } from 'lucide-react';
import { useOffice, useSession } from '../lib/session';
import { CREATE_GROUPS, countUse, useRunShortcut, useShortcuts, visibleCreate, type Runnable, type Shortcut } from '../lib/shortcuts';
import { backStepOnTop, useBackClose, useEscape } from '../lib/layers';
import { T, type Lang } from '../../shared/library/types';
import { openVoiceAdd } from './Voice';

/** A shortcut as a tile: coloured icon and a short name. Add actions carry a small "+". */
export function ShortcutTile({ s, lang, onClick, className = '' }: { s: Shortcut; lang: Lang; onClick: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick} className={`group flex min-w-0 flex-col items-center gap-1.5 rounded-2xl px-1 pb-2 pt-2.5 text-center transition active:scale-[0.97] ${className}`}>
      <span className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm transition group-hover:scale-105 ${s.tone}`}>
        <s.icon size={19} />
        {s.kind === 'create' && <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm ring-1 ring-slate-900/10"><Plus size={11} /></span>}
      </span>
      <span className="line-clamp-2 flex min-h-[1.75rem] w-full items-start justify-center break-words text-[11.5px] font-medium leading-[1.2]">{s.label[lang]}</span>
    </button>
  );
}

export function CreateSheet({ onClose }: { onClose: () => void }) {
  const { office, who, mayRes } = useOffice();
  const voice = mayRes('tasks', 'write') || mayRes('events', 'write'); // speak to add saves a task or an event
  const { lang } = useSession();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const { items } = useShortcuts(office.id, who, office.level);
  const run = useRunShortcut();
  useBackClose(onClose);
  useEscape(onClose);

  // The sheet added one step to the history (so Back closes it); the screen we go to takes that step's place.
  const choose = (s: Runnable) => { run(s, { replace: backStepOnTop() }); onClose(); };
  const actions = visibleCreate(who);
  const title = T('Add new', 'नवीन जोडा', 'नया जोड़ें')[L];
  const head = 'mb-1.5 mt-3 px-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500';

  return createPortal(
    <div className="no-print anim-fade fixed inset-0 z-modal flex items-end bg-slate-900/45 backdrop-blur-[1px] lg:items-start lg:justify-end lg:bg-slate-900/10 lg:backdrop-blur-none" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} data-sheet="create"
        className="anim-sheet flex max-h-[calc(100dvh-var(--safe-t)-3rem)] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:mx-auto sm:max-w-lg lg:mr-4 lg:mt-[3.75rem] lg:max-h-[calc(100dvh-5rem)] lg:w-[27rem] lg:rounded-2xl lg:ring-1 lg:ring-slate-900/10"
        onMouseDown={(e) => e.stopPropagation()}>
        <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-slate-200 lg:hidden" />
        <div className="flex shrink-0 items-center justify-between gap-2 pl-5 pr-2 pt-1 lg:pt-2">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <button type="button" className="btn-ghost h-10 w-10 shrink-0 p-0" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1.25rem,var(--safe-b))] pt-1">
          <div className="grid grid-cols-2 gap-2">
            {voice && <button type="button" onClick={() => { countUse(office.id, 'a:voice'); onClose(); openVoiceAdd('any'); }}
              className="btn-primary min-h-14 justify-start gap-2.5 rounded-2xl px-3 text-left leading-tight">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20"><Mic size={18} /></span>
              <span className="min-w-0 break-words">{T('Speak to add', 'बोलून जोडा', 'बोलकर जोड़ें')[L]}</span>
            </button>}
            <button type="button" onClick={() => choose({ id: 'a:ai', kind: 'ai', ai: '' })}
              className={`btn-ai min-h-14 justify-start gap-2.5 rounded-2xl px-3 text-left leading-tight ${voice ? '' : 'col-span-2'}`}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20"><Sparkles size={18} /></span>
              <span className="min-w-0 break-words">{T('Ask AI', 'AI ला विचारा', 'AI से पूछें')[L]}</span>
            </button>
          </div>

          {items.length > 0 && (
            <>
              <div className={head}>{T('Your shortcuts', 'तुमचे शॉर्टकट', 'आपके शॉर्टकट')[L]}</div>
              <div className="grid grid-cols-4 gap-1.5">
                {items.map((s) => <ShortcutTile key={s.id} s={s} lang={L} onClick={() => choose(s)} className="bg-slate-50 text-slate-700 ring-1 ring-slate-900/5 hover:bg-slate-100" />)}
              </div>
            </>
          )}

          {CREATE_GROUPS.map((g) => {
            const list = actions.filter((a) => a.group === g.id);
            if (!list.length) return null;
            return (
              <div key={g.id}>
                <div className={head}>{g.label[L]}</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {list.map((a) => (
                    <button type="button" key={a.id} data-create={a.id} onClick={() => choose({ id: `c:${a.id}`, kind: 'create', to: a.to, fresh: a.fresh })}
                      className="flex min-h-12 min-w-0 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-left text-[13px] font-medium leading-tight text-slate-800 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]">
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white ${a.tone}`}><a.icon size={17} /></span>
                      <span className="min-w-0 break-words">{a.label[L]}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>,
    document.body,
  );
}
