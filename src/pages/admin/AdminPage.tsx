import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, BadgeCheck, CreditCard, Ban, Building2, KeyRound, Loader2, Megaphone, Search, ShieldCheck, Sparkles, Trash2, Users, LayoutDashboard, HardDrive, Library,
} from 'lucide-react';
import { api, fmtDate, fmtDateTime, label, type Row } from '../../lib/api';
import { useSession } from '../../lib/session';
import { applyTheme } from '../../lib/theme';
import { APP_NAME, LEVELS } from '../../config';
import { Chip, Drawer, Empty, ErrorNote, KV, Modal, PageHeader, Spinner, Stat, Tabs, toast } from '../../components/ui';
import { AdminLibrary } from './AdminLibrary';
import { AdminBilling, OfficePlanBox } from './AdminBilling';

const PLANS = ['trial', 'free', 'gram', 'taluka', 'city', 'mla', 'mp'];
type Tab = 'overview' | 'offices' | 'billing' | 'users' | 'announcements' | 'ai' | 'library';

/** Platform admin for the team that runs the app. Sees accounts and usage, never the contents of an office's records. */
export function AdminPage() {
  const { me } = useSession();
  const nav = useNavigate();
  const [tab, setTab] = useState<Tab>('overview');
  useEffect(() => { applyTheme('navy'); }, []);
  if (!me?.user?.is_admin) return <ClaimAdmin />;
  const home = me.offices?.find((o) => o.active);
  return (
    <div className="min-h-full bg-slate-100/70">
      <header className="flex h-14 items-center gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
        <button className="btn-ghost px-2" onClick={() => nav(home ? `/o/${home.id}` : '/')} aria-label="Back"><ArrowLeft size={18} /></button>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-700 text-white"><ShieldCheck size={17} /></div>
        <div>
          <div className="text-sm font-semibold text-slate-900">{APP_NAME} · Platform admin</div>
          <div className="text-[11px] text-slate-500">{me.user.email}</div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl p-4 sm:p-6">
        <Tabs value={tab} onChange={setTab} items={[
          { k: 'overview', l: <><LayoutDashboard size={15} /> Overview</> },
          { k: 'offices', l: <><Building2 size={15} /> Offices</> },
          { k: 'billing', l: <><CreditCard size={15} /> Billing</> },
          { k: 'users', l: <><Users size={15} /> Users</> },
          { k: 'announcements', l: <><Megaphone size={15} /> Announcements</> },
          { k: 'ai', l: <><Sparkles size={15} /> AI key and limits</> },
          { k: 'library', l: <><Library size={15} /> Library</> },
        ]} />
        {tab === 'overview' && <Overview go={setTab} />}
        {tab === 'offices' && <Offices />}
        {tab === 'billing' && <AdminBilling />}
        {tab === 'users' && <UsersTab />}
        {tab === 'announcements' && <Announcements />}
        {tab === 'ai' && <AiUsage />}
        {tab === 'library' && <AdminLibrary />}
      </div>
    </div>
  );
}

function ClaimAdmin() {
  const { me, refresh } = useSession();
  const [key, setKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!me?.canClaimAdmin) {
    return (
      <div className="mx-auto max-w-md p-6">
        <Empty icon={<ShieldCheck size={22} />} action={
          <div className="flex flex-wrap justify-center gap-2">
            <Link className="btn-outline" to="/">Back</Link>
            <button className="btn-primary" onClick={async () => { await api.post('/auth/logout'); await refresh(); }}>Log out and use another account</button>
          </div>
        }>
          This page is for the platform team only. You are signed in as <b>{me?.user?.email}</b>, which is not on the admin list. Sign in with the platform team account to set up admin.
        </Empty>
      </div>
    );
  }
  return (
    <div className="flex min-h-full items-center justify-center p-4">
      <form className="card w-full max-w-sm space-y-3 p-6" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setError(null);
        try { await api.post('/admin/claim', { key }); await refresh(); } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
      }}>
        <div className="flex items-center gap-2"><ShieldCheck className="text-brand-600" /><h1 className="text-lg font-semibold">Set up platform admin</h1></div>
        <p className="text-sm text-slate-500">Your account ({me.user?.email}) is on the admin list. Enter the admin setup key once to turn on admin access.</p>
        <ErrorNote error={error} />
        <input className="input font-mono" type="password" autoFocus placeholder="Admin setup key" value={key} onChange={(e) => setKey(e.target.value)} />
        <button className="btn-primary w-full" disabled={busy || !key}>{busy ? <Loader2 size={16} className="animate-spin" /> : null} Turn on admin access</button>
        <Link to="/" className="block text-center text-xs text-slate-500 hover:underline">Cancel</Link>
      </form>
    </div>
  );
}

type Ov = {
  offices: number; byVerification: { k: string; n: number }[]; suspended: number; users: number; activeUsers7d: number; signups7d: number; signups30d: number;
  issues: number; letters: number; ai24h: number; ai30d: number; files: { n: number; bytes: number }; byLevel: { k: string; n: number }[]; byPlan: { k: string; n: number }[];
  recentOffices: Row[]; signupsByDay: { d: string; n: number }[];
};

