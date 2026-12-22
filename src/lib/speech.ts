// Speech to text and text to speech in Marathi, Hindi and English. (Owned by the voice feature.)
// Listening: the browser's own speech recognition first (free, instant, words appear while speaking). Where the browser has
// none, the phone records a short clip and the server writes it out (an AI request, only when the person tapped the mic).
// Speaking: the phone's own voices. Marathi is read with a Hindi voice when the phone has no Marathi voice.
import { useEffect, useState } from 'react';
import type { Lang } from './format';
import { api, ApiError } from './api';
import { getPref } from './prefs';

export const SPEECH_LANG: Record<Lang, string> = { mr: 'mr-IN', hi: 'hi-IN', en: 'en-IN' };

// ---------- Listening ----------
type RecAlt = { transcript: string };
type RecResult = { isFinal: boolean; length: number; [i: number]: RecAlt };
type RecEvent = { resultIndex: number; results: { length: number; [i: number]: RecResult } };
type Recognition = {
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: RecEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart?: (() => void) | null;
};
type RecCtor = new () => Recognition;
const recCtor = (): RecCtor | null => {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};
// A browser can have the speech parts and still no microphone (a computer without one, test browsers): then the mic is
// not shown. Browsers say which kinds of devices they have even before the person is asked for permission.
let noMic = false;
const MIC_EVENT = 'neta:mic';
function checkMic() {
  const md = typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined;
  if (!md?.enumerateDevices) return;
  md.enumerateDevices().then((list) => {
    const none = !list.some((d) => d.kind === 'audioinput');
    if (none !== noMic) { noMic = none; window.dispatchEvent(new Event(MIC_EVENT)); }
  }).catch(() => { /* unknown: keep the mic */ });
}
if (typeof window !== 'undefined') {
  checkMic();
  try { navigator.mediaDevices?.addEventListener?.('devicechange', checkMic); } catch { /* old browsers */ }
}
/** Re-renders when it becomes known whether this device has a microphone. */
export function useMicCheck() {
  const [, set] = useState(0);
  useEffect(() => {
    const h = () => set((n) => n + 1);
    window.addEventListener(MIC_EVENT, h);
    return () => window.removeEventListener(MIC_EVENT, h);
  }, []);
}
/** The browser can write out speech itself (words appear while speaking). */
export const canRecognise = () => !!recCtor() && !noMic;
/** The phone can record a clip for the server to write out. */
export const canRecord = () => typeof window !== 'undefined' && typeof MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && !noMic;

/** Can this device listen at all (browser recognition, or recording for the server)? */
export function canListen(): boolean { return canRecognise() || canRecord(); }

/** Why listening stopped without words. */
export type ListenError = 'denied' | 'nothing' | 'offline' | 'nomic' | 'unsupported' | 'noai' | 'limit' | 'server' | 'long';
export type ListenState = 'listening' | 'working' | 'idle';
export type ListenOpts = {
  lang: Lang;
  /** The office path (`/o/<id>`), needed only when the clip goes to the server. */
  base?: string;
  /** The words so far (the whole sentence, not just the new part). `interim` is true while still listening. */
  onText: (text: string, interim: boolean) => void;
  onState?: (s: ListenState) => void;
  onError?: (e: ListenError) => void;
};
export type ListenHandle = { stop: () => void; cancel: () => void };

/** Longest clip sent to the server, and its largest size. */
export const MAX_CLIP_SECONDS = 60;
export const MAX_CLIP_BYTES = 2 * 1024 * 1024;

let current: ListenHandle | null = null;
/** Starts listening; anything already listening is cancelled first. Returns null when this device cannot listen. */
export function listen(o: ListenOpts): ListenHandle | null {
  current?.cancel();
  current = null;
  const h = canRecognise() ? viaBrowser(o) : canRecord() && o.base ? viaServer(o) : null;
  current = h;
  return h;
}
export function stopListening() { current?.stop(); }

