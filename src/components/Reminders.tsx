import { useCallback, useEffect, useState } from 'react';
import { BellRing, Check, Trash2 } from 'lucide-react';
import { api, fmtDate, type Row } from '../lib/api';
import { useOffice } from '../lib/session';
import { useMembers } from '../lib/members';
import { todayIso } from '../lib/format';
import { addDays } from '../../shared/rti';
import { toast } from './ui';

/** Follow-up reminders tied to any record (project, RTI, paper…). They also show in Tasks, Pending and the dashboard. */
export function Reminders({ resource, recordId, recordTitle, suggest, onChange, compact }: {
  resource: string; recordId: string; recordTitle: string; suggest?: string; onChange?: () => void; compact?: boolean;
}) {
  const { base, can } = useOffice();
  const members = useMembers();
  const [items, setItems] = useState<Row[] | null>(null);
  const [title, setTitle] = useState('');
  const [due, setDue] = useState(addDays(todayIso(), 7));
  const [who, setWho] = useState('');
  const [showDone, setShowDone] = useState(false);
  const load = useCallback(() => {
    api.get<{ items: Row[] }>(`${base}/r/tasks?link_resource=${resource}&link_id=${recordId}&limit=200`).then((r) => setItems(r.items)).catch(() => setItems([]));
  }, [base, resource, recordId]);
  useEffect(() => { load(); }, [load]);

  async function add(e?: React.FormEvent, quickDays?: number) {
    e?.preventDefault();
    const text = title.trim() || suggest || 'Follow up';
    const date = quickDays !== undefined ? addDays(todayIso(), quickDays) : due;
    try {
      await api.post(`${base}/r/tasks`, { title: text, due_date: date, assigned_to: who || null, priority: 'normal', link_resource: resource, link_id: recordId, link_title: recordTitle.slice(0, 300) });
      setTitle('');
      toast(`Reminder set for ${fmtDate(date)}`);
      load(); onChange?.();
    } catch (err) { toast((err as Error).message, 'error'); }
  }
  async function toggle(t: Row) {
    await api.patch(`${base}/r/tasks/${t.id}`, { done: Number(t.done) ? 0 : 1 }).catch((e) => toast((e as Error).message, 'error'));
    load(); onChange?.();
  }
  async function remove(t: Row) {
    if (!confirm('Delete this reminder?')) return;
    await api.del(`${base}/r/tasks/${t.id}`).catch((e) => toast((e as Error).message, 'error'));
    load(); onChange?.();
  }
  const today = todayIso();
  const open = (items ?? []).filter((t) => !Number(t.done));
  const done = (items ?? []).filter((t) => Number(t.done));
  const name = (id: unknown) => members.find((m) => m.user_id === id)?.full_name as string | undefined;

  return (
    <div>
      {!compact && <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold"><BellRing size={15} className="text-amber-500" /> Reminders {open.length ? <span className="chip bg-amber-100 text-amber-800">{open.length}</span> : null}</h3>}
      {items && open.length === 0 && <p className="mb-2 text-xs text-slate-500">No reminder set. Set one so this is not forgotten.</p>}
      <ul className="mb-2 space-y-1">
        {open.map((t) => {
          const late = String(t.due_date ?? '') < today;
          const isToday = String(t.due_date ?? '') === today;
          return (
            <li key={t.id} className="group flex items-start gap-2 rounded-lg px-1 py-1 text-sm hover:bg-slate-50">
              <button onClick={() => toggle(t)} className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-slate-300 hover:border-brand-500" aria-label="Mark done" />
              <div className="min-w-0 flex-1">
                <div className="text-slate-800">{String(t.title)}</div>
                <div className={`text-xs ${late ? 'font-medium text-red-600' : isToday ? 'font-medium text-amber-700' : 'text-slate-500'}`}>
                  {late ? 'Overdue · ' : isToday ? 'Today · ' : ''}{fmtDate(t.due_date)}{name(t.assigned_to) ? ` · ${name(t.assigned_to)}` : ''}
                </div>
              </div>
              {can(['leader', 'pa']) && <button className="hidden text-slate-300 hover:text-red-500 group-hover:block" onClick={() => remove(t)} aria-label="Delete"><Trash2 size={14} /></button>}
            </li>
          );
        })}
      </ul>
      <form onSubmit={add} className="space-y-1.5 rounded-lg border border-dashed border-slate-200 p-2">
        <input className="input py-1.5 text-sm" placeholder={suggest ? `e.g. ${suggest}` : 'What to follow up?'} value={title} onChange={(e) => setTitle(e.target.value)} />
        <div className="flex flex-wrap items-center gap-1.5">
          {[3, 7, 15, 30].map((d) => <button key={d} type="button" className="btn-ghost btn-sm border border-slate-200 px-2" onClick={() => add(undefined, d)}>+{d} days</button>)}
          <input type="date" className="input w-auto py-1 text-sm" value={due} onChange={(e) => setDue(e.target.value)} />
          {members.length > 1 && (
            <select className="input w-auto py-1 text-sm" value={who} onChange={(e) => setWho(e.target.value)}>
              <option value="">Anyone</option>
              {members.map((m) => <option key={String(m.user_id)} value={String(m.user_id)}>{String(m.full_name)}</option>)}
            </select>
          )}
          <button className="btn-soft btn-sm">Set</button>
        </div>
      </form>
      {done.length > 0 && (
        <button className="mt-2 text-xs text-slate-500 hover:text-brand-700" onClick={() => setShowDone((s) => !s)}>{showDone ? 'Hide' : 'Show'} {done.length} done</button>
      )}
      {showDone && (
        <ul className="mt-1 space-y-1">
          {done.map((t) => (
            <li key={t.id} className="flex items-center gap-2 text-xs text-slate-400">
              <button onClick={() => toggle(t)} className="flex h-4 w-4 items-center justify-center rounded bg-emerald-500 text-white" aria-label="Mark not done"><Check size={11} /></button>
              <span className="line-through">{String(t.title)}</span> · {fmtDate(t.due_date)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
