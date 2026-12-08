import { useEffect, useRef, useState } from 'react';
import { KeyRound, Loader2, MessageSquare, ShieldCheck, Smartphone } from 'lucide-react';
import { WaIcon } from './WhatsApp';
import { api, setStepupHandler } from '../lib/api';
import { useSession } from '../lib/session';
import { ErrorNote, Modal } from './ui';
import { T, type Lang } from '../../shared/library/types';

const uiL = (lang: string): Lang => (lang === 'mr' || lang === 'hi' ? lang : 'en');
const useL = () => uiL(useSession().lang);
// Words of the code and "confirm it is you" boxes, in three languages.
const SX = {
  sentWa: (to: string, L: Lang) => (to ? T(`Code sent on WhatsApp to ${to}.`, `${to} या नंबरवर WhatsApp ने कोड पाठवला.`, `${to} नंबर पर WhatsApp से कोड भेजा गया.`) : T('Code sent on WhatsApp.', 'WhatsApp ने कोड पाठवला.', 'WhatsApp से कोड भेजा गया.'))[L],
  sentSms: (to: string, L: Lang) => (to ? T(`Code sent by SMS to ${to}.`, `${to} या नंबरवर SMS ने कोड पाठवला.`, `${to} नंबर पर SMS से कोड भेजा गया.`) : T('Code sent by SMS.', 'SMS ने कोड पाठवला.', 'SMS से कोड भेजा गया.'))[L],
  smsIn: (s: number, L: Lang) => T(`Not received? SMS option in ${s} seconds`, `आला नाही? ${s} सेकंदांनी SMS चा पर्याय`, `नहीं मिला? ${s} सेकंड में SMS का विकल्प`)[L],
  smsNow: T('Not received? Send by SMS', 'आला नाही? SMS ने पाठवा', 'नहीं मिला? SMS से भेजें'),
  mobile: T('Mobile number', 'मोबाईल नंबर', 'मोबाइल नंबर'),
  resendIn: (s: number, L: Lang) => T(`Send again in ${s} seconds`, `${s} सेकंदांनी पुन्हा पाठवा`, `${s} सेकंड में फिर भेजें`)[L],
  resend: T('Send code again', 'कोड पुन्हा पाठवा', 'कोड फिर भेजें'),
  send: T('Send code', 'कोड पाठवा', 'कोड भेजें'),
  code: T('Code', 'कोड', 'कोड'),
  testCode: (c: string, L: Lang) => T(`Test server: the code is ${c}`, `चाचणी सर्व्हर: कोड ${c} आहे`, `टेस्ट सर्वर: कोड ${c} है`)[L],
  addTitle: T('Add your mobile number', 'तुमचा मोबाईल नंबर लिहा', 'अपना मोबाइल नंबर लिखें'),
  addWhy: (name: string, L: Lang) => T(`Namaskar ${name}. A mobile number is now needed for every account, to keep the office safe.`, `नमस्कार ${name}. कार्यालय सुरक्षित ठेवण्यासाठी आता प्रत्येक खात्याला मोबाईल नंबर आवश्यक आहे.`, `नमस्कार ${name}. कार्यालय सुरक्षित रखने के लिए अब हर खाते के लिए मोबाइल नंबर ज़रूरी है.`)[L],
  saving: T('Saving…', 'जतन होत आहे…', 'सहेज रहे हैं…'),
  saveGo: T('Save and continue', 'जतन करा आणि पुढे चला', 'सहेजें और आगे बढ़ें'),
  logout: T('Log out', 'बाहेर पडा', 'लॉग आउट'),
  confirmTitle: T('Confirm it is you', 'तुम्हीच आहात याची खात्री करा', 'पुष्टि करें कि आप ही हैं'),
  confirmWhy: T('Please confirm it is you. This keeps the letterhead, signature and profile from being changed by someone else. You will not be asked again for 15 minutes.',
    'कृपया तुम्हीच आहात याची खात्री करा. त्यामुळे लेटरहेड, सही आणि माहिती दुसरे कोणी बदलू शकत नाही. पुढील 15 मिनिटे पुन्हा विचारले जाणार नाही.',
    'कृपया पुष्टि करें कि आप ही हैं. इससे लेटरहेड, हस्ताक्षर और जानकारी कोई और नहीं बदल सकता. अगले 15 मिनट फिर नहीं पूछा जाएगा.'),
  cancel: T('Cancel', 'रद्द करा', 'रद्द करें'),
  confirm: T('Confirm', 'खात्री करा', 'पुष्टि करें'),
  sendTo: (to: string, L: Lang) => T(`Send a code to ${to}`, `${to} वर कोड पाठवा`, `${to} पर कोड भेजें`)[L],
  sendAgain: T('Send the code again', 'कोड पुन्हा पाठवा', 'कोड फिर भेजें'),
  password: T('Your account password', 'तुमच्या खात्याचा पासवर्ड', 'आपके खाते का पासवर्ड'),
  pwHint: T('Once your mobile number is verified, a code on WhatsApp or SMS will be asked here instead.', 'तुमचा मोबाईल नंबर पडताळल्यावर येथे पासवर्डऐवजी WhatsApp किंवा SMS वरील कोड विचारला जाईल.', 'आपका मोबाइल नंबर सत्यापित होने के बाद यहाँ पासवर्ड की जगह WhatsApp या SMS वाला कोड पूछा जाएगा.'),
};
// Messages the server sends about codes and passwords, said in the person's language. Anything else is shown as it came.
const SERVER: [RegExp, (m: RegExpMatchArray) => [string, string, string]][] = [
  [/^Wrong password/, () => ['Wrong password. Please try again.', 'पासवर्ड चुकीचा आहे. पुन्हा प्रयत्न करा.', 'पासवर्ड ग़लत है. फिर से कोशिश करें.']],
  [/^Wrong code\. (\d+) tries left/, (m) => [`Wrong code. ${m[1]} tries left.`, `कोड चुकीचा आहे. अजून ${m[1]} वेळा प्रयत्न करता येईल.`, `कोड ग़लत है. ${m[1]} बार और कोशिश कर सकते हैं.`]],
  [/^Enter the code you received/, () => ['Enter the code you received.', 'मिळालेला कोड लिहा.', 'मिला हुआ कोड लिखें.']],
  [/^This code is not valid/, () => ['This code is not right. Please ask for a new one.', 'हा कोड बरोबर नाही. कृपया नवीन कोड मागवा.', 'यह कोड सही नहीं है. कृपया नया कोड मँगाएँ.']],
  [/^This code was already used/, () => ['This code was already used. Please ask for a new one.', 'हा कोड आधीच वापरला आहे. कृपया नवीन कोड मागवा.', 'यह कोड पहले ही इस्तेमाल हो चुका है. कृपया नया कोड मँगाएँ.']],
  [/^This code has expired/, () => ['This code is too old now. Please ask for a new one.', 'या कोडची वेळ संपली. कृपया नवीन कोड मागवा.', 'इस कोड का समय ख़त्म हो गया. कृपया नया कोड मँगाएँ.']],
  [/^Too many wrong tries/, () => ['Too many wrong tries. Please ask for a new code.', 'खूप वेळा चुकीचा कोड लिहिला. कृपया नवीन कोड मागवा.', 'बहुत बार ग़लत कोड लिखा. कृपया नया कोड मँगाएँ.']],
  [/^Too many codes/, () => ['Too many codes were asked for. Please try after an hour.', 'खूप वेळा कोड मागवले. कृपया एका तासाने प्रयत्न करा.', 'बहुत बार कोड मँगाए गए. कृपया एक घंटे बाद कोशिश करें.']],
  [/^Please wait (\d+) seconds/, (m) => [`Please wait ${m[1]} seconds before asking for a new code.`, `नवीन कोड मागवण्यापूर्वी ${m[1]} सेकंद थांबा.`, `नया कोड मँगाने से पहले ${m[1]} सेकंड रुकें.`]],
  [/^Could not send/, () => ['The code could not be sent right now. Please try again in a minute.', 'आत्ता कोड पाठवता आला नाही. एका मिनिटाने पुन्हा प्रयत्न करा.', 'अभी कोड नहीं भेजा जा सका. एक मिनट बाद फिर कोशिश करें.']],
  [/^Enter a valid 10-digit mobile/, () => ['Enter a valid 10-digit mobile number.', 'योग्य 10 अंकी मोबाईल नंबर लिहा.', 'सही 10 अंकों का मोबाइल नंबर लिखें.']],
  [/^Please use the SMS code/, () => ['Please use the code sent to your mobile.', 'कृपया तुमच्या मोबाईलवर आलेला कोड वापरा.', 'कृपया अपने मोबाइल पर आया कोड इस्तेमाल करें.']],
  [/^Your mobile number is not verified/, () => ['Your mobile number is not verified yet. Confirm with your password instead.', 'तुमचा मोबाईल नंबर अजून पडताळलेला नाही. त्याऐवजी पासवर्डने खात्री करा.', 'आपका मोबाइल नंबर अभी सत्यापित नहीं है. इसकी जगह पासवर्ड से पुष्टि करें.']],
];
const said = (e: unknown, L: Lang) => {
  const msg = (e as Error)?.message ?? '';
  for (const [re, f] of SERVER) { const m = msg.match(re); if (m) { const [en, mr, hi] = f(m); return T(en, mr, hi)[L]; } }
  return msg;
};

