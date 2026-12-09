// Voice (owned by the voice feature): speech to text when the browser cannot do it, and reading a spoken
// sentence into a task, event or meeting for the user to confirm.
// Both are AI requests, made only when the person taps (the mic, or "Improve with AI"), and both count against the
// office's daily AI limit. The rule-based reader (shared/voiceParse.ts) runs on the phone and needs neither.
import type { Hono } from 'hono';
import type { Env } from './lib';
import { b64 } from './lib';
import { type Vars, HttpError, bad, body, istToday, str } from './http';
import { checkAiQuota, complete, logAiUse, officeLine } from './ai';
import { newMeter } from './aiConfig';
import { normalizeParse, type VoiceItemKind } from '../shared/voiceParse';

type L = 'mr' | 'hi' | 'en';
const LANGS: L[] = ['mr', 'hi', 'en'];
const LANG_NAME: Record<L, string> = { mr: 'Marathi', hi: 'Hindi', en: 'English' };
/** A short sample in the language helps the speech model keep to the right script. */
const PROMPT: Record<L, string> = {
  mr: 'नमस्कार. उद्या सकाळी दहा वाजता तहसील कार्यालयात बैठक आहे.',
  hi: 'नमस्ते. कल सुबह दस बजे तहसील कार्यालय में बैठक है.',
  en: 'Hello. Meeting at the tehsil office tomorrow at 10 am.',
};
const MAX_BYTES = 2 * 1024 * 1024;
const MAX_SECONDS = 60;
const AUDIO_TYPES = /^audio\/(?:webm|ogg|mp4|mpeg|mp3|wav|x-wav|wave|aac|x-m4a|m4a|3gpp|amr|flac)$|^video\/(?:webm|mp4)$/;
const WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const pickLang = (v: unknown): L => (LANGS.includes(String(v) as L) ? (String(v) as L) : 'mr');
const noAi = () => new HttpError(503, 'Writing out speech is not available right now. Please type instead.', 'no_ai');

