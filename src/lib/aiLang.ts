// The language the person last used with the AI assistant and voice commands. It is the starting language
// the next time, on this phone and (through the account settings in lib/prefs.ts) on their other phones.
import { useEffect, useState } from 'react';
import { getPref, setPref } from './prefs';
import type { Lang } from './format';

const KEY = 'ai_lang';
const ok = (v: unknown): v is Lang => v === 'mr' || v === 'hi' || v === 'en';

/** The last used AI and voice language, or `fallback` (the app language) when none was chosen yet. */
export function getAiLang(fallback: Lang): Lang {
  const v = getPref<unknown>(KEY, null);
  return ok(v) ? v : fallback;
}

/** A language picked state that remembers the choice for next time, and follows a choice made on another phone. */
export function useAiLang(fallback: Lang): [Lang, (l: Lang) => void] {
  const [lang, setLang] = useState<Lang>(() => getAiLang(fallback));
  useEffect(() => {
    const on = (e: Event) => { if ((e as CustomEvent<{ key?: string }>).detail?.key === KEY) setLang(getAiLang(fallback)); };
    window.addEventListener('neta:prefs', on);
    return () => window.removeEventListener('neta:prefs', on);
  }, [fallback]);
  return [lang, (l: Lang) => { setLang(l); if (getPref<unknown>(KEY, null) !== l) setPref(KEY, l); }];
}
