import { useEffect, useState } from 'react';
import { CheckCircle2, FileText, HardHat, MessageCircle, ScanLine, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import { ErrorNote } from '../components/ui';
import { MobileWithCode } from '../components/Security';
import { TextSizePicker } from '../components/TextSize';
import { APP_NAME, APP_TAGLINE } from '../config';

const FEATURES = [
  { i: Users, t: 'Janata Darbar & grievances', c: 'from-sky-400 to-blue-500' },
  { i: FileText, t: 'Letters in मराठी, हिंदी, English', c: 'from-violet-400 to-purple-500' },
  { i: HardHat, t: 'Projects, departments, RTI, GR', c: 'from-amber-400 to-orange-500' },
  { i: ScanLine, t: 'Scan papers, read text free', c: 'from-emerald-400 to-teal-500' },
  { i: MessageCircle, t: 'WhatsApp sharing everywhere', c: 'from-green-400 to-emerald-600' },
  { i: Sparkles, t: 'AI assistant when you need it', c: 'from-pink-400 to-rose-500' },
];

export function AuthPage() {
  const { refresh, lang } = useSession();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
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
      await api.post(`/auth/${mode}`, mode === 'signup' ? { ...f, otp_id: sent?.otp_id, code } : { email: f.email, password: f.password });
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const needCode = mode === 'signup' && sms && (!sent || code.length < 4);

  return (
    <div className="flex min-h-full flex-col lg:flex-row">
      {/* Brand side */}
      <div className="hero-panel relative overflow-hidden px-6 pb-10 pt-8 text-white lg:flex lg:w-[46%] lg:flex-col lg:justify-between lg:p-12">
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/30 backdrop-blur"><img src="/favicon.svg" alt="" className="h-7 w-7" /></div>
          <div>
            <div className="text-lg font-semibold tracking-tight">{APP_NAME}</div>
            <div className="text-xs text-white/75">Digital office for public representatives</div>
          </div>
        </div>
        <div className="relative z-10 mt-8 lg:mt-0">
          <h1 className="max-w-md text-3xl font-semibold leading-tight tracking-tight lg:text-[2.6rem]">जनसेवेचं काम, <span className="text-amber-200">एकाच ठिकाणी.</span></h1>
          <p className="mt-3 max-w-md text-sm text-white/85 lg:text-base">{APP_TAGLINE}</p>
          <div className="mt-6 hidden grid-cols-2 gap-2.5 sm:grid">
            {FEATURES.map((x) => (
              <div key={x.t} className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-2.5 ring-1 ring-white/15 backdrop-blur-sm">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${x.c} shadow-sm`}><x.i size={16} /></span>
                <span className="text-[13px] leading-snug">{x.t}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 mt-8 hidden items-center gap-2 text-xs text-white/70 lg:flex"><ShieldCheck size={14} /> Each office's data is private to that office. Finance is a record-keeping tracker only.</div>
      </div>

      {/* Form side */}
      <div className="flex flex-1 items-start justify-center bg-mesh px-4 py-8 lg:items-center">
        <form onSubmit={submit} className="card -mt-14 w-full max-w-md space-y-3.5 p-6 shadow-xl shadow-slate-900/5 lg:mt-0 lg:p-8">
          <div className="mb-1 flex rounded-xl bg-slate-100 p-1 text-sm font-medium">
            {(['login', 'signup'] as const).map((m) => (
              <button key={m} type="button" onClick={() => { setMode(m); setError(null); }}
                className={`min-w-0 flex-1 rounded-lg px-2 py-2 leading-snug transition ${mode === m ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                {m === 'login' ? 'Log in' : 'Create account'}
              </button>
            ))}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-900">{mode === 'login' ? 'Welcome back' : 'Start your digital office'}</h2>
            <p className="text-sm text-slate-500">{mode === 'login' ? 'Log in to continue to your office.' : 'Takes a minute. Your mobile number is needed to keep the office safe.'}</p>
          </div>
          <ErrorNote error={error} />
          {mode === 'signup' && (
            <>
              <div>
                <label className="label">Full name *</label>
                <input className="input" required autoComplete="name" value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} />
              </div>
              <MobileWithCode phone={f.phone} setPhone={(phone) => setF({ ...f, phone })} code={code} setCode={setCode} sms={sms} sent={sent}
                send={async (channel) => { const r = await api.post<NonNullable<typeof sent>>('/auth/otp', { phone: f.phone, purpose: 'signup', channel, lang }); setSent(r); setCode(''); return r; }} />
            </>
          )}
          <div>
            <label className="label">Email *</label>
            <input className="input" type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          </div>
          <div>
            <label className="label">Password *</label>
            <input className="input" type="password" required minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
            {mode === 'signup' && <p className="mt-1 text-xs text-slate-500">At least 8 characters.</p>}
          </div>
          <button className="btn-primary w-full py-2.5" disabled={busy || needCode}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button>
          {mode === 'signup' && sms && !sent && <p className="text-center text-xs text-slate-500">Press “Send code” to get a code on WhatsApp or SMS.</p>}
          <div className="border-t border-slate-100 pt-3"><TextSizePicker lang={lang} variant="auth" /></div>
          <ul className="space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <li className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-emerald-500" /> Works on phone and computer, in Marathi, Hindi and English</li>
            <li className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-emerald-500" /> Letters are never deleted: a full record for every office</li>
          </ul>
        </form>
      </div>
    </div>
  );
}
