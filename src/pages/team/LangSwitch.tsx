// Three small language buttons for the pages seen before log-in (log-in page, joining from a link). Saved on this phone;
// sent to the account after log-in (lib/session.tsx).
import { Languages } from 'lucide-react';
import { useSession } from '../../lib/session';

const LANGS = [['mr', 'मराठी'], ['hi', 'हिंदी'], ['en', 'English']] as const;

export function LangSwitch({ className = '' }: { className?: string }) {
  const { lang, setLang } = useSession();
  return (
    <div className={`flex items-center gap-1 ${className}`} role="group" aria-label="Language / भाषा">
      <Languages size={15} className="shrink-0 text-slate-500" aria-hidden="true" />
      {LANGS.map(([k, l]) => (
        <button key={k} type="button" lang={k} aria-pressed={lang === k} onClick={() => setLang(k)}
          className={`min-h-10 rounded-lg px-2.5 text-sm font-medium transition ${lang === k ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}>{l}</button>
      ))}
    </div>
  );
}
