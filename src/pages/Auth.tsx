import { useState } from 'react';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import { ErrorNote } from '../components/ui';
import { APP_NAME, APP_TAGLINE } from '../config';

export function AuthPage() {
  const { refresh } = useSession();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [f, setF] = useState({ email: '', password: '', full_name: '', phone: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.post(`/auth/${mode}`, f);
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-full items-center justify-center bg-gradient-to-br from-brand-50 to-slate-100 p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <img src="/favicon.svg" alt="" className="mx-auto mb-3 h-12 w-12" />
          <h1 className="text-2xl font-semibold text-slate-900">{APP_NAME}</h1>
          <p className="mt-1 text-sm text-slate-600">{APP_TAGLINE}</p>
        </div>
        <form onSubmit={submit} className="card space-y-3 p-6 shadow-sm">
          <h2 className="text-lg font-semibold">{mode === 'login' ? 'Log in' : 'Create your account'}</h2>
          <ErrorNote error={error} />
          {mode === 'signup' && (
            <>
              <div>
                <label className="label">Full name *</label>
                <input className="input" required value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} />
              </div>
              <div>
                <label className="label">Mobile number</label>
                <input className="input" type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
              </div>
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
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Sign up'}</button>
          <p className="text-center text-sm text-slate-600">
            {mode === 'login' ? 'New here? ' : 'Already have an account? '}
            <button type="button" className="font-medium text-brand-700 hover:underline" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(null); }}>
              {mode === 'login' ? 'Create an account' : 'Log in'}
            </button>
          </p>
        </form>
        <p className="mt-4 text-center text-xs text-slate-500">
          Your office data is private to your office. Finance entries are a record-keeping tracker only; no money is held or moved.
        </p>
      </div>
    </div>
  );
}