type Sent = { otp_id: string; test_code?: string; to?: string; channel?: 'whatsapp' | 'sms'; sms_backup?: boolean };
export type SendCode = (channel?: 'sms') => Promise<Sent>;

/** "Code sent on WhatsApp" line, with the SMS backup after 15 seconds. */
function SentNote({ sent, left, busy, onSms }: { sent: Sent; left: number; busy: boolean; onSms: () => void }) {
  const L = useL();
  const wa = sent.channel === 'whatsapp';
  return (
    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
      <span className="inline-flex items-center gap-1">{wa ? <WaIcon size={13} className="text-[#1faa53]" /> : <MessageSquare size={13} />} {(wa ? SX.sentWa : SX.sentSms)(sent.to ?? '', L)}</span>
      {wa && sent.sms_backup && (left > 30
        ? <span>{SX.smsIn(left - 30, L)}</span>
        : <button type="button" className="min-h-10 font-medium text-brand-700 hover:underline disabled:opacity-50" disabled={busy} onClick={onSms}>{SX.smsNow[L]}</button>)}
    </p>
  );
}

/** "Send code" button with a 45-second wait before sending again. */
function useResend() {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (!left) return;
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return { left, start: () => setLeft(45) };
}

/** Mobile number with a one-time code (WhatsApp or SMS). Used at sign-up, on first sign-in and when changing the number. */
export function MobileWithCode({ phone, setPhone, code, setCode, sms, send, sent, disabled }: {
  phone: string; setPhone: (v: string) => void; code: string; setCode: (v: string) => void; sms: boolean;
  send: SendCode; sent: Sent | null; disabled?: boolean;
}) {
  const L = useL();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const r = useResend();
  const valid = /^[6-9]\d{9}$/.test(phone);
  async function go(channel?: 'sms') {
    setBusy(true); setErr(null);
    try { await send(channel); r.start(); } catch (e) { setErr(said(e, L)); } finally { setBusy(false); }
  }
  return (
    <div className="space-y-2">
      <div>
        <label className="label">{SX.mobile[L]} *</label>
        <div className="flex gap-2">
          <div className="flex min-w-0 flex-1 items-center rounded-lg border border-slate-300 bg-white shadow-xs focus-within:border-brand-500 focus-within:ring-3 focus-within:ring-brand-100">
            <span className="border-r border-slate-200 px-2.5 text-sm text-slate-500">+91</span>
            <input className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98XXXXXXXX" required disabled={disabled}
              value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(-10))} />
          </div>
          {sms && <button type="button" className="btn-soft shrink-0" disabled={!valid || busy || r.left > 0 || disabled} onClick={() => go()}>
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Smartphone size={15} />} {r.left ? SX.resendIn(r.left, L) : sent ? SX.resend[L] : SX.send[L]}
          </button>}
        </div>
      </div>
      <ErrorNote error={err} />
      {sms && sent && (
        <div>
          <label className="label">{SX.code[L]} *</label>
          <input className="input tracking-[0.4em]" inputMode="numeric" autoComplete="one-time-code" maxLength={8} placeholder="••••••" required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
          <SentNote sent={sent} left={r.left} busy={busy} onSms={() => go('sms')} />
          {sent.test_code && <p className="mt-1 text-xs text-amber-700">{SX.testCode(sent.test_code, L)}</p>}
        </div>
      )}
    </div>
  );
}