/** The first {...} block of an answer, read as JSON; null when there is none. */
function jsonIn(raw: string): unknown {
  const s = raw.replace(/```(?:json)?/gi, '');
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(s.slice(a, b + 1)); } catch { return null; }
}

export function registerVoice(app: Hono<{ Bindings: Env; Variables: Vars }>) {
  // A recorded clip (multipart field "audio", at most 60 seconds / 2 MB) written out as text. ?lang=mr|hi|en
  app.post('/o/:officeId/voice/transcribe', async (c) => {
    const lang = pickLang(c.req.query('lang'));
    if (Number(c.req.header('content-length') ?? 0) > MAX_BYTES + 64 * 1024) throw new HttpError(413, 'Please keep it under one minute.', 'too_long');
    let form: FormData;
    try { form = await c.req.formData(); } catch { throw bad('Please send the recording as a file.'); }
    const file = form.get('audio');
    if (!(file instanceof File)) throw bad('No recording was received.');
    const type = (file.type || '').split(';')[0].trim().toLowerCase();
    if (!AUDIO_TYPES.test(type)) throw new HttpError(415, 'This kind of recording cannot be read. Please try again.', 'bad_audio');
    if (file.size < 500) throw new HttpError(400, 'The recording is empty. Please speak again.', 'empty');
    const secs = Number(form.get('seconds'));
    if (file.size > MAX_BYTES || (Number.isFinite(secs) && secs > MAX_SECONDS + 2)) throw new HttpError(413, 'Please keep it under one minute.', 'too_long');
    if (!c.env.AI) throw noAi();
    const used = await checkAiQuota(c);
    let text = '';
    try {
      const out = await c.env.AI.run('@cf/openai/whisper-large-v3-turbo', {
        audio: b64(await file.arrayBuffer()),
        task: 'transcribe',
        language: lang,
        vad_filter: true,
        initial_prompt: PROMPT[lang],
        condition_on_previous_text: false,
      });
      text = String((out as { text?: unknown })?.text ?? '');
    } catch (e) {
      console.error('voice transcribe failed', (e as Error).message);
      throw noAi();
    }
    // The sample sentence must never come back as if it had been said.
    text = text.replace(PROMPT[lang], '').replace(/[—–]/g, '-').replace(/\s+/g, ' ').trim().slice(0, 1000);
    const left = await logAiUse(c, 'transcribe', used);
    return c.json({ text, left });
  });

  // "Improve with AI" on the speak-to-add card: the same fields the rules find, read by AI from the words heard.
  app.post('/o/:officeId/voice/parse', async (c) => {
    const b = await body(c);
    const text = str(b.text, 600);
    if (!text) throw bad('Please say or type something first.');
    const lang = pickLang(b.lang);
    const kind = String(b.kind ?? 'any');
    const fallback: VoiceItemKind = kind === 'event' ? 'event' : kind === 'meeting' ? 'meeting' : 'task';
    const today = /^\d{4}-\d{2}-\d{2}$/.test(String(b.today ?? '')) && Math.abs(Date.parse(String(b.today)) - Date.parse(istToday())) < 2 * 864e5 ? String(b.today) : istToday();
    const wd = WEEKDAY[new Date(`${today}T00:00:00Z`).getUTCDay()];
    const used = await checkAiQuota(c);
    const office = await c.env.DB.prepare('SELECT name, leader_name, level, state, district, constituency, party FROM offices WHERE id = ?')
      .bind(c.get('office').id).first<Record<string, string>>();
    const system = [
      'You read one short sentence that a person in an Indian elected representative\'s office spoke into their phone, in Marathi, Hindi or English (or mixed, or Marathi/Hindi typed in English letters), to add a task, an event or a meeting.',
      officeLine(office ?? {}),
      `Today is ${wd}, ${today} (India). Work out dates from today. "उद्या" / "कल" (about the future) / "tomorrow" is today + 1, "परवा" / "परसों" is today + 2, "येत्या सोमवारी" / "अगले सोमवार" / "next Monday" is the next such weekday after today.`,
      'Return strict JSON only, no other text, with exactly these keys:',
      '{"kind":"task|event|meeting","eventType":"meeting|janata_darbar|program|inauguration|wedding|funeral|festival|visit|party|other","title":"<short title in the words and language used>","date":"YYYY-MM-DD or null","time":"HH:MM (24 hours) or null","dayPart":"morning|afternoon|evening|night or null","place":"<place or null>","person":"<person named, or null>","assignee":true|false,"priority":"urgent|high or null"}',
      'kind: "task" for things to do and reminders, "meeting" for a meeting with someone, "event" for programmes, functions, weddings, funerals, festivals, visits and rallies.',
      'Rules: never guess a date or time that was not said: use null. "सकाळी" / "सुबह" is morning, "दुपारी" / "दोपहर" afternoon, "संध्याकाळी" / "शाम" evening, "रात्री" / "रात" night; "साडे" / "साढ़े" adds half an hour, "सव्वा" / "सवा" a quarter, "पावणे" / "पौने" a quarter less.',
      'The title must not repeat the date, time or urgency words. Keep names and places exactly as said. assignee is true only when the person is told to do the work ("Ramesh la sanga", "tell Ramesh to", "assign to"). No long dashes.',
      kind !== 'any' ? `If the kind is not clear, use "${fallback}".` : '',
    ].filter(Boolean).join('\n');
    let raw: string;
    const meter = newMeter();
    try {
      raw = await complete(c.env, system, [{ role: 'user', content: `Language chosen: ${LANG_NAME[lang]}\nSentence: ${text}` }], { maxTokens: 600, meter });
    } catch (e) {
      console.error('voice parse AI failed', (e as Error).message);
      throw new HttpError(503, 'AI is not available right now. Please check the details yourself.', 'ai_unavailable');
    }
    const left = await logAiUse(c, 'voice_parse', used, meter);
    const data = jsonIn(raw);
    if (!data) throw new HttpError(502, 'AI did not give a clear answer. Please check the details yourself.', 'ai_unclear');
    return c.json({ parse: normalizeParse(data, text, fallback), left });
  });
}
