// Voice pieces. (Owned by the voice feature.)
// MicButton: speak instead of typing. SpeakButton: hear a text read aloud. VoiceAddHost: "speak to add" a task, event or
// meeting: speak (or type) one sentence, check what the app understood on an editable card, then save. Nothing is saved
// without that check. VoiceSettingsCard: "read answers aloud", speaking speed, and an honest test per language.
import { useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CalendarDays, Check, CheckCircle2, ListChecks, Loader2, Mic, MicOff, Plus, RotateCcw, Sparkles, Square, UsersRound, Volume2 } from 'lucide-react';
import type { Lang } from '../lib/format';
import { useAiLang } from '../lib/aiLang';
import { formatDate } from '../lib/format';
import { api, ApiError, notifyChanged, type Row } from '../lib/api';
import { OfficeContext, useSession } from '../lib/session';
import { canTake, useMembers } from '../lib/members';
import { setPref } from '../lib/prefs';
import { EVENT_W, PRIORITY_W, word } from '../lib/words';
import {
  canRecognise, canRecord, canSpeak, listen, pickVoice, speak, speakingNow, speechText, stopSpeaking, useMicCheck, useSpeaking, useVoices, voicePrefs,
  type ListenError, type ListenHandle, type ListenState,
} from '../lib/speech';
import { EVENT_TYPES, matchMember, parseVoice, type DayPart, type EventType, type VoiceItemKind, type VoiceParse } from '../../shared/voiceParse';
import { T, type L3 } from '../../shared/library/types';
import { Modal, Segmented, toast } from './ui';
import { QueuedMark } from './Offline';
import { backStepOnTop } from '../lib/layers';

const useL = (): Lang => { const { lang } = useSession(); return lang === 'mr' || lang === 'hi' ? lang : 'en'; };
const LANG_NAME: Record<Lang, string> = { mr: 'मराठी', hi: 'हिंदी', en: 'English' };
/** India date, YYYY-MM-DD. */
const indiaToday = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

const W = {
  listen: T('Listen', 'ऐका', 'सुनें'),
  stop: T('Stop', 'थांबा', 'रोकें'),
  mic: T('Speak', 'बोला', 'बोलें'),
  micStop: T('Stop listening', 'ऐकणे थांबवा', 'सुनना बंद करें'),
  listening: T('Listening… speak now', 'ऐकत आहे… आता बोला', 'सुन रहा है… अब बोलें'),
  working: T('Writing out your words…', 'तुमचे शब्द लिहीत आहे…', 'आपके शब्द लिखे जा रहे हैं…'),
  err: {
    denied: T('The microphone is not allowed. Allow it for this app in the phone settings, or type instead.', 'मायक्रोफोनची परवानगी नाही. फोनच्या सेटिंगमध्ये या ॲपला परवानगी द्या, किंवा टाईप करा.', 'माइक्रोफ़ोन की अनुमति नहीं है. फ़ोन की सेटिंग में इस ऐप को अनुमति दें, या टाइप करें.'),
    nothing: T('Could not hear anything. Tap the mic and try again.', 'काहीच ऐकू आले नाही. माईकवर टॅप करून पुन्हा बोला.', 'कुछ सुनाई नहीं दिया. माइक पर टैप करके फिर से बोलें.'),
    offline: T('No network. Listening needs network on this phone; type instead.', 'नेटवर्क नाही. या फोनवर ऐकण्यासाठी नेटवर्क लागते; टाईप करा.', 'नेटवर्क नहीं है. इस फ़ोन पर सुनने के लिए नेटवर्क चाहिए; टाइप करें.'),
    nomic: T('No microphone found on this device.', 'या उपकरणावर मायक्रोफोन सापडला नाही.', 'इस उपकरण पर माइक्रोफ़ोन नहीं मिला.'),
    unsupported: T('This phone cannot listen in this language. Please type instead.', 'हा फोन या भाषेत ऐकू शकत नाही. कृपया टाईप करा.', 'यह फ़ोन इस भाषा में नहीं सुन सकता. कृपया टाइप करें.'),
    noai: T('Writing out speech is not available right now. Please type instead.', 'आत्ता बोललेले लिहून घेता येत नाही. कृपया टाईप करा.', 'अभी बोला हुआ लिखा नहीं जा सकता. कृपया टाइप करें.'),
    limit: T('The office has used today\'s AI requests. Please type instead.', 'कार्यालयाच्या आजच्या AI विनंत्या संपल्या. कृपया टाईप करा.', 'कार्यालय के आज के AI अनुरोध पूरे हो गए. कृपया टाइप करें.'),
    server: T('Could not write out the words. Please try again or type.', 'शब्द लिहून घेता आले नाहीत. पुन्हा बोला किंवा टाईप करा.', 'शब्द लिखे नहीं जा सके. फिर से बोलें या टाइप करें.'),
    long: T('Please keep it under one minute.', 'कृपया एका मिनिटाच्या आत बोला.', 'कृपया एक मिनट के अंदर बोलें.'),
  } as Record<ListenError, L3>,
};
/** Kind words for why listening stopped, in the person's language. */
const listenErrorText = (e: ListenError, L: Lang) => (W.err[e] ?? W.err.nothing)[L];

