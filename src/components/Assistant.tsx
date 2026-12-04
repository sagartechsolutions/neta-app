import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, FileText, Languages, Loader2, Megaphone, MessageSquareReply, NotebookPen, RotateCcw, Send, Sparkles, X, HelpCircle } from 'lucide-react';
import { api } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import type { Lang } from '../lib/format';
import { toast } from './ui';
import { WaIcon, WhatsAppShare } from './WhatsApp';

type Turn = { role: 'user' | 'assistant'; content: string; task?: string };
const STARTERS: { task: string; l: string; i: typeof Sparkles; ph: string; c: string }[] = [
  { task: 'letter', l: 'Write a letter', i: FileText, c: 'bg-violet-50 text-violet-700 ring-violet-200', ph: 'e.g. Letter to the Executive Engineer, PWD, for urgent repair of the Wadgaon–Shirur road damaged in the rains.' },
  { task: 'whatsapp', l: 'WhatsApp message', i: Send, c: 'bg-emerald-50 text-emerald-700 ring-emerald-200', ph: 'e.g. Invite everyone to the water tank inauguration at Wadgaon on Sunday 10 am.' },
  { task: 'translate', l: 'Translate', i: Languages, c: 'bg-sky-50 text-sky-700 ring-sky-200', ph: 'Paste text to translate into the language selected above.' },
  { task: 'summary', l: 'Summarise', i: NotebookPen, c: 'bg-amber-50 text-amber-700 ring-amber-200', ph: 'Paste a GR, circular, news item or long letter.' },
  { task: 'speech', l: 'Speech / post', i: Megaphone, c: 'bg-pink-50 text-pink-700 ring-pink-200', ph: 'e.g. 2-minute speech for the new primary health centre opening.' },
  { task: 'reply', l: 'Reply to citizen', i: MessageSquareReply, c: 'bg-indigo-50 text-indigo-700 ring-indigo-200', ph: 'Describe the citizen’s request and what you want to say.' },
  { task: 'chat', l: 'How do I…', i: HelpCircle, c: 'bg-slate-100 text-slate-700 ring-slate-200', ph: 'e.g. How do I follow up a road work with PWD in this app?' },
];

/** The AI assistant, one tap away on every screen. Uses AI only when the user sends a message. */
/** Open the assistant from anywhere, optionally with a starter picked. */
export const openAssistant = (task?: string) => window.dispatchEvent(new CustomEvent('neta:ai', { detail: { task } }));