function viaBrowser(o: ListenOpts): ListenHandle {
  const Ctor = recCtor()!;
  const r = new Ctor();
  r.lang = SPEECH_LANG[o.lang];
  r.interimResults = true;
  r.continuous = false; // stops by itself after a pause
  r.maxAlternatives = 1;
  let text = '', failed = false, cancelled = false, ended = false;
  // Some browsers have recognition that never starts and never fails: give up after a while instead of listening forever.
  let started = false;
  const watch = window.setTimeout(() => {
    if (started || ended || cancelled) return;
    failed = true;
    o.onError?.('nothing');
    try { r.abort(); } catch { /* already stopped */ }
    finish();
  }, 10000);
  const finish = () => {
    if (ended) return;
    ended = true;
    window.clearTimeout(watch);
    if (current === handle) current = null;
    if (!cancelled) {
      if (text) o.onText(text, false);
      else if (!failed) o.onError?.('nothing');
    }
    o.onState?.('idle');
  };
  r.onresult = (e) => {
    started = true;
    let s = '';
    for (let i = 0; i < e.results.length; i++) s += (s && !/\s$/.test(s) ? ' ' : '') + (e.results[i][0]?.transcript ?? '');
    text = s.replace(/\s+/g, ' ').trim();
    if (text && !cancelled) o.onText(text, true);
  };
  r.onerror = (e) => {
    const map: Record<string, ListenError> = {
      'not-allowed': 'denied', 'service-not-allowed': 'unsupported', 'no-speech': 'nothing', network: 'offline', 'audio-capture': 'nomic',
      'language-not-supported': 'unsupported', 'bad-grammar': 'unsupported',
    };
    if (e.error === 'aborted') return;
    failed = true;
    if (!cancelled) o.onError?.(map[e.error] ?? 'nothing');
  };
  r.onend = finish;
  r.onstart = () => { started = true; };
  const handle: ListenHandle = {
    stop: () => { try { r.stop(); } catch { finish(); } },
    cancel: () => { cancelled = true; try { r.abort(); } catch { /* already stopped */ } finish(); },
  };
  try { r.start(); o.onState?.('listening'); } catch { failed = true; o.onError?.('unsupported'); finish(); }
  return handle;
}

function viaServer(o: ListenOpts): ListenHandle {
  let cancelled = false, stopped = false, rec: MediaRecorder | null = null, stream: MediaStream | null = null, ctx: AudioContext | null = null;
  let timer = 0;
  const chunks: Blob[] = [];
  let started = Date.now();
  let spoke = false, lastLoud = 0;
  const cleanup = () => {
    window.clearInterval(timer);
    stream?.getTracks().forEach((t) => t.stop());
    ctx?.close().catch(() => {});
    ctx = null;
  };
  const done = () => { if (current === handle) current = null; o.onState?.('idle'); };
  const stop = () => {
    if (stopped) return;
    stopped = true;
    if (rec && rec.state !== 'inactive') rec.stop(); else { cleanup(); done(); }
  };
  const handle: ListenHandle = { stop, cancel: () => { cancelled = true; stop(); } };

  (async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e) {
      const n = (e as DOMException)?.name;
      o.onError?.(n === 'NotFoundError' || n === 'OverconstrainedError' ? 'nomic' : 'denied');
      done();
      return;
    }
    if (cancelled || stopped) { cleanup(); done(); return; }
    started = Date.now(); // not from the tap: the person may first have read the question whether the microphone may be used
    const mime = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/aac'].find((m) => MediaRecorder.isTypeSupported?.(m));
    try {
      rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : { audioBitsPerSecond: 32000 });
    } catch {
      cleanup(); o.onError?.('unsupported'); done(); return;
    }
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = async () => {
      cleanup();
      if (cancelled) { done(); return; }
      const type = (rec?.mimeType || mime || 'audio/webm').split(';')[0];
      const blob = new Blob(chunks, { type });
      const seconds = Math.round((Date.now() - started) / 1000);
      if (!spoke && blob.size < 4000) { o.onError?.('nothing'); done(); return; }
      if (blob.size > MAX_CLIP_BYTES) { o.onError?.('long'); done(); return; }
      o.onState?.('working');
      try {
        const fd = new FormData();
        fd.append('audio', blob, `voice.${type.includes('mp4') || type.includes('aac') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm'}`);
        fd.append('seconds', String(seconds));
        const r = await api.post<{ text: string }>(`${o.base}/voice/transcribe?lang=${o.lang}`, fd);
        const text = String(r.text ?? '').replace(/\s+/g, ' ').trim();
        if (cancelled) { done(); return; }
        if (text) o.onText(text, false); else o.onError?.('nothing');
      } catch (e) {
        const err = e as ApiError;
        o.onError?.(err.code === 'offline' || err.status === 0 ? 'offline' : err.status === 429 ? 'limit' : err.code === 'no_ai' ? 'noai' : err.code === 'too_long' ? 'long' : 'server');
      }
      done();
    };
    rec.start(250);
    o.onState?.('listening');
    // Stop by itself: after a pause once something was said, after 8 seconds of silence, and at the time limit.
    try {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        ctx = new AC();
        const an = ctx.createAnalyser();
        an.fftSize = 1024;
        ctx.createMediaStreamSource(stream).connect(an);
        const buf = new Float32Array(an.fftSize);
        timer = window.setInterval(() => {
          an.getFloatTimeDomainData(buf);
          let sum = 0;
          for (const v of buf) sum += v * v;
          const rms = Math.sqrt(sum / buf.length), now = Date.now();
          if (rms > 0.02) { spoke = true; lastLoud = now; }
          if ((spoke && now - lastLoud > 1800) || (!spoke && now - started > 8000) || now - started > MAX_CLIP_SECONDS * 1000) stop();
        }, 150);
      } else {
        spoke = true;
        timer = window.setInterval(() => { if (Date.now() - started > MAX_CLIP_SECONDS * 1000) stop(); }, 500);
      }
    } catch {
      spoke = true;
      timer = window.setInterval(() => { if (Date.now() - started > MAX_CLIP_SECONDS * 1000) stop(); }, 500);
    }
  })();
  return handle;
}