// ---------- Mic ----------
/** A microphone button: listens in the given language and hands back the words. `interim` is true while still listening. */
export function MicButton({ lang, onText, className, size = 18, title, big, autoStart, onError, onState }: {
  lang: Lang; onText: (text: string, interim: boolean) => void; className?: string; size?: number; title?: string;
  /** Large round button (for "speak to add"). */
  big?: boolean;
  /** Start listening as soon as it appears. */
  autoStart?: boolean;
  /** Shows the problem in place; without it a short message pops up. */
  onError?: (e: ListenError, text: string) => void;
  onState?: (s: ListenState) => void;
}) {
  const office = useContext(OfficeContext) as { base?: string } | null;
  const base = office?.base;
  const L = useL();
  useMicCheck();
  const [state, setState] = useState<ListenState>('idle');
  const h = useRef<ListenHandle | null>(null);
  const cbs = useRef({ onText, onError, onState });
  useEffect(() => { cbs.current = { onText, onError, onState }; });
  const available = canRecognise() || (canRecord() && !!base);
  const start = () => {
    stopSpeaking();
    h.current = listen({
      lang, base,
      onText: (t, i) => cbs.current.onText(t, i),
      onState: (s) => { setState(s); cbs.current.onState?.(s); },
      onError: (e) => { const msg = listenErrorText(e, L); if (cbs.current.onError) cbs.current.onError(e, msg); else toast(msg, 'error'); },
    });
  };
  const startRef = useRef(start);
  useEffect(() => { startRef.current = start; });
  useEffect(() => {
    if (autoStart && available) startRef.current();
    return () => { h.current?.cancel(); h.current = null; };
  }, [autoStart, available]);
  if (!available) return null;
  const on = state === 'listening', busy = state === 'working';
  const click = () => { if (state === 'idle') start(); else if (on) h.current?.stop(); };
  const label = title ?? (on ? W.micStop[L] : `${W.mic[L]} (${LANG_NAME[lang]})`);
  const dim = big ? Math.max(72, size * 2.6) : Math.max(40, size + 22);
  return (
    <button type="button" onClick={click} aria-label={label} title={label} aria-pressed={on} disabled={busy} data-voice-mic={state}
      style={{ width: dim, height: dim }}
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full transition active:scale-95 disabled:opacity-80 ${on
        ? 'bg-red-500 text-white shadow-md shadow-red-500/30'
        : big ? 'icon-badge shadow-lg shadow-brand-900/20' : 'text-brand-700 hover:bg-brand-50'} ${className ?? ''}`}>
      {on && <span className={`pointer-events-none absolute inset-0 rounded-full ${big ? 'animate-ping bg-red-400/40' : 'animate-pulse ring-4 ring-red-300/70'}`} aria-hidden="true" />}
      {busy ? <Loader2 size={size} className="animate-spin" /> : on ? <Square size={Math.round(size * 0.8)} fill="currentColor" /> : <Mic size={size} />}
    </button>
  );
}

// ---------- Speaking ----------
/** "Listen" button that reads the text aloud. Tap again to stop. Not shown when this phone has no voice for the language. */
export function SpeakButton({ text, lang, className, label, auto }: {
  text: string; lang: Lang; className?: string;
  /** Text on the button instead of "Listen". */
  label?: string;
  /** Read it once as soon as it appears. */
  auto?: boolean;
}) {
  useVoices();
  const L = useL();
  const key = useId();
  const now = useSpeaking();
  const ok = canSpeak(lang) && !!speechText(text);
  const autoDone = useRef(false);
  useEffect(() => {
    if (auto && ok && !autoDone.current) { autoDone.current = true; speak(text, lang, { key }); }
  }, [auto, ok, text, lang, key]);
  useEffect(() => () => { if (speakingNow() === key) stopSpeaking(); }, [key]);
  if (!ok) return null;
  const on = now === key;
  return (
    <button type="button" className={className ?? 'btn-ghost btn-sm'} aria-pressed={on} data-voice-speak={on ? 'on' : 'off'}
      onClick={() => (on ? stopSpeaking() : speak(text, lang, { key }))}>
      {on ? <Square size={12} fill="currentColor" /> : <Volume2 size={14} />} {on ? W.stop[L] : label ?? W.listen[L]}
    </button>
  );
}

// ---------- Speak to add ----------
export type VoiceKind = 'any' | 'task' | 'event';
/** Open "speak to add": say a task, event or meeting, check the details, save. */
export function openVoiceAdd(kind: VoiceKind = 'any') { window.dispatchEvent(new CustomEvent<VoiceKind>('neta:voice-add', { detail: kind })); }

const V = {
  button: T('Speak to add', 'बोलून जोडा', 'बोलकर जोड़ें'),
  titleAny: T('Speak to add', 'बोलून जोडा', 'बोलकर जोड़ें'),
  titleTask: T('Speak to add a task', 'बोलून काम जोडा', 'बोलकर कार्य जोड़ें'),
  titleEvent: T('Speak to add an event or meeting', 'बोलून कार्यक्रम किंवा बैठक जोडा', 'बोलकर कार्यक्रम या बैठक जोड़ें'),
  howTo: T('Tap the mic and say it in one sentence: what, when, where, with whom.', 'माईकवर टॅप करा आणि एका वाक्यात सांगा: काय, केव्हा, कुठे, कोणासोबत.', 'माइक पर टैप करें और एक वाक्य में बताएँ: क्या, कब, कहाँ, किसके साथ.'),
  noMic: T('This phone cannot listen here. Type it in one sentence instead.', 'या फोनवर इथे ऐकता येत नाही. त्याऐवजी एका वाक्यात टाईप करा.', 'इस फ़ोन पर यहाँ सुना नहीं जा सकता. इसकी जगह एक वाक्य में टाइप करें.'),
  speakIn: T('Language', 'भाषा', 'भाषा'),
  orType: T('Or type it here', 'किंवा इथे टाईप करा', 'या यहाँ टाइप करें'),
  next: T('Next: check details', 'पुढे: तपशील तपासा', 'आगे: विवरण जाँचें'),
  examples: T('For example', 'उदाहरणार्थ', 'उदाहरण'),
  heard: T('Words heard', 'ऐकलेले शब्द', 'सुने गए शब्द'),
  check: T('Check what the app understood. Fix anything, then save.', 'ॲपला काय समजले ते तपासा. काही चुकले असल्यास दुरुस्त करा, मग जतन करा.', 'ऐप ने क्या समझा, जाँचें. कुछ गलत हो तो ठीक करें, फिर सहेजें.'),
  kind: T('Type', 'प्रकार', 'प्रकार'),
  task: T('Task', 'काम', 'कार्य'),
  event: T('Event', 'कार्यक्रम', 'कार्यक्रम'),
  meeting: T('Meeting', 'बैठक', 'बैठक'),
  title: T('Title', 'शीर्षक', 'शीर्षक'),
  taskTitle: T('What is to be done', 'काय करायचे', 'क्या करना है'),
  date: T('Date', 'दिनांक', 'दिनांक'),
  due: T('Due date', 'अंतिम तारीख', 'नियत तिथि'),
  time: T('Time', 'वेळ', 'समय'),
  place: T('Place', 'ठिकाण', 'स्थान'),
  withWhom: T('With whom / host', 'कोणासोबत / यजमान', 'किसके साथ / मेज़बान'),
  assign: T('Assign to', 'कोणाकडे सोपवायचे', 'किसे सौंपें'),
  nobody: T('Not assigned', 'कोणालाही नाही', 'किसी को नहीं'),
  priority: T('Priority', 'प्राधान्य', 'प्राथमिकता'),
  evType: T('Kind of event', 'कार्यक्रमाचा प्रकार', 'कार्यक्रम का प्रकार'),
  notes: T('Notes', 'नोंदी', 'नोट्स'),
  needed: T('Needed', 'आवश्यक', 'ज़रूरी'),
  notHeard: T('Not heard: please fill in', 'ऐकू आले नाही: कृपया भरा', 'सुनाई नहीं दिया: कृपया भरें'),
  approx: T('You said "next week": check the day.', 'तुम्ही "पुढच्या आठवड्यात" म्हणालात: दिवस तपासा.', 'आपने "अगले हफ़्ते" कहा: दिन जाँच लें.'),
  pickTime: T('Pick a time', 'वेळ निवडा', 'समय चुनें'),
  teamMatch: T('Matched with the team member', 'टीम सदस्याशी जुळले', 'टीम सदस्य से मिलाया'),
  personSaid: T('Person said', 'सांगितलेली व्यक्ती', 'बताया गया व्यक्ति'),
  save: T('Save', 'जतन करा', 'सहेजें'),
  saving: T('Saving…', 'जतन करत आहे…', 'सहेजा जा रहा है…'),
  again: T('Speak again', 'पुन्हा बोला', 'फिर से बोलें'),
  improve: T('Improve with AI', 'AI ने सुधारा', 'AI से सुधारें'),
  improving: T('Asking AI…', 'AI ला विचारत आहे…', 'AI से पूछ रहे हैं…'),
  improved: T('AI filled in what it understood. Please check before saving.', 'AI ला जे समजले ते भरले आहे. जतन करण्याआधी तपासा.', 'AI ने जो समझा वह भर दिया है. सहेजने से पहले जाँच लें.'),
  aiDown: T('AI is not available right now. The details above are from the phone itself; check them and save.', 'आत्ता AI उपलब्ध नाही. वरील तपशील फोननेच काढले आहेत; ते तपासून जतन करा.', 'अभी AI उपलब्ध नहीं है. ऊपर का विवरण फ़ोन ने ही निकाला है; जाँचकर सहेजें.'),
  aiLimit: T('The office has used today\'s AI requests. Check the details yourself and save.', 'कार्यालयाच्या आजच्या AI विनंत्या संपल्या. तपशील स्वतः तपासून जतन करा.', 'कार्यालय के आज के AI अनुरोध पूरे हो गए. विवरण खुद जाँचकर सहेजें.'),
  aiOffline: T('No network for AI. Check the details yourself and save; it works without AI too.', 'AI साठी नेटवर्क नाही. तपशील स्वतः तपासून जतन करा; AI शिवायही चालते.', 'AI के लिए नेटवर्क नहीं है. विवरण खुद जाँचकर सहेजें; बिना AI के भी चलता है.'),
  reset: T('Undo changes', 'बदल रद्द करा', 'बदलाव रद्द करें'),
  readBack: T('Read it back to me', 'मला वाचून दाखवा', 'मुझे पढ़कर सुनाएँ'),
  cancel: T('Cancel', 'रद्द करा', 'रद्द करें'),
  waitFor: T('Fill in the marked boxes to save.', 'जतन करण्यासाठी खूण केलेले रकाने भरा.', 'सहेजने के लिए निशान वाले खाने भरें.'),
  savedTask: T('Task saved', 'काम जतन केले', 'कार्य सहेजा गया'),
  savedEvent: T('Saved in the calendar', 'कॅलेंडरमध्ये जतन केले', 'कैलेंडर में सहेजा गया'),
  savedPhone: T('Saved on this phone. It will upload when there is network.', 'या फोनवर जतन केले. नेटवर्क आल्यावर अपलोड होईल.', 'इस फ़ोन पर सहेजा गया. नेटवर्क आने पर अपलोड होगा.'),
  another: T('Add another', 'आणखी एक जोडा', 'एक और जोड़ें'),
  openTasks: T('Open tasks', 'कामे उघडा', 'कार्य खोलें'),
  openCal: T('Open calendar', 'कॅलेंडर उघडा', 'कैलेंडर खोलें'),
  close: T('Close', 'बंद करा', 'बंद करें'),
  noEventRole: T('Your role can add tasks only. Ask the office to add events.', 'तुमच्या भूमिकेत फक्त कामे जोडता येतात. कार्यक्रम जोडण्यासाठी कार्यालयाला सांगा.', 'आपकी भूमिका में केवल कार्य जोड़े जा सकते हैं. कार्यक्रम जोड़ने के लिए कार्यालय से कहें.'),
  failed: T('Could not save. Please try again.', 'जतन झाले नाही. कृपया पुन्हा प्रयत्न करा.', 'सहेजा नहीं जा सका. कृपया फिर से कोशिश करें.'),
  noRight: T('Your role cannot add this. Ask the office to add it.', 'तुमच्या भूमिकेत हे जोडता येत नाही. कार्यालयाला जोडायला सांगा.', 'आपकी भूमिका में यह जोड़ा नहीं जा सकता. कार्यालय से जोड़ने को कहें.'),
};
const EXAMPLES: Record<Lang, string[]> = {
  mr: ['उद्या सकाळी १० वाजता तहसील कार्यालयात पाणीपुरवठा बैठक', 'सोमवारी रमेशला सांगा पाणी टँकरची व्यवस्था करायची', 'येत्या रविवारी संध्याकाळी ५ वाजता शिवाजी चौक येथे सभा'],
  hi: ['कल सुबह 10 बजे तहसील कार्यालय में पानी की बैठक', 'अगले मंगलवार को शर्मा जी के साथ मीटिंग', 'परसों ज़रूरी: बिजली बिल जमा करना'],
  en: ['Meeting with the Collector tomorrow at 11 am', 'Remind me to call the PWD engineer on Monday', 'School function next Friday at 5 pm in the town hall'],
};
const PRIORITY_OPTS = ['normal', 'high', 'urgent'] as const;
type Priority = (typeof PRIORITY_OPTS)[number];
const KIND_ICON: Record<VoiceItemKind, typeof ListChecks> = { task: ListChecks, event: CalendarDays, meeting: UsersRound };
const DAY_PART: Record<DayPart, L3> = {
  morning: T('In the morning', 'सकाळी', 'सुबह'), afternoon: T('In the afternoon', 'दुपारी', 'दोपहर में'), evening: T('In the evening', 'संध्याकाळी', 'शाम को'), night: T('At night', 'रात्री', 'रात में'),
};
const TIME_CHIPS: Record<DayPart | 'any', string[]> = {
  morning: ['09:00', '10:00', '11:00'], afternoon: ['12:00', '14:00', '15:00'], evening: ['17:00', '18:00', '19:00'], night: ['20:00', '21:00'], any: ['10:00', '12:00', '16:00', '18:00'],
};
const ampm = (t: string, L: Lang) => {
  const [h, m] = t.split(':').map(Number);
  if (L === 'en') return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
  const part = h < 4 ? T('', 'रात्री', 'रात') : h < 12 ? T('', 'सकाळी', 'सुबह') : h < 16 ? T('', 'दुपारी', 'दोपहर') : h < 20 ? T('', 'संध्याकाळी', 'शाम') : T('', 'रात्री', 'रात');
  return `${part[L]} ${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}`;
};

type Draft = {
  kind: VoiceItemKind; eventType: EventType; title: string; date: string; time: string; place: string; person: string;
  /** null: not picked by the person yet (follows the name heard). */
  assignee: string | null; priority: Priority; notes: string; approx: boolean; dayPart: DayPart | null; text: string;
  /** The person heard was told to do the work ("tell Ramesh to..."), not someone to call or meet. */
  asg: boolean;
};
/** The team member to give the work to: only someone told to do it ("रमेशला सांगा", "assign to"), never the person to call or meet. */
const doerOf = (person: string | null | undefined, asg: boolean, members: Row[]) => (asg ? matchMember(person, members, (m) => String(m.full_name ?? '')) : null);
function toDraft(p: VoiceParse, members: Row[], L: Lang, allowEvents: boolean): Draft {
  const member = doerOf(p.person, p.assignee, members);
  const kind: VoiceItemKind = allowEvents ? p.kind : 'task';
  const extra: string[] = [];
  if (kind === 'task') {
    if (p.time) extra.push(`${V.time[L]}: ${ampm(p.time, L)}`);
    else if (p.dayPart) extra.push(`${V.time[L]}: ${DAY_PART[p.dayPart][L]}`);
    if (p.place) extra.push(`${V.place[L]}: ${p.place}`);
    if (p.person && !member && !p.title.includes(p.person)) extra.push(`${V.personSaid[L]}: ${p.person}`);
  }
  extra.push(`${V.heard[L]}: "${p.text}"`);
  return {
    kind, eventType: p.kind === 'meeting' ? 'meeting' : p.eventType === 'meeting' ? 'program' : p.eventType,
    title: p.title, date: p.date ?? '', time: p.time ?? '', place: p.place ?? '', person: p.person ?? '',
    assignee: member ? String(member.user_id) : null, priority: p.priority ?? 'normal', notes: extra.join('\n'),
    approx: p.dateApprox, dayPart: p.dayPart, text: p.text, asg: p.assignee,
  };
}
/** Fields the app needs before it can save. */
const missingOf = (d: Draft) => {
  const m: ('title' | 'date' | 'time')[] = [];
  if (!d.title.trim()) m.push('title');
  if (d.kind !== 'task') { if (!d.date) m.push('date'); if (!d.time) m.push('time'); }
  return m;
};
function summaryOf(d: Draft, L: Lang, members: Row[]): string {
  const kindWord = d.kind === 'task' ? V.task[L] : d.kind === 'meeting' ? V.meeting[L] : word(EVENT_W, d.eventType, L);
  const parts = [`${kindWord}: ${d.title || '…'}.`];
  if (d.date) parts.push(`${d.kind === 'task' ? V.due[L] : V.date[L]}: ${formatDate(d.date, L, 'long_day').replace(/ \d{4}$/, '')}.`);
  if (d.kind !== 'task' && d.time) parts.push(`${V.time[L]}: ${ampm(d.time, L)}.`);
  if (d.kind !== 'task' && d.place) parts.push(`${V.place[L]}: ${d.place}.`);
  if (d.kind !== 'task' && d.person) parts.push(`${V.withWhom[L]}: ${d.person}.`);
  if (d.kind === 'task' && d.assignee) parts.push(`${V.assign[L]}: ${String(members.find((m) => String(m.user_id) === d.assignee)?.full_name ?? '')}.`);
  if (d.kind === 'task' && d.priority !== 'normal') parts.push(`${V.priority[L]}: ${word(PRIORITY_W, d.priority, L)}.`);
  return parts.join(' ');
}

/** A ready button that opens "speak to add". */
export function VoiceAddButton({ kind = 'any', className, label }: { kind?: VoiceKind; className?: string; label?: string }) {
  const L = useL();
  const office = useContext(OfficeContext) as { mayRes?: (res: string, op: 'write') => boolean } | null;
  // Shown only to people who may add what it saves: events, tasks, or either one ("any").
  const may = (res: string) => !office?.mayRes || office.mayRes(res, 'write');
  if (kind === 'event' ? !may('events') : kind === 'task' ? !may('tasks') : !may('tasks') && !may('events')) return null;
  return (
    <button type="button" className={className ?? 'btn-outline min-h-10'} onClick={() => openVoiceAdd(kind)} title={V.button[L]}>
      <Mic size={16} className="text-brand-600" /> {label ?? V.button[L]}
    </button>
  );
}

/** Mounted once inside the office layout. */
export function VoiceAddHost() {
  const [open, setOpen] = useState<{ kind: VoiceKind; n: number } | null>(null);
  useEffect(() => {
    const h = (e: Event) => setOpen((o) => ({ kind: (e as CustomEvent<VoiceKind>).detail ?? 'any', n: (o?.n ?? 0) + 1 }));
    window.addEventListener('neta:voice-add', h);
    return () => window.removeEventListener('neta:voice-add', h);
  }, []);
  if (!open) return null;
  return <VoiceAddSheet key={open.n} kind={open.kind} onClose={() => { stopSpeaking(); setOpen(null); }} />;
}

type Step = 'speak' | 'check' | 'saved';
function VoiceAddSheet({ kind, onClose }: { kind: VoiceKind; onClose: () => void }) {
  const office = useContext(OfficeContext) as { base: string; mayRes: (res: string, op: 'write') => boolean };
  const { base, mayRes } = office;
  const L = useL();
  const nav = useNavigate();
  const members = useMembers();
  const allowEvents = mayRes('events', 'write');
  const [lang, setLang] = useAiLang(L);
  const [step, setStep] = useState<Step>('speak');
  const [heard, setHeard] = useState('');
  const [typed, setTyped] = useState('');
  const [micState, setMicState] = useState<ListenState>('idle');
  const [micErr, setMicErr] = useState<string | null>(null);
  const [round, setRound] = useState(0); // a new round of listening ("Speak again")
  const [d, setD] = useState<Draft | null>(null);
  const [busy, setBusy] = useState<'save' | 'ai' | null>(null);
  const [aiNote, setAiNote] = useState<{ text: string; tone: 'ok' | 'warn' } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [saved, setSaved] = useState<{ resource: 'tasks' | 'events'; queued: boolean; summary: string } | null>(null);
  const [tried, setTried] = useState(false);
  const saving = useRef(false); // a quick second tap on Save must not save twice
  useMicCheck();
  const listenable = canRecognise() || canRecord();
  const scope = kind === 'event' ? 'event' : kind === 'task' ? 'task' : 'any';

  const understand = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const p = parseVoice(t, { today: indiaToday(), kind: scope });
    setD(toDraft({ ...p, text: t.replace(/\s+/g, ' ').slice(0, 600) }, members, L, allowEvents)); // the words exactly as heard
    setAiNote(null); setErr(null); setTried(false);
    setStep('check');
  };
  // Until the person picks someone, "assign to" follows the name heard (team members load a moment later).
  const auto = d && d.assignee === null ? doerOf(d.person, d.asg, members) : null;
  const assignee = d ? d.assignee ?? (auto ? String(auto.user_id) : '') : '';

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => (x ? { ...x, [k]: v } : x));
  const missing = d ? missingOf(d) : [];
  const speakAgain = () => { stopSpeaking(); setHeard(''); setTyped(''); setMicErr(null); setStep('speak'); setRound((r) => r + 1); };

  async function improve() {
    if (!d) return;
    setBusy('ai'); setAiNote(null);
    try {
      const r = await api.post<{ parse: VoiceParse; left: number }>(`${base}/voice/parse`, { text: d.text, lang, kind: scope, today: indiaToday() });
      const p = r.parse;
      setD((x) => {
        if (!x) return x;
        const nx = toDraft({ ...p, text: x.text }, members, L, allowEvents);
        return {
          ...x,
          kind: p.found.includes('kind') && allowEvents ? nx.kind : x.kind,
          eventType: p.found.includes('kind') ? nx.eventType : x.eventType,
          title: p.title || x.title, date: p.date || x.date, time: p.time || x.time, place: p.place || x.place, person: p.person || x.person,
          assignee: x.assignee, priority: p.priority ?? x.priority, approx: p.date ? false : x.approx, dayPart: p.dayPart ?? x.dayPart,
          asg: p.person ? p.assignee : x.asg,
        };
      });
      setAiNote({ text: V.improved[L], tone: 'ok' });
    } catch (e) {
      const a = e as ApiError;
      setAiNote({ text: (a.code === 'offline' || a.status === 0 ? V.aiOffline : a.status === 429 ? V.aiLimit : V.aiDown)[L], tone: 'warn' });
    } finally { setBusy(null); }
  }

  async function save() {
    if (!d || saving.current) return;
    setTried(true);
    if (missing.length) return;
    saving.current = true;
    setBusy('save'); setErr(null);
    stopSpeaking();
    try {
      let r: { id: string; _queued?: boolean };
      if (d.kind === 'task') {
        r = await api.post(`${base}/r/tasks`, {
          title: d.title.trim(), notes: d.notes.trim() || null, assigned_to: assignee || null, due_date: d.date || null, priority: d.priority,
        });
      } else {
        const when = new Date(`${d.date}T${d.time}`);
        r = await api.post(`${base}/r/events`, {
          title: d.title.trim(), kind: d.kind === 'meeting' ? 'meeting' : d.eventType, starts_at: isNaN(when.getTime()) ? `${d.date}T${d.time}` : when.toISOString(),
          place: d.place.trim() || null, host_name: d.person.trim() || null, notes: d.notes.trim() || null,
        });
      }
      const resource = d.kind === 'task' ? 'tasks' : 'events';
      notifyChanged(resource);
      const queued = !!r?._queued;
      if (!queued) toast((resource === 'tasks' ? V.savedTask : V.savedEvent)[L]); // a waiting entry gets its own message from the offline feature
      setSaved({ resource, queued, summary: summaryOf({ ...d, assignee }, L, members) });
      setStep('saved');
    } catch (e) {
      const a = e as ApiError;
      setErr(a.code === 'offline' || a.code === 'waiting' ? a.message : a.status === 403 ? V.noRight[L] : V.failed[L]);
    } finally { setBusy(null); saving.current = false; }
  }

  const title = (kind === 'task' ? V.titleTask : kind === 'event' ? V.titleEvent : V.titleAny)[L];
  const footer = step === 'check' && d ? (
    <div className="space-y-2">
      {tried && missing.length > 0 && <p className="flex items-center gap-1.5 text-xs font-medium text-amber-700"><AlertCircle size={14} /> {V.waitFor[L]}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn-primary min-h-11 flex-1 text-base sm:flex-none sm:px-6" onClick={save} disabled={busy !== null || (tried && missing.length > 0)} data-voice-save>
          {busy === 'save' ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />} {busy === 'save' ? V.saving[L] : V.save[L]}
        </button>
        {listenable && <button type="button" className="btn-outline min-h-11" onClick={speakAgain}><Mic size={16} /> {V.again[L]}</button>}
        <button type="button" className="btn-ghost min-h-11" onClick={onClose}>{V.cancel[L]}</button>
      </div>
    </div>
  ) : step === 'saved' ? (
    <div className="flex flex-wrap gap-2">
      <button type="button" className="btn-primary min-h-11 flex-1 sm:flex-none" onClick={speakAgain}><Plus size={18} /> {V.another[L]}</button>
      <button type="button" className="btn-outline min-h-11" onClick={() => {
        // The list takes the place of this sheet's Back step; on that list already, closing is enough (it has reloaded).
        const to = `${base}/${saved?.resource === 'tasks' ? 'tasks' : 'events'}`;
        if (window.location.pathname !== to) nav(to, { replace: backStepOnTop() });
        onClose();
      }}>
        {saved?.resource === 'tasks' ? <ListChecks size={16} /> : <CalendarDays size={16} />} {(saved?.resource === 'tasks' ? V.openTasks : V.openCal)[L]}
      </button>
      <button type="button" className="btn-ghost min-h-11" onClick={onClose}>{V.close[L]}</button>
    </div>
  ) : undefined;

  return (
    <Modal title={<span className="flex items-center gap-2"><Mic size={18} className="text-brand-600" /> {title}</span>} onClose={onClose} footer={footer}>
      {step === 'speak' && (
        <div className="space-y-4" data-voice-step="speak">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">{V.speakIn[L]}</span>
            <Segmented size="sm" value={lang} onChange={(v) => { setLang(v); setMicErr(null); setRound((r) => r + 1); }}
              items={(['mr', 'hi', 'en'] as Lang[]).map((k) => ({ k, l: LANG_NAME[k] }))} />
          </div>
          {listenable ? (
            <div className="flex flex-col items-center gap-3 py-2 text-center">
              {/* Listens at once only where the phone writes out speech itself; a recording for the server (an AI request) waits for a tap on the mic. */}
              <MicButton key={`${round}-${lang}`} lang={lang} big size={34} autoStart={canRecognise()}
                onText={(t, interim) => { setHeard(t); setMicErr(null); if (!interim) understand(t); }}
                onState={setMicState} onError={(_e, msg) => setMicErr(msg)} />
              <p className={`min-h-5 text-sm font-medium ${micState === 'listening' ? 'text-red-600' : 'text-slate-600'}`} aria-live="polite">
                {micState === 'listening' ? W.listening[L] : micState === 'working' ? W.working[L] : V.howTo[L]}
              </p>
              {heard && <p className="w-full rounded-xl bg-slate-50 px-3 py-2.5 text-left text-base leading-snug text-slate-900 ring-1 ring-slate-200" data-voice-heard>{heard}</p>}
              {micErr && <p className="w-full rounded-lg bg-amber-50 px-3 py-2 text-left text-sm text-amber-800" role="alert">{micErr}</p>}
            </div>
          ) : <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{V.noMic[L]}</p>}
          <div>
            <label className="label" htmlFor="voice-typed">{V.orType[L]}</label>
            <textarea id="voice-typed" rows={2} className="input resize-none text-base" value={typed} onChange={(e) => setTyped(e.target.value)} maxLength={600}
              placeholder={EXAMPLES[lang][0]} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); understand(typed); } }} />
            <button type="button" className="btn-primary mt-2 min-h-11 w-full" disabled={!typed.trim()} onClick={() => understand(typed)}>{V.next[L]}</button>
          </div>
          <div>
            <div className="mb-1.5 text-xs font-medium text-slate-500">{V.examples[L]}</div>
            <div className="flex flex-col gap-1.5">
              {EXAMPLES[lang].map((x) => (
                <button key={x} type="button" className="min-h-10 rounded-lg bg-slate-50 px-3 py-2 text-left text-sm text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100" onClick={() => setTyped(x)}>{x}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 'check' && d && (
        <div className="space-y-3.5" data-voice-step="check">
          <div className="rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{V.heard[L]}</div>
                <p className="line-clamp-4 break-words text-sm text-slate-800" title={d.text}>"{d.text}"</p>
              </div>
              <SpeakButton text={summaryOf({ ...d, assignee }, lang, members)} lang={lang} label={V.readBack[L]} className="btn-ghost btn-sm shrink-0 text-brand-700" />
            </div>
          </div>
          <p className="text-sm text-slate-600">{V.check[L]}</p>

          <div>
            <span className="label">{V.kind[L]}</span>
            <div className="grid grid-cols-3 gap-1.5" role="radiogroup">
              {(['task', 'event', 'meeting'] as VoiceItemKind[]).map((k) => {
                const I = KIND_ICON[k], on = d.kind === k, off = k !== 'task' && !allowEvents;
                return (
                  <button key={k} type="button" role="radio" aria-checked={on} disabled={off} onClick={() => set('kind', k)}
                    className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2 text-sm font-medium transition disabled:opacity-40 ${on ? 'border-brand-500 bg-brand-50 text-brand-800 ring-1 ring-brand-500' : 'border-slate-200 text-slate-700 hover:border-slate-300'}`}>
                    <I size={16} /> {V[k][L]}
                  </button>
                );
              })}
            </div>
            {!allowEvents && <p className="mt-1 text-xs text-slate-500">{V.noEventRole[L]}</p>}
          </div>

          <Field label={d.kind === 'task' ? V.taskTitle[L] : V.title[L]} need={!d.title.trim()} L={L} id="voice-title">
            <input id="voice-title" className={inputCls(!d.title.trim())} value={d.title} onChange={(e) => set('title', e.target.value)} maxLength={200} />
          </Field>

          {d.kind === 'event' && (
            <Field label={V.evType[L]} L={L} id="voice-evtype">
              <select id="voice-evtype" className="input" value={d.eventType} onChange={(e) => set('eventType', e.target.value as EventType)}>
                {EVENT_TYPES.filter((t) => t !== 'meeting').map((t) => <option key={t} value={t}>{word(EVENT_W, t, L)}</option>)}
              </select>
            </Field>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Field label={d.kind === 'task' ? V.due[L] : V.date[L]} need={d.kind !== 'task' ? !d.date : undefined} L={L} id="voice-date">
              <input id="voice-date" type="date" className={inputCls(d.kind !== 'task' && !d.date)} value={d.date} onChange={(e) => { set('date', e.target.value); set('approx', false); }} />
              {d.date && <p className="mt-1 text-xs text-slate-500">{formatDate(d.date, L, 'long_day')}</p>}
              {d.approx && <p className="mt-1 text-xs font-medium text-amber-700">{V.approx[L]}</p>}
            </Field>
            {d.kind !== 'task' ? (
              <Field label={V.time[L]} need={!d.time} L={L} id="voice-time">
                <input id="voice-time" type="time" className={inputCls(!d.time)} value={d.time} onChange={(e) => set('time', e.target.value)} />
                {d.time && <p className="mt-1 text-xs text-slate-500">{ampm(d.time, L)}</p>}
              </Field>
            ) : (
              <Field label={V.priority[L]} L={L} id="voice-priority">
                <select id="voice-priority" className="input" value={d.priority} onChange={(e) => set('priority', e.target.value as Priority)}>
                  {PRIORITY_OPTS.map((p) => <option key={p} value={p}>{word(PRIORITY_W, p, L)}</option>)}
                </select>
              </Field>
            )}
          </div>
          {d.kind !== 'task' && !d.time && (
            <div className="-mt-1">
              <div className="mb-1 text-xs text-slate-500">{V.pickTime[L]}</div>
              <div className="flex flex-wrap gap-1.5">
                {TIME_CHIPS[d.dayPart ?? 'any'].map((t) => (
                  <button key={t} type="button" className="min-h-10 rounded-full bg-brand-50 px-3 text-sm font-medium text-brand-800 ring-1 ring-brand-200 hover:bg-brand-100" onClick={() => set('time', t)}>{ampm(t, L)}</button>
                ))}
              </div>
            </div>
          )}

          {d.kind === 'task' ? (
            <Field label={V.assign[L]} L={L} id="voice-assign">
              <select id="voice-assign" className="input" value={assignee} onChange={(e) => set('assignee', e.target.value)}>
                <option value="">{V.nobody[L]}</option>
                {members.filter(canTake('tasks', assignee)).map((m) => <option key={String(m.user_id)} value={String(m.user_id)}>{String(m.full_name ?? '')}</option>)}
              </select>
              {assignee && d.person && d.assignee === null && <p className="mt-1 text-xs text-emerald-700">{V.teamMatch[L]}: "{d.person}"</p>}
            </Field>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={V.place[L]} L={L} id="voice-place">
                <input id="voice-place" className="input" value={d.place} onChange={(e) => set('place', e.target.value)} maxLength={200} />
              </Field>
              <Field label={V.withWhom[L]} L={L} id="voice-person">
                <input id="voice-person" className="input" value={d.person} onChange={(e) => set('person', e.target.value)} maxLength={120} />
              </Field>
            </div>
          )}

          <Field label={V.notes[L]} L={L} id="voice-notes">
            <textarea id="voice-notes" rows={2} className="input resize-y text-sm" value={d.notes} onChange={(e) => set('notes', e.target.value)} maxLength={2000} />
          </Field>

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
            <button type="button" className="btn-ai btn-sm min-h-10" onClick={improve} disabled={busy !== null} data-voice-ai>
              {busy === 'ai' ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />} {busy === 'ai' ? V.improving[L] : V.improve[L]}
            </button>
            <button type="button" className="btn-ghost btn-sm min-h-10" onClick={() => understand(d.text)}><RotateCcw size={14} /> {V.reset[L]}</button>
          </div>
          {aiNote && <p ref={(el) => el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })} className={`rounded-lg px-3 py-2 text-sm ${aiNote.tone === 'ok' ? 'bg-violet-50 text-violet-800' : 'bg-amber-50 text-amber-800'}`} role="status">{aiNote.text}</p>}
          {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{err}</p>}
        </div>
      )}

      {step === 'saved' && saved && (
        <div className="flex flex-col items-center gap-3 py-4 text-center" data-voice-step="saved">
          <CheckCircle2 size={44} className="text-emerald-600" />
          <div className="text-lg font-semibold text-slate-900">{saved.queued ? V.savedPhone[L] : (saved.resource === 'tasks' ? V.savedTask : V.savedEvent)[L]}</div>
          {saved.queued && <QueuedMark row={{ id: 'voice', _queued: true }} />}
          <p className="max-w-sm text-sm text-slate-600">{saved.summary}</p>
        </div>
      )}
    </Modal>
  );
}
const inputCls = (need: boolean) => `input ${need ? 'border-amber-400 bg-amber-50/40 ring-2 ring-amber-200' : ''}`;
function Field({ label, need, L, id, children }: { label: string; need?: boolean; L: Lang; id: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label className="label flex items-center justify-between gap-2" htmlFor={id}>
        <span>{label}{need !== undefined && <span className="text-red-500"> *</span>}</span>
        {need && <span className="font-semibold text-amber-700">{V.notHeard[L]}</span>}
      </label>
      {children}
    </div>
  );
}

