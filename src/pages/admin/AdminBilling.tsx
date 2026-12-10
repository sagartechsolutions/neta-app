// Platform admin > Billing (worker/billing.ts): money received, Razorpay set-up, plans and prices, coupons, all payments,
// and (OfficePlanBox, inside an office) give or change one office's plan by hand.
import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, Pencil, Plus, RefreshCw, Search, Tag, XCircle } from 'lucide-react';
import { api, fmtDate, fmtDateTime, label, type Row } from '../../lib/api';
import { Chip, Empty, ErrorNote, Modal, Spinner, Stat, toast } from '../../components/ui';

type PlanRow = { id: string; name: string; who: string | null; price_month: number; price_year: number; seats: number; ai_daily: number; sort: number; active: number };
type Data = {
  settings: Record<string, string | number>; plans: PlanRow[]; coupons: Row[]; money: { total: number; n: number; last30: number; n30: number };
  byPlan: { k: string | null; n: number }[]; endingIn7Days: number;
  razorpay: { ready: boolean; from: string | null; live: boolean; webhook: boolean; webhookUrl: string };
};
const rs = (n: unknown) => '₹' + Number(n ?? 0).toLocaleString('en-IN');
const when = (s: unknown) => (s ? fmtDateTime(String(s).replace(' ', 'T') + 'Z') : '');

export function AdminBilling() {
  const [d, setD] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => api.get<Data>('/admin/billing').then(setD).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);
  if (error) return <ErrorNote error={error} />;
  if (!d) return <Spinner />;
  const planName = (k: string | null) => (k === 'trial' ? 'Free trial' : k === 'free' ? 'Free' : d.plans.find((p) => p.id === k)?.name ?? k ?? '—');
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={<CreditCard size={18} />} tone="green" label="Received, last 30 days" value={rs(d.money.last30)} hint={`${d.money.n30} payments`} />
        <Stat label="Received, all time" value={rs(d.money.total)} hint={`${d.money.n} payments`} />
        <Stat tone="amber" label="Plans ending in 7 days" value={d.endingIn7Days} />
        <Stat tone={d.razorpay.ready ? 'green' : 'red'} label="Online payment" value={d.razorpay.ready ? (d.razorpay.live ? 'On (live)' : 'On (test)') : 'Off'} hint={d.razorpay.ready ? `Keys from ${d.razorpay.from}` : 'Add Razorpay keys below'} />
      </div>
      <div className="card p-4">
        <h3 className="mb-2 font-semibold">Offices by plan</h3>
        <div className="flex flex-wrap gap-2 text-sm">{d.byPlan.map((b) => <span key={String(b.k)} className="rounded-full bg-slate-100 px-3 py-1">{planName(b.k)}: <b>{b.n}</b></span>)}</div>
      </div>
      <Plans plans={d.plans} onChanged={load} />
      <FeaturesBox plans={d.plans} />
      <Coupons coupons={d.coupons} plans={d.plans} onChanged={load} />
      <Payments plans={d.plans} />
      <SettingsBox d={d} onChanged={load} />
    </div>
  );
}

