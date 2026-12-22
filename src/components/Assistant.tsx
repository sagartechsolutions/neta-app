import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, FileText, Languages, Loader2, Megaphone, MessageSquareReply, NotebookPen, RotateCcw, Send, Sparkles, Square, X, HelpCircle } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import type { Lang } from '../lib/format';
import { useAiLang } from '../lib/aiLang';
import { backStepOnTop, useBackClose, useEscape } from '../lib/layers';
import { stopSpeaking, useSpeaking, voicePrefs } from '../lib/speech';
import { T, type L3 } from '../../shared/library/types';
import { toast } from './ui';
import { WaIcon, WhatsAppShare } from './WhatsApp';
import { MicButton, SpeakButton } from './Voice';
import { ReportAnswer } from './ReportAnswer';

type Turn = { role: 'user' | 'assistant'; content: string; task?: string; error?: boolean };
const STARTERS: { task: string; l: L3; i: typeof Sparkles; ph: L3; c: string }[] = [
  { task: 'letter', l: T('Write a letter', 'पत्र लिहा', 'पत्र लिखें'), i: FileText, c: 'bg-violet-50 text-violet-700 ring-violet-200',
    ph: T('e.g. Letter to the Executive Engineer, PWD, for urgent repair of the Wadgaon to Shirur road damaged in the rains.', 'उदा. पावसात खराब झालेल्या वडगाव ते शिरूर रस्त्याच्या तातडीच्या दुरुस्तीसाठी कार्यकारी अभियंता, सार्वजनिक बांधकाम विभाग यांना पत्र.', 'जैसे: बारिश में खराब हुई वडगाव से शिरूर सड़क की तुरंत मरम्मत के लिए कार्यकारी अभियंता, लोक निर्माण विभाग को पत्र.') },
  { task: 'whatsapp', l: T('WhatsApp message', 'WhatsApp संदेश', 'WhatsApp संदेश'), i: Send, c: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    ph: T('e.g. Invite everyone to the water tank inauguration at Wadgaon on Sunday 10 am.', 'उदा. रविवारी सकाळी १० वाजता वडगाव येथील पाण्याच्या टाकीच्या उद्घाटनाला सर्वांना निमंत्रण.', 'जैसे: रविवार सुबह 10 बजे वडगाव में पानी की टंकी के उद्घाटन का सबको निमंत्रण.') },
  { task: 'translate', l: T('Translate', 'भाषांतर', 'अनुवाद'), i: Languages, c: 'bg-sky-50 text-sky-700 ring-sky-200',
    ph: T('Paste text to translate into the language selected above.', 'वर निवडलेल्या भाषेत भाषांतरासाठी मजकूर इथे टाका.', 'ऊपर चुनी गई भाषा में अनुवाद के लिए टेक्स्ट यहाँ डालें.') },
  { task: 'summary', l: T('Summarise', 'सारांश', 'सारांश'), i: NotebookPen, c: 'bg-amber-50 text-amber-700 ring-amber-200',
    ph: T('Paste a GR, circular, news item or long letter.', 'शासन निर्णय, परिपत्रक, बातमी किंवा मोठे पत्र इथे टाका.', 'शासन निर्णय, परिपत्र, समाचार या लंबा पत्र यहाँ डालें.') },
  { task: 'speech', l: T('Speech / post', 'भाषण / पोस्ट', 'भाषण / पोस्ट'), i: Megaphone, c: 'bg-pink-50 text-pink-700 ring-pink-200',
    ph: T('e.g. 2-minute speech for the new primary health centre opening.', 'उदा. नवीन प्राथमिक आरोग्य केंद्राच्या उद्घाटनासाठी २ मिनिटांचे भाषण.', 'जैसे: नए प्राथमिक स्वास्थ्य केंद्र के उद्घाटन के लिए 2 मिनट का भाषण.') },
  { task: 'reply', l: T('Reply to citizen', 'नागरिकाला उत्तर', 'नागरिक को जवाब'), i: MessageSquareReply, c: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    ph: T('Describe the citizen\'s request and what you want to say.', 'नागरिकाची मागणी आणि तुम्हाला काय सांगायचे आहे ते लिहा.', 'नागरिक की माँग और आप क्या कहना चाहते हैं, लिखें.') },
  { task: 'chat', l: T('How do I…', 'कसे करायचे…', 'कैसे करें…'), i: HelpCircle, c: 'bg-slate-100 text-slate-700 ring-slate-200',
    ph: T('e.g. How do I follow up a road work with PWD in this app?', 'उदा. या ॲपमध्ये रस्त्याच्या कामाचा बांधकाम विभागाकडे पाठपुरावा कसा करायचा?', 'जैसे: इस ऐप में सड़क के काम का PWD से अनुवर्तन कैसे करें?') },
];
const X3 = {
  title: T('AI assistant', 'AI सहाय्यक', 'AI सहायक'),
  sub: T('Write, translate, summarise. Always read before you send.', 'लिहा, भाषांतर करा, सारांश काढा. पाठवण्याआधी नेहमी वाचा.', 'लिखें, अनुवाद करें, सार निकालें. भेजने से पहले हमेशा पढ़ें.'),
  newChat: T('New chat', 'नवीन संवाद', 'नई बातचीत'),
  close: T('Close', 'बंद करा', 'बंद करें'),
  answerIn: T('Answer in', 'उत्तराची भाषा', 'जवाब की भाषा'),
  what: T('What do you need? Pick one, or just type or speak below.', 'काय हवे आहे? एक निवडा, किंवा खाली टाईप करा किंवा बोला.', 'क्या चाहिए? एक चुनें, या नीचे टाइप करें या बोलें.'),
  formats: T('For common letters the ready formats in Letters are faster and use no AI.', 'नेहमीच्या पत्रांसाठी "पत्रे" मधील तयार नमुने जलद आहेत आणि त्यांना AI लागत नाही.', 'आम पत्रों के लिए "पत्र" में तैयार प्रारूप तेज़ हैं और उनमें AI नहीं लगता.'),
  openFormats: T('Open formats', 'नमुने उघडा', 'प्रारूप खोलें'),
  copy: T('Copy', 'कॉपी', 'कॉपी'), copied: T('Copied', 'कॉपी केले', 'कॉपी किया'),
  saveLetter: T('Save as letter', 'पत्र म्हणून जतन करा', 'पत्र के रूप में सहेजें'),
  savedLetter: T('Saved as a draft letter', 'मसुदा पत्र म्हणून जतन केले', 'ड्राफ्ट पत्र के रूप में सहेजा गया'),
  writing: T('Writing…', 'लिहीत आहे…', 'लिख रहा है…'),
  follow: T('Ask a follow-up, e.g. make it shorter', 'पुढचा प्रश्न विचारा, उदा. थोडक्यात करा', 'आगे पूछें, जैसे: छोटा करें'),
  typeHere: T('Type or speak what you need…', 'काय हवे ते टाईप करा किंवा बोला…', 'जो चाहिए टाइप करें या बोलें…'),
  send: T('Send', 'पाठवा', 'भेजें'),
  left: T('AI requests left today for the office', 'कार्यालयासाठी आज उरलेल्या AI विनंत्या', 'कार्यालय के लिए आज बचे AI अनुरोध'),
  careful: T('AI can make mistakes. Check names, numbers and dates.', 'AI चुकू शकतो. नावे, आकडे व तारखा तपासा.', 'AI गलती कर सकता है. नाम, अंक और तारीखें जाँचें.'),
  stopReading: T('Stop reading', 'वाचन थांबवा', 'पढ़ना रोकें'),
  limit: T('The office has used today\'s AI requests. Please try again tomorrow, or use the ready formats in Letters.', 'कार्यालयाच्या आजच्या AI विनंत्या संपल्या. उद्या पुन्हा प्रयत्न करा, किंवा "पत्रे" मधील तयार नमुने वापरा.', 'कार्यालय के आज के AI अनुरोध पूरे हो गए. कल फिर कोशिश करें, या "पत्र" में तैयार प्रारूप इस्तेमाल करें.'),
  down: T('AI is not available right now. Please try again in a little while.', 'आत्ता AI उपलब्ध नाही. थोड्या वेळाने पुन्हा प्रयत्न करा.', 'अभी AI उपलब्ध नहीं है. थोड़ी देर बाद फिर कोशिश करें.'),
};
const LANG_NAME: Record<Lang, string> = { mr: 'मराठी', hi: 'हिंदी', en: 'English' };