// ---------- Speaking ----------
const synth = (): SpeechSynthesis | null => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);
let voices: SpeechSynthesisVoice[] = [];
const VOICES_EVENT = 'neta:voices';
const SPEAKING_EVENT = 'neta:speaking';
function loadVoices() {
  const s = synth();
  if (!s) return;
  try { voices = s.getVoices() ?? []; } catch { voices = []; }
  window.dispatchEvent(new Event(VOICES_EVENT));
}
if (synth()) {
  loadVoices();
  const s = synth()!;
  if (typeof s.addEventListener === 'function') s.addEventListener('voiceschanged', loadVoices);
  else (s as unknown as { onvoiceschanged: () => void }).onvoiceschanged = loadVoices;
}

const langOf = (v: SpeechSynthesisVoice) => String(v.lang || '').replace('_', '-').toLowerCase();
const rank = (v: SpeechSynthesisVoice) => {
  const online = typeof navigator === 'undefined' || navigator.onLine !== false;
  // Better sounding voices first when there is network; on-phone voices when there is none.
  const good = /google|natural|online|enhanced|premium|neural/i.test(v.name) ? 2 : 0;
  return (online ? good : v.localService ? 3 : 0) + (v.localService ? 1 : 0) + (v.default ? 0.5 : 0);
};
const best = (list: SpeechSynthesisVoice[]) => [...list].sort((a, b) => rank(b) - rank(a))[0] ?? null;

export type VoicePick = { voice: SpeechSynthesisVoice; /** Marathi read with a Hindi voice (or the other way round). */ borrowed: boolean };
/** The best voice on this phone for a language, or null when there is none that can read it. */
export function pickVoice(lang: Lang): VoicePick | null {
  if (!synth() || !voices.length) return null;
  const by = (re: RegExp) => voices.filter((v) => re.test(langOf(v)));
  if (lang === 'en') {
    const v = best(by(/^en-in/)) ?? best(by(/^en/));
    return v ? { voice: v, borrowed: false } : null;
  }
  const own = best(by(lang === 'mr' ? /^mr/ : /^hi/));
  if (own) return { voice: own, borrowed: false };
  // Same script, quite understandable: Marathi with a Hindi voice, Hindi with a Marathi voice.
  const other = best(by(lang === 'mr' ? /^hi/ : /^mr/));
  return other ? { voice: other, borrowed: true } : null;
}

/** Can this device read text aloud in this language? */
export function canSpeak(lang: Lang): boolean { return !!pickVoice(lang); }

/** Re-renders when the phone's voices become known (they load a moment after the page). */
export function useVoices() {
  const [, set] = useState(0);
  useEffect(() => {
    const h = () => set((n) => n + 1);
    window.addEventListener(VOICES_EVENT, h);
    return () => window.removeEventListener(VOICES_EVENT, h);
  }, []);
  return voices;
}

