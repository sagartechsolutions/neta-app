import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { ErrorNote, PageHeader, toast } from '../components/ui';
import { MicButton, SpeakButton } from '../components/Voice';
import { ReportAnswer } from '../components/ReportAnswer';
import { api, ApiError } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { stopSpeaking, voicePrefs } from '../lib/speech';
import { T, type L3, type Lang } from '../../shared/library/types';
import { useAiLang } from '../lib/aiLang';

const TASKS: { k: string; l: L3; ph: L3 }[] = [
  { k: 'letter', l: T('Write a letter', 'पत्र लिहा', 'पत्र लिखें'),
    ph: T('e.g. Letter to the Executive Engineer, PWD Pune, requesting urgent repair of the road from Wadgaon to Shirur damaged in the rains. 3 km stretch, school buses affected.', 'उदा. पावसात खराब झालेल्या वडगाव ते शिरूर रस्त्याच्या तातडीच्या दुरुस्तीसाठी कार्यकारी अभियंता, सार्वजनिक बांधकाम विभाग, पुणे यांना पत्र. ३ किमीचा भाग, शाळेच्या बस अडचणीत.', 'जैसे: बारिश में खराब हुई वडगाव से शिरूर सड़क की तुरंत मरम्मत के लिए कार्यकारी अभियंता, लोक निर्माण विभाग, पुणे को पत्र. 3 किमी हिस्सा, स्कूल बसें परेशान.') },
  { k: 'reply', l: T('Reply to a citizen', 'नागरिकाला उत्तर', 'नागरिक को जवाब'),
    ph: T('Paste or describe the citizen\'s request and what you want to say.', 'नागरिकाची मागणी इथे टाका किंवा सांगा, आणि तुम्हाला काय उत्तर द्यायचे ते लिहा.', 'नागरिक की माँग यहाँ डालें या बताएँ, और आप क्या जवाब देना चाहते हैं लिखें.') },
  { k: 'summary', l: T('Summarise', 'सारांश', 'सारांश'),
    ph: T('Paste a GR, circular, news item or long letter to summarise.', 'सारांशासाठी शासन निर्णय, परिपत्रक, बातमी किंवा मोठे पत्र इथे टाका.', 'सारांश के लिए शासन निर्णय, परिपत्र, समाचार या लंबा पत्र यहाँ डालें.') },
  { k: 'translate', l: T('Translate', 'भाषांतर', 'अनुवाद'),
    ph: T('Paste text to translate into the language selected above.', 'वर निवडलेल्या भाषेत भाषांतरासाठी मजकूर इथे टाका.', 'ऊपर चुनी गई भाषा में अनुवाद के लिए टेक्स्ट यहाँ डालें.') },
  { k: 'speech', l: T('Speech / social post', 'भाषण / सोशल पोस्ट', 'भाषण / सोशल पोस्ट'),
    ph: T('e.g. 2-minute speech for inauguration of the new water tank in Wadgaon.', 'उदा. वडगाव येथील नवीन पाण्याच्या टाकीच्या उद्घाटनासाठी २ मिनिटांचे भाषण.', 'जैसे: वडगाव में नई पानी की टंकी के उद्घाटन के लिए 2 मिनट का भाषण.') },
  { k: 'minutes', l: T('Meeting minutes', 'बैठकीचे इतिवृत्त', 'बैठक का कार्यवृत्त'),
    ph: T('Paste rough notes from the meeting: who came, what was discussed, what was decided.', 'बैठकीच्या कच्च्या नोंदी टाका: कोण आले, काय चर्चा झाली, काय ठरले.', 'बैठक के कच्चे नोट्स डालें: कौन आया, क्या चर्चा हुई, क्या तय हुआ.') },
  { k: 'press_release', l: T('Press release', 'प्रसिद्धी पत्रक', 'प्रेस विज्ञप्ति'),
    ph: T('e.g. Inauguration of the new primary health centre at Wadgaon on 10 Dec by MLA, cost Rs 1.2 crore, 30 beds, serves 12 villages.', 'उदा. १० डिसेंबरला आमदारांच्या हस्ते वडगाव येथे नवीन प्राथमिक आरोग्य केंद्राचे उद्घाटन, खर्च १.२ कोटी, ३० खाटा, १२ गावांना सेवा.', 'जैसे: 10 दिसंबर को विधायक द्वारा वडगाव में नए प्राथमिक स्वास्थ्य केंद्र का उद्घाटन, लागत 1.2 करोड़, 30 बिस्तर, 12 गाँवों को सेवा.') },
  { k: 'ask', l: T('Ask anything', 'काहीही विचारा', 'कुछ भी पूछें'),
    ph: T('e.g. What documents are needed for a caste validity certificate in Maharashtra?', 'उदा. महाराष्ट्रात जात वैधता प्रमाणपत्रासाठी कोणती कागदपत्रे लागतात?', 'जैसे: महाराष्ट्र में जाति वैधता प्रमाणपत्र के लिए कौन से दस्तावेज़ चाहिए?') },
];
const X = {
  sub: T('Drafts in Marathi, Hindi or English. Always read and correct before you sign or send.', 'मराठी, हिंदी किंवा इंग्रजीत मसुदे. सही करण्याआधी किंवा पाठवण्याआधी नेहमी वाचून दुरुस्त करा.', 'मराठी, हिंदी या अंग्रेज़ी में ड्राफ्ट. हस्ताक्षर करने या भेजने से पहले हमेशा पढ़कर सुधारें.'),
  formats: T('For common letters, certificates and notices, the ready formats in Letters are faster and need no AI.', 'नेहमीची पत्रे, दाखले व सूचनांसाठी "पत्रे" मधील तयार नमुने जलद आहेत आणि त्यांना AI लागत नाही.', 'आम पत्र, प्रमाणपत्र और सूचनाओं के लिए "पत्र" में तैयार प्रारूप तेज़ हैं और उनमें AI नहीं लगता.'),
  openFormats: T('Open letter formats', 'पत्रांचे नमुने उघडा', 'पत्र प्रारूप खोलें'),
  scan: T('Scan & read a paper', 'कागद स्कॅन करून वाचा', 'कागज़ स्कैन करके पढ़ें'),
  outLang: T('Output language', 'उत्तराची भाषा', 'जवाब की भाषा'),
  need: T('What do you need? Type or speak.', 'काय हवे आहे? टाईप करा किंवा बोला.', 'क्या चाहिए? टाइप करें या बोलें.'),
  generate: T('Generate', 'तयार करा', 'तैयार करें'),
  writing: T('Writing…', 'लिहीत आहे…', 'लिख रहा है…'),
  left: T('AI requests left today', 'आज उरलेल्या AI विनंत्या', 'आज बचे AI अनुरोध'),
  draft: T('Draft', 'मसुदा', 'ड्राफ्ट'),
  copy: T('Copy', 'कॉपी', 'कॉपी'), copied: T('Copied', 'कॉपी केले', 'कॉपी किया'),
  save: T('Save to letters', 'पत्रांमध्ये जतन करा', 'पत्रों में सहेजें'),
  saved: T('Saved: open Letters', 'जतन केले: पत्रे उघडा', 'सहेजा गया: पत्र खोलें'),
  draftPh: T('Your draft will appear here. You can edit it directly.', 'तुमचा मसुदा इथे दिसेल. तो इथेच दुरुस्त करता येतो.', 'आपका ड्राफ्ट यहाँ दिखेगा. इसे यहीं सुधार सकते हैं.'),
  careful: T('AI can make mistakes. Check names, dates, GR numbers and amounts against the original source.', 'AI चुकू शकतो. नावे, तारखा, शासन निर्णय क्रमांक व रकमा मूळ कागदाशी तपासा.', 'AI गलती कर सकता है. नाम, तारीखें, शासन निर्णय क्रमांक और रकम मूल स्रोत से जाँचें.'),
  limit: T('The office has used today\'s AI requests. Please try again tomorrow, or use the ready formats in Letters.', 'कार्यालयाच्या आजच्या AI विनंत्या संपल्या. उद्या पुन्हा प्रयत्न करा, किंवा "पत्रे" मधील तयार नमुने वापरा.', 'कार्यालय के आज के AI अनुरोध पूरे हो गए. कल फिर कोशिश करें, या "पत्र" में तैयार प्रारूप इस्तेमाल करें.'),
  down: T('AI is not available right now. Please try again in a little while.', 'आत्ता AI उपलब्ध नाही. थोड्या वेळाने पुन्हा प्रयत्न करा.', 'अभी AI उपलब्ध नहीं है. थोड़ी देर बाद फिर कोशिश करें.'),
  title: T('AI assistant', 'AI सहाय्यक', 'AI सहायक'),
};

