import Anthropic from '@anthropic-ai/sdk';
import { type Env, b64, newId } from './lib';
import { type C, HttpError } from './http';
import { type Meter, addUsage, aiConfig, monthStartUtc, officeLimits } from './aiConfig';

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
  chat:
    'Do what the leader or office staff ask and give the finished result, not advice on how they could do it. ' +
    'If they ask for a letter, application, WhatsApp message, speech, post, list or plan, write the complete text ready to use now, using the office details you have and [placeholders] only for facts you truly do not have. ' +
    'If they ask a question, answer it directly with the facts: names, numbers, eligibility, amounts, documents needed, which office or officer, time limits. ' +
    'Never answer with steps such as "contact the department", "check the website" or "you can write a letter saying" when you can give the answer or write the letter yourself. ' +
    'Only when they ask how to use this app, explain using its sections: Dashboard, Pending subjects, Issues & grievances, Janata Darbar, Tasks & reminders, Calendar & events, Projects, Departments, Funds, GR library, RTI, Letters, Inward / outward register, Scan papers, Citizens, Karyakartas, Officer contacts, Team, Scheme guide, Messages (WhatsApp), Reports and Settings.',
  whatsapp: 'Write a short WhatsApp message (under 90 words) from the leader or office: warm, respectful and clear, in simple local language. One or two fitting emoji are fine. No hashtags, no false claims, no promises of money or gifts. Output only the message.',
  ask:
    'Answer the question directly and completely for an Indian elected representative\'s office: give the actual facts, figures, eligibility, documents, procedure details and the name of the office or scheme. ' +
    'Do not reply with how they could find the answer. For government rules, GRs, schemes or laws, give the answer you know and add one short line at the end on which official source to confirm it with (for Maharashtra GRs: gr.maharashtra.gov.in). Never invent GR numbers or dates.',
};

function systemPrompt(task: AiTask, lang: string, office: Record<string, string>, web: boolean) {
  return [
    'You are the office assistant inside a private office-management app used by an Indian elected representative and their staff.',
    officeLine(office),
    `Task: ${TASKS[task]}`,
    task === 'fix_ocr' || task === 'improve'
      ? 'Keep the output in the same language as the input text.'
      : `Write the output in ${LANG[lang] ?? 'Marathi'}${task === 'translate' ? ' (this is the target language)' : ''}.`,
    'Never invent GR numbers, case numbers, dates or amounts. If a fact is not known, say so in one line or leave a clear [placeholder].',
    web ? 'You can search the web: use it for current facts (scheme amounts, GRs, officials, dates, news), prefer official .gov.in sources, and name the source in a few words.' : '',
    'Return plain text only, no markdown formatting symbols.',
  ].filter(Boolean).join('\n');
}

export type Turn = { role: 'user' | 'assistant'; content: string };

/** Tasks where the assistant may look things up on the web (when the admin has web search on). */
const WEB_TASKS: AiTask[] = ['chat', 'ask'];

export async function runAi(env: Env, task: AiTask, input: string, lang: string, office: Record<string, string>, history: Turn[] = [], meter?: Meter): Promise<string> {
  const web = WEB_TASKS.includes(task) && (await aiConfig(env)).webSearch;
  return complete(env, systemPrompt(task, lang, office, web), [...history, { role: 'user', content: input }], { meter, web });
}

/** The default number of AI requests an office can make in 24 hours (the admin can change it in /admin › AI). */
export const AI_DAILY_LIMIT = 100;

const ts = (ms: number) => new Date(ms).toISOString().replace('T', ' ').slice(0, 19);

/**
 * Throws when the office may not use AI now: its requests for the last 24 hours, its spending this month,
 * or the whole platform's spending this month has reached the limit the admin set. Returns how many requests
 * are used today, plus the office's daily limit. Call before any AI work.
 */
export async function checkAiQuota(c: C): Promise<number> {
  const cfg = await aiConfig(c.env);
  const officeId = c.get('office').id;
  const lim = await officeLimits(c.env.DB, officeId, cfg);
  const month = monthStartUtc();
  const [day, office, all] = await c.env.DB.batch<{ n: number }>([
    c.env.DB.prepare('SELECT COUNT(*) n FROM ai_requests WHERE office_id = ? AND created_at > ?').bind(officeId, ts(Date.now() - 864e5)),
    c.env.DB.prepare('SELECT COALESCE(SUM(cost_usd), 0) n FROM ai_requests WHERE office_id = ? AND created_at >= ?').bind(officeId, month),
    c.env.DB.prepare('SELECT COALESCE(SUM(cost_usd), 0) n FROM ai_requests WHERE created_at >= ?').bind(month),
  ]);
  const used = day.results[0]?.n ?? 0;
  if (used >= lim.dailyRequests) throw new HttpError(429, 'Daily AI limit reached for this office. Try again tomorrow.');
  if (cfg.apiKey) {
    const inr = (usd: number) => usd * cfg.usdInr;
    if (inr(office.results[0]?.n ?? 0) >= lim.monthlyInr) throw new HttpError(429, 'This office has used its AI budget for this month. Please ask the app team to raise it.');
    if (inr(all.results[0]?.n ?? 0) >= cfg.totalMonthlyInr) throw new HttpError(429, 'AI is paused for this month (platform limit reached). Please try again later.');
  }
  limits.set(c, lim.dailyRequests);
  return used;
}
const limits = new WeakMap<object, number>();

