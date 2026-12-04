import { useEffect, useRef, useState } from 'react';
import { KeyRound, Loader2, MessageSquare, ShieldCheck, Smartphone } from 'lucide-react';
import { WaIcon } from './WhatsApp';
import { api, setStepupHandler } from '../lib/api';
import { useSession } from '../lib/session';
import { ErrorNote, Modal } from './ui';

type Sent = { otp_id: string; test_code?: string; to?: string; channel?: 'whatsapp' | 'sms'; sms_backup?: boolean };
export type SendCode = (channel?: 'sms') => Promise<Sent>;

/** "Code sent on WhatsApp" line, with the SMS backup after 15 seconds. */
function SentNote({ sent, left, busy, onSms }: { sent: Sent; left: number; busy: boolean; onSms: () => void }) {
  const wa = sent.channel === 'whatsapp';
  return (
    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
      <span className="inline-flex items-center gap-1">{wa ? <WaIcon size={13} className="text-[#1faa53]" /> : <MessageSquare size={13} />} Code sent {wa ? 'on WhatsApp' : 'by SMS'}{sent.to ? ` to ${sent.to}` : ''}.</span>
      {wa && sent.sms_backup && (left > 30
        ? <span>Not received? SMS option in {left - 30}s</span>
        : <button type="button" className="font-medium text-brand-700 hover:underline disabled:opacity-50" disabled={busy} onClick={onSms}>Not received? Send by SMS</button>)}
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
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const r = useResend();
  const valid = /^[6-9]\d{9}$/.test(phone);
  async function go(channel?: 'sms') {
    setBusy(true); setErr(null);
    try { await send(channel); r.start(); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  }
  return (
    <div className="space-y-2">
      <div>
        <label className="label">Mobile number *</label>
        <div className="flex gap-2">
          <div className="flex min-w-0 flex-1 items-center rounded-lg border border-slate-300 bg-white shadow-xs focus-within:border-brand-500 focus-within:ring-3 focus-within:ring-brand-100">
            <span className="border-r border-slate-200 px-2.5 text-sm text-slate-500">+91</span>
            <input className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98XXXXXXXX" required disabled={disabled}
              value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(-10))} />
          </div>
          {sms && <button type="button" className="btn-soft shrink-0" disabled={!valid || busy || r.left > 0 || disabled} onClick={() => go()}>
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Smartphone size={15} />} {r.left ? `Resend ${r.left}s` : sent ? 'Resend code' : 'Send code'}
          </button>}
        </div>
      </div>
      <ErrorNote error={err} />
      {sms && sent && (
        <div>
          <label className="label">Code *</label>
          <input className="input tracking-[0.4em]" inputMode="numeric" autoComplete="one-time-code" maxLength={8} placeholder="••••••" required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
          <SentNote sent={sent} left={r.left} busy={busy} onSms={() => go('sms')} />
          {sent.test_code && <p className="mt-1 text-xs text-amber-700">Test server: the code is {sent.test_code}</p>}
        </div>
      )}
    </div>
  );
}

/** Shown after sign-in when the account has no mobile number yet. Nothing else opens until it is added. */
export function MobileGate() {
  const { me, refresh, lang } = useSession();
  const sms = !!me?.sms;
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState<Sent | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try { await api.post('/me/phone', { phone, otp_id: sent?.otp_id, code }); await refresh(); } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  return (
    <div className="flex min-h-full items-center justify-center bg-mesh p-4">
      <form onSubmit={save} className="card w-full max-w-md space-y-4 p-6 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="icon-badge h-11 w-11"><Smartphone size={20} /></div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Add your mobile number</h2>
            <p className="text-sm text-slate-500">Namaskar {me?.user?.full_name?.split(' ')[0]}. A mobile number is now needed for every account, to keep the office safe.</p>
          </div>
        </div>
        <ErrorNote error={error} />
        <MobileWithCode phone={phone} setPhone={setPhone} code={code} setCode={setCode} sms={sms} sent={sent}
          send={async (channel) => { const r = await api.post<Sent>('/me/otp', { purpose: 'phone', phone, channel, lang }); setSent(r); setCode(''); return r; }} />
        <button className="btn-primary w-full" disabled={busy || !/^[6-9]\d{9}$/.test(phone) || (sms && (!sent || code.length < 4))}>{busy ? 'Saving…' : 'Save and continue'}</button>
        <button type="button" className="btn-ghost w-full text-xs" onClick={async () => { await api.post('/auth/logout'); await refresh(); }}>Log out</button>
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

function StepupBox({ msg, onDone }: { msg: string; onDone: (ok: boolean) => void }) {
  const { lang } = useSession();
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
    try { setSent(await api.post<Sent>('/me/otp', { purpose: 'stepup', channel, lang })); setCode(''); r.start(); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  async function confirm(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      await api.post('/me/stepup', info?.sms ? { otp_id: sent?.otp_id, code } : { password });
      onDone(true);
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  return (
    <Modal title="Confirm it's you" onClose={() => onDone(false)}
      footer={<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => onDone(false)}>Cancel</button>
        <button className="btn-primary" form="stepup-form" disabled={busy || !info || (info.sms ? !sent || code.length < 4 : !password)}>{busy ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />} Confirm</button></div>}>
      <form id="stepup-form" onSubmit={confirm} className="space-y-3">
        <p className="text-sm text-slate-600">{msg || 'Please confirm it is you.'} This protects the letterhead, signature and profile from being changed by someone else. You will not be asked again for 15 minutes.</p>
        <ErrorNote error={error} />
        {!info ? <Loader2 className="mx-auto animate-spin text-slate-400" /> : info.sms ? (
          <>
            <button type="button" className="btn-soft w-full" disabled={busy || r.left > 0} onClick={() => send()}><Smartphone size={15} /> {r.left ? `Resend in ${r.left}s` : sent ? 'Send the code again' : `Send a code to ${info.to}`}</button>
            {sent && <div>
              <label className="label">Code</label>
              <input ref={input} className="input tracking-[0.4em]" inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
              <SentNote sent={sent} left={r.left} busy={busy} onSms={() => send('sms')} />
              {sent.test_code && <p className="mt-1 text-xs text-amber-700">Test server: the code is {sent.test_code}</p>}
            </div>}
          </>
        ) : (
          <div>
            <label className="label flex items-center gap-1"><KeyRound size={13} /> Your account password</label>
            <input ref={input} className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <p className="mt-1 text-xs text-slate-500">A code on WhatsApp or SMS will be asked here instead once your mobile number is verified.</p>
          </div>
        )}
      </form>
    </Modal>
  );
}
