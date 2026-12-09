import { aiDailyLimit } from './billing';
import Anthropic from '@anthropic-ai/sdk';
import { type Env, b64, newId } from './lib';
import { type C, HttpError } from './http';

// AI is optional everywhere in the app: letters, greetings and text reading work without it.
// It is used only when a user presses an AI button, and each office has a daily limit.
export const AI_TASKS = ['letter', 'summary', 'translate', 'speech', 'reply', 'ask', 'minutes', 'press_release', 'report', 'improve', 'fix_ocr', 'chat', 'whatsapp'] as const;
export type AiTask = (typeof AI_TASKS)[number];

const LANG: Record<string, string> = { en: 'English', mr: 'Marathi (Devanagari script)', hi: 'Hindi (Devanagari script)' };

const TASKS: Record<AiTask, string> = {
  letter:
    'Draft a formal letter on behalf of the leader, ready to print on their letterhead. Include: date placeholder, To (designation and office), subject line, reference if given, respectful salutation, clear body, request/action needed, closing, and signature block with the leader name and position. Use the formal government correspondence style common in India.',
  summary: 'Summarise the text for a busy leader: 3-6 short bullet points, then one line on any action needed and any dates or amounts mentioned.',
  translate: 'Translate the text faithfully. Keep names, numbers and official terms accurate. Output only the translation.',
  speech: 'Write a short, warm public speech or social media message for the leader. Simple words, local tone, no false claims, no attacks on opponents, no promises of money or gifts to voters.',
  reply: 'Draft a polite reply the leader can send to a citizen or office about their request, explaining what will be done next.',
  minutes: 'Turn the rough meeting notes into clean minutes: meeting title, date and place if given, people present, points discussed, decisions, and an action list with who does what by when.',
  press_release: 'Write a press release for local newspapers: headline, place and date line, 3-5 short factual paragraphs, one quote from the leader, and contact line. Only use facts given by the user.',
  report: 'Write a clear, factual work report (karyahval) for the public from the statistics given as JSON. Use headings and short paragraphs or simple lists, thank the people, and do not exaggerate or add numbers that are not in the data.',
  improve: 'Improve the letter or text given by the user: correct grammar and spelling, make the tone formal and respectful, and keep every fact, name, date, number and reference exactly as given. Keep the same structure (To, Subject, body, closing). Output only the improved text.',
  fix_ocr: 'The text below was read from a scanned paper by a machine and has reading mistakes. Correct obvious character and spelling errors, rejoin broken lines into proper paragraphs, and keep the original language, wording, names, numbers and dates exactly. Do not add, translate, summarise or explain anything. If a word is unreadable write [?]. Output only the corrected text.',
  chat: 'Help the leader and office staff with whatever they ask: drafting letters, applications, WhatsApp messages, speeches and social posts, summaries, translations, ideas for public programmes, and how government processes usually work. Keep answers short, practical and ready to use. When asked how to do something in this app, guide them using its sections: Dashboard, Pending subjects, Issues & grievances, Janata Darbar, Tasks & reminders, Calendar & events, Projects (works and subjects, stage by stage), Departments, Funds, GR library, RTI, Letters (ready formats in Marathi, Hindi and English), Inward / outward register, Scan papers, Citizens, Karyakartas, Officer contacts, Team, Scheme guide, Messages (WhatsApp), Cash book, Tijori, Reports and Settings. For laws, GRs and schemes, remind them to verify with the official source.',
  whatsapp: 'Write a short WhatsApp message (under 90 words) from the leader or office: warm, respectful and clear, in simple local language. One or two fitting emoji are fine. No hashtags, no false claims, no promises of money or gifts. Output only the message.',
  ask: 'Answer the question helpfully for an Indian elected representative\'s office. If it concerns government rules, GRs, schemes or laws, say clearly that the user must verify with the official source (for Maharashtra GRs: gr.maharashtra.gov.in) and do not invent GR numbers or dates.',
};

function systemPrompt(task: AiTask, lang: string, office: Record<string, string>) {
  return [
    'You are the office assistant inside a private office-management app used by an Indian elected representative and their staff.',
    officeLine(office),
    `Task: ${TASKS[task]}`,
    task === 'fix_ocr' || task === 'improve'
      ? 'Keep the output in the same language as the input text.'
      : `Write the output in ${LANG[lang] ?? 'Marathi'}${task === 'translate' ? ' (this is the target language)' : ''}.`,
    'Never invent facts, GR numbers, case numbers or amounts that the user did not give; leave a clear [placeholder] instead.',
    'Return plain text only, no markdown formatting symbols.',
  ].join('\n');
}

export type Turn = { role: 'user' | 'assistant'; content: string };

export async function runAi(env: Env, task: AiTask, input: string, lang: string, office: Record<string, string>, history: Turn[] = []): Promise<string> {
  return complete(env, systemPrompt(task, lang, office), [...history, { role: 'user', content: input }]);
}

/** Each office can make this many AI requests in 24 hours. */
export const AI_DAILY_LIMIT = 100;
const aiLimits = new WeakMap<Request, number>();

