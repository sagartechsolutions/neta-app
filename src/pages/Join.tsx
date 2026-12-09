// Joining an office from an invitation link: /join#<link code>. The code stays in the address fragment (never sent to the
// server with the page). A new person makes a password (and confirms the mobile by a code when codes can be sent); a person
// who already uses the app logs in first and taps Join. Server: worker/team.ts (/auth/invite/*).
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2, LogIn, Smartphone, UserPlus } from 'lucide-react';
import { ErrorNote } from '../components/ui';
import { api, ApiError } from '../lib/api';
import { said } from '../lib/codeWords';
import { useSession } from '../lib/session';
import { T } from '../../shared/library/types';
import type { Role } from '../../shared/access';
import { LangSwitch } from './team/LangSwitch';
import { ROLE_W, uiLang } from './team/words';

type Look = {
  state: 'open' | 'used' | 'expired' | 'cancelled' | 'not_found'; office_name?: string; full_name?: string; designation?: string | null; role?: Role;
  phone_end?: string; signed_in?: boolean; user_name?: string | null; already?: 'member' | 'waiting' | null; same_phone?: boolean; code?: boolean;
};
type Sent = { otp_id: string; test_code?: string; to?: string };

const J = {
  title: T('Join an office team', 'कार्यालयाच्या टीममध्ये सामील व्हा', 'कार्यालय की टीम से जुड़ें'),
  invites: (o: string, p: string) => T(`${o} adds you to its team as ${p}.`, `${o} तुम्हाला ${p} म्हणून टीममध्ये जोडत आहे.`, `${o} आपको ${p} के रूप में टीम में जोड़ रहा है.`),
  forWhom: (n: string, end: string) => T(`This link is for ${n}, mobile ******${end}.`, `ही लिंक ${n} यांच्यासाठी आहे, मोबाईल ******${end}.`, `यह लिंक ${n} के लिए है, मोबाइल ******${end}.`),
  name: T('Your name', 'तुमचे नाव', 'आपका नाम'),
  password: T('Make a password', 'पासवर्ड बनवा', 'पासवर्ड बनाएँ'),
  passwordHelp: T('At least 8 characters. From now on you log in with your mobile number and this password.', 'किमान 8 अक्षरे. यापुढे तुम्ही मोबाईल नंबर व हा पासवर्ड वापरून लॉग इन कराल.', 'कम से कम 8 अक्षर. आगे से आप मोबाइल नंबर और इस पासवर्ड से लॉग इन करेंगे.'),
  sendCode: (end: string) => T(`Send a code to ******${end}`, `******${end} वर कोड पाठवा`, `******${end} पर कोड भेजें`),
  code: T('Code you received', 'मिळालेला कोड', 'मिला हुआ कोड'),
  testCode: (c: string) => T(`Test code: ${c}`, `चाचणी कोड: ${c}`, `परीक्षण कोड: ${c}`),
  join: T('Join the team', 'टीममध्ये सामील व्हा', 'टीम से जुड़ें'),
  loginFirst: T('This mobile number already has an account. Log in to it first (with this mobile number or your email and its password); then this page comes back and you can join.', 'या मोबाईल नंबरचे खाते आधीच आहे. आधी त्या खात्यात लॉग इन करा (हा मोबाईल नंबर किंवा तुमचा ईमेल व त्याचा पासवर्ड); मग हे पान परत येईल आणि तुम्ही सामील होऊ शकाल.', 'इस मोबाइल नंबर का खाता पहले से है. पहले उस खाते में लॉग इन करें (यह मोबाइल नंबर या आपका ईमेल और उसका पासवर्ड); फिर यह पेज वापस आएगा और आप जुड़ सकेंगे.'),
  haveAccount: T('Already use the app with an email? Log in first, then this page comes back.', 'आधीपासून ईमेलने ॲप वापरता? आधी लॉग इन करा, मग हे पान परत येईल.', 'पहले से ईमेल से ऐप इस्तेमाल करते हैं? पहले लॉग इन करें, फिर यह पेज वापस आएगा.'),
  logIn: T('Log in', 'लॉग इन करा', 'लॉग इन करें'),
  signedInAs: (n: string) => T(`You are logged in as ${n}.`, `तुम्ही ${n} म्हणून लॉग इन आहात.`, `आप ${n} के रूप में लॉग इन हैं.`),
  notYou: T('Not you? Log out', 'तुम्ही नाही? लॉग आउट करा', 'आप नहीं? लॉग आउट करें'),
  approveFirst: T('Your confirmed mobile number is not the one this link was sent to, so the office approves you first.', 'तुमचा पडताळलेला मोबाईल नंबर ही लिंक पाठवलेला नंबर नाही, म्हणून आधी कार्यालय मंजुरी देईल.', 'आपका सत्यापित मोबाइल नंबर वह नहीं है जिस पर यह लिंक भेजा गया, इसलिए पहले कार्यालय मंज़ूरी देगा.'),
  member: T('You are already in this team.', 'तुम्ही आधीच या टीममध्ये आहात.', 'आप पहले से इस टीम में हैं.'),
  waiting: T('Your request is waiting for the office to approve.', 'तुमची विनंती कार्यालयाच्या मंजुरीच्या प्रतीक्षेत आहे.', 'आपका अनुरोध कार्यालय की मंज़ूरी की प्रतीक्षा में है.'),
  waitingDone: T('Done. The office will approve you; then the office opens for you here.', 'झाले. कार्यालय मंजुरी देईल; मग कार्यालय तुमच्यासाठी इथे उघडेल.', 'हो गया. कार्यालय मंज़ूरी देगा; फिर कार्यालय आपके लिए यहाँ खुलेगा.'),
  used: T('This link was already used. Log in with your mobile number and password.', 'ही लिंक आधीच वापरली आहे. मोबाईल नंबर व पासवर्डने लॉग इन करा.', 'यह लिंक पहले ही इस्तेमाल हो चुका है. मोबाइल नंबर और पासवर्ड से लॉग इन करें.'),
  expired: T('This link is too old now (links work for 7 days). Ask your office for a new link.', 'या लिंकची वेळ संपली (लिंक 7 दिवस चालते). कार्यालयाकडून नवीन लिंक मागवा.', 'इस लिंक का समय ख़त्म हो गया (लिंक 7 दिन चलता है). कार्यालय से नया लिंक मँगाएँ.'),
  cancelled: T('This link was cancelled. Ask your office for a new link.', 'ही लिंक रद्द केली आहे. कार्यालयाकडून नवीन लिंक मागवा.', 'यह लिंक रद्द कर दिया गया है. कार्यालय से नया लिंक मँगाएँ.'),
  notFound: T('This link is not right. Check that the whole link was copied, or ask your office for a new one.', 'ही लिंक बरोबर नाही. पूर्ण लिंक कॉपी झाली आहे का ते पाहा, किंवा कार्यालयाकडून नवीन लिंक मागवा.', 'यह लिंक सही नहीं है. देखें कि पूरा लिंक कॉपी हुआ है, या कार्यालय से नया लिंक मँगाएँ.'),
  open: T('Open the office', 'कार्यालय उघडा', 'कार्यालय खोलें'),
  home: T('Go to home', 'मुख्य पानावर जा', 'मुख्य पेज पर जाएँ'),
  wait: T('Please wait…', 'कृपया थांबा…', 'कृपया रुकें…'),
};

