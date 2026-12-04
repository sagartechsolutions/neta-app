import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ErrorNote, PageHeader } from '../components/ui';
import { api } from '../lib/api';
import { useOffice, useSession } from '../lib/session';

const TASKS = [
  { k: 'letter', l: 'Write a letter', ph: 'e.g. Letter to the Executive Engineer, PWD Pune, requesting urgent repair of the road from Wadgaon to Shirur damaged in the rains. 3 km stretch, school buses affected.' },
  { k: 'reply', l: 'Reply to a citizen', ph: 'Paste or describe the citizen\'s request and what you want to say.' },
  { k: 'summary', l: 'Summarise', ph: 'Paste a GR, circular, news item or long letter to summarise.' },
  { k: 'translate', l: 'Translate', ph: 'Paste text to translate into the language selected above.' },
  { k: 'speech', l: 'Speech / social post', ph: 'e.g. 2-minute speech for inauguration of the new water tank in Wadgaon.' },
  { k: 'minutes', l: 'Meeting minutes', ph: 'Paste rough notes from the meeting: who came, what was discussed, what was decided.' },
  { k: 'press_release', l: 'Press release', ph: 'e.g. Inauguration of the new primary health centre at Wadgaon on 10 Dec by MLA, cost Rs 1.2 crore, 30 beds, serves 12 villages.' },
  { k: 'ask', l: 'Ask anything', ph: 'e.g. What documents are needed for a caste validity certificate in Maharashtra?' },
];

export function AiPage() {
  const { base, can } = useOffice();
  const { t, lang: uiLang } = useSession();
  const nav = useNavigate();
  const [task, setTask] = useState('letter');
  const [lang, setLang] = useState(uiLang === 'en' ? 'mr' : uiLang);
  const [input, setInput] = useState('');
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const cur = TASKS.find((x) => x.k === task)!;

  async function run(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null); setSaved(false);
    try {
      const r = await api.post<{ text: string; left: number }>(`${base}/ai`, { task, lang, input });
      setOut(r.text);
      setLeft(r.left);
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  async function saveLetter() {
    const subject = (out.match(/(?:Subject|विषय)\s*[:：-]\s*(.+)/)?.[1] ?? input).slice(0, 200);
    await api.post(`${base}/r/letters`, { subject, body: out, lang, status: 'draft' });
    setSaved(true);
  }

  return (
    <div>
      <PageHeader title={t('AI assistant')} subtitle="Drafts in Marathi, Hindi or English. Always read and correct before you sign or send." />
      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-900">
        <span>For common letters, certificates and notices, the ready formats in <b>Letters</b> are faster and need no AI.</span>
        <button className="btn-soft btn-sm ml-auto" onClick={() => nav(`${base}/letters/new`)}>Open letter formats</button>
        <button className="btn-soft btn-sm" onClick={() => nav(`${base}/scan`)}>Scan & read a paper</button>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <form onSubmit={run} className="card space-y-3 p-4">
          <div className="flex flex-wrap gap-1.5">
            {TASKS.map((x) => (
              <button type="button" key={x.k} onClick={() => setTask(x.k)} className={`chip cursor-pointer px-3 py-1 ${task === x.k ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{x.l}</button>
            ))}
          </div>
          <div>
            <label className="label">Output language</label>
            <select className="input w-auto" value={lang} onChange={(e) => setLang(e.target.value)}>
              <option value="mr">मराठी Marathi</option>
              <option value="hi">हिंदी Hindi</option>
              <option value="en">English</option>
            </select>
          </div>
          <div>
            <label className="label">What do you need?</label>
            <textarea className="input min-h-48" required placeholder={cur.ph} value={input} onChange={(e) => setInput(e.target.value)} />
          </div>
          <ErrorNote error={error} />
          <div className="flex items-center gap-3">
            <button className="btn-primary" disabled={busy}>{busy ? 'Writing…' : '✦ Generate'}</button>
            {left !== null && <span className="text-xs text-slate-500">{left} AI requests left today</span>}
          </div>
        </form>
        <div className="card flex flex-col p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-semibold">Draft</h3>
            {out && (
              <div className="flex gap-2">
                <button className="btn-outline text-xs" onClick={() => navigator.clipboard.writeText(out)}>Copy</button>
                {can(['leader', 'pa', 'staff']) && (saved
                  ? <button className="btn-ghost text-xs" onClick={() => nav(`${base}/letters`)}>Saved → Letters</button>
                  : <button className="btn-outline text-xs" onClick={saveLetter}>Save to letters</button>)}
              </div>
            )}
          </div>
          <textarea className="input min-h-80 flex-1 font-[inherit] leading-relaxed" value={out} onChange={(e) => setOut(e.target.value)} placeholder="Your draft will appear here. You can edit it directly." />
          <p className="mt-2 text-xs text-slate-500">AI can make mistakes. Check names, dates, GR numbers and amounts against the original source.</p>
        </div>
      </div>
    </div>
  );
}
