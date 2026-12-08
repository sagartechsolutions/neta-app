// The text size picker: four buttons with the letter drawn at four sizes, and the name of the size in use.
// In the account menu (variant "menu") and on the log-in page (variant "auth"). See src/lib/textSize.ts.
import { ALargeSmall } from 'lucide-react';
import { TEXT_SIZES, TEXT_SIZE_WORD, setTextSize, useTextSize } from '../lib/textSize';
import type { Lang } from '../../shared/library/types';

export function TextSizePicker({ lang, variant = 'menu' }: { lang: string; variant?: 'menu' | 'auth' }) {
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const now = useTextSize();
  const name = TEXT_SIZES.find((s) => s.id === now)?.label[L] ?? '';
  const letter = L === 'en' ? 'A' : 'अ';
  return (
    <div role="group" aria-label={TEXT_SIZE_WORD[L]}>
      <div className={`mb-1.5 flex flex-wrap items-center gap-x-1.5 font-medium ${variant === 'auth' ? 'text-sm text-slate-600' : 'text-xs text-slate-500'}`}>
        <ALargeSmall size={15} className="shrink-0" aria-hidden="true" />
        <span>{TEXT_SIZE_WORD[L]}:</span>
        <span className="font-semibold text-slate-800" aria-live="polite">{name}</span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {TEXT_SIZES.map((s) => {
          const on = s.id === now;
          return (
            <button key={s.id} type="button" onClick={() => setTextSize(s.id)} aria-pressed={on} aria-label={s.label[L]} title={s.label[L]}
              className={`flex min-h-11 items-center justify-center rounded-lg font-semibold leading-none transition ${on ? 'bg-brand-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
              {/* Drawn at a fixed size (not the chosen one), so the four buttons always show the difference. */}
              <span aria-hidden="true" style={{ fontSize: s.sample }}>{letter}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
