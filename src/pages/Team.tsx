import { useCallback, useEffect, useState } from 'react';
import { ErrorNote, PageHeader, Spinner } from '../components/ui';
import { api, label, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { LEVELS, ROLE_INFO, STATES } from '../config';

export function TeamPage() {
  const { base, can, office } = useOffice();
  const { me, t } = useSession();
  const [items, setItems] = useState<Row[] | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const manage = can(['leader', 'pa']);

  const load = useCallback(async () => {
    try {
      const [m, i] = await Promise.all([api.get<{ items: Row[] }>(`${base}/members`), api.get<{ office: Row }>(`${base}/info`)]);
      setItems(m.items);
      setCode((i.office.join_code as string) ?? null);
    } catch (e) { setError((e as Error).message); }
  }, [base]);
  useEffect(() => { load(); }, [load]);

  async function update(userId: string, patch: Record<string, unknown>) {
    try { await api.patch(`${base}/members/${userId}`, patch); load(); } catch (e) { setError((e as Error).message); }
  }
  async function remove(userId: string) {
    if (!confirm('Remove this person from the office? They will lose access immediately.')) return;
    try { await api.del(`${base}/members/${userId}`); load(); } catch (e) { setError((e as Error).message); }
  }
  async function newCode() {
    if (!confirm('Make a new code? The old code will stop working.')) return;
    const r = await api.post<{ join_code: string }>(`${base}/join-code`);
    setCode(r.join_code);
  }

  const pending = items?.filter((i) => !Number(i.active)) ?? [];
  const active = items?.filter((i) => Number(i.active)) ?? [];

  return (
    <div>
      <PageHeader title={t('Team')} subtitle="Your PA, staff, field associates and accountant. Each role sees only what it needs." />
      <ErrorNote error={error} />
      {code && (
        <div className="card mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <div className="text-xs text-slate-500">Office code: share it with staff so they can request to join</div>
            <div className="font-mono text-2xl tracking-[0.3em] text-brand-700">{code}</div>
          </div>
          <div className="flex gap-2">
            <button className="btn-outline" onClick={() => navigator.clipboard.writeText(`Join ${office.name} on the app: sign up at ${location.origin} and enter office code ${code}`)}>Copy invite message</button>
            {can(['leader']) && <button className="btn-ghost" onClick={newCode}>New code</button>}
          </div>
        </div>
      )}
      {!items ? <Spinner /> : (
        <>
          {manage && pending.length > 0 && (
            <div className="card mb-4 border-amber-200 p-4">
              <h3 className="mb-2 font-semibold">Waiting for approval</h3>
              {pending.map((p) => (
                <div key={String(p.user_id)} className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 py-2 text-sm">
                  <div><b>{String(p.full_name)}</b> <span className="text-slate-500">{String(p.email)} {p.phone ? `· ${p.phone}` : ''}</span></div>
                  <div className="flex gap-2">
                    <select className="input w-auto" defaultValue="staff" id={`r-${p.user_id}`}>
                      {['pa', 'staff', 'associate', 'accountant'].map((r) => <option key={r} value={r}>{r === 'pa' ? 'PA' : label(r)}</option>)}
                    </select>
                    <button className="btn-primary" onClick={() => update(String(p.user_id), { active: true, role: (document.getElementById(`r-${p.user_id}`) as HTMLSelectElement).value })}>Approve</button>
                    <button className="btn-danger" onClick={() => remove(String(p.user_id))}>Decline</button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr><th className="px-3 py-2">Name</th><th className="px-3 py-2">Role</th><th className="px-3 py-2">Area</th><th className="px-3 py-2" /></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {active.map((m) => {
                  const self = m.user_id === me?.user?.id;
                  const editable = manage && m.role !== 'leader' && !self;
                  return (
                    <tr key={String(m.user_id)}>
                      <td className="px-3 py-2"><div className="font-medium">{String(m.full_name)}{self && ' (you)'}</div><div className="text-xs text-slate-500">{String(m.email)} {m.phone ? `· ${m.phone}` : ''}</div></td>
                      <td className="px-3 py-2">
                        {editable ? (
                          <select className="input w-auto" value={String(m.role)} onChange={(e) => update(String(m.user_id), { role: e.target.value })}>
                            {['pa', 'staff', 'associate', 'accountant'].map((r) => <option key={r} value={r}>{r === 'pa' ? 'PA' : label(r)}</option>)}
                          </select>
                        ) : <span className="capitalize">{m.role === 'pa' ? 'PA' : String(m.role)}</span>}
                      </td>
                      <td className="px-3 py-2">
                        {editable ? <input className="input w-40" defaultValue={String(m.area ?? '')} placeholder="e.g. Ward 4" onBlur={(e) => e.target.value !== (m.area ?? '') && update(String(m.user_id), { area: e.target.value })} /> : String(m.area ?? '')}
                      </td>
                      <td className="px-3 py-2 text-right">{editable && can(['leader']) && <button className="btn-danger text-xs" onClick={() => remove(String(m.user_id))}>Remove</button>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-4 grid gap-1 text-xs text-slate-500">{Object.entries(ROLE_INFO).map(([k, v]) => <div key={k}>• {v}</div>)}</div>
        </>
      )}
    </div>
  );
}

export function SettingsPage() {
  const { base, can } = useOffice();
  const { me, refresh, t } = useSession();
  const [o, setO] = useState<Row | null>(null);
  const [p, setP] = useState({ full_name: me?.user?.full_name ?? '', phone: me?.user?.phone ?? '' });
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { api.get<{ office: Row }>(`${base}/info`).then((r) => setO(r.office)).catch((e) => setError(e.message)); }, [base]);

  async function saveOffice(e: React.FormEvent) {
    e.preventDefault();
    try { await api.patch(`${base}/info`, o); await refresh(); setMsg('Office details saved'); } catch (err) { setError((err as Error).message); }
  }
  async function saveMe(e: React.FormEvent) {
    e.preventDefault();
    try { await api.patch('/me', p); await refresh(); setMsg('Profile saved'); } catch (err) { setError((err as Error).message); }
  }
  const field = (k: string, l: string) => (
    <div><label className="label">{l}</label><input className="input" disabled={!can(['leader'])} value={String(o?.[k] ?? '')} onChange={(e) => setO({ ...o!, [k]: e.target.value })} /></div>
  );

  return (
    <div>
      <PageHeader title={t('Settings')} />
      <ErrorNote error={error} />
      {msg && <div className="mb-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{msg}</div>}
      <div className="grid gap-4 lg:grid-cols-2">
        <form onSubmit={saveMe} className="card space-y-3 p-5">
          <h3 className="font-semibold">My profile</h3>
          <div><label className="label">Name</label><input className="input" value={p.full_name} onChange={(e) => setP({ ...p, full_name: e.target.value })} /></div>
          <div><label className="label">Mobile</label><input className="input" value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value })} /></div>
          <div className="text-xs text-slate-500">Email: {me?.user?.email}</div>
          <button className="btn-primary">Save profile</button>
        </form>
        {o && (
          <form onSubmit={saveOffice} className="card grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
            <h3 className="font-semibold sm:col-span-2">Office details {!can(['leader']) && <span className="text-xs font-normal text-slate-500">(only the leader can edit)</span>}</h3>
            <div className="sm:col-span-2">{field('name', 'Office name')}</div>
            {field('leader_name', "Leader's name")}
            <div><label className="label">Position</label>
              <select className="input" disabled={!can(['leader'])} value={String(o.level)} onChange={(e) => setO({ ...o, level: e.target.value })}>
                {LEVELS.map((l) => <option key={l} value={l}>{label(l)}</option>)}
              </select>
            </div>
            <div><label className="label">State</label>
              <select className="input" disabled={!can(['leader'])} value={String(o.state)} onChange={(e) => setO({ ...o, state: e.target.value })}>
                {STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            {field('district', 'District')}
            {field('constituency', 'Constituency / ward / village')}
            {field('party', 'Party')}
            {field('phone', 'Office phone')}
            {can(['leader']) && <div className="sm:col-span-2"><button className="btn-primary">Save office</button></div>}
          </form>
        )}
      </div>
    </div>
  );
}
