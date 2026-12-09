// Hand over charge (a government official is transferred: the post, its access and open work go to the new person, who gets a
// link), and Remove from office (open work goes to someone else or to nobody). Both lock the person out at once.
import { useEffect, useState } from 'react';
import { Modal, ErrorNote, toast } from '../../components/ui';
import { api } from '../../lib/api';
import { said } from '../../lib/codeWords';
import type { Lang } from '../../../shared/library/types';
import type { Member } from './MemberSheet';
import { LinkNote, MobileBox } from './Parts';
import { validMobile } from './rules';
import { ROLE_W, W } from './words';

type Open = { issues: number; works: number; tasks: number };
const istDay = (plusDays = 0) => new Date(Date.now() + 5.5 * 3600e3 + plusDays * 864e5).toISOString().slice(0, 10);

function useOpenWork(base: string, userId: string) {
  const [open, setOpen] = useState<Open | null>(null);
  useEffect(() => { api.get<Open>(`${base}/members/${userId}/open-work`).then(setOpen, () => setOpen(null)); }, [base, userId]);
  return open;
}

export function HandoverSheet({ base, officeName, member, L, onClose, onDone }: { base: string; officeName: string; member: Member; L: Lang; onClose: () => void; onDone: () => void }) {
  const open = useOpenWork(base, member.user_id);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState(istDay());
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const post = member.designation || ROLE_W[member.role][L];

  async function go(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !validMobile(phone)) { setError(W.required[L]); return; }
    setBusy(true); setError(null);
    try {
      const r = await api.post<{ token: string }>(`${base}/members/${member.user_id}/handover`, { full_name: name.trim(), phone, date, note: note.trim() || null });
      setToken(r.token);
      toast(W.handedDone[L]);
      onDone();
    } catch (err) { setError(said(err, L)); } finally { setBusy(false); }
  }

  if (token) {
    return (
      <Modal title={W.handoverTitle(post)[L]} onClose={onClose} footer={<button type="button" className="btn-primary min-h-10" onClick={onClose}>{W.close[L]}</button>}>
        <LinkNote name={name.trim()} phone={phone} token={token} office={officeName} L={L} />
      </Modal>
    );
  }
  return (
    <Modal title={W.handoverTitle(post)[L]} onClose={onClose} footer={
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-ghost min-h-10" onClick={onClose}>{W.cancel[L]}</button>
        <button type="submit" form="handover-sheet" className="btn-primary min-h-10" disabled={busy}>{busy ? W.wait[L] : W.handoverNow[L]}</button>
      </div>
    }>
      <form id="handover-sheet" onSubmit={go} className="space-y-4">
        <ErrorNote error={error} />
        <div>
          <label className="label" htmlFor="h-name">{W.newName[L]} *</label>
          <input id="h-name" className="input" required autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <MobileBox id="h-phone" label={W.newMobile[L]} value={phone} onChange={setPhone} />
        <div>
          <label className="label" htmlFor="h-date">{W.hDate[L]}</label>
          <input id="h-date" className="input" type="date" min="2000-01-01" max={istDay(1)} value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="h-note">{W.order[L]}</label>
          <input id="h-note" className="input" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
          <div className="mb-1 font-semibold">{W.willHappen[L]}</div>
          <ul className="list-disc space-y-1 pl-5">
            <li>{W.loseNow(member.full_name)[L]}</li>
            <li>{W.goesTo(open ? W.counts(open.issues, open.works, open.tasks)[L] : '…')[L]}</li>
            <li>{W.stays(member.full_name)[L]}</li>
          </ul>
        </div>
      </form>
    </Modal>
  );
}

export function RemoveSheet({ base, member, others, L, onClose, onDone }: { base: string; member: Member; others: Member[]; L: Lang; onClose: () => void; onDone: () => void }) {
  const open = useOpenWork(base, member.user_id);
  const [to, setTo] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function go() {
    setBusy(true); setError(null);
    try {
      await api.del(`${base}/members/${member.user_id}${to ? `?to=${encodeURIComponent(to)}` : ''}`);
      toast(W.removed[L]);
      onDone();
      onClose();
    } catch (err) { setError(said(err, L)); } finally { setBusy(false); }
  }
  const any = !!open && open.issues + open.works + open.tasks > 0;
  return (
    <Modal title={W.removeTitle(member.full_name)[L]} onClose={onClose} footer={
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-ghost min-h-10" onClick={onClose}>{W.cancel[L]}</button>
        <button type="button" className="btn min-h-10 bg-red-600 text-white hover:bg-red-700" disabled={busy} onClick={go}>{busy ? W.wait[L] : W.removeNow[L]}</button>
      </div>
    }>
      <div className="space-y-4">
        <ErrorNote error={error} />
        <p className="text-sm text-slate-700">{W.removeAbout[L]}</p>
        {open && <p className="text-sm text-slate-600">{W.counts(open.issues, open.works, open.tasks)[L]}</p>}
        {any && (
          <div>
            <label className="label" htmlFor="r-to">{W.giveTo[L]}</label>
            <select id="r-to" className="input" value={to} onChange={(e) => setTo(e.target.value)}>
              <option value="">{W.nobody[L]}</option>
              {others.map((m) => <option key={m.user_id} value={m.user_id}>{m.full_name}{m.designation ? ` (${m.designation})` : ''}</option>)}
            </select>
          </div>
        )}
      </div>
    </Modal>
  );
}