// ---------- Settings ----------
const S = {
  title: T('Voice', 'आवाज', 'आवाज़'),
  about: T('Speak instead of typing in the assistant and in "Speak to add", and hear answers read aloud.', 'सहाय्यकात आणि "बोलून जोडा" मध्ये टाईप करण्याऐवजी बोला, आणि उत्तरे वाचून ऐका.', 'सहायक में और "बोलकर जोड़ें" में टाइप करने की जगह बोलें, और जवाब पढ़कर सुनें.'),
  read: T('Read answers aloud', 'उत्तरे मोठ्याने वाचा', 'जवाब पढ़कर सुनाएँ'),
  readHint: T('The assistant reads each new answer by itself. Tap Stop to end it.', 'सहाय्यक प्रत्येक नवीन उत्तर आपोआप वाचतो. थांबवण्यासाठी "थांबा" दाबा.', 'सहायक हर नया जवाब अपने आप पढ़ता है. रोकने के लिए "रोकें" दबाएँ.'),
  speed: T('Speaking speed', 'वाचण्याचा वेग', 'पढ़ने की गति'),
  slow: T('Slow', 'हळू', 'धीमी'), normal: T('Normal', 'साधारण', 'सामान्य'), fast: T('Fast', 'जलद', 'तेज़'),
  test: T('Test', 'तपासा', 'जाँचें'),
  canHear: T('Listens on this phone, words appear as you speak.', 'या फोनवर ऐकतो, बोलता बोलता शब्द दिसतात.', 'इस फ़ोन पर सुनता है, बोलते-बोलते शब्द दिखते हैं.'),
  hearServer: T('Records and sends to the office server to write out (counts as an AI request).', 'रेकॉर्ड करून लिहून घेण्यासाठी कार्यालयाच्या सर्व्हरला पाठवतो (एक AI विनंती मोजली जाते).', 'रिकॉर्ड करके लिखने के लिए कार्यालय के सर्वर को भेजता है (एक AI अनुरोध गिना जाता है).'),
  noHear: T('Cannot listen on this phone. Type instead.', 'या फोनवर ऐकता येत नाही. टाईप करा.', 'इस फ़ोन पर सुना नहीं जा सकता. टाइप करें.'),
  voice: T('Voice', 'आवाज', 'आवाज़'),
  borrowed: T('No Marathi voice on this phone: read with a Hindi voice.', 'या फोनवर मराठी आवाज नाही: हिंदी आवाजात वाचले जाईल.', 'इस फ़ोन पर मराठी आवाज़ नहीं है: हिंदी आवाज़ में पढ़ा जाएगा.'),
  borrowedHi: T('No Hindi voice on this phone: read with a Marathi voice.', 'या फोनवर हिंदी आवाज नाही: मराठी आवाजात वाचले जाईल.', 'इस फ़ोन पर हिंदी आवाज़ नहीं है: मराठी आवाज़ में पढ़ा जाएगा.'),
  noVoice: T('No voice for this language on this phone, so answers are not read aloud. On Android you can add one in Settings › Text-to-speech.', 'या फोनवर या भाषेचा आवाज नाही, म्हणून उत्तरे वाचली जाणार नाहीत. Android वर सेटिंग › Text-to-speech मध्ये जोडता येतो.', 'इस फ़ोन पर इस भाषा की आवाज़ नहीं है, इसलिए जवाब पढ़े नहीं जाएँगे. Android पर सेटिंग › Text-to-speech में जोड़ सकते हैं.'),
  heardTest: T('Heard', 'ऐकले', 'सुना'),
  sample: { mr: 'नमस्कार. उद्या सकाळी दहा वाजता तहसील कार्यालयात बैठक आहे.', hi: 'नमस्ते. कल सुबह दस बजे तहसील कार्यालय में बैठक है.', en: 'Hello. The meeting at the tehsil office is tomorrow at ten in the morning.' } as L3,
  saved: T('Saved', 'जतन केले', 'सहेजा गया'),
};
const RATES = [{ k: '0.8', v: 0.8 }, { k: '1', v: 1 }, { k: '1.2', v: 1.2 }];

