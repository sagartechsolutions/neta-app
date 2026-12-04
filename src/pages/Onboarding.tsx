import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, label } from '../lib/api';
import { useSession } from '../lib/session';
import { ErrorNote } from '../components/ui';
import { APP_NAME, LEVELS, STATES } from '../config';

export function Onboarding() {
  const { me, refresh } = useSession();
  const nav = useNavigate();
  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [f, setF] = useState({ name: '', leader_name: me?.user?.full_name ?? '', level: 'sarpanch', state: 'Maharashtra', district: '', constituency: '', party: '', phone: me?.user?.phone ?? '' });
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [joined, setJoined] = useState<string | null>(null);
  const pending = me?.offices?.filter((o) => !o.active) ?? [];

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const r = await api.post<{ id: string }>('/offices', f);
      await refresh();
      nav(`/o/${r.id}`);
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  async function join(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const r = await api.post<{ name: string }>('/offices/join', { code });
      setJoined(r.name);
      await refresh();
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <div className="mx-auto max-w-2xl p-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src="/favicon.svg" className="h-8 w-8" alt="" />
          <span className="font-semibold">{APP_NAME}</span>
        </div>
        <button className="btn-ghost" onClick={async () => { await api.post('/auth/logout'); await refresh(); }}>Log out</button>
      </div>
      <h1 className="text-2xl font-semibold">Welcome, {me?.user?.full_name}</h1>
      <p className="mt-1 text-slate-600">Set up your office, or join an office you work for.</p>

      {pending.length > 0 && (
        <div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Waiting for approval from: {pending.map((o) => o.name).join(', ')}. Ask the leader or PA to approve you in their Team page.
        </div>
      )}

      <div className="mt-6 flex gap-2">
        <button className={tab === 'create' ? 'btn-primary' : 'btn-outline'} onClick={() => setTab('create')}>I am a leader: create my office</button>
        <button className={tab === 'join' ? 'btn-primary' : 'btn-outline'} onClick={() => setTab('join')}>I work for a leader: join</button>
      </div>

      <div className="card mt-4 p-6">
        <ErrorNote error={error} />
        {tab === 'create' ? (
          <form onSubmit={create} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Office name *</label>
              <input className="input" required placeholder="e.g. Office of Sarpanch, Gram Panchayat Wadgaon" value={f.name} onChange={set('name')} />
            </div>
            <div>
              <label className="label">Leader's name *</label>
              <input className="input" required value={f.leader_name} onChange={set('leader_name')} />
            </div>
            <div>
              <label className="label">Position *</label>
              <select className="input" value={f.level} onChange={set('level')}>
                {LEVELS.map((l) => <option key={l} value={l}>{label(l)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">State</label>
              <select className="input" value={f.state} onChange={set('state')}>
                {STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">District</label>
              <input className="input" value={f.district} onChange={set('district')} />
            </div>
            <div>
              <label className="label">Constituency / ward / village</label>
              <input className="input" value={f.constituency} onChange={set('constituency')} />
            </div>
            <div>
              <label className="label">Party (optional)</label>
              <input className="input" value={f.party} onChange={set('party')} />
            </div>
            <div>
              <label className="label">Office phone</label>
              <input className="input" type="tel" value={f.phone} onChange={set('phone')} />
            </div>
            <div className="sm:col-span-2">
              <button className="btn-primary" disabled={busy}>{busy ? 'Creating…' : 'Create office'}</button>
              <p className="mt-2 text-xs text-slate-500">Your office is private. Only people you approve can see its data.</p>
            </div>
          </form>
        ) : joined ? (
          <p className="text-sm">Request sent to <b>{joined}</b>. You'll get access once the leader or PA approves you.</p>
        ) : (
          <form onSubmit={join} className="space-y-3">
            <div>
              <label className="label">Office code</label>
              <input className="input max-w-xs uppercase tracking-widest" required placeholder="8-character code" value={code} onChange={(e) => setCode(e.target.value)} />
              <p className="mt-1 text-xs text-slate-500">The leader or PA can find this code on their Team page.</p>
            </div>
            <button className="btn-primary" disabled={busy}>Request to join</button>
          </form>
        )}
      </div>
    </div>
  );
}