/** The link code from the address (/join#<code>). */
const joinToken = () => (location.pathname === '/join' ? decodeURIComponent(location.hash.slice(1)) : '');

export function JoinPage({ onLogin }: { onLogin?: () => void }) {
  const { me, refresh, lang } = useSession();
  const L = uiLang(lang);
  const nav = useNavigate();
  const [token, setToken] = useState(joinToken);
  const [opened, setOpened] = useState(0);
  const [look, setLook] = useState<Look | null>(() => (token ? null : { state: 'not_found' }));
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [sent, setSent] = useState<Sent | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneWaiting, setDoneWaiting] = useState(false);
  const [loginFirst, setLoginFirst] = useState(false);
  const signedIn = !!me?.user;

  // Another link opened while this page is open (same page, new fragment): start again with it.
  useEffect(() => {
    const h = () => {
      const t = joinToken();
      if (!t) return;
      setToken(t); setOpened((n) => n + 1); setLook(null); setDoneWaiting(false); setLoginFirst(false); setError(null); setSent(null); setCode(''); setName('');
    };
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);
  useEffect(() => {
    if (!token) return;
    api.post<Look>('/auth/invite/look', { token }).then((r) => { setLook(r); setName((n) => n || r.full_name || ''); }, (e) => { setError(said(e, L)); setLook({ state: 'not_found' }); });
  }, [token, signedIn, opened, L]);

  async function sendCode() {
    setBusy(true); setError(null);
    try { setSent(await api.post<Sent>('/auth/invite/code', { token, lang: L })); setCode(''); } catch (e) { setError(said(e, L)); } finally { setBusy(false); }
  }
  async function accept(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true); setError(null);
    try {
      const r = await api.post<{ office_id: string; active: number }>('/auth/invite/accept', signedIn ? { token } : { token, full_name: name.trim(), password, otp_id: sent?.otp_id, code });
      // The link is used up: it leaves the address (and this phone's history entry).
      history.replaceState(null, '', '/join');
      if (r.active) { nav(`/o/${r.office_id}`, { replace: true }); await refresh(); }
      else { setDoneWaiting(true); await refresh(); }
    } catch (err) {
      // The mobile number already has an account: log in to it and join with it (no second account).
      if (err instanceof ApiError && err.code === 'login_first') setLoginFirst(true);
      else setError(said(err, L));
    } finally { setBusy(false); }
  }
  async function logOut() {
    try { await api.post('/auth/logout'); } catch { /* already out */ }
    await refresh();
  }

  const post = look?.designation || (look?.role ? ROLE_W[look.role][L] : '');
  const needCode = !signedIn && !!look?.code && (!sent || code.length < 4);
  let body: React.ReactNode;
  if (!look) body = <div className="flex justify-center py-6"><Loader2 className="animate-spin text-slate-400" /></div>;
  else if (doneWaiting) body = <Done text={J.waitingDone[L]} action={<button className="btn-primary min-h-10" onClick={() => nav('/', { replace: true })}>{J.home[L]}</button>} />;
  else if (look.state !== 'open') {
    const text = { used: J.used, expired: J.expired, cancelled: J.cancelled, not_found: J.notFound }[look.state][L];
    body = (
      <div className="space-y-4">
        {look.office_name && <p className="font-medium text-slate-800">{look.office_name}</p>}
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">{text}</p>
        {signedIn ? <button className="btn-primary min-h-10" onClick={() => nav('/', { replace: true })}>{J.home[L]}</button>
          : onLogin && <button className="btn-primary min-h-10" onClick={onLogin}><LogIn size={16} /> {J.logIn[L]}</button>}
      </div>
    );
  } else {
    body = (
      <form onSubmit={accept} className="space-y-4">
        <div className="rounded-xl bg-brand-50 px-3.5 py-3 text-sm text-brand-950">
          <p className="font-semibold">{J.invites(look.office_name ?? '', post)[L]}</p>
          <p className="mt-0.5 text-brand-900/80">{J.forWhom(look.full_name ?? '', look.phone_end ?? '')[L]}</p>
        </div>
        <ErrorNote error={error} />
        {signedIn ? (
          <>
            <p className="text-sm text-slate-700">{J.signedInAs(look.user_name ?? me?.user?.full_name ?? '')[L]} <button type="button" className="font-medium text-brand-700 underline" onClick={logOut}>{J.notYou[L]}</button></p>
            {look.already === 'member' ? <Done text={J.member[L]} action={<button type="button" className="btn-primary min-h-10" onClick={() => nav('/', { replace: true })}>{J.open[L]}</button>} />
              : look.already === 'waiting' ? <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">{J.waiting[L]}</p>
              : <>
                {!look.same_phone && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">{J.approveFirst[L]}</p>}
                <button className="btn-primary min-h-11 w-full" disabled={busy}>{busy ? J.wait[L] : J.join[L]}</button>
              </>}
          </>
        ) : (
          loginFirst ? (
            <div className="space-y-3">
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm leading-relaxed text-amber-900">{J.loginFirst[L]}</p>
              {onLogin && <button type="button" className="btn-primary min-h-11 w-full" onClick={onLogin}><LogIn size={16} /> {J.logIn[L]}</button>}
            </div>
          ) : <>
            <div>
              <label className="label" htmlFor="j-name">{J.name[L]} *</label>
              <input id="j-name" className="input" required autoComplete="name" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            {look.code && (
              <div className="space-y-2">
                <button type="button" className="btn-soft min-h-10" disabled={busy} onClick={sendCode}><Smartphone size={15} /> {J.sendCode(look.phone_end ?? '')[L]}</button>
                {sent && (
                  <div>
                    <label className="label" htmlFor="j-code">{J.code[L]} *</label>
                    <input id="j-code" className="input tracking-[0.4em]" inputMode="numeric" autoComplete="one-time-code" maxLength={8} placeholder="••••••" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
                    {sent.test_code && <p className="mt-1 text-xs text-amber-700">{J.testCode(sent.test_code)[L]}</p>}
                  </div>
                )}
              </div>
            )}
            <div>
              <label className="label" htmlFor="j-pass">{J.password[L]} *</label>
              <input id="j-pass" className="input" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <p className="mt-1 text-xs text-slate-500">{J.passwordHelp[L]}</p>
            </div>
            <button className="btn-primary min-h-11 w-full" disabled={busy || needCode || password.length < 8 || !name.trim()}>{busy ? J.wait[L] : J.join[L]}</button>
            {onLogin && (
              <div className="border-t border-slate-100 pt-3 text-sm text-slate-600">
                <p>{J.haveAccount[L]}</p>
                <button type="button" className="btn-outline mt-2 min-h-10" onClick={onLogin}><LogIn size={16} /> {J.logIn[L]}</button>
              </div>
            )}
          </>
        )}
      </form>
    );
  }

  return (
    <div className="flex min-h-full items-start justify-center bg-mesh p-4 sm:items-center">
      <div className="card w-full max-w-md space-y-4 p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="icon-badge h-10 w-10"><UserPlus size={19} /></div>
            <h1 className="text-lg font-semibold text-slate-900">{J.title[L]}</h1>
          </div>
        </div>
        <LangSwitch />
        {body}
      </div>
    </div>
  );
}

function Done({ text, action }: { text: string; action: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <p className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900"><CheckCircle2 size={16} className="mt-0.5 shrink-0" /> {text}</p>
      {action}
    </div>
  );
}
