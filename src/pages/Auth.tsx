// Log-in and sign-up page, in three languages, with a language switch and the text size picker. One box takes a mobile
// number or an email (a mobile number works for accounts with a confirmed mobile, or made from an office's link). A person
// who opens an invitation link (/join#...) while logged out sees the join page first (pages/Join.tsx).
import { lazy, Suspense, useEffect, useState } from 'react';
import { CheckCircle2, FileText, HardHat, MessageCircle, ScanLine, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { api } from '../lib/api';
import { said } from '../lib/codeWords';
import { useSession } from '../lib/session';
import { ErrorNote, Spinner } from '../components/ui';
import { MobileWithCode } from '../components/Security';
import { TextSizePicker } from '../components/TextSize';
import { APP_NAME, APP_TAGLINE } from '../config';
import { BrandMark, MadeBy } from '../components/Brand';
import { T } from '../../shared/library/types';
import { LangSwitch } from './team/LangSwitch';
import { uiLang } from './team/words';

const JoinPage = lazy(() => import('./Join').then((m) => ({ default: m.JoinPage })));

const FEATURES = [
  { i: Users, t: T('Janata Darbar & grievances', 'जनता दरबार व तक्रारी', 'जनता दरबार व शिकायतें'), c: 'from-sky-400 to-blue-500' },
  { i: FileText, t: T('Letters in मराठी, हिंदी, English', 'मराठी, हिंदी, English मध्ये पत्रे', 'मराठी, हिंदी, English में पत्र'), c: 'from-violet-400 to-purple-500' },
  { i: HardHat, t: T('Projects, departments, RTI, GR', 'प्रकल्प, विभाग, माहिती अधिकार, शासन निर्णय', 'परियोजनाएँ, विभाग, RTI, शासन निर्णय'), c: 'from-amber-400 to-orange-500' },
  { i: ScanLine, t: T('Scan papers, read text free', 'कागद स्कॅन करा, मजकूर मोफत वाचा', 'काग़ज़ स्कैन करें, लिखावट मुफ़्त पढ़ें'), c: 'from-emerald-400 to-teal-500' },
  { i: MessageCircle, t: T('WhatsApp sharing everywhere', 'सगळीकडून WhatsApp वर पाठवा', 'हर जगह से WhatsApp पर भेजें'), c: 'from-green-400 to-emerald-600' },
  { i: Sparkles, t: T('AI assistant when you need it', 'गरज असेल तेव्हा AI सहाय्यक', 'ज़रूरत हो तब AI सहायक'), c: 'from-pink-400 to-rose-500' },
];
const A = {
  sub: T('Digital office for public representatives', 'लोकप्रतिनिधींचे डिजिटल कार्यालय', 'जनप्रतिनिधियों का डिजिटल कार्यालय'),
  head1: T('Public service work,', 'जनसेवेचं काम,', 'जनसेवा का काम,'),
  head2: T('in one place.', 'एकाच ठिकाणी.', 'एक ही जगह.'),
  tagline: T(APP_TAGLINE, 'तुमचे संपूर्ण डिजिटल कार्यालय: लोक, कामे, कागदपत्रे आणि हिशोब एकाच ठिकाणी.', 'आपका पूरा डिजिटल कार्यालय: लोग, काम, काग़ज़ और हिसाब एक ही जगह.'),
  private: T("Each office's data is private to that office. Finance is a record-keeping tracker only.", 'प्रत्येक कार्यालयाची माहिती त्या कार्यालयापुरतीच असते. हिशोब फक्त नोंदी ठेवण्यासाठी आहे.', 'हर कार्यालय की जानकारी उसी कार्यालय तक रहती है. हिसाब केवल रिकॉर्ड रखने के लिए है.'),
  login: T('Log in', 'लॉग इन', 'लॉग इन'),
  signup: T('Create account', 'खाते तयार करा', 'खाता बनाएँ'),
  welcome: T('Welcome back', 'पुन्हा स्वागत', 'फिर से स्वागत है'),
  welcomeSub: T('Log in to continue to your office.', 'तुमच्या कार्यालयात जाण्यासाठी लॉग इन करा.', 'अपने कार्यालय में जाने के लिए लॉग इन करें.'),
  start: T('Start your digital office', 'तुमचे डिजिटल कार्यालय सुरू करा', 'अपना डिजिटल कार्यालय शुरू करें'),
  startSub: T('Takes a minute. Your mobile number is needed to keep the office safe.', 'एक मिनिट लागेल. कार्यालय सुरक्षित ठेवण्यासाठी तुमचा मोबाईल नंबर लागतो.', 'एक मिनट लगेगा. कार्यालय सुरक्षित रखने के लिए आपका मोबाइल नंबर चाहिए.'),
  fullName: T('Full name', 'पूर्ण नाव', 'पूरा नाम'),
  email: T('Email', 'ईमेल', 'ईमेल'),
  who: T('Mobile number or email', 'मोबाईल नंबर किंवा ईमेल', 'मोबाइल नंबर या ईमेल'),
  password: T('Password', 'पासवर्ड', 'पासवर्ड'),
  min8: T('At least 8 characters.', 'किमान 8 अक्षरे.', 'कम से कम 8 अक्षर.'),
  wait: T('Please wait…', 'कृपया थांबा…', 'कृपया रुकें…'),
  pressSend: T('Press "Send code" to get a code on WhatsApp or SMS.', 'WhatsApp किंवा SMS वर कोड मिळवण्यासाठी "कोड पाठवा" दाबा.', 'WhatsApp या SMS पर कोड पाने के लिए "कोड भेजें" दबाएँ.'),
  added: T('Added by an office? Open the link they sent you on WhatsApp.', 'एखाद्या कार्यालयाने जोडले आहे? त्यांनी WhatsApp वर पाठवलेली लिंक उघडा.', 'किसी कार्यालय ने जोड़ा है? उनका WhatsApp पर भेजा लिंक खोलें.'),
  works: T('Works on phone and computer, in Marathi, Hindi and English', 'फोन व संगणकावर, मराठी, हिंदी व इंग्रजीत चालते', 'फ़ोन और कंप्यूटर पर, मराठी, हिंदी और अंग्रेज़ी में चलता है'),
  never: T('Letters are never deleted: a full record for every office', 'पत्रे कधीही हटवली जात नाहीत: प्रत्येक कार्यालयाची पूर्ण नोंद', 'पत्र कभी नहीं हटाए जाते: हर कार्यालय का पूरा रिकॉर्ड'),
};

export function AuthPage() {
  const { refresh, lang } = useSession();
  const L = uiLang(lang);
  // Opened from an invitation link: the join page first; "Log in" from there shows this page (the link stays in the address).
  const [joining, setJoining] = useState(() => location.pathname === '/join' && location.hash.length > 1);
  // Links from the website's Neta App page ("Start free trial") add ?signup=1 to open on Create account.
  const [mode, setMode] = useState<'login' | 'signup'>(() => (new URLSearchParams(location.search).has('signup') ? 'signup' : 'login'));
  const [f, setF] = useState({ email: '', password: '', full_name: '', phone: '' });
  const [code, setCode] = useState('');
  const [sent, setSent] = useState<{ otp_id: string; test_code?: string; channel?: 'whatsapp' | 'sms'; sms_backup?: boolean } | null>(null);
  const [sms, setSms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { api.get<{ sms: boolean }>('/auth/otp-status').then((r) => setSms(r.sms)).catch(() => {}); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.post(`/auth/${mode}`, mode === 'signup' ? { ...f, otp_id: sent?.otp_id, code } : { email: f.email.trim(), password: f.password });
      await refresh();
    } catch (err) {
      setError(said(err, L));
    } finally {
      setBusy(false);
    }
  }
  const needCode = mode === 'signup' && sms && (!sent || code.length < 4);

  if (joining) return <Suspense fallback={<Spinner />}><JoinPage onLogin={() => setJoining(false)} /></Suspense>;

  return (
    <div className="flex min-h-full flex-col lg:flex-row">
      {/* Brand side */}
      <div className="hero-panel relative overflow-hidden px-6 pb-10 pt-8 text-white lg:flex lg:w-[46%] lg:flex-col lg:justify-between lg:p-12">
        <div className="relative z-10 flex items-center gap-3">
          <BrandMark size={44} ring className="rounded-xl shadow-md" />
          <div>
            <div className="flex items-center gap-2"><span className="text-lg font-semibold tracking-tight">{APP_NAME}</span><MadeBy dark full /></div>
            <div className="text-xs text-white/75">{A.sub[L]}</div>
          </div>
        </div>
        <div className="relative z-10 mt-8 lg:mt-0">
          <h1 className="max-w-md text-3xl font-semibold leading-tight tracking-tight lg:text-[2.6rem]">{A.head1[L]} <span className="text-amber-200">{A.head2[L]}</span></h1>
          <p className="mt-3 max-w-md text-sm text-white/85 lg:text-base">{A.tagline[L]}</p>
          <div className="mt-6 hidden grid-cols-2 gap-2.5 sm:grid">
            {FEATURES.map((x) => (
              <div key={x.t.en} className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-2.5 ring-1 ring-white/15 backdrop-blur-sm">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${x.c} shadow-sm`}><x.i size={16} /></span>
                <span className="text-[13px] leading-snug">{x.t[L]}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 mt-8 hidden items-center gap-2 text-xs text-white/70 lg:flex"><ShieldCheck size={14} /> {A.private[L]}</div>
      </div>

      {/* Form side */}
      <div className="flex flex-1 items-start justify-center bg-mesh px-4 py-8 lg:items-center">
        <form onSubmit={submit} className="card relative -mt-14 w-full max-w-md space-y-3.5 p-6 shadow-xl shadow-slate-900/5 lg:mt-0 lg:p-8">
          <LangSwitch className="-mt-1 justify-end" />
          <div className="mb-1 flex rounded-xl bg-slate-100 p-1 text-sm font-medium">
            {(['login', 'signup'] as const).map((m) => (
              <button key={m} type="button" onClick={() => { setMode(m); setError(null); }}
                className={`min-h-10 min-w-0 flex-1 rounded-lg px-2 py-2 leading-snug transition ${mode === m ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                {m === 'login' ? A.login[L] : A.signup[L]}
              </button>
            ))}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-900">{mode === 'login' ? A.welcome[L] : A.start[L]}</h2>
            <p className="text-sm text-slate-500">{mode === 'login' ? A.welcomeSub[L] : A.startSub[L]}</p>
          </div>
          <ErrorNote error={error} />
          {mode === 'signup' && (
            <>
              <div>
                <label className="label" htmlFor="a-name">{A.fullName[L]} *</label>
                <input id="a-name" className="input" required autoComplete="name" value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} />
              </div>
              <MobileWithCode phone={f.phone} setPhone={(phone) => setF({ ...f, phone })} code={code} setCode={setCode} sms={sms} sent={sent}
                send={async (channel) => { const r = await api.post<NonNullable<typeof sent>>('/auth/otp', { phone: f.phone, purpose: 'signup', channel, lang }); setSent(r); setCode(''); return r; }} />
            </>
          )}
          <div>
            <label className="label" htmlFor="a-email">{mode === 'login' ? A.who[L] : A.email[L]} *</label>
            {mode === 'login'
              ? <input id="a-email" className="input" required autoComplete="username" autoCapitalize="none" spellCheck={false} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
              : <input id="a-email" className="input" type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />}
          </div>
          <div>
            <label className="label" htmlFor="a-pass">{A.password[L]} *</label>
            <input id="a-pass" className="input" type="password" required minLength={mode === 'signup' ? 8 : undefined} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
            {mode === 'signup' && <p className="mt-1 text-xs text-slate-500">{A.min8[L]}</p>}
          </div>
          <button className="btn-primary w-full py-2.5" disabled={busy || needCode}>{busy ? A.wait[L] : mode === 'login' ? A.login[L] : A.signup[L]}</button>
          {mode === 'signup' && sms && !sent && <p className="text-center text-xs text-slate-500">{A.pressSend[L]}</p>}
          {mode === 'login' && <p className="text-center text-xs text-slate-500">{A.added[L]}</p>}
          <div className="border-t border-slate-100 pt-3"><TextSizePicker lang={lang} variant="auth" /></div>
          <ul className="space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <li className="flex items-center gap-1.5"><CheckCircle2 size={13} className="shrink-0 text-emerald-500" /> {A.works[L]}</li>
            <li className="flex items-center gap-1.5"><CheckCircle2 size={13} className="shrink-0 text-emerald-500" /> {A.never[L]}</li>
          </ul>
          <p className="text-center text-xs text-slate-500"><a className="underline" href="/privacy">{T('Privacy policy', 'गोपनीयता धोरण', 'गोपनीयता नीति')[L]}</a> · <a className="underline" href="/delete-account">{T('Delete my account', 'माझे खाते हटवा', 'मेरा खाता हटाएँ')[L]}</a></p>
        </form>
      </div>
    </div>
  );
}