function Plans({ plans, onChanged }: { plans: PlanRow[]; onChanged: () => void }) {
  const [edit, setEdit] = useState<Partial<PlanRow> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    try {
      if (isNew) await api.post('/admin/billing/plans', edit); else await api.patch(`/admin/billing/plans/${edit!.id}`, edit);
      toast('Plan saved. New prices apply to the next payment; plans already paid are not changed.'); setEdit(null); onChanged();
    } catch (err) { setError((err as Error).message); }
  }
  const num = (k: keyof PlanRow) => ({ type: 'number', min: 0, className: 'input', value: String(edit?.[k] ?? ''), onChange: (e: React.ChangeEvent<HTMLInputElement>) => setEdit({ ...edit, [k]: e.target.value === '' ? '' : Number(e.target.value) }) });
  return (
    <div className="card p-4">
      <div className="mb-3 flex items-center justify-between"><h3 className="font-semibold">Plans and prices</h3>
        <button className="btn-outline btn-sm" onClick={() => { setIsNew(true); setError(null); setEdit({ name: '', who: '', price_month: 0, price_year: 0, seats: 5, ai_daily: 50, sort: plans.length + 1, active: 1 }); }}><Plus size={14} /> New plan</button></div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b text-[11px] uppercase tracking-wide text-slate-500"><tr><th className="py-2 pr-3">Plan</th><th className="pr-3">For</th><th className="pr-3 text-right">Month</th><th className="pr-3 text-right">Year</th><th className="pr-3 text-right">Logins</th><th className="pr-3 text-right">AI / day</th><th className="pr-3">Shown</th><th /></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {plans.map((p) => (
              <tr key={p.id} className={p.active ? '' : 'text-slate-400'}>
                <td className="py-2 pr-3 font-medium">{p.name}</td><td className="max-w-xs pr-3 text-xs">{p.who}</td>
                <td className="pr-3 text-right">{rs(p.price_month)}</td><td className="pr-3 text-right">{rs(p.price_year)}</td>
                <td className="pr-3 text-right">{p.seats}</td><td className="pr-3 text-right">{p.ai_daily}</td><td className="pr-3">{p.active ? 'Yes' : 'Hidden'}</td>
                <td><button className="btn-ghost btn-sm" onClick={() => { setIsNew(false); setError(null); setEdit(p); }}><Pencil size={14} /> Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {edit && (
        <Modal title={isNew ? 'New plan' : `Edit ${edit.name}`} onClose={() => setEdit(null)}>
          <form className="grid grid-cols-2 gap-3" onSubmit={save}>
            <ErrorNote error={error} />
            <div className="col-span-2"><label className="label">Plan name</label><input className="input" value={edit.name ?? ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></div>
            <div className="col-span-2"><label className="label">Who it is for (shown to offices)</label><input className="input" value={edit.who ?? ''} onChange={(e) => setEdit({ ...edit, who: e.target.value })} /></div>
            <div><label className="label">Price a month (₹)</label><input {...num('price_month')} /></div>
            <div><label className="label">Price a year (₹)</label><input {...num('price_year')} /><button type="button" className="mt-1 text-xs text-brand-700 hover:underline" onClick={() => setEdit({ ...edit, price_year: Number(edit.price_month || 0) * 10 })}>Set to 10 months (2 free)</button></div>
            <div><label className="label">Team logins (leader counts)</label><input {...num('seats')} /></div>
            <div><label className="label">AI uses a day</label><input {...num('ai_daily')} /></div>
            <div><label className="label">Order on the page</label><input {...num('sort')} /></div>
            <label className="mt-6 flex items-center gap-2 text-sm"><input type="checkbox" checked={!!edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked ? 1 : 0 })} /> Offices can choose it</label>
            <div className="col-span-2"><button className="btn-primary">Save plan</button></div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Coupons({ coupons, plans, onChanged }: { coupons: Row[]; plans: PlanRow[]; onChanged: () => void }) {
  const blank = { code: '', kind: 'percent', value: '', plan_ids: [] as string[], max_uses: '', valid_until: '', note: '' };
  const [f, setF] = useState<typeof blank | null>(null);
  const [error, setError] = useState<string | null>(null);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    try { await api.post('/admin/billing/coupons', { ...f, value: Number(f!.value), max_uses: f!.max_uses ? Number(f!.max_uses) : null, valid_until: f!.valid_until || null }); toast('Coupon created'); setF(null); onChanged(); }
    catch (err) { setError((err as Error).message); }
  }
  const toggle = async (c: Row) => { try { await api.patch(`/admin/billing/coupons/${c.code}`, { active: !Number(c.active) }); onChanged(); } catch (e) { toast((e as Error).message, 'error'); } };
  return (
    <div className="card p-4">
      <div className="mb-3 flex items-center justify-between"><h3 className="font-semibold">Coupons</h3><button className="btn-outline btn-sm" onClick={() => { setError(null); setF(blank); }}><Tag size={14} /> New coupon</button></div>
      {coupons.length === 0 ? <p className="text-sm text-slate-500">No coupons yet. A 100% coupon gives a plan free (no payment needed).</p> : (
        <div className="divide-y divide-slate-100">
          {coupons.map((c) => (
            <div key={String(c.code)} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <div><b className="font-mono">{String(c.code)}</b> · {c.kind === 'flat' ? rs(c.value) : `${c.value}%`} off{c.plan_ids ? ` · ${String(c.plan_ids).split(',').map((id) => plans.find((p) => p.id === id)?.name ?? id).join(', ')}` : ' · all plans'}
                <div className="text-xs text-slate-500">Used {String(c.used)}{c.max_uses ? ` of ${c.max_uses}` : ''}{c.valid_until ? ` · till ${fmtDate(c.valid_until)}` : ''}{c.note ? ` · ${c.note}` : ''}</div></div>
              <button className={`btn-sm ${Number(c.active) ? 'btn-outline' : 'btn-primary'}`} onClick={() => toggle(c)}>{Number(c.active) ? 'Turn off' : 'Turn on'}</button>
            </div>
          ))}
        </div>
      )}
      {f && (
        <Modal title="New coupon" onClose={() => setF(null)}>
          <form className="grid grid-cols-2 gap-3" onSubmit={save}>
            <ErrorNote error={error} />
            <div className="col-span-2"><label className="label">Code (what people type)</label><input className="input font-mono uppercase" placeholder="e.g. DIWALI25" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} /></div>
            <div><label className="label">Discount type</label><select className="input" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}><option value="percent">Percent off</option><option value="flat">Rupees off</option></select></div>
            <div><label className="label">{f.kind === 'flat' ? 'Rupees off' : 'Percent off (100 = free)'}</label><input className="input" type="number" min={1} value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} /></div>
            <div><label className="label">How many times (blank = no limit)</label><input className="input" type="number" min={1} value={f.max_uses} onChange={(e) => setF({ ...f, max_uses: e.target.value })} /></div>
            <div><label className="label">Last date (blank = no end)</label><input className="input" type="date" value={f.valid_until} onChange={(e) => setF({ ...f, valid_until: e.target.value })} /></div>
            <div className="col-span-2"><label className="label">Only for these plans (none ticked = all plans)</label>
              <div className="flex flex-wrap gap-3 text-sm">{plans.map((p) => <label key={p.id} className="flex items-center gap-1.5"><input type="checkbox" checked={f.plan_ids.includes(p.id)} onChange={(e) => setF({ ...f, plan_ids: e.target.checked ? [...f.plan_ids, p.id] : f.plan_ids.filter((x) => x !== p.id) })} /> {p.name}</label>)}</div></div>
            <div className="col-span-2"><label className="label">Note for yourself</label><input className="input" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></div>
            <div className="col-span-2"><button className="btn-primary">Create coupon</button></div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Payments({ plans }: { plans: PlanRow[] }) {
  const [items, setItems] = useState<Row[] | null>(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('paid');
  const load = useCallback(() => {
    const u = new URLSearchParams(); if (q) u.set('q', q); if (status) u.set('status', status);
    api.get<{ items: Row[] }>(`/admin/billing/payments?${u}`).then((r) => setItems(r.items)).catch(() => setItems([]));
  }, [q, status]);
  useEffect(() => { const h = setTimeout(load, q ? 250 : 0); return () => clearTimeout(h); }, [load, q]);
  const check = async (p: Row) => { try { const r = await api.post<{ paid: boolean }>(`/admin/billing/payments/${p.id}/check`); toast(r.paid ? 'Paid: the plan is now active' : 'Razorpay shows no completed payment for this order'); load(); } catch (e) { toast((e as Error).message, 'error'); } };
  return (
    <div className="card p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">Payments</h3>
        <div className="flex gap-2">
          <div className="relative"><Search size={15} className="absolute left-3 top-2.5 text-slate-400" /><input className="input pl-9" placeholder="Office, receipt, Razorpay id, coupon" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)}><option value="paid">Paid</option><option value="created">Started, not paid</option><option value="">All</option></select>
        </div></div>
      {!items ? <Spinner /> : items.length === 0 ? <Empty>No payments.</Empty> : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-[11px] uppercase tracking-wide text-slate-500"><tr><th className="py-2 pr-3">When</th><th className="pr-3">Office</th><th className="pr-3">Plan</th><th className="pr-3 text-right">Amount</th><th className="pr-3">How</th><th className="pr-3">Receipt</th><th /></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((p) => (
                <tr key={String(p.id)}>
                  <td className="py-2 pr-3 text-xs">{when(p.paid_at ?? p.created_at)}</td>
                  <td className="pr-3"><div className="font-medium">{String(p.office_name ?? '')}</div><div className="text-xs text-slate-500">{String(p.paid_by ?? '')}</div></td>
                  <td className="pr-3">{plans.find((x) => x.id === p.plan_id)?.name ?? String(p.plan_id)}<div className="text-xs text-slate-500">{p.starts ? `${fmtDate(p.starts)} – ${fmtDate(p.ends)}` : ''}{Number(p.extra_seats) ? ` · +${p.extra_seats} logins` : ''}</div></td>
                  <td className="pr-3 text-right font-semibold">{rs(p.amount)}{Number(p.discount) ? <div className="text-xs font-normal text-emerald-700">{String(p.coupon)} −{rs(p.discount)}</div> : null}</td>
                  <td className="pr-3 text-xs">{label(String(p.method).replace('admin_', 'by hand: '))}{p.rz_payment_id ? <div className="font-mono text-slate-500">{String(p.rz_payment_id)}</div> : null}</td>
                  <td className="pr-3 text-xs">{p.status === 'paid' ? String(p.receipt_no ?? '—') : <Chip value={p.status} />}</td>
                  <td>{p.status !== 'paid' && p.rz_order_id ? <button className="btn-ghost btn-sm" onClick={() => check(p)}><RefreshCw size={14} /> Check</button> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function SettingsBox({ d, onChanged }: { d: Data; onChanged: () => void }) {
  const [f, setF] = useState<Record<string, string | number>>(d.settings);
  const [busy, setBusy] = useState(false);
  const set = (k: string) => ({ className: 'input', value: String(f[k] ?? ''), onChange: (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value }) });
  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    try { await api.patch('/admin/billing/settings', f); toast('Saved'); onChanged(); } catch (err) { toast((err as Error).message, 'error'); } finally { setBusy(false); }
  }
  async function test() {
    try { const r = await api.post<{ live: boolean }>('/admin/billing/test-keys'); toast(`Razorpay keys work (${r.live ? 'live' : 'test'} mode)`); } catch (err) { toast((err as Error).message, 'error'); }
  }
  const rz = d.razorpay;
  return (
    <form className="card grid gap-3 p-4 sm:grid-cols-2" onSubmit={save}>
      <h3 className="font-semibold sm:col-span-2">Billing settings</h3>
      <div><label className="label">Free trial for new offices (days)</label><input type="number" {...set('trial_days')} /></div>
      <div><label className="label">Grace days after a plan ends</label><input type="number" {...set('grace_days')} /><p className="mt-1 text-xs text-slate-500">After these days the office can read but not add anything until it renews.</p></div>
      <div><label className="label">Extra team login, a month (₹)</label><input type="number" {...set('extra_price')} /></div>
      <div><label className="label">GST added on top (%)</label><input type="number" {...set('gst_percent')} /><p className="mt-1 text-xs text-slate-500">0 = plan prices already include GST.</p></div>
      <div><label className="label">AI uses a day for free offices</label><input type="number" {...set('free_ai_daily')} /></div>
      <div><label className="label">Name on receipts</label><input {...set('seller_name')} /></div>
      <div><label className="label">GSTIN on receipts</label><input {...set('seller_gstin')} /></div>
      <div><label className="label">Address on receipts</label><input {...set('seller_address')} /></div>

      <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:col-span-2">
        <div className="mb-2 flex flex-wrap items-center gap-2 font-semibold">Razorpay (Sagar Tech Solutions account)
          {rz.ready ? <span className="inline-flex items-center gap-1 text-sm text-emerald-700"><CheckCircle2 size={15} /> On, {rz.live ? 'live' : 'test'} keys from {rz.from}</span> : <span className="inline-flex items-center gap-1 text-sm text-red-700"><XCircle size={15} /> Off</span>}</div>
        <p className="mb-3 text-xs text-slate-600">In Razorpay: Account &amp; Settings → API Keys. Use the same account STS uses. Keys added in Cloudflare (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) win over the ones typed here. The secret is never shown again after saving.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className="label">Key ID</label><input className="input font-mono" placeholder="rzp_live_…" value={String(f.razorpay_key_id ?? '')} onChange={(e) => setF({ ...f, razorpay_key_id: e.target.value })} /></div>
          <div><label className="label">Key Secret</label><input className="input font-mono" type="password" autoComplete="off" value={String(f.razorpay_key_secret ?? '')} onChange={(e) => setF({ ...f, razorpay_key_secret: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className="label">Webhook (optional backup, in Razorpay: Webhooks → Add new)</label>
            <div className="rounded bg-white px-2 py-1.5 font-mono text-xs">{rz.webhookUrl}</div>
            <p className="mt-1 text-xs text-slate-500">Events: payment.captured and order.paid. Type a secret there and the same one here. {rz.webhook ? 'Webhook secret is set.' : 'Not set yet.'}</p></div>
          <div><label className="label">Webhook secret</label><input className="input font-mono" type="password" autoComplete="off" value={String(f.razorpay_webhook_secret ?? '')} onChange={(e) => setF({ ...f, razorpay_webhook_secret: e.target.value })} /></div>
        </div>
      </div>
      <div className="flex gap-2 sm:col-span-2"><button className="btn-primary" disabled={busy}>Save settings</button>{rz.ready && <button type="button" className="btn-outline" onClick={test}>Test Razorpay keys</button>}</div>
    </form>
  );
}

/** Inside an office (admin > Offices): its plan now, change or extend it by hand, record a payment made outside the app. */
export function OfficePlanBox({ officeId, onChanged }: { officeId: string; onChanged: () => void }) {
  type B = { state: string; daysLeft: number | null; planId: string | null; planName: string; until: string | null; extraSeats: number; seats: number | null; seatsUsed: number; aiDaily: number; payments: Row[]; plans: PlanRow[];
    locked: string[]; limits: { posts: number; storage_gb: number }; storageUsed: number; extras: Extras; features: FT };
  const [b, setB] = useState<B | null>(null);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ plan_id: '', until: '', extra_seats: 0, amount: '', method: 'free', note: '' });
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => api.get<B>(`/admin/offices/${officeId}/billing`).then(setB).catch(() => setB(null)), [officeId]);
  useEffect(() => { load(); }, [load]);
  if (!b) return null;
  const plus = (months: number) => {
    const base = b.until && b.until > new Date().toISOString().slice(0, 10) ? b.until : new Date().toISOString().slice(0, 10);
    const x = new Date(base + 'T00:00:00Z'); x.setUTCMonth(x.getUTCMonth() + months); return x.toISOString().slice(0, 10);
  };
  async function save(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    try {
      await api.post(`/admin/offices/${officeId}/plan`, { ...f, amount: Number(f.amount) || 0, record: f.method !== 'free' });
      toast('Plan updated'); setOpen(false); load(); onChanged();
    } catch (err) { setError((err as Error).message); }
  }
  return (
    <div className="mt-5 rounded-lg border border-slate-200 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><div className="text-sm font-semibold">Plan: {b.planName} <span className="font-normal text-slate-500">({label(b.state)})</span></div>
          <div className="text-xs text-slate-500">{b.until ? `Valid till ${fmtDate(b.until)}` : 'No end date'} · logins {b.seatsUsed} / {b.seats ?? '∞'}{b.extraSeats ? ` (incl. ${b.extraSeats} extra)` : ''} · AI {b.aiDaily}/day · posts {b.limits.posts} · storage {(b.storageUsed / 1024 ** 3).toFixed(1)} / {b.limits.storage_gb} GB</div>
          <div className="text-xs text-slate-500">{b.locked.length ? `Closed by plan: ${b.locked.map((id) => b.features.features.find((x) => x.id === id)?.label.en ?? id).join(', ')}` : 'All features open'}</div></div>
        <button className="btn-outline btn-sm" onClick={() => { setError(null); setF({ plan_id: b.planId && b.planId !== 'trial' ? b.planId : b.plans[0]?.id ?? 'free', until: plus(1), extra_seats: b.extraSeats, amount: '', method: 'free', note: '' }); setOpen(true); }}><CreditCard size={14} /> Change plan</button>
      </div>
      <ExtrasBox officeId={officeId} b={b} onSaved={load} />
      {b.payments.length > 0 && <div className="mt-2 space-y-0.5 text-xs text-slate-600">{b.payments.slice(0, 5).map((p) => <div key={String(p.id)}>{when(p.paid_at ?? p.created_at)} · {String(p.plan_id)} · {rs(p.amount)} · {String(p.method)} · {String(p.status)}</div>)}</div>}
      {open && (
        <Modal title="Change this office's plan" onClose={() => setOpen(false)}>
          <form className="grid grid-cols-2 gap-3" onSubmit={save}>
            <ErrorNote error={error} />
            <div className="col-span-2"><label className="label">Plan</label><select className="input" value={f.plan_id} onChange={(e) => setF({ ...f, plan_id: e.target.value })}>
              <option value="free">Free (no limits)</option><option value="trial">Free trial</option>{b.plans.map((p) => <option key={p.id} value={p.id}>{p.name} · {rs(p.price_month)}/month</option>)}</select></div>
            <div><label className="label">Valid till{f.plan_id === 'free' ? ' (blank = forever)' : ''}</label><input type="date" className="input" value={f.until} onChange={(e) => setF({ ...f, until: e.target.value })} />
              <div className="mt-1 flex gap-2 text-xs">{[1, 3, 12].map((m) => <button key={m} type="button" className="text-brand-700 hover:underline" onClick={() => setF({ ...f, until: plus(m) })}>+{m === 12 ? '1 year' : `${m} month${m > 1 ? 's' : ''}`}</button>)}</div></div>
            <div><label className="label">Extra team logins</label><input type="number" min={0} className="input" value={f.extra_seats} onChange={(e) => setF({ ...f, extra_seats: Number(e.target.value) || 0 })} /></div>
            <div><label className="label">Payment</label><select className="input" value={f.method} onChange={(e) => setF({ ...f, method: e.target.value })}>
              <option value="free">No payment (given free)</option><option value="upi">Paid by UPI</option><option value="bank">Paid by bank transfer</option><option value="cash">Paid in cash</option><option value="cheque">Paid by cheque</option></select></div>
            {f.method !== 'free' && <div><label className="label">Amount received (₹)</label><input type="number" min={0} className="input" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></div>}
            <div className="col-span-2"><label className="label">Note (reference no., reason)</label><input className="input" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></div>
            <p className="col-span-2 text-xs text-slate-500">The office sees “Neta App support set the plan” in its activity. A payment recorded here gets a receipt number.</p>
            <div className="col-span-2"><button className="btn-primary">Save plan</button></div>
          </form>
        </Modal>
      )}
    </div>
  );
}

type Extras = { features?: string[]; posts?: number; storage_gb?: number; ai_daily?: number; until?: string | null; note?: string };
type FT = { features: { id: string; label: { en: string }; plan: string; defaultPlan: string }[]; limits: Record<string, { posts: number; storage_gb: number }> };
const ORDER = ['gram', 'taluka', 'city', 'mla', 'mp'];

/** Which plan opens each feature, and posts and storage of each plan (shared/features.ts; PUT /admin/billing/features). */
function FeaturesBox({ plans }: { plans: PlanRow[] }) {
  const [t, setT] = useState<FT | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.get<FT>('/admin/billing/features').then(setT).catch(() => setT(null)); }, []);
  if (!t) return null;
  const name = (id: string) => plans.find((p) => p.id === id)?.name ?? id;
  const setPlan = (id: string, plan: string) => setT({ ...t, features: t.features.map((f) => (f.id === id ? { ...f, plan } : f)) });
  const setLim = (pid: string, k: 'posts' | 'storage_gb', v: number) => setT({ ...t, limits: { ...t.limits, [pid]: { ...t.limits[pid], [k]: v } } });
  async function save() {
    setBusy(true);
    try {
      await api.put('/admin/billing/features', { feature_plans: Object.fromEntries(t!.features.map((f) => [f.id, f.plan])), plan_limits: t!.limits });
      toast('Saved. Offices see the change within a minute.');
    } catch (e) { toast((e as Error).message, 'error'); } finally { setBusy(false); }
  }
  return (
    <div className="card p-4">
      <h3 className="font-semibold">Features by plan</h3>
      <p className="mb-3 text-xs text-slate-500">Tick the lowest plan that opens each feature. Everyday work is open on every plan. The free trial, free plans and the demo office open everything. A closed feature keeps old entries readable; only new ones are refused.</p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead><tr className="text-left text-slate-500"><th className="py-1.5 pr-2 font-medium">Feature</th>{ORDER.map((p) => <th key={p} className="px-1 py-1.5 text-center font-medium">{name(p)}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {t.features.map((f) => (
              <tr key={f.id}>
                <td className="py-1.5 pr-2">{f.label.en}{f.plan !== f.defaultPlan && <span className="ml-1 text-xs text-amber-700">(default {name(f.defaultPlan)})</span>}</td>
                {ORDER.map((p) => (
                  <td key={p} className="px-1 py-1.5 text-center">
                    <button type="button" className={`h-6 w-6 rounded-md ${ORDER.indexOf(p) >= ORDER.indexOf(f.plan) ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-300'}`} onClick={() => setPlan(f.id, p)} aria-label={`${f.label.en} from ${name(p)}`}>{ORDER.indexOf(p) >= ORDER.indexOf(f.plan) ? '✓' : '–'}</button>
                  </td>
                ))}
              </tr>
            ))}
            <tr><td className="py-1.5 pr-2">Posts / letterheads (1–5)</td>{ORDER.map((p) => <td key={p} className="px-1 py-1.5"><input type="number" min={1} max={5} className="input h-8 w-16 px-2 text-center" value={t.limits[p]?.posts ?? 1} onChange={(e) => setLim(p, 'posts', Number(e.target.value) || 1)} /></td>)}</tr>
            <tr><td className="py-1.5 pr-2">File storage (GB)</td>{ORDER.map((p) => <td key={p} className="px-1 py-1.5"><input type="number" min={1} className="input h-8 w-16 px-2 text-center" value={t.limits[p]?.storage_gb ?? 1} onChange={(e) => setLim(p, 'storage_gb', Number(e.target.value) || 1)} /></td>)}</tr>
          </tbody>
        </table>
      </div>
      <button className="btn-primary mt-3" disabled={busy} onClick={save}>Save features</button>
    </div>
  );
}

/** Extras for one office above its plan: features, posts, storage, AI uses a day, till an optional date. */
function ExtrasBox({ officeId, b, onSaved }: { officeId: string; b: { extras: Extras; features: FT }; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState<Extras>({});
  async function save() {
    try { await api.put(`/admin/offices/${officeId}/extras`, f); toast('Extras saved'); setOpen(false); onSaved(); } catch (e) { toast((e as Error).message, 'error'); }
  }
  const x = b.extras ?? {};
  const has = !!(x.features?.length || x.posts || x.storage_gb || x.ai_daily);
  const num = (k: 'posts' | 'storage_gb' | 'ai_daily') => <input type="number" min={0} className="input" value={f[k] ?? ''} onChange={(e) => setF({ ...f, [k]: Number(e.target.value) || undefined })} />;
  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
      <span>{has ? `Extras given: ${[x.features?.length ? x.features.join(', ') : '', x.posts ? `${x.posts} posts` : '', x.storage_gb ? `${x.storage_gb} GB` : '', x.ai_daily ? `AI ${x.ai_daily}/day` : ''].filter(Boolean).join(' · ')}${x.until ? ` till ${fmtDate(x.until)}` : ''}` : 'No extras above the plan'}</span>
      <button className="btn-outline btn-sm" onClick={() => { setF({ features: x.features ?? [], posts: x.posts, storage_gb: x.storage_gb, ai_daily: x.ai_daily, until: x.until ?? '', note: x.note ?? '' }); setOpen(true); }}><Plus size={14} /> Extras</button>
      {open && (
        <Modal title="Extras above this office's plan" onClose={() => setOpen(false)}>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2"><label className="label">Open these features</label>
              <div className="grid gap-1 sm:grid-cols-2">{b.features.features.map((ft) => (
                <label key={ft.id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!f.features?.includes(ft.id)} onChange={(e) => setF({ ...f, features: e.target.checked ? [...(f.features ?? []), ft.id] : (f.features ?? []).filter((y) => y !== ft.id) })} />{ft.label.en}</label>
              ))}</div></div>
            <div><label className="label">Posts (up to 5)</label>{num('posts')}</div>
            <div><label className="label">Storage (GB)</label>{num('storage_gb')}</div>
            <div><label className="label">AI uses a day</label>{num('ai_daily')}</div>
            <div><label className="label">Till (blank = always)</label><input type="date" className="input" value={f.until ?? ''} onChange={(e) => setF({ ...f, until: e.target.value })} /></div>
            <div className="col-span-2"><label className="label">Note (reason)</label><input className="input" value={f.note ?? ''} onChange={(e) => setF({ ...f, note: e.target.value })} /></div>
            <p className="col-span-2 text-xs text-slate-500">Numbers are used only when higher than the plan's. Clear everything and save to remove the extras.</p>
            <div className="col-span-2"><button className="btn-primary" onClick={save}>Save extras</button></div>
          </div>
        </Modal>
      )}
    </div>
  );
}