/** Shown after sign-in when the account has no mobile number yet. Nothing else opens until it is added. */
export function MobileGate() {
  const { me, refresh, lang } = useSession();
  const L = uiL(lang);
  const sms = !!me?.sms;
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState<Sent | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try { await api.post('/me/phone', { phone, otp_id: sent?.otp_id, code }); await refresh(); } catch (err) { setError(said(err, L)); } finally { setBusy(false); }
  }
  return (
    <div className="flex min-h-full items-center justify-center bg-mesh p-4">
      <form onSubmit={save} className="card w-full max-w-md space-y-4 p-6 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="icon-badge h-11 w-11"><Smartphone size={20} /></div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{SX.addTitle[L]}</h2>
            <p className="text-sm text-slate-500">{SX.addWhy(me?.user?.full_name?.split(' ')[0] ?? '', L)}</p>
          </div>
        </div>
        <ErrorNote error={error} />
        <MobileWithCode phone={phone} setPhone={setPhone} code={code} setCode={setCode} sms={sms} sent={sent}
          send={async (channel) => { const r = await api.post<Sent>('/me/otp', { purpose: 'phone', phone, channel, lang }); setSent(r); setCode(''); return r; }} />
        <button className="btn-primary w-full" disabled={busy || !/^[6-9]\d{9}$/.test(phone) || (sms && (!sent || code.length < 4))}>{busy ? SX.saving[L] : SX.saveGo[L]}</button>
        <button type="button" className="btn-ghost w-full text-xs" onClick={async () => { await api.post('/auth/logout'); await refresh(); }}>{SX.logout[L]}</button>
      </form>
    </div>
  );
}