/** Text ready to be read: no markdown symbols, links, emoji or table lines. */
export function speechText(text: string): string {
  return String(text ?? '')
    .replace(/\[([^\]]+)\]\((?:[^)]+)\)/g, '$1')
    .replace(/\bhttps?:\/\/\S+|\bwww\.\S+/gi, ' ')
    .replace(/\S+@\S+\.\S+/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^\s{0,3}(?:#{1,6}|>|[-*+•]|\d+[.)])\s+/gm, '')
    .replace(/[*_`~#|]+/g, ' ')
    .replace(/^[\s:-]{3,}$/gm, ' ')
    .replace(/\p{Extended_Pictographic}|\u{FE0F}|\u{200D}|[⚠✦→←↑↓]/gu, ' ')
    .replace(/[—–]/g, ', ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim();
}
/** Sentence-sized pieces (some browsers stop reading a long text part way). */
export function speechPieces(text: string, max = 180): string[] {
  const out: string[] = [];
  for (const line of speechText(text).split(/\n+/)) {
    const sentences = line.split(/(?<=[.!?।॥])\s+/);
    let cur = '';
    const push = (s: string) => { const t = s.trim(); if (t && /[\p{L}\p{N}]/u.test(t)) out.push(t); };
    for (const s of sentences) {
      if (s.length > max) {
        push(cur); cur = '';
        let rest = s;
        while (rest.length > max) {
          let at = Math.max(rest.lastIndexOf(', ', max), rest.lastIndexOf('; ', max));
          if (at < max / 3) at = rest.lastIndexOf(' ', max);
          if (at < max / 3) at = max;
          push(rest.slice(0, at + 1));
          rest = rest.slice(at + 1);
        }
        cur = rest;
      } else if ((cur + ' ' + s).length > max) { push(cur); cur = s; } else cur = cur ? `${cur} ${s}` : s;
    }
    push(cur);
  }
  return out;
}

export type VoicePrefs = { read: boolean; rate: number };
/** "Read answers aloud" and speaking speed, kept with the person's settings (prefs key 'voice'). */
export function voicePrefs(): VoicePrefs {
  const p = getPref<Partial<VoicePrefs> | null>('voice', null) ?? {};
  const rate = Number(p.rate);
  return { read: p.read === true, rate: rate >= 0.5 && rate <= 2 ? rate : 1 };
}

let speakingKey: string | null = null;
let seq = 0;
let held: SpeechSynthesisUtterance[] = []; // kept so the browser does not drop them before they are read
const setSpeaking = (k: string | null) => { speakingKey = k; window.dispatchEvent(new CustomEvent(SPEAKING_EVENT, { detail: { key: k } })); };
/** Which button's text is being read now (null: nothing). */
export const speakingNow = () => speakingKey;

/** Read text aloud. Stops anything already being read. `key` names who asked (to show a stop button there). */
export function speak(text: string, lang: Lang, opts: { key?: string; rate?: number; onEnd?: () => void } = {}): void {
  const s = synth();
  const busy = !!s && (s.speaking || s.pending);
  stopSpeaking();
  const pick = pickVoice(lang);
  const pieces = speechPieces(text);
  if (!s || !pick || !pieces.length) { opts.onEnd?.(); return; }
  const token = ++seq;
  const rate = opts.rate ?? voicePrefs().rate;
  const end = () => { if (token !== seq) return; held = []; setSpeaking(null); opts.onEnd?.(); };
  held = pieces.map((p, i) => {
    const u = new SpeechSynthesisUtterance(p);
    try { u.voice = pick.voice; } catch { /* some browsers only take their own voice objects */ }
    u.lang = pick.voice.lang || SPEECH_LANG[lang];
    u.rate = rate;
    if (i === pieces.length - 1) u.onend = end;
    u.onerror = (e) => { if ((e as SpeechSynthesisErrorEvent).error !== 'interrupted' && (e as SpeechSynthesisErrorEvent).error !== 'canceled') end(); };
    return u;
  });
  setSpeaking(opts.key ?? 'any');
  const go = () => {
    if (token !== seq) return;
    // Chrome sometimes stays paused after an earlier cancel.
    try { s.resume(); } catch { /* nothing to resume */ }
    for (const u of held) s.speak(u);
  };
  // Some phones drop what is spoken right after a cancel: give the cancel a moment.
  if (busy) window.setTimeout(go, 80); else go();
}
export function stopSpeaking(): void {
  seq++;
  held = [];
  try { synth()?.cancel(); } catch { /* nothing playing */ }
  if (speakingKey !== null) setSpeaking(null);
}
/** The key being read now, kept up to date. */
export function useSpeaking(): string | null {
  const [k, setK] = useState<string | null>(speakingKey);
  useEffect(() => {
    const h = (e: Event) => setK((e as CustomEvent<{ key: string | null }>).detail.key);
    window.addEventListener(SPEAKING_EVENT, h);
    return () => window.removeEventListener(SPEAKING_EVENT, h);
  }, []);
  return k;
}