/** Records one AI request against the office, with its cost when known. `used` is what checkAiQuota returned. Returns how many are left today. */
export async function logAiUse(c: C, kind: string, used: number, meter?: Meter): Promise<number> {
  await c.env.DB.prepare('INSERT INTO ai_requests (id, office_id, user_id, kind, model, input_tokens, output_tokens, searches, cost_usd) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(newId(), c.get('office').id, c.get('user').id, kind.slice(0, 40), meter?.model || null, meter?.input ?? 0, meter?.output ?? 0, meter?.searches ?? 0, meter?.usd ?? 0).run();
  return Math.max(0, (limits.get(c) ?? AI_DAILY_LIMIT) - used - 1);
}

/** The office line every prompt starts with. */
export function officeLine(office: Record<string, string>) {
  return `Office: ${office.name ?? ''}. Leader: ${office.leader_name ?? ''} (${(office.level ?? '').replace(/_/g, ' ')}), ${[office.constituency, office.district, office.state].filter(Boolean).join(', ')}.${office.party ? ' Party: ' + office.party + '.' : ''}`;
}

/** Turns Claude API failures into plain messages, or returns false when the free engine should answer instead. */
function apiFailure(env: Env, err: unknown): false {
  if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
    console.error('Claude API key refused', err.status);
    if (!env.AI) throw new Error('The AI key is not working. The app team has been told.');
    return false;
  }
  if (err instanceof Anthropic.RateLimitError) throw new Error('AI is busy right now, please try again in a minute.');
  if (err instanceof Anthropic.APIError) {
    console.error('Claude API error', err.status, err.message);
    if (!env.AI) throw new Error('AI service error. Please try again.');
    return false;
  }
  throw err;
}

/**
 * One AI answer for a system prompt and a short conversation. Used by every AI feature. Plain text out.
 * Uses Claude with the admin's key (or the ANTHROPIC_API_KEY secret), else the free Cloudflare model.
 * `meter` collects tokens and cost; `web` lets Claude search the web (when the admin has it on).
 */
export async function complete(env: Env, system: string, messages: Turn[], opts: { maxTokens?: number; meter?: Meter; web?: boolean } = {}): Promise<string> {
  const cfg = await aiConfig(env);
  if (cfg.apiKey) {
    const client = new Anthropic({ apiKey: cfg.apiKey });
    const web = !!opts.web && cfg.webSearch;
    const convo: Anthropic.Beta.BetaMessageParam[] = messages.map((m) => ({ role: m.role, content: m.content }));
    try {
      let text = '';
      // A web search can pause a long turn; send it back to let Claude finish (at most 3 rounds).
      for (let round = 0; round < 3; round++) {
        const res = await client.beta.messages.create({
          model: cfg.model,
          max_tokens: opts.maxTokens ?? 16000,
          betas: ['server-side-fallback-2026-07-01'],
          ...(cfg.model === 'claude-haiku-5-5' ? {} : { fallbacks: 'default' }),
          output_config: { effort: 'low' },
          system,
          messages: convo,
          ...(web ? { tools: [{ type: 'web_search_20260318', name: 'web_search', max_uses: 3, user_location: { type: 'approximate', country: 'IN', timezone: 'Asia/Kolkata' } }] } : {}),
        } as Anthropic.Beta.MessageCreateParamsNonStreaming);
        if (opts.meter) addUsage(opts.meter, cfg.model, res.usage as never);
        if (res.stop_reason === 'refusal') return 'Sorry, the assistant could not help with this request.';
        text += res.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join(web ? '' : '\n');
        if (res.stop_reason !== 'pause_turn') break;
        convo.push({ role: 'assistant', content: res.content as never });
      }
      return text.trim();
    } catch (err) {
      apiFailure(env, err);
    }
  }

  if (!env.AI) throw new Error('AI is not configured yet.');
  if (opts.meter) opts.meter.model = 'workers-ai';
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

export async function runVisionOcr(env: Env, image: Uint8Array, mime: string, lang: string, meter?: Meter): Promise<string> {
  const media = (['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(mime) ? mime : 'image/jpeg') as 'image/jpeg';
  const cfg = await aiConfig(env);
  if (cfg.apiKey) {
    const client = new Anthropic({ apiKey: cfg.apiKey });
    // Reading handwriting and Devanagari needs a stronger model than Haiku.
    const model = cfg.model === 'claude-haiku-5-5' ? 'claude-sonnet-5-5' : cfg.model;
    try {
      const res = await client.beta.messages.create({
        model,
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
      if (meter) addUsage(meter, model, res.usage as never);
      if (res.stop_reason === 'refusal') return '';
      return res.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('\n').trim();
    } catch (err) {
      apiFailure(env, err);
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
