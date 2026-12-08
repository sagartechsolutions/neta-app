import { useCallback, useEffect, useRef, useState } from 'react';
import { ErrorNote, Modal, PageHeader, Spinner, Stat, Chip } from '../components/ui';
import { api, fmtDate, inr, today } from '../lib/api';
import { createVault, decrypt, encrypt, unlock } from '../lib/tijori';
import { useSession } from '../lib/session';

type Vault = { salt: string; check_iv: string; check_cipher: string };
type Enc = { id: string; iv: string; cipher: string; created_at: string };
type Entry = { date: string; direction: 'in' | 'out'; mode: 'cash' | 'bank'; amount: number; book: string; party: string; note: string };
type Plain = Entry & { id: string };

const AUTO_LOCK_MS = 5 * 60 * 1000;
const BOOKS = ['personal', 'election', 'office', 'events', 'social', 'donations', 'karyakarta', 'vehicles', 'other'];

export function TijoriPage() {
  const { t } = useSession();
  const [state, setState] = useState<{ vault: Vault | null; entries: Enc[] } | null>(null);
  const [key, setKey] = useState<CryptoKey | null>(null);
  const [rows, setRows] = useState<Plain[]>([]);
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Plain | 'new' | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const load = useCallback(async () => {
    const s = await api.get<{ vault: Vault | null; entries: Enc[] }>('/tijori');
    setState(s);
    return s;
  }, []);
  useEffect(() => { load().catch((e) => setError(e.message)); }, [load]);

  const lock = useCallback(() => { setKey(null); setRows([]); setPin(''); }, []);

  // Auto-lock after inactivity and when the tab is hidden.
  useEffect(() => {
    if (!key) return;
    const bump = () => { clearTimeout(timer.current); timer.current = window.setTimeout(lock, AUTO_LOCK_MS); };
    const vis = () => document.hidden && lock();
    bump();
    ['mousemove', 'keydown', 'touchstart'].forEach((e) => window.addEventListener(e, bump));
    document.addEventListener('visibilitychange', vis);
    return () => {
      clearTimeout(timer.current);
      ['mousemove', 'keydown', 'touchstart'].forEach((e) => window.removeEventListener(e, bump));
      document.removeEventListener('visibilitychange', vis);
    };
  }, [key, lock]);

  async function decryptAll(k: CryptoKey, entries: Enc[]) {
    const out: Plain[] = [];
    for (const e of entries) {
      try { out.push({ ...(await decrypt<Entry>(k, e.iv, e.cipher)), id: e.id }); } catch { /* skip unreadable */ }
    }
    out.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    setRows(out);
  }

  async function setup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^\d{6,}$/.test(pin)) return setError('PIN must be at least 6 digits');
    if (pin !== pin2) return setError('The two PINs do not match');
    setBusy(true);
    try {
      const { key: k, vault } = await createVault(pin);
      await api.post('/tijori/vault', vault);
      await load();
      setKey(k); setRows([]); setPin(''); setPin2('');
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  async function open(e: React.FormEvent) {
    e.preventDefault();
    if (!state?.vault) return;
    setBusy(true); setError(null);
    const k = await unlock(pin, state.vault);
    if (!k) { setError('Wrong PIN'); setBusy(false); return; }
    const s = await load();
    await decryptAll(k, s.entries);
    setKey(k); setPin(''); setBusy(false);
  }

  async function reset() {
    if (!confirm('This permanently deletes your Tijori and every entry in it. Nobody, including us, can recover them. Continue?')) return;
    await api.del('/tijori/vault');
    lock();
    await load();
  }

  async function saveEntry(entry: Entry, id?: string) {
    if (!key) return;
    const c = await encrypt(key, entry);
    if (id) await api.put(`/tijori/entries/${id}`, c);
    else await api.post('/tijori/entries', c);
    const s = await load();
    await decryptAll(key, s.entries);
    setEditing(null);
  }

  async function removeEntry(id: string) {
    if (!key || !confirm('Delete this entry?')) return;
    await api.del(`/tijori/entries/${id}`);
    const s = await load();
    await decryptAll(key, s.entries);
    setEditing(null);
  }

  if (!state) return error ? <ErrorNote error={error} /> : <Spinner />; // could not load (e.g. no network): say why

  const header = <PageHeader title={`🔒 ${t('Tijori')}`} subtitle="Your private locked ledger. Encrypted on this device with your PIN before it is saved. Only you can open it: not your staff, not the office, not us." />;

  if (!state.vault) {
    return (
      <div>
        {header}
        <form onSubmit={setup} className="card max-w-md space-y-3 p-5">
          <h3 className="font-semibold">Set up your Tijori</h3>
          <ErrorNote error={error} />
          <div><label className="label">Choose a PIN (6 or more digits)</label><input className="input" type="password" inputMode="numeric" autoComplete="new-password" value={pin} onChange={(e) => setPin(e.target.value)} /></div>
          <div><label className="label">Enter the PIN again</label><input className="input" type="password" inputMode="numeric" autoComplete="new-password" value={pin2} onChange={(e) => setPin2(e.target.value)} /></div>
          <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
            Important: if you forget this PIN, the entries cannot be recovered by anyone. Write it down and keep it safe.
          </div>
          <button className="btn-primary" disabled={busy}>{busy ? 'Setting up…' : 'Create Tijori'}</button>
        </form>
      </div>
    );
  }

  if (!key) {
    return (
      <div>
        {header}
        <form onSubmit={open} className="card max-w-sm space-y-3 p-5">
          <h3 className="font-semibold">Enter PIN to open</h3>
          <ErrorNote error={error} />
          <input className="input text-center text-lg tracking-[0.5em]" type="password" inputMode="numeric" autoFocus autoComplete="current-password" value={pin} onChange={(e) => setPin(e.target.value)} />
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Opening…' : 'Open'}</button>
          <button type="button" className="w-full text-xs text-slate-500 hover:text-red-600" onClick={reset}>Forgot PIN? Reset Tijori (deletes all entries)</button>
        </form>
      </div>
    );
  }

  const bal = (m: string) => rows.filter((r) => r.mode === m).reduce((a, r) => a + (r.direction === 'in' ? 1 : -1) * Number(r.amount || 0), 0);

  return (
    <div>
      <PageHeader title={`🔓 ${t('Tijori')}`} subtitle="Open. Locks automatically after 5 minutes of no activity or when you leave this tab."
        actions={<><button className="btn-outline" onClick={lock}>Lock now</button><button className="btn-primary" onClick={() => setEditing('new')}>+ Add entry</button></>} />
      <div className="mb-4 grid grid-cols-3 gap-3">
        <Stat label="Cash" value={inr(bal('cash'))} />
        <Stat label="Bank" value={inr(bal('bank'))} />
        <Stat label="Total" value={inr(bal('cash') + bal('bank'))} />
      </div>
      {rows.length === 0 ? <div className="card p-10 text-center text-sm text-slate-500">No entries yet.</div> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr><th className="px-3 py-2">Date</th><th className="px-3 py-2">Book</th><th className="px-3 py-2">Party / note</th><th className="px-3 py-2">Mode</th><th className="px-3 py-2 text-right">Amount</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.id} className="cursor-pointer hover:bg-slate-50" onClick={() => setEditing(r)}>
                  <td className="px-3 py-2">{fmtDate(r.date)}</td>
                  <td className="px-3 py-2 capitalize">{r.book}</td>
                  <td className="px-3 py-2"><div>{r.party}</div><div className="text-xs text-slate-500">{r.note}</div></td>
                  <td className="px-3 py-2"><Chip value={r.mode} /></td>
                  <td className={`px-3 py-2 text-right ${r.direction === 'in' ? 'text-emerald-700' : 'text-red-700'}`}>{r.direction === 'in' ? '+' : '−'}{inr(r.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <EntryForm entry={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSave={saveEntry} onDelete={removeEntry} />}
      <p className="mt-6 text-xs text-slate-400">Record-keeping only. This app does not hold, move or report money.</p>
    </div>
  );
}

function EntryForm({ entry, onClose, onSave, onDelete }: { entry: Plain | null; onClose: () => void; onSave: (e: Entry, id?: string) => Promise<void>; onDelete: (id: string) => void }) {
  const [f, setF] = useState<Entry>(entry ?? { date: today(), direction: 'out', mode: 'cash', amount: 0, book: 'personal', party: '', note: '' });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof Entry) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: k === 'amount' ? Number(e.target.value) : e.target.value });
  return (
    <Modal title={entry ? 'Edit entry' : 'Add entry'} onClose={onClose}>
      <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); await onSave(f, entry?.id); setBusy(false); }} className="grid grid-cols-2 gap-3">
        <div><label className="label">Date</label><input type="date" className="input" value={f.date} onChange={set('date')} /></div>
        <div><label className="label">Book</label><select className="input" value={f.book} onChange={set('book')}>{BOOKS.map((b) => <option key={b} value={b}>{b}</option>)}</select></div>
        <div><label className="label">In or out</label><select className="input" value={f.direction} onChange={set('direction')}><option value="in">In</option><option value="out">Out</option></select></div>
        <div><label className="label">Cash or bank</label><select className="input" value={f.mode} onChange={set('mode')}><option value="cash">Cash</option><option value="bank">Bank</option></select></div>
        <div className="col-span-2"><label className="label">Amount (₹)</label><input type="number" min={0} step="any" required className="input" value={f.amount || ''} onChange={set('amount')} /></div>
        <div className="col-span-2"><label className="label">Paid to / received from</label><input className="input" value={f.party} onChange={set('party')} /></div>
        <div className="col-span-2"><label className="label">Note</label><textarea className="input" value={f.note} onChange={set('note')} /></div>
        <div className="col-span-2 flex justify-between">
          <div>{entry && <button type="button" className="btn-danger" onClick={() => onDelete(entry.id)}>Delete</button>}</div>
          <div className="flex gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={busy}>Save</button></div>
        </div>
      </form>
    </Modal>
  );
}