/** Throws when the office has used its AI requests for the day. Returns how many are used. Call before any AI work. */
export async function checkAiQuota(c: C): Promise<number> {
  const since = new Date(Date.now() - 864e5).toISOString().replace('T', ' ').slice(0, 19);
  const used = await c.env.DB.prepare('SELECT COUNT(*) n FROM ai_requests WHERE office_id = ? AND created_at > ?').bind(c.get('office').id, since).first<{ n: number }>();
  // The office's plan sets how many AI uses a day (worker/billing.ts); kept on the request for logAiUse.
  const limit = await aiDailyLimit(c.env.DB, c.get('office').id);
  aiLimits.set(c.req.raw, limit);
  if ((used?.n ?? 0) >= limit) throw new HttpError(429, limit ? 'Daily AI limit of your plan is reached. Try again tomorrow, or choose a bigger plan.' : 'Your plan has ended. Renew it to use the AI again.');
  return used?.n ?? 0;
}

/** Records one AI request against the office. `used` is what checkAiQuota returned. Returns how many are left today. */
export async function logAiUse(c: C, kind: string, used: number): Promise<number> {
  await c.env.DB.prepare('INSERT INTO ai_requests (id, office_id, user_id, kind) VALUES (?, ?, ?, ?)').bind(newId(), c.get('office').id, c.get('user').id, kind.slice(0, 40)).run();
  return (aiLimits.get(c.req.raw) ?? AI_DAILY_LIMIT) - used - 1;
}

/** The office line every prompt starts with. */
export function officeLine(office: Record<string, string>) {
  return `Office: ${office.name ?? ''}. Leader: ${office.leader_name ?? ''} (${(office.level ?? '').replace(/_/g, ' ')}), ${[office.constituency, office.district, office.state].filter(Boolean).join(', ')}.${office.party ? ' Party: ' + office.party + '.' : ''}`;
}

/** One AI answer for a system prompt and a short conversation. Used by every AI feature. Plain text out. */
export async function complete(env: Env, system: string, messages: Turn[], opts: { maxTokens?: number } = {}): Promise<string> {
  if (env.ANTHROPIC_API_KEY) {
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      const res = await client.beta.messages.create({
        model: 'claude-opus-5-5',
        max_tokens: opts.maxTokens ?? 16000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: { effort: 'low' },
        system,
        messages,
      } as Anthropic.Beta.MessageCreateParamsNonStreaming);
      if (res.stop_reason === 'refusal') return 'Sorry, the assistant could not help with this request.';
      return res.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('\n').trim();
    } catch (err) {
      if (err instanceof Anthropic.RateLimitError) throw new Error('AI is busy right now, please try again in a minute.');
      if (err instanceof Anthropic.APIError) {
        console.error('Claude API error', err.status, err.message);
        if (!env.AI) throw new Error('AI service error. Please try again.');
      } else {
        throw err;
      }
    }
  }

  if (!env.AI) throw new Error('AI is not configured yet.');
  const out = (await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast' as keyof AiModels, {
    messages: [{ role: 'system', content: system }, ...messages],
    max_tokens: Math.min(opts.maxTokens ?? 2500, 2500),
  } as never)) as { response?: string };
  return (out.response ?? '').trim();
}

const OCR_PROMPT = (lang: string) =>
  `Read all the text in this photo of a document exactly as written, in its original language and script (it is most likely ${LANG[lang] ?? 'Marathi'} and/or English). ` +
  'Keep line breaks and paragraph order, keep tables as lines with " | " between cells, and keep numbers, dates and names exactly. ' +
  'Do not translate, summarise or explain. If a word cannot be read, write [?]. Output only the text.';

export async function runVisionOcr(env: Env, image: Uint8Array, mime: string, lang: string): Promise<string> {
  const media = (['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(mime) ? mime : 'image/jpeg') as 'image/jpeg';
  if (env.ANTHROPIC_API_KEY) {
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      const res = await client.beta.messages.create({
        model: 'claude-opus-5-5',
        max_tokens: 16000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: { effort: 'low' },
        messages: [{
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: media, data: b64(image) } },
            { type: 'text', text: OCR_PROMPT(lang) },
          ],
        }],
      } as Anthropic.Beta.MessageCreateParamsNonStreaming);
      if (res.stop_reason === 'refusal') return '';
      return res.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('\n').trim();
    } catch (err) {
      if (err instanceof Anthropic.RateLimitError) throw new Error('AI is busy right now, please try again in a minute.');
      if (err instanceof Anthropic.APIError) {
        console.error('Claude API error', err.status, err.message);
        if (!env.AI) throw new Error('AI service error. Please try again.');
      } else {
        throw err;
      }
    }
  }
  if (!env.AI) throw new Error('AI is not configured yet.');
  const model = '@cf/meta/llama-3.2-11b-vision-instruct' as keyof AiModels;
  const input = { messages: [{ role: 'user', content: OCR_PROMPT(lang) }], image: Array.from(image), max_tokens: 2500 } as never;
  try {
    const out = (await env.AI.run(model, input)) as { response?: string };
    return (out.response ?? '').trim();
  } catch (e) {
    // This model needs a one-time licence acceptance on the account; accept and retry once.
    if (String((e as Error).message).toLowerCase().includes('agree')) {
      await env.AI.run(model, { prompt: 'agree' } as never).catch(() => {});
      const out = (await env.AI.run(model, input)) as { response?: string };
      return (out.response ?? '').trim();
    }
    throw e;
  }
}