/** A kind message for a failed AI request, in the person's language. */
function aiErrorText(err: unknown, L: Lang): string {
  const e = err as ApiError;
  if (e?.code === 'offline' || e?.status === 0) return e.message;
  if (e?.status === 429) return X3.limit[L];
  if (!e?.status || e.status >= 500) return X3.down[L];
  return e.message || X3.down[L];
}

/** The AI assistant, one tap away on every screen. Uses AI only when the user sends a message. */
/** Open the assistant from anywhere, optionally with a starter picked. */
export const openAssistant = (task?: string) => window.dispatchEvent(new CustomEvent('neta:ai', { detail: { task } }));

export function AssistantPanel({ onClose, task: task0 }: { onClose: () => void; task?: string }) {
  const { base, mayRes } = useOffice();
  const { lang: ui } = useSession();
  const L: Lang = ui === 'mr' || ui === 'hi' ? ui : 'en';
  const nav = useNavigate();
  const [lang, setLang] = useAiLang(ui === 'hi' ? 'hi' : ui === 'en' ? 'en' : 'mr');
  const [turns, setTurns] = useState<Turn[]>(() => { try { return JSON.parse(sessionStorage.getItem('neta_ai') || '[]'); } catch { return []; } });
  const [task, setTask] = useState<string | null>(task0 ?? null);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const [share, setShare] = useState<string | null>(null);
  /** The answer that just arrived: read aloud by itself when "Read answers aloud" is on. */
  const [fresh, setFresh] = useState<number | null>(null);
  const speaking = useSpeaking();
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const voiceBase = useRef<string | null>(null);
  useEffect(() => { sessionStorage.setItem('neta_ai', JSON.stringify(turns.slice(-20))); end.current?.scrollIntoView({ behavior: 'smooth' }); }, [turns, busy]);
  useEffect(() => { box.current?.focus(); }, [task]);
  useEscape(onClose);
  useBackClose(onClose);
  useEffect(() => () => stopSpeaking(), []);
  const starter = STARTERS.find((s) => s.task === task);
  // A page opened from the panel takes the place of the panel's Back step, so one Back returns to where the person was.
  const go = (to: string) => { nav(to, { replace: backStepOnTop() }); onClose(); };

  // Voice: the words heard are added after what was already typed, and can be corrected before sending.
  const onVoice = (heard: string, interim: boolean) => {
    if (voiceBase.current === null) voiceBase.current = input.trim();
    setInput([voiceBase.current, heard.trim()].filter(Boolean).join(' '));
    if (!interim) { voiceBase.current = null; box.current?.focus(); }
  };

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    stopSpeaking();
    const t = turns.length ? 'chat' : task ?? 'chat';
    const history = turns.filter((x) => !x.error).map(({ role, content }) => ({ role, content }));
    setTurns((x) => [...x, { role: 'user', content: text }]);
    setInput('');
    setBusy(true);
    try {
      const r = await api.post<{ text: string; left: number }>(`${base}/ai`, { task: t, lang, input: text, history });
      setTurns((x) => [...x, { role: 'assistant', content: r.text, task: turns.length ? undefined : task ?? undefined }]);
      setFresh(turns.length + 1);
      setLeft(r.left);
    } catch (err) {
      setTurns((x) => [...x, { role: 'assistant', content: aiErrorText(err, L), error: true }]);
    } finally { setBusy(false); }
  }
  async function saveLetter(text: string) {
    const subject = (text.match(/(?:Subject|विषय)\s*[:：-]\s*(.+)/)?.[1] ?? T('Letter from the assistant', 'सहाय्यकाने लिहिलेले पत्र', 'सहायक द्वारा लिखा पत्र')[L]).slice(0, 200);
    try {
      const r = await api.post<{ id: string }>(`${base}/r/letters`, { subject, body: text, lang, status: 'draft' });
      toast(X3.savedLetter[L]);
      go(`${base}/letters/${r.id}`);
    } catch (e) { toast((e as Error).message, 'error'); }
  }
  const readAloud = voicePrefs().read;

  return (
    <div className="no-print pb-kb fixed inset-0 z-modal flex justify-end bg-slate-900/30 backdrop-blur-[1px]" onMouseDown={onClose}>
      <aside className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl sm:rounded-l-2xl" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={X3.title[L]}>
        <div className="relative overflow-hidden px-4 pb-3 pt-[max(1rem,var(--safe-t))] text-white sm:rounded-tl-2xl" style={{ backgroundImage: 'linear-gradient(120deg, #6d28d9, #db2777 65%, #f97316)' }}>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20 ring-1 ring-white/30"><Sparkles size={18} /></div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold">{X3.title[L]}</div>
              <div className="text-xs text-white/80">{X3.sub[L]}</div>
            </div>
            {turns.length > 0 && <button className="flex h-10 w-10 items-center justify-center rounded-lg text-white/85 hover:bg-white/15" title={X3.newChat[L]} aria-label={X3.newChat[L]} onClick={() => { stopSpeaking(); setTurns([]); setTask(null); setFresh(null); }}><RotateCcw size={17} /></button>}
            <button className="flex h-10 w-10 items-center justify-center rounded-lg text-white/85 hover:bg-white/15" onClick={onClose} aria-label={X3.close[L]}><X size={19} /></button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg bg-white/15 p-0.5 text-xs font-medium" role="radiogroup" aria-label={X3.answerIn[L]}>
              {(['mr', 'hi', 'en'] as Lang[]).map((l) => (
                <button key={l} role="radio" aria-checked={lang === l} onClick={() => setLang(l)} className={`min-h-9 rounded-md px-3 py-1 ${lang === l ? 'bg-white text-violet-700' : 'text-white/90 hover:bg-white/10'}`}>{LANG_NAME[l]}</button>
              ))}
            </div>
            {speaking !== null && (
              <button type="button" onClick={stopSpeaking} data-voice-stop className="ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white px-3 py-1 text-xs font-semibold text-violet-700 shadow-sm">
                <Square size={11} fill="currentColor" /> {X3.stopReading[L]}
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-slate-50/70 p-4">
          {turns.length === 0 && (
            <div>
              <p className="mb-3 text-sm text-slate-600">{X3.what[L]}</p>
              <div className="grid grid-cols-2 gap-2">
                {STARTERS.map((s) => (
                  <button key={s.task} onClick={() => setTask(s.task === task ? null : s.task)}
                    className={`flex min-h-11 items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium ring-1 transition ${s.c} ${task === s.task ? 'ring-2 ring-offset-1' : 'hover:brightness-95'}`}>
                    <s.i size={16} className="shrink-0" /> {s.l[L]}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-xs text-slate-500">{X3.formats[L]} <button className="font-medium text-brand-700 hover:underline" onClick={() => go(`${base}/letters/new`)}>{X3.openFormats[L]}</button></p>
            </div>
          )}
          {turns.map((t, i) => (
            <div key={i} className={t.role === 'user' ? 'flex justify-end' : ''}>
              <div className={`max-w-[92%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-[14.5px] leading-relaxed ${t.role === 'user' ? 'rounded-br-md bg-violet-600 text-white' : t.error || t.content.startsWith('⚠') ? 'rounded-bl-md border border-amber-200 bg-amber-50 text-amber-900' : 'rounded-bl-md border border-slate-200 bg-white text-slate-800 shadow-xs'}`}>
                {t.content}
                {t.role === 'assistant' && !t.error && !t.content.startsWith('⚠') && (
                  <div className="mt-2 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2">
                    <SpeakButton text={t.content} lang={lang} auto={readAloud && i === fresh} className="btn-ghost btn-sm text-violet-700" />
                    <button className="btn-ghost btn-sm" onClick={() => { navigator.clipboard?.writeText(t.content).then(() => toast(X3.copied[L]), () => {}); }}><Copy size={13} /> {X3.copy[L]}</button>
                    <button className="btn-ghost btn-sm text-emerald-700" onClick={() => setShare(t.content)}><WaIcon size={14} /> WhatsApp</button>
                    <ReportAnswer text={t.content} />
                    {mayRes('letters', 'write') && (t.task === 'letter' || /(?:Subject|विषय)\s*[:：-]/.test(t.content)) && <button className="btn-ghost btn-sm text-violet-700" onClick={() => saveLetter(t.content)}><FileText size={13} /> {X3.saveLetter[L]}</button>}
                  </div>
                )}
              </div>
            </div>
          ))}
          {busy && <div className="flex items-center gap-2 text-sm text-slate-500"><Loader2 size={15} className="animate-spin" /> {X3.writing[L]}</div>}
          <div ref={end} />
        </div>

        <form onSubmit={send} className="border-t border-slate-200 bg-white px-3 pb-[max(0.75rem,var(--safe-b))] pt-3">
          {starter && turns.length === 0 && <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-violet-700"><starter.i size={13} /> {starter.l[L]} <button type="button" className="flex h-8 w-8 items-center justify-center text-slate-400 hover:text-slate-600" onClick={() => setTask(null)} aria-label={X3.close[L]}><X size={12} /></button></div>}
          <div className="flex items-end gap-1.5">
            <textarea ref={box} rows={2} className="input max-h-40 min-h-[2.75rem] flex-1 resize-none" placeholder={turns.length ? X3.follow[L] : starter?.ph[L] ?? X3.typeHere[L]}
              value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} />
            <MicButton lang={lang} onText={onVoice} size={20} />
            <button className="btn-ai h-11 w-11 shrink-0 rounded-xl p-0" disabled={busy || !input.trim()} aria-label={X3.send[L]} title={X3.send[L]}>{busy ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}</button>
          </div>
          <div className="mt-1.5 text-[11px] text-slate-400">{left !== null ? `${X3.left[L]}: ${left}. ` : ''}{X3.careful[L]}</div>
        </form>
      </aside>
      {share !== null && <div onMouseDown={(e) => e.stopPropagation()}><WhatsAppShare messages={share} defaultLang={lang} onClose={() => setShare(null)} /></div>}
    </div>
  );
}