function Overview({ go }: { go: (t: Tab) => void }) {
  const [o, setO] = useState<Ov | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { api.get<Ov>('/admin/overview').then(setO).catch((e) => setError(e.message)); }, []);
  if (error) return <ErrorNote error={error} />;
  if (!o) return <Spinner />;
  const pending = o.byVerification.find((v) => v.k === 'pending')?.n ?? 0;
  const max = Math.max(1, ...o.signupsByDay.map((d) => d.n));
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={<Building2 size={18} />} label="Offices" value={o.offices} hint={`${pending} waiting for verification`} onClick={() => go('offices')} />
        <Stat icon={<Users size={18} />} tone="sky" label="Users" value={o.users} hint={`${o.activeUsers7d} active in 7 days`} onClick={() => go('users')} />
        <Stat icon={<BadgeCheck size={18} />} tone="green" label="New sign-ups" value={o.signups7d} hint={`${o.signups30d} in 30 days`} />
        <Stat icon={<Sparkles size={18} />} tone="violet" label="AI requests" value={o.ai24h} hint={`${o.ai30d} in 30 days`} onClick={() => go('ai')} />
        <Stat label="Issues tracked" value={o.issues.toLocaleString('en-IN')} />
        <Stat label="Letters made" value={o.letters.toLocaleString('en-IN')} />
        <Stat icon={<HardDrive size={18} />} tone="amber" label="Files stored" value={o.files?.n ?? 0} hint={`${((o.files?.bytes ?? 0) / 1048576).toFixed(1)} MB`} />
        <Stat icon={<Ban size={18} />} tone="red" label="Paused offices" value={o.suspended} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-4 lg:col-span-2">
          <h3 className="mb-3 font-semibold">Sign-ups, last 30 days</h3>
          {o.signupsByDay.length === 0 ? <p className="text-sm text-slate-500">No sign-ups yet.</p> : (
            <div className="flex h-36 items-end gap-1">
              {o.signupsByDay.map((d) => (
                <div key={d.d} className="flex flex-1 flex-col items-center justify-end gap-1" title={`${d.d}: ${d.n}`}>
                  <div className="w-full rounded-t bg-brand-500" style={{ height: `${(d.n / max) * 100}%`, minHeight: 3 }} />
                  <span className="text-[9px] text-slate-400">{d.d.slice(8)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="card space-y-3 p-4">
          <h3 className="font-semibold">By position</h3>
          {o.byLevel.map((l) => <Bar key={l.k} l={label(l.k)} n={l.n} max={o.offices} />)}
          <h3 className="pt-2 font-semibold">By plan</h3>
          {o.byPlan.map((l) => <Bar key={l.k} l={label(l.k)} n={l.n} max={o.offices} />)}
        </div>
      </div>
      <DemoCard />
      <div className="card p-4">
        <h3 className="mb-2 font-semibold">Newest offices</h3>
        <div className="divide-y divide-slate-100">
          {o.recentOffices.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-2 py-2 text-sm">
              <span className="min-w-0 truncate"><b>{String(r.name)}</b> <span className="text-slate-500">{[r.leader_name, label(r.level), r.district, r.state].filter(Boolean).join(' · ')}</span></span>
              <span className="flex shrink-0 items-center gap-2"><Chip value={r.verification_status} /><span className="text-xs text-slate-400">{fmtDate(r.created_at)}</span></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// The demo office (worker/demo/seed.ts): its logins, and a reset that puts it back as shipped with today's dates.
const DEMO_LOGINS: [string, string][] = [
  ['mla@demo.neta', 'MLA (leader), everything'], ['pa@demo.neta', 'Private PA, full office access'],
  ['govpa@demo.neta', 'Government PA (took charge by handover), no party or money'], ['office@demo.neta', 'Office staff, letters and papers'],
  ['works@demo.neta', 'Works coordinator, projects'], ['reception@demo.neta', 'Reception, public and darbar only'],
  ['accounts@demo.neta', 'Accountant, finance'], ['field@demo.neta', 'Field associate, karyakartas'],
];
function DemoCard() {
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  async function reset() {
    if (!sure) { setSure(true); return; }
    setBusy(true);
    try { const r = await api.post<{ rows: number }>('/admin/demo/reset'); toast(`Demo office reset (${r.rows} records)`); } catch (e) { toast((e as Error).message, 'error'); } finally { setBusy(false); setSure(false); }
  }
  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Demo office</h3>
        <button type="button" className={sure ? 'btn-danger' : 'btn-outline'} disabled={busy} onClick={reset}>{busy ? 'Resetting…' : sure ? 'Tap again: wipe demo changes and reset' : 'Reset demo office'}</button>
      </div>
      <p className="mt-1 text-sm text-slate-500">MLA Junnar sample office with a team of 8. Password for every login: <b>Demo@1234</b>. Reset puts all sample data back with today's dates.</p>
      <div className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
        {DEMO_LOGINS.map(([e, w]) => <div key={e}><b className="font-mono">{e}</b> <span className="text-slate-500">{w}</span></div>)}
      </div>
    </div>
  );
}

function Bar({ l, n, max }: { l: string; n: number; max: number }) {
  return (
    <div className="text-sm">
      <div className="flex justify-between"><span className="text-slate-700">{l}</span><span className="text-slate-500">{n}</span></div>
      <div className="mt-1 h-1.5 rounded bg-slate-100"><div className="h-1.5 rounded bg-brand-500" style={{ width: `${(n / Math.max(1, max)) * 100}%` }} /></div>
    </div>
  );
}

function Offices() {
  const [items, setItems] = useState<Row[] | null>(null);
  const [q, setQ] = useState('');
  const [f, setF] = useState({ verification_status: '', plan: '', level: '', suspended: '' });
  const [open, setOpen] = useState<string | null>(null);
  const load = useCallback(() => {
    const u = new URLSearchParams(Object.entries(f).filter(([, v]) => v));
    if (q) u.set('q', q);
    api.get<{ items: Row[] }>(`/admin/offices?${u}`).then((r) => setItems(r.items)).catch(() => setItems([]));
  }, [q, f]);
  useEffect(() => { const h = setTimeout(load, q ? 250 : 0); return () => clearTimeout(h); }, [load, q]);
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        <div className="relative w-full sm:w-72"><Search size={16} className="absolute left-3 top-2.5 text-slate-400" /><input className="input pl-9" placeholder="Office, leader, district, email…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select className="input w-auto" value={f.verification_status} onChange={(e) => setF({ ...f, verification_status: e.target.value })}><option value="">Verification: all</option>{['pending', 'verified', 'rejected'].map((x) => <option key={x}>{x}</option>)}</select>
        <select className="input w-auto" value={f.plan} onChange={(e) => setF({ ...f, plan: e.target.value })}><option value="">Plan: all</option>{PLANS.map((x) => <option key={x}>{x}</option>)}</select>
        <select className="input w-auto" value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })}><option value="">Position: all</option>{LEVELS.map((x) => <option key={x} value={x}>{label(x)}</option>)}</select>
        <select className="input w-auto" value={f.suspended} onChange={(e) => setF({ ...f, suspended: e.target.value })}><option value="">All</option><option value="1">Paused only</option></select>
      </div>
      {!items ? <Spinner /> : items.length === 0 ? <Empty>No offices match.</Empty> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
              <tr><th className="px-3 py-2.5">Office</th><th className="px-3 py-2.5">Owner</th><th className="px-3 py-2.5">Plan</th><th className="px-3 py-2.5">Status</th><th className="px-3 py-2.5 text-right">Team</th><th className="px-3 py-2.5 text-right">Issues</th><th className="px-3 py-2.5">Last active</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((r) => (
                <tr key={r.id} className="cursor-pointer hover:bg-brand-50/40" onClick={() => setOpen(r.id)}>
                  <td className="px-3 py-2.5"><div className="font-medium">{String(r.name)}</div><div className="text-xs text-slate-500">{[r.leader_name, label(r.level), r.district, r.state].filter(Boolean).join(' · ')}</div></td>
                  <td className="px-3 py-2.5 text-xs"><div>{String(r.owner_name ?? '')}</div><div className="text-slate-500">{String(r.owner_email ?? '')}</div></td>
                  <td className="px-3 py-2.5"><span className="capitalize">{String(r.plan ?? '')}</span>{r.plan_until ? <div className="text-xs text-slate-500">till {fmtDate(r.plan_until)}</div> : null}</td>
                  <td className="px-3 py-2.5"><div className="flex flex-wrap gap-1"><Chip value={r.verification_status} />{Number(r.suspended) ? <Chip value="suspended" text="paused" /> : null}</div></td>
                  <td className="px-3 py-2.5 text-right">{String(r.members)}</td>
                  <td className="px-3 py-2.5 text-right">{String(r.issues)}</td>
                  <td className="px-3 py-2.5 text-xs text-slate-500">{r.last_activity ? fmtDateTime(String(r.last_activity).replace(' ', 'T') + 'Z') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {open && <OfficeDrawer id={open} onClose={() => setOpen(null)} onChanged={load} />}
    </div>
  );
}

function OfficeDrawer({ id, onClose, onChanged }: { id: string; onClose: () => void; onChanged: () => void }) {
  const [d, setD] = useState<{ office: Row; members: Row[]; invites?: Row[]; counts: Record<string, number>; activity: Row[]; ai: Row[] } | null>(null);
  const [form, setForm] = useState({ verification_status: '', admin_notes: '' });
  const load = useCallback(() => api.get<typeof d & object>(`/admin/offices/${id}`).then((r) => {
    setD(r);
    setForm({ verification_status: String(r.office.verification_status ?? 'pending'), admin_notes: String(r.office.admin_notes ?? '') });
  }), [id]);
  useEffect(() => { load(); }, [load]);
  async function patch(b: Record<string, unknown>, msg = 'Saved') {
    try { await api.patch(`/admin/offices/${id}`, b); toast(msg); load(); onChanged(); } catch (e) { toast((e as Error).message, 'error'); }
  }
  if (!d) return <Drawer title="Office" onClose={onClose}><Spinner /></Drawer>;
  const o = d.office;
  return (
    <Drawer title={String(o.name)} subtitle={[o.leader_name, label(o.level), o.constituency, o.district, o.state].filter(Boolean).join(' · ')} onClose={onClose}
      actions={<>
        {o.verification_status !== 'verified' && <button className="btn-primary btn-sm" onClick={() => patch({ verification_status: 'verified' }, 'Office verified')}><BadgeCheck size={14} /> Verify</button>}
        {Number(o.suspended)
          ? <button className="btn-outline btn-sm" onClick={() => patch({ suspended: false }, 'Office resumed')}>Resume office</button>
          : <button className="btn-danger btn-sm" onClick={() => { if (confirm('Pause this office? Its team will not be able to open it until you resume it.')) patch({ suspended: true }, 'Office paused'); }}><Ban size={14} /> Pause</button>}
      </>}>
      <div className="grid grid-cols-4 gap-2 text-center">
        {Object.entries(d.counts).filter(([k]) => k !== 'bytes').map(([k, v]) => (
          <div key={k} className="rounded-lg bg-slate-50 p-2"><div className="text-lg font-semibold">{v}</div><div className="text-[11px] capitalize text-slate-500">{k}</div></div>
        ))}
      </div>
      <form className="mt-5 grid grid-cols-2 gap-3" onSubmit={(e) => { e.preventDefault(); patch(form); }}>
        <div><label className="label">Verification</label><select className="input" value={form.verification_status} onChange={(e) => setForm({ ...form, verification_status: e.target.value })}>{['pending', 'verified', 'rejected'].map((x) => <option key={x}>{x}</option>)}</select></div>
        <div className="col-span-2"><label className="label">Internal notes (only admins see these)</label><textarea className="input min-h-20" value={form.admin_notes} onChange={(e) => setForm({ ...form, admin_notes: e.target.value })} /></div>
        <div className="col-span-2"><button className="btn-primary">Save</button></div>
      </form>
      <div className="mt-5 divide-y divide-slate-100 border-t border-slate-100 pt-2">
        <KV k="Party" v={o.party as string} />
        <KV k="Office phone" v={o.phone as string} />
        <KV k="Created" v={fmtDate(o.created_at)} />
        <KV k="Storage used" v={`${((Number(d.counts.bytes) || 0) / 1048576).toFixed(1)} MB`} />
        <KV k="AI requests (recent days)" v={d.ai.map((a) => `${String(a.d).slice(5)}: ${a.n}`).join(', ') || 'None'} />
      </div>
      <OfficePlanBox officeId={id} onChanged={onChanged} />
      <AdminTeam officeId={id} members={d.members} invites={d.invites ?? []} onChanged={load} />
      <DeleteLetter officeId={id} />
      <h4 className="mb-2 mt-5 text-sm font-semibold">Recent activity <span className="font-normal text-slate-400">(types only, no record contents)</span></h4>
      <div className="space-y-1 text-xs text-slate-600">
        {d.activity.length === 0 && <p className="text-slate-400">None yet.</p>}
        {d.activity.map((a, i) => <div key={i}>{fmtDateTime(String(a.created_at).replace(' ', 'T') + 'Z')} · {String(a.full_name ?? '')} · {label(a.action)} {label(a.resource)}</div>)}
      </div>
    </Drawer>
  );
}

/**
 * Team of an office, for Neta App support: add someone (they wait until the office approves and sends the link), hand over
 * charge, remove. Support never sees links, codes or what each person may see.
 */
const POST_TYPES: Record<string, string> = { govt: 'Government staff', private: 'Private staff' };
function AdminTeam({ officeId, members, invites, onChanged }: { officeId: string; members: Row[]; invites: Row[]; onChanged: () => void }) {
  const [form, setForm] = useState<null | { kind: 'add' } | { kind: 'handover'; m: Row }>(null);
  const [f, setF] = useState({ full_name: '', phone: '', designation: '', staff_type: 'private', role: 'staff', date: '', note: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const open = (x: NonNullable<typeof form>) => { setF({ full_name: '', phone: '', designation: '', staff_type: 'private', role: 'staff', date: '', note: '' }); setError(null); setForm(x); };
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setBusy(true); setError(null);
    try {
      if (form.kind === 'add') {
        await api.post(`/admin/offices/${officeId}/invites`, { full_name: f.full_name, phone: f.phone, designation: f.designation || null, staff_type: f.staff_type, role: f.role });
        toast('Added. They wait for the office to approve.');
      } else {
        await api.post(`/admin/offices/${officeId}/members/${String(form.m.id)}/handover`, { full_name: f.full_name, phone: f.phone, date: f.date || null, note: f.note || null });
        toast('Charge handed over. The new person waits for the office to approve.');
      }
      setForm(null); onChanged();
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  async function remove(m: Row) {
    if (!confirm(`Remove ${String(m.full_name)} from this office? They lose access at once. The office sees this in its activity log.`)) return;
    try { await api.del(`/admin/offices/${officeId}/members/${String(m.id)}`); toast('Removed'); onChanged(); } catch (err) { toast((err as Error).message, 'error'); }
  }
  const status = (m: Row) => (!Number(m.active) ? 'Waiting for office approval' : m.last_login_at ? 'Active' : 'Not logged in yet');
  return (
    <>
      <div className="mb-2 mt-5 flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold">Team</h4>
        <button className="btn-outline btn-sm" onClick={() => open({ kind: 'add' })}><Users size={14} /> Add team member</button>
      </div>
      <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
        {members.map((m) => (
          <div key={String(m.id)} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
            <span className="min-w-0">
              <b>{String(m.full_name)}</b>{m.designation ? <span className="text-slate-600"> · {String(m.designation)}</span> : null}
              <span className="block text-xs text-slate-500">{[m.email, m.phone, POST_TYPES[String(m.staff_type)]].filter(Boolean).join(' · ')}</span>
              <span className="block text-xs text-slate-500">{status(m)}{String(m.added_by ?? '').startsWith('admin:') ? ' · added by support' : ''}</span>
            </span>
            <span className="flex shrink-0 flex-wrap items-center gap-1.5">
              <span className="chip bg-slate-100 capitalize text-slate-700">{m.role === 'pa' ? 'PA' : String(m.role)}</span>
              {Number(m.disabled) ? <Chip value="suspended" text="disabled" /> : null}
              {m.role !== 'leader' && Number(m.active) ? <>
                <button className="btn-ghost btn-sm" onClick={() => open({ kind: 'handover', m })}>Hand over</button>
                <button className="btn-danger btn-sm" onClick={() => remove(m)}>Remove</button>
              </> : null}
            </span>
          </div>
        ))}
        {invites.map((i) => (
          <div key={String(i.id)} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
            <span className="min-w-0"><b>{String(i.full_name)}</b>{i.designation ? <span className="text-slate-600"> · {String(i.designation)}</span> : null}
              <span className="block text-xs text-slate-500">{Number(i.by_admin) && !i.approved_at ? 'Waiting for office approval' : 'Link sent, not joined yet'}{i.from_name ? ` · takes over from ${String(i.from_name)}` : ''}</span></span>
            <span className="chip bg-slate-100 capitalize text-slate-700">{i.role === 'pa' ? 'PA' : String(i.role)}</span>
          </div>
        ))}
      </div>
      <p className="mt-1.5 text-xs text-slate-500">People added here wait until the office leader or PA approves them. The link goes only from the office to the person; you never see it.</p>
      {form && (
        <Modal title={form.kind === 'add' ? 'Add team member' : `Hand over charge of ${String(form.m.full_name)}`} onClose={() => setForm(null)}>
          <form onSubmit={save} className="space-y-3">
            <ErrorNote error={error} />
            <div><label className="label">{form.kind === 'add' ? 'Name' : "New person's name"} *</label><input className="input" required value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} /></div>
            <div><label className="label">{form.kind === 'add' ? 'Mobile number' : "New person's mobile"} *</label><input className="input" required inputMode="numeric" placeholder="98XXXXXXXX" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, '').slice(-10) })} /></div>
            {form.kind === 'add' ? <>
              <div><label className="label">Designation in office</label><input className="input" maxLength={60} placeholder="e.g. Personal Assistant" value={f.designation} onChange={(e) => setF({ ...f, designation: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Type</label><select className="input" value={f.staff_type} onChange={(e) => setF({ ...f, staff_type: e.target.value })}>{Object.entries(POST_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                <div><label className="label">Role</label><select className="input" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{[['pa', 'PA'], ['staff', 'Office staff'], ['associate', 'Field associate'], ['accountant', 'Accountant']].map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
              </div>
              <p className="text-xs text-slate-500">What they can see follows the role and type. The office can change it after approving.</p>
            </> : <>
              <div><label className="label">Handover date</label><input className="input" type="date" min="2000-01-01" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></div>
              <div><label className="label">Order no. and date, or a note</label><input className="input" maxLength={200} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></div>
              <p className="text-xs text-slate-500">{String(form.m.full_name)} loses access at once. The post and its access go to the new person, who waits for the office to approve and send the link. Open work moves when they join.</p>
            </>}
            <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => setForm(null)}>Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Please wait…' : form.kind === 'add' ? 'Add' : 'Hand over now'}</button></div>
          </form>
        </Modal>
      )}
    </>
  );
}

function UsersTab() {
  const { me } = useSession();
  const [items, setItems] = useState<Row[] | null>(null);
  const [q, setQ] = useState('');
  const [temp, setTemp] = useState<{ name: string; pw: string } | null>(null);
  const load = useCallback(() => { api.get<{ items: Row[] }>(`/admin/users${q ? '?q=' + encodeURIComponent(q) : ''}`).then((r) => setItems(r.items)).catch(() => setItems([])); }, [q]);
  useEffect(() => { const h = setTimeout(load, q ? 250 : 0); return () => clearTimeout(h); }, [load, q]);
  async function patch(id: string, b: Record<string, unknown>) {
    try { await api.patch(`/admin/users/${id}`, b); toast('Saved'); load(); } catch (e) { toast((e as Error).message, 'error'); }
  }
  async function reset(u: Row) {
    if (!confirm(`Give ${u.full_name} a new temporary password? They will be signed out everywhere.`)) return;
    try { const r = await api.post<{ temp_password: string }>(`/admin/users/${u.id}/reset-password`); setTemp({ name: String(u.full_name), pw: r.temp_password }); } catch (e) { toast((e as Error).message, 'error'); }
  }
  return (
    <div>
      <div className="relative mb-3 w-full sm:w-72"><Search size={16} className="absolute left-3 top-2.5 text-slate-400" /><input className="input pl-9" placeholder="Name, email, mobile…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {!items ? <Spinner /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
              <tr><th className="px-3 py-2.5">User</th><th className="px-3 py-2.5">Offices</th><th className="px-3 py-2.5">Joined</th><th className="px-3 py-2.5">Last login</th><th className="px-3 py-2.5" /></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((u) => (
                <tr key={u.id}>
                  <td className="px-3 py-2.5"><div className="flex items-center gap-1.5 font-medium">{String(u.full_name)}{Number(u.is_admin) ? <ShieldCheck size={14} className="text-brand-600" /> : null}{Number(u.disabled) ? <Chip value="suspended" text="disabled" /> : null}</div><div className="text-xs text-slate-500">{[u.email, u.phone].filter(Boolean).map(String).join(' · ')}</div></td>
                  <td className="max-w-xs truncate px-3 py-2.5 text-xs text-slate-600" title={String(u.office_names ?? '')}>{String(u.office_names ?? '—')}</td>
                  <td className="px-3 py-2.5 text-xs">{fmtDate(u.created_at)}</td>
                  <td className="px-3 py-2.5 text-xs">{u.last_login_at ? fmtDateTime(String(u.last_login_at).replace(' ', 'T') + 'Z') : '—'}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-right">
                    {u.id !== me?.user?.id && (
                      <div className="flex justify-end gap-1">
                        <button className="btn-ghost btn-sm" onClick={() => reset(u)} title="Temporary password"><KeyRound size={14} /></button>
                        <button className="btn-ghost btn-sm" onClick={() => patch(u.id, { disabled: !Number(u.disabled) })}>{Number(u.disabled) ? 'Enable' : 'Disable'}</button>
                        <button className="btn-ghost btn-sm" onClick={() => { if (confirm(Number(u.is_admin) ? 'Remove admin access?' : 'Make this user a platform admin? They will see all offices and users.')) patch(u.id, { is_admin: !Number(u.is_admin) }); }}>{Number(u.is_admin) ? 'Remove admin' : 'Make admin'}</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {temp && (
        <Modal title="Temporary password" onClose={() => setTemp(null)}>
          <p className="text-sm">Give this password to <b>{temp.name}</b> privately. It is shown only once. Ask them to change it after signing in.</p>
          <div className="mt-3 rounded-lg bg-slate-100 p-3 text-center font-mono text-lg tracking-wider">{temp.pw}</div>
          <button className="btn-outline mt-3 w-full" onClick={() => { navigator.clipboard.writeText(temp.pw); toast('Copied'); }}>Copy</button>
        </Modal>
      )}
    </div>
  );
}

function Announcements() {
  const [items, setItems] = useState<Row[] | null>(null);
  const [f, setF] = useState({ title: '', body: '', tone: 'info' });
  const load = useCallback(() => { api.get<{ items: Row[] }>('/admin/announcements').then((r) => setItems(r.items)).catch(() => setItems([])); }, []);
  useEffect(() => { load(); }, [load]);
  return (
    <div className="grid gap-4 lg:grid-cols-[380px_1fr]">
      <form className="card space-y-3 p-4" onSubmit={async (e) => { e.preventDefault(); try { await api.post('/admin/announcements', f); setF({ title: '', body: '', tone: 'info' }); load(); toast('Posted to all offices'); } catch (err) { toast((err as Error).message, 'error'); } }}>
        <h3 className="font-semibold">New announcement</h3>
        <p className="text-xs text-slate-500">Shown on every office's dashboard, for example new features, maintenance or festival greetings.</p>
        <div><label className="label">Title</label><input className="input" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
        <div><label className="label">Message</label><textarea className="input min-h-24" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} /></div>
        <div><label className="label">Type</label><select className="input" value={f.tone} onChange={(e) => setF({ ...f, tone: e.target.value })}><option value="info">Information</option><option value="success">Good news</option><option value="warning">Important</option></select></div>
        <button className="btn-primary">Post</button>
      </form>
      <div className="card divide-y divide-slate-100">
        {!items ? <Spinner /> : items.length === 0 ? <p className="p-6 text-center text-sm text-slate-500">No announcements yet.</p> : items.map((a) => (
          <div key={a.id} className="flex items-start justify-between gap-3 p-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2"><b className="text-sm">{String(a.title)}</b>{Number(a.active) ? <Chip value="active" text="showing" /> : <Chip value="closed" text="hidden" />}</div>
              {a.body ? <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{String(a.body)}</p> : null}
              <div className="mt-1 text-xs text-slate-400">{fmtDate(a.created_at)} · {String(a.tone)}</div>
            </div>
            <div className="flex shrink-0 gap-1">
              <button className="btn-ghost btn-sm" onClick={async () => { await api.patch(`/admin/announcements/${a.id}`, { active: !Number(a.active) }); load(); }}>{Number(a.active) ? 'Hide' : 'Show'}</button>
              <button className="btn-ghost btn-sm text-red-600" onClick={async () => { if (confirm('Delete this announcement?')) { await api.del(`/admin/announcements/${a.id}`); load(); } }}><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

type AiSettingsData = {
  settings: { model: string; webSearch: boolean; usdInr: number; totalMonthlyInr: number; officeMonthlyInr: number; dailyRequests: number };
  key: { source: 'admin' | 'env' | 'none'; hint: string | null; unreadable: boolean; savedAt: string | null; protectedBy: string | null };
  models: { id: string; name: string; inUsd: number; outUsd: number }[];
  month: { start: string; requests: number; usd: number };
  offices: { id: string; name: string; monthly_budget_inr: number | null; daily_requests: number | null; note: string | null; n: number; usd: number }[];
};
const rupees = (n: number) => '₹' + (n >= 100 ? Math.round(n).toLocaleString('en-IN') : n.toFixed(2));

/** AI: the platform's Claude key, model, spending limits (whole platform and per office) and usage with cost. */
function AiUsage() {
  const [d, setD] = useState<{ byDay: { d: string; n: number; usd: number }[]; byKind: { kind: string; n: number; usd: number }[]; byOffice: { name: string; n: number; usd: number }[]; engine: string; usdInr: number } | null>(null);
  const [s, setS] = useState<AiSettingsData | null>(null);
  const load = useCallback(() => {
    api.get<NonNullable<typeof d>>('/admin/ai-usage').then(setD).catch(() => {});
    api.get<AiSettingsData>('/admin/ai-settings').then(setS).catch((e) => toast((e as Error).message, 'error'));
  }, []);
  useEffect(() => { load(); }, [load]);
  if (!d || !s) return <Spinner />;
  const total = d.byKind.reduce((a, k) => a + k.n, 0);
  const inr = (usd: number) => usd * s.settings.usdInr;
  return (
    <div className="space-y-4">
      <PageHeader title="AI" subtitle={`Engine now: ${d.engine}. Templates, scanning and on-phone text reading are free and do not use AI.`} />
      <div className="grid gap-4 lg:grid-cols-2">
        <AiKeyCard s={s} onChanged={load} />
        <div className="card space-y-3 p-4">
          <h3 className="font-semibold">This month</h3>
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Spent (all offices)" value={rupees(inr(s.month.usd))} hint={`$${s.month.usd.toFixed(2)} · ${s.month.requests} requests`} />
            <Stat label="Platform limit" value={rupees(s.settings.totalMonthlyInr)} hint={`${Math.min(100, Math.round((inr(s.month.usd) / Math.max(1, s.settings.totalMonthlyInr)) * 100))}% used`} />
          </div>
          <div className="h-2 rounded bg-slate-100"><div className={`h-2 rounded ${inr(s.month.usd) >= s.settings.totalMonthlyInr ? 'bg-red-500' : 'bg-brand-500'}`} style={{ width: `${Math.min(100, (inr(s.month.usd) / Math.max(1, s.settings.totalMonthlyInr)) * 100)}%` }} /></div>
          <p className="text-xs text-slate-500">Cost is worked out from Anthropic's prices for each request. Your Anthropic bill is the final word: check it at platform.claude.com › Billing, and set a spend limit there as well.</p>
        </div>
      </div>
      <AiSettingsCard s={s} onChanged={load} />
      <AiOfficeLimits s={s} onChanged={load} />
      <AiReports />
      <h3 className="pt-2 font-semibold">Usage, last 30 days</h3>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card space-y-2 p-4"><h3 className="font-semibold">By task ({total})</h3>{d.byKind.map((k) => <Bar key={k.kind} l={`${label(k.kind)} · ${rupees(inr(k.usd))}`} n={k.n} max={total} />)}{!total && <p className="text-sm text-slate-500">No AI use yet.</p>}</div>
        <div className="card space-y-2 p-4"><h3 className="font-semibold">Top offices</h3>{d.byOffice.map((k) => <Bar key={k.name} l={`${k.name} · ${rupees(inr(k.usd))}`} n={k.n} max={d.byOffice[0]?.n ?? 1} />)}{!d.byOffice.length && <p className="text-sm text-slate-500">No AI use yet.</p>}</div>
      </div>
    </div>
  );
}

type AiReport = { id: string; reason: string; note: string | null; answer: string; created_at: string; done_at: string | null; office: string | null };
/** Answers people reported with "Report" under an AI answer. */
function AiReports() {
  const [rows, setRows] = useState<AiReport[] | null>(null);
  const load = useCallback(() => { api.get<{ rows: AiReport[] }>('/admin/ai-reports').then((r) => setRows(r.rows)).catch(() => {}); }, []);
  useEffect(() => { load(); }, [load]);
  const done = async (id: string) => { try { await api.post(`/admin/ai-reports/${id}/done`, {}); load(); } catch (e) { toast((e as Error).message, 'error'); } };
  if (!rows) return null;
  return (
    <div className="card space-y-3 p-4">
      <h3 className="font-semibold">Reported answers ({rows.filter((r) => !r.done_at).length} open)</h3>
      {!rows.length && <p className="text-sm text-slate-500">Nobody has reported an AI answer.</p>}
      {rows.map((r) => (
        <div key={r.id} className={`space-y-1 border-t border-slate-100 pt-3 text-sm ${r.done_at ? 'opacity-60' : ''}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span><b>{label(r.reason)}</b> · {r.office ?? 'Deleted office'} · {fmtDateTime(r.created_at)}</span>
            {r.done_at ? <span className="text-xs text-slate-500">Done</span> : <button type="button" className="btn-outline btn-sm" onClick={() => done(r.id)}>Mark as done</button>}
          </div>
          {r.note && <p className="text-slate-700">Note: {r.note}</p>}
          <p className="line-clamp-4 whitespace-pre-wrap break-words text-slate-600">{r.answer}</p>
        </div>
      ))}
    </div>
  );
}

function AiKeyCard({ s, onChanged }: { s: AiSettingsData; onChanged: () => void }) {
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    try { await api.put('/admin/ai-key', { key }); setKey(''); toast('Key checked with Anthropic and saved'); onChanged(); }
    catch (err) { toast((err as Error).message, 'error'); } finally { setBusy(false); }
  }
  async function remove() {
    if (!confirm('Remove the saved AI key? AI will use the free engine (or stop) until a new key is saved.')) return;
    try { await api.del('/admin/ai-key'); toast('Key removed'); onChanged(); } catch (err) { toast((err as Error).message, 'error'); }
  }
  const k = s.key;
  return (
    <form className="card space-y-3 p-4" onSubmit={save}>
      <h3 className="flex items-center gap-2 font-semibold"><KeyRound size={16} /> Claude API key</h3>
      {k.unreadable ? <p className="rounded bg-amber-50 p-2 text-sm text-amber-800">The saved key can no longer be read (the server secret changed). Please paste the key again.</p>
        : k.source === 'admin' ? <p className="text-sm text-slate-600">Saved: <b className="font-mono">{k.hint}</b>{k.savedAt ? ` on ${fmtDateTime(k.savedAt)}` : ''}. It is stored encrypted and is never shown again.</p>
        : k.source === 'env' ? <p className="text-sm text-slate-600">Using the key set in Cloudflare (<span className="font-mono">{k.hint}</span>). A key saved here takes its place.</p>
        : <p className="text-sm text-slate-600">No key yet, so AI uses the free Cloudflare engine, which gives weaker answers. Create a key at <a className="text-brand-700 underline" href="https://platform.claude.com/settings/keys" target="_blank" rel="noreferrer">platform.claude.com › API keys</a> and paste it here.</p>}
      <div><label className="label" htmlFor="ai-key">{k.source === 'none' ? 'API key' : 'Replace with a new key'}</label>
        <input id="ai-key" className="input font-mono" type="password" autoComplete="off" placeholder="sk-ant-..." value={key} onChange={(e) => setKey(e.target.value)} /></div>
      {!k.protectedBy && <p className="text-xs text-red-600">The server has no secret to encrypt the key with. Add AI_KEY_SECRET in Cloudflare first.</p>}
      <div className="flex gap-2">
        <button className="btn-primary" disabled={busy || key.trim().length < 20}>{busy ? <Loader2 size={14} className="animate-spin" /> : null} Check and save</button>
        {k.source === 'admin' || k.unreadable ? <button type="button" className="btn-ghost text-red-600" onClick={remove}>Remove key</button> : null}
      </div>
    </form>
  );
}

function AiSettingsCard({ s, onChanged }: { s: AiSettingsData; onChanged: () => void }) {
  const [f, setF] = useState(s.settings);
  useEffect(() => setF(s.settings), [s.settings]);
  const set = (k: keyof typeof f, v: unknown) => setF({ ...f, [k]: v });
  const m = s.models.find((x) => x.id === f.model);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    try { await api.put('/admin/ai-settings', f); toast('AI settings saved'); onChanged(); } catch (err) { toast((err as Error).message, 'error'); }
  }
  return (
    <form className="card space-y-3 p-4" onSubmit={save}>
      <h3 className="font-semibold">Model and limits</h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div><label className="label" htmlFor="ai-model">Model</label>
          <select id="ai-model" className="input" value={f.model} onChange={(e) => set('model', e.target.value)}>{s.models.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
          {m ? <p className="mt-1 text-xs text-slate-500">${m.inUsd} in / ${m.outUsd} out per million tokens</p> : null}</div>
        <div><label className="label" htmlFor="ai-total">Platform limit per month (₹)</label>
          <input id="ai-total" className="input" type="number" min={0} value={f.totalMonthlyInr} onChange={(e) => set('totalMonthlyInr', Number(e.target.value))} />
          <p className="mt-1 text-xs text-slate-500">All offices together. AI pauses when reached. 0 turns AI off.</p></div>
        <div><label className="label" htmlFor="ai-office">Each office per month (₹)</label>
          <input id="ai-office" className="input" type="number" min={0} value={f.officeMonthlyInr} onChange={(e) => set('officeMonthlyInr', Number(e.target.value))} />
          <p className="mt-1 text-xs text-slate-500">Default for offices without their own limit below.</p></div>
        <div><label className="label" htmlFor="ai-daily">Requests per office per day (plans in Billing now set this; used only as a fallback)</label>
          <input id="ai-daily" className="input" type="number" min={0} value={f.dailyRequests} onChange={(e) => set('dailyRequests', Number(e.target.value))} /></div>
        <div><label className="label" htmlFor="ai-rate">Rupees per US dollar</label>
          <input id="ai-rate" className="input" type="number" min={1} step="0.01" value={f.usdInr} onChange={(e) => set('usdInr', Number(e.target.value))} />
          <p className="mt-1 text-xs text-slate-500">Anthropic bills in dollars; limits here are in rupees.</p></div>
        <label className="flex items-start gap-2 pt-6 text-sm"><input type="checkbox" className="mt-1" checked={f.webSearch} onChange={(e) => set('webSearch', e.target.checked)} />
          <span>Let the assistant search the web for current facts (schemes, GRs, news). About ₹1 per search.</span></label>
      </div>
      <button className="btn-primary">Save</button>
    </form>
  );
}

function AiOfficeLimits({ s, onChanged }: { s: AiSettingsData; onChanged: () => void }) {
  const [edit, setEdit] = useState<AiSettingsData['offices'][number] | null>(null);
  const [q, setQ] = useState('');
  const inr = (usd: number) => usd * s.settings.usdInr;
  const rows = s.offices.filter((o) => !q || o.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-4">
        <h3 className="font-semibold">Offices this month</h3>
        <input className="input w-56" placeholder="Search office" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="max-h-[420px] divide-y divide-slate-100 overflow-auto">
        {rows.map((o) => {
          const lim = o.monthly_budget_inr ?? s.settings.officeMonthlyInr;
          const spent = inr(o.usd);
          return (
            <div key={o.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium">{o.name}</div>
                <div className="text-xs text-slate-500">{o.n} requests · {rupees(spent)} of {rupees(lim)}{o.monthly_budget_inr !== null ? ' (own limit)' : ''} · {o.daily_requests ?? s.settings.dailyRequests}/day{o.daily_requests !== null ? ' (own)' : ''}{o.note ? ` · ${o.note}` : ''}</div>
              </div>
              <div className="hidden w-28 sm:block"><div className="h-1.5 rounded bg-slate-100"><div className={`h-1.5 rounded ${spent >= lim ? 'bg-red-500' : 'bg-brand-500'}`} style={{ width: `${Math.min(100, (spent / Math.max(0.01, lim)) * 100)}%` }} /></div></div>
              <button className="btn-ghost btn-sm" onClick={() => setEdit(o)}>Change</button>
            </div>
          );
        })}
        {!rows.length && <p className="p-6 text-center text-sm text-slate-500">No offices.</p>}
      </div>
      {edit && <AiOfficeLimitModal o={edit} s={s} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); onChanged(); }} />}
    </div>
  );
}

function AiOfficeLimitModal({ o, s, onClose, onSaved }: { o: AiSettingsData['offices'][number]; s: AiSettingsData; onClose: () => void; onSaved: () => void }) {
  const [monthly, setMonthly] = useState(o.monthly_budget_inr === null ? '' : String(o.monthly_budget_inr));
  const [daily, setDaily] = useState(o.daily_requests === null ? '' : String(o.daily_requests));
  const [note, setNote] = useState(o.note ?? '');
  async function save(clear = false) {
    try {
      await api.put(`/admin/ai-limits/${o.id}`, clear ? { monthlyInr: null, dailyRequests: null } : { monthlyInr: monthly, dailyRequests: daily, note });
      toast(clear ? 'Back to the default limits' : 'Limits saved'); onSaved();
    } catch (err) { toast((err as Error).message, 'error'); }
  }
  return (
    <Modal title={`AI limits: ${o.name}`} onClose={onClose} footer={<><button className="btn-ghost" onClick={() => save(true)}>Use defaults</button><button className="btn-primary" onClick={() => save()}>Save</button></>}>
      <div className="space-y-3">
        <div><label className="label" htmlFor="ol-m">Per month (₹)</label><input id="ol-m" className="input" type="number" min={0} placeholder={`Default ${s.settings.officeMonthlyInr}`} value={monthly} onChange={(e) => setMonthly(e.target.value)} /></div>
        <div><label className="label" htmlFor="ol-d">Requests per day</label><input id="ol-d" className="input" type="number" min={0} placeholder={`Default ${s.settings.dailyRequests}`} value={daily} onChange={(e) => setDaily(e.target.value)} /></div>
        <div><label className="label" htmlFor="ol-n">Note (for example the plan or invoice)</label><input id="ol-n" className="input" value={note} onChange={(e) => setNote(e.target.value)} /></div>
        <p className="text-xs text-slate-500">Leave a box empty to use the default. 0 turns AI off for this office.</p>
      </div>
    </Modal>
  );
}

/** Offices cannot delete letters. On an office's written request, the admin deletes one by its outward number. */
function DeleteLetter({ officeId }: { officeId: string }) {
  const [f, setF] = useState({ ref_no: '', reason: '' });
  const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault();
    if (!confirm(`Delete letter No. ${f.ref_no} for good? The office will see this in its activity log, and its register line stays as cancelled.`)) return;
    setBusy(true);
    try { await api.post(`/admin/offices/${officeId}/delete-letter`, f); toast('Letter deleted'); setF({ ref_no: '', reason: '' }); } catch (err) { toast((err as Error).message, 'error'); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={go} className="mt-5 rounded-xl border border-red-100 bg-red-50/40 p-3">
      <h4 className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-red-800"><Trash2 size={14} /> Delete a letter</h4>
      <p className="mb-2 text-xs text-slate-600">Offices can only cancel letters. Do this only on the office's written request.</p>
      <div className="grid grid-cols-[1fr_2fr] gap-2">
        <input className="input" placeholder="Outward no., e.g. 27/2026" value={f.ref_no} onChange={(e) => setF({ ...f, ref_no: e.target.value })} required />
        <input className="input" placeholder="Reason and who asked" value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} required />
      </div>
      <button className="btn-danger btn-sm mt-2 border border-red-200" disabled={busy}>Delete letter</button>
    </form>
  );
}