/** Card on Settings › This phone: "read answers aloud", speaking speed, and a short test per language. */
export function VoiceSettingsCard() {
  const L = useL();
  useVoices();
  useMicCheck();
  const office = useContext(OfficeContext) as { base?: string } | null;
  const [p, setP] = useState(voicePrefs);
  const [heard, setHeard] = useState<Partial<Record<Lang, string>>>({});
  const now = useSpeaking();
  const keyBase = useId();
  const save = (np: typeof p) => { setP(np); setPref('voice', np); toast(S.saved[L]); };
  const rateKey = RATES.reduce((a, r) => (Math.abs(r.v - p.rate) < Math.abs(a.v - p.rate) ? r : a), RATES[1]).k;
  const hearMode = canRecognise() ? 'own' : canRecord() && office?.base ? 'server' : 'none';
  return (
    <div className="card p-4" data-voice-settings>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800"><Volume2 size={16} className="text-brand-600" /> {S.title[L]}</h3>
      <p className="mt-1 text-xs text-slate-500">{S.about[L]}</p>
      <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-3 py-2.5">
        <input type="checkbox" className="h-5 w-5 shrink-0 accent-[var(--color-brand-600)]" checked={p.read} onChange={(e) => save({ ...p, read: e.target.checked })} />
        <span className="min-w-0">
          <span className="block text-sm font-medium text-slate-900">{S.read[L]}</span>
          <span className="block text-xs text-slate-500">{S.readHint[L]}</span>
        </span>
      </label>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-slate-700">{S.speed[L]}</span>
        <Segmented value={rateKey} onChange={(k) => save({ ...p, rate: Number(k) })} items={[{ k: '0.8', l: S.slow[L] }, { k: '1', l: S.normal[L] }, { k: '1.2', l: S.fast[L] }]} />
      </div>
      <div className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200">
        {(['mr', 'hi', 'en'] as Lang[]).map((l) => {
          const v = pickVoice(l), key = `${keyBase}-${l}`, on = now === key;
          return (
            <div key={l} className="flex items-start gap-3 px-3 py-2.5" data-voice-lang={l}>
              <div className="min-w-0 flex-1 text-xs">
                <div className="text-sm font-semibold text-slate-900">{LANG_NAME[l]}</div>
                <div className={`mt-0.5 flex items-start gap-1 ${hearMode === 'none' ? 'text-amber-700' : 'text-slate-600'}`}>
                  {hearMode === 'none' ? <MicOff size={13} className="mt-0.5 shrink-0" /> : <Mic size={13} className="mt-0.5 shrink-0" />}
                  <span>{(hearMode === 'own' ? S.canHear : hearMode === 'server' ? S.hearServer : S.noHear)[L]}</span>
                </div>
                <div className={`mt-0.5 flex items-start gap-1 ${v ? 'text-slate-600' : 'text-amber-700'}`}>
                  <Volume2 size={13} className="mt-0.5 shrink-0" />
                  <span>{v ? `${S.voice[L]}: ${v.voice.name}${v.borrowed ? `. ${(l === 'mr' ? S.borrowed : S.borrowedHi)[L]}` : ''}` : S.noVoice[L]}</span>
                </div>
                {heard[l] && <div className="mt-1 rounded bg-slate-50 px-2 py-1 text-slate-800">{S.heardTest[L]}: "{heard[l]}"</div>}
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <MicButton lang={l} size={18} onText={(t) => setHeard((h) => ({ ...h, [l]: t }))} />
                <button type="button" className="btn-outline btn-sm min-h-10" disabled={!v} aria-pressed={on}
                  onClick={() => (on ? stopSpeaking() : speak(S.sample[l], l, { key, rate: p.rate }))}>
                  {on ? <Square size={12} fill="currentColor" /> : <Volume2 size={14} />} {on ? W.stop[L] : S.test[L]}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