export function AiPage() {
  const { base, mayRes } = useOffice();
  const { lang: uiLang } = useSession();
  const L: Lang = uiLang === 'mr' || uiLang === 'hi' ? uiLang : 'en';
  const nav = useNavigate();
  const [task, setTask] = useState('letter');
  const [lang, setLang] = useAiLang(uiLang === 'hi' ? 'hi' : uiLang === 'en' ? 'en' : 'mr');
  const [input, setInput] = useState('');
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const [round, setRound] = useState(0); // each new draft: read aloud once when "Read answers aloud" is on
  const voiceBase = useRef<string | null>(null);
  const cur = TASKS.find((x) => x.k === task)!;

  const onVoice = (heard: string, interim: boolean) => {
    if (voiceBase.current === null) voiceBase.current = input.trim();
    setInput([voiceBase.current, heard.trim()].filter(Boolean).join(' '));
    if (!interim) voiceBase.current = null;
  };

  async function run(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    stopSpeaking();
    setBusy(true); setError(null); setSaved(false);
    try {
      const r = await api.post<{ text: string; left: number }>(`${base}/ai`, { task, lang, input });
      setOut(r.text);
      setLeft(r.left);
      setRound((n) => n + 1);
    } catch (err) {
      const a = err as ApiError;
      setError(a.code === 'offline' || a.status === 0 ? a.message : a.status === 429 ? X.limit[L] : !a.status || a.status >= 500 ? X.down[L] : a.message);
    } finally { setBusy(false); }
  }

  async function saveLetter() {
    const subject = (out.match(/(?:Subject|विषय)\s*[:：-]\s*(.+)/)?.[1] ?? input).slice(0, 200);
    try {
      await api.post(`${base}/r/letters`, { subject, body: out, lang, status: 'draft' });
      setSaved(true);
    } catch (e) { toast((e as Error).message, 'error'); }
  }

  return (
    <div>
      <PageHeader title={X.title[L]} subtitle={X.sub[L]} />
      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-900">
        <span>{X.formats[L]}</span>
        <button className="btn-soft btn-sm ml-auto" onClick={() => nav(`${base}/letters/new`)}>{X.openFormats[L]}</button>
        <button className="btn-soft btn-sm" onClick={() => nav(`${base}/scan`)}>{X.scan[L]}</button>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <form onSubmit={run} className="card space-y-3 p-4">
          <div className="flex flex-wrap gap-1.5">
            {TASKS.map((x) => (
              <button type="button" key={x.k} onClick={() => setTask(x.k)} className={`chip cursor-pointer px-3 py-1 ${task === x.k ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{x.l[L]}</button>
            ))}
          </div>
          <div>
            <label className="label" htmlFor="ai-lang">{X.outLang[L]}</label>
            <select id="ai-lang" className="input w-auto" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
              <option value="mr">मराठी Marathi</option>
              <option value="hi">हिंदी Hindi</option>
              <option value="en">English</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="ai-input">{X.need[L]}</label>
            <div className="relative">
              <textarea id="ai-input" className="input min-h-48 pr-14" required placeholder={cur.ph[L]} value={input} onChange={(e) => setInput(e.target.value)} />
              <div className="absolute bottom-2 right-2"><MicButton lang={lang} onText={onVoice} size={20} /></div>
            </div>
          </div>
          <ErrorNote error={error} />
          <div className="flex flex-wrap items-center gap-3">
            <button className="btn-primary" disabled={busy}>{busy ? X.writing[L] : <><Sparkles size={16} /> {X.generate[L]}</>}</button>
            {left !== null && <span className="text-xs text-slate-500">{X.left[L]}: {left}</span>}
          </div>
        </form>
        <div className="card flex flex-col p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">{X.draft[L]}</h3>
            {out && (
              <div className="flex flex-wrap gap-2">
                <SpeakButton key={round} text={out} lang={lang} auto={voicePrefs().read && round > 0} className="btn-outline text-xs" />
                <button className="btn-outline text-xs" onClick={() => { navigator.clipboard?.writeText(out).then(() => toast(X.copied[L]), () => {}); }}>{X.copy[L]}</button>
                {mayRes('letters', 'write') && (saved
                  ? <button className="btn-ghost text-xs" onClick={() => nav(`${base}/letters`)}>{X.saved[L]}</button>
                  : <button className="btn-outline text-xs" onClick={saveLetter}>{X.save[L]}</button>)}
                <ReportAnswer text={out} className="btn-ghost text-xs text-slate-500" />
              </div>
            )}
          </div>
          <textarea className="input min-h-80 flex-1 font-[inherit] leading-relaxed" value={out} onChange={(e) => setOut(e.target.value)} placeholder={X.draftPh[L]} />
          <p className="mt-2 text-xs text-slate-500">{X.careful[L]}</p>
        </div>
      </div>
    </div>
  );
}
