import Anthropic from '@anthropic-ai/sdk';
import type { Env } from './lib';

export type AiTask = 'letter' | 'summary' | 'translate' | 'speech' | 'reply' | 'ask' | 'minutes' | 'press_release' | 'report';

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
  ask: 'Answer the question helpfully for an Indian elected representative\'s office. If it concerns government rules, GRs, schemes or laws, say clearly that the user must verify with the official source (for Maharashtra GRs: gr.maharashtra.gov.in) and do not invent GR numbers or dates.',
};

function systemPrompt(task: AiTask, lang: string, office: Record<string, string>) {
  return [
    'You are the office assistant inside a private office-management app used by an Indian elected representative and their staff.',
    `Office: ${office.name ?? ''}. Leader: ${office.leader_name ?? ''} (${(office.level ?? '').replace(/_/g, ' ')}), ${[office.constituency, office.district, office.state].filter(Boolean).join(', ')}.${office.party ? ' Party: ' + office.party + '.' : ''}`,
    `Task: ${TASKS[task]}`,
    `Write the output in ${LANG[lang] ?? 'Marathi'}${task === 'translate' ? ' (this is the target language)' : ''}.`,
    'Never invent facts, GR numbers, case numbers or amounts that the user did not give; leave a clear [placeholder] instead.',
    'Return plain text only, no markdown formatting symbols.',
  ].join('\n');
}

export async function runAi(env: Env, task: AiTask, input: string, lang: string, office: Record<string, string>): Promise<string> {
  const system = systemPrompt(task, lang, office);

  if (env.ANTHROPIC_API_KEY) {
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      const res = await client.beta.messages.create({
        model: 'claude-opus-5-5',
        max_tokens: 8000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: { effort: 'low' },
        system,
        messages: [{ role: 'user', content: input }],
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
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: input },
    ],
    max_tokens: 2500,
  } as never)) as { response?: string };
  return (out.response ?? '').trim();
}