export function AssistantPanel({ onClose, task: task0 }: { onClose: () => void; task?: string }) {
  const { base, can } = useOffice();
  const { lang: ui } = useSession();
  const nav = useNavigate();
  const [lang, setLang] = useState<Lang>(ui === 'hi' ? 'hi' : ui === 'en' ? 'en' : 'mr');
  const [turns, setTurns] = useState<Turn[]>(() => { try { return JSON.parse(sessionStorage.getItem('neta_ai') || '[]'); } catch { return []; } });
  const [task, setTask] = useState<string | null>(task0 ?? null);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const [share, setShare] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { sessionStorage.setItem('neta_ai', JSON.stringify(turns.slice(-20))); end.current?.scrollIntoView({ behavior: 'smooth' }); }, [turns, busy]);
  useEffect(() => { box.current?.focus(); }, [task]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);
  const starter = STARTERS.find((s) => s.task === task);

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    const t = turns.length ? 'chat' : task ?? 'chat';
    const history = turns.map(({ role, content }) => ({ role, content }));
    setTurns((x) => [...x, { role: 'user', content: text }]);
    setInput('');
    setBusy(true);
    try {
      const r = await api.post<{ text: string; left: number }>(`${base}/ai`, { task: t, lang, input: text, history });
      setTurns((x) => [...x, { role: 'assistant', content: r.text, task: turns.length ? undefined : task ?? undefined }]);
      setLeft(r.left);
    } catch (err) {
      setTurns((x) => [...x, { role: 'assistant', content: '⚠ ' + (err as Error).message }]);
    } finally { setBusy(false); }
  }
  async function saveLetter(text: string) {
    const subject = (text.match(/(?:Subject|विषय)\s*[:：-]\s*(.+)/)?.[1] ?? 'Letter from the assistant').slice(0, 200);
    const r = await api.post<{ id: string }>(`${base}/r/letters`, { subject, body: text, lang, status: 'draft' });
    toast('Saved as a draft letter');
    onClose();
    nav(`${base}/letters/${r.id}`);
  }

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-[1px]" onMouseDown={onClose}>
      <aside className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl sm:rounded-l-2xl" onMouseDown={(e) => e.stopPropagation()}>
        <div className="relative overflow-hidden px-4 pb-3 pt-4 text-white sm:rounded-tl-2xl" style={{ backgroundImage: 'linear-gradient(120deg, #6d28d9, #db2777 65%, #f97316)' }}>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 ring-1 ring-white/30"><Sparkles size={18} /></div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold">AI assistant</div>
              <div className="text-xs text-white/80">Write, translate, summarise. Always read before you send.</div>
            </div>
            {turns.length > 0 && <button className="rounded-lg p-1.5 text-white/85 hover:bg-white/15" title="New chat" onClick={() => { setTurns([]); setTask(null); }}><RotateCcw size={17} /></button>}
            <button className="rounded-lg p-1.5 text-white/85 hover:bg-white/15" onClick={onClose} aria-label="Close"><X size={19} /></button>
          </div>
          <div className="mt-3 inline-flex rounded-lg bg-white/15 p-0.5 text-xs font-medium">
            {(['mr', 'hi', 'en'] as Lang[]).map((l) => (
              <button key={l} onClick={() => setLang(l)} className={`rounded-md px-2.5 py-1 ${lang === l ? 'bg-white text-violet-700' : 'text-white/90 hover:bg-white/10'}`}>{l === 'mr' ? 'मराठी' : l === 'hi' ? 'हिंदी' : 'English'}</button>
            ))}
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-4">
          {turns.length === 0 && (
            <div>
              <p className="mb-3 text-sm text-slate-600">What do you need? Pick one, or just type below.</p>
              <div className="grid grid-cols-2 gap-2">
                {STARTERS.map((s) => (
                  <button key={s.task} onClick={() => setTask(s.task === task ? null : s.task)}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium ring-1 transition ${s.c} ${task === s.task ? 'ring-2 ring-offset-1' : 'hover:brightness-95'}`}>
                    <s.i size={16} className="shrink-0" /> {s.l}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-xs text-slate-500">For common letters the ready formats in Letters are faster and use no AI. <button className="font-medium text-brand-700 hover:underline" onClick={() => { onClose(); nav(`${base}/letters/new`); }}>Open formats</button></p>
            </div>
          )}
          {turns.map((t, i) => (
            <div key={i} className={t.role === 'user' ? 'flex justify-end' : ''}>
              <div className={`max-w-[92%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[14.5px] leading-relaxed ${t.role === 'user' ? 'rounded-br-md bg-violet-600 text-white' : 'rounded-bl-md border border-slate-200 bg-white text-slate-800 shadow-xs'}`}>
                {t.content}
                {t.role === 'assistant' && !t.content.startsWith('⚠') && (
                  <div className="mt-2 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2">
                    <button className="btn-ghost btn-sm" onClick={() => { navigator.clipboard.writeText(t.content); toast('Copied'); }}><Copy size={13} /> Copy</button>
                    <button className="btn-ghost btn-sm text-emerald-700" onClick={() => setShare(t.content)}><WaIcon size={14} /> WhatsApp</button>
                    {can(['leader', 'pa', 'staff']) && (t.task === 'letter' || /(?:Subject|विषय)\s*[:：-]/.test(t.content)) && <button className="btn-ghost btn-sm text-violet-700" onClick={() => saveLetter(t.content)}><FileText size={13} /> Save as letter</button>}
                  </div>
                )}
              </div>
            </div>
          ))}
          {busy && <div className="flex items-center gap-2 text-sm text-slate-500"><Loader2 size={15} className="animate-spin" /> Writing…</div>}
          <div ref={end} />
        </div>

        <form onSubmit={send} className="border-t border-slate-200 bg-white p-3">
          {starter && turns.length === 0 && <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-violet-700"><starter.i size={13} /> {starter.l} <button type="button" className="text-slate-400 hover:text-slate-600" onClick={() => setTask(null)}><X size={12} /></button></div>}
          <div className="flex items-end gap-2">
            <textarea ref={box} rows={2} className="input max-h-40 min-h-[2.75rem] flex-1 resize-none" placeholder={turns.length ? 'Ask a follow-up, e.g. make it shorter' : starter?.ph ?? 'Type what you need…'}
              value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} />
            <button className="btn-ai h-11 w-11 shrink-0 rounded-xl p-0" disabled={busy || !input.trim()} aria-label="Send">{busy ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}</button>
          </div>
          <div className="mt-1.5 text-[11px] text-slate-400">{left !== null ? `${left} AI requests left today for the office. ` : ''}AI can make mistakes. Check names, numbers and dates.</div>
        </form>
      </aside>
      {share !== null && <div onMouseDown={(e) => e.stopPropagation()}><WhatsAppShare messages={share} onClose={() => setShare(null)} /></div>}
    </div>
  );
}