/** The "confirm it's you" box. Opens whenever the server asks, then the app repeats the change. */
export function StepupHost() {
  const [req, setReq] = useState<{ msg: string; done: (ok: boolean) => void } | null>(null);
  useEffect(() => {
    setStepupHandler((msg) => new Promise<boolean>((done) => setReq({ msg, done })));
    return () => setStepupHandler(null);
  }, []);
  if (!req) return null;
  return <StepupBox msg={req.msg} onDone={(ok) => { req.done(ok); setReq(null); }} />;
}

// `msg` is the server's reason (always "confirm it is you"); the box says it in the person's language instead.
function StepupBox({ onDone }: { msg: string; onDone: (ok: boolean) => void }) {
  const { lang } = useSession();
  const L = uiL(lang);
  const [info, setInfo] = useState<{ sms: boolean; to: string | null } | null>(null);
  const [sent, setSent] = useState<Sent | null>(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const r = useResend();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { api.get<{ sms: boolean; to: string | null }>('/me/stepup').then(setInfo).catch(() => setInfo({ sms: false, to: null })); }, []);
  useEffect(() => { input.current?.focus(); }, [info, sent]);
  async function send(channel?: 'sms') {
    setBusy(true); setError(null);
    try { setSent(await api.post<Sent>('/me/otp', { purpose: 'stepup', channel, lang })); setCode(''); r.start(); } catch (e) { setError(said(e, L)); } finally { setBusy(false); }
  }
  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      await api.post('/me/stepup', info?.sms ? { otp_id: sent?.otp_id, code } : { password });
      onDone(true);
    } catch (err) { setError(said(err, L)); } finally { setBusy(false); }
  }
  return (
    <Modal title={SX.confirmTitle[L]} onClose={() => onDone(false)}
      footer={<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => onDone(false)}>{SX.cancel[L]}</button>
        <button className="btn-primary" form="stepup-form" disabled={busy || !info || (info.sms ? !sent || code.length < 4 : !password)}>{busy ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />} {SX.confirm[L]}</button></div>}>
      <form id="stepup-form" onSubmit={confirm} className="space-y-3">
        <p className="text-sm text-slate-600">{SX.confirmWhy[L]}</p>
        <ErrorNote error={error} />
        {!info ? <Loader2 className="mx-auto animate-spin text-slate-400" /> : info.sms ? (
          <>
            <button type="button" className="btn-soft w-full" disabled={busy || r.left > 0} onClick={() => send()}><Smartphone size={15} /> {r.left ? SX.resendIn(r.left, L) : sent ? SX.sendAgain[L] : SX.sendTo(info.to ?? '', L)}</button>
            {sent && <div>
              <label className="label">{SX.code[L]}</label>
              <input ref={input} className="input tracking-[0.4em]" inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
              <SentNote sent={sent} left={r.left} busy={busy} onSms={() => send('sms')} />
              {sent.test_code && <p className="mt-1 text-xs text-amber-700">{SX.testCode(sent.test_code, L)}</p>}
            </div>}
          </>
        ) : (
          <div>
            <label className="label flex items-center gap-1"><KeyRound size={13} /> {SX.password[L]}</label>
            <input ref={input} className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <p className="mt-1 text-xs text-slate-500">{SX.pwHint[L]}</p>
          </div>
        )}
      </form>
    </Modal>
  );
}
