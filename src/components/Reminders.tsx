import { useCallback, useEffect, useState } from 'react';
import { BellRing, Check, Trash2 } from 'lucide-react';
import { api, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { canTake, useMembers } from '../lib/members';
import { todayIso, type Lang } from '../lib/format';
import { addDays } from '../../shared/rti';
import { T } from '../../shared/library/types';
import { dateIn } from '../projects/dates';
import { toast } from './ui';
import { useRefresh } from '../lib/refresh';

// Words of the reminders box in English, Marathi and Hindi.
const RX = {
  title: T('Reminders', 'आठवणी', 'रिमाइंडर'),
  none: T('No reminder set. Set one so this is not forgotten.', 'अजून आठवण लावलेली नाही. हे विसरू नये म्हणून आठवण लावा.', 'अभी कोई रिमाइंडर नहीं. यह भूल न जाए, इसलिए रिमाइंडर लगाएँ.'),
  noneView: T('No reminder set.', 'अजून आठवण लावलेली नाही.', 'अभी कोई रिमाइंडर नहीं.'),
  followUp: T('Follow up', 'पाठपुरावा', 'अनुवर्तन'),
  overdue: T('Overdue', 'मुदत उलटली', 'समय निकला'),
  today: T('Today', 'आज', 'आज'),
  markDone: T('Mark done', 'झाले म्हणून खूण करा', 'हो गया, निशान लगाएँ'),
  markNotDone: T('Mark not done', 'बाकी म्हणून खूण करा', 'बाकी, निशान लगाएँ'),
  del: T('Delete reminder', 'आठवण काढून टाका', 'रिमाइंडर हटाएँ'),
  delAsk: T('Delete this reminder?', 'ही आठवण काढून टाकायची?', 'यह रिमाइंडर हटाएँ?'),
  what: T('What to follow up?', 'कशाचा पाठपुरावा करायचा?', 'किसका अनुवर्तन करना है?'),
  eg: T('e.g.', 'उदा.', 'जैसे'),
  anyone: T('Anyone', 'कोणीही', 'कोई भी'),
  set: T('Set reminder', 'आठवण लावा', 'रिमाइंडर लगाएँ'),
};
const daysText = (d: number, L: Lang) => T(`+${d} days`, `+${d} दिवस`, `+${d} दिन`)[L];
const setFor = (d: string, L: Lang) => T(`Reminder set for ${d}`, `${d} साठी आठवण लावली`, `${d} के लिए रिमाइंडर लगाया`)[L];
const doneText = (show: boolean, n: number, L: Lang) => (show ? T(`Hide ${n} done`, `झालेल्या ${n} लपवा`, `पूरे हुए ${n} छिपाएँ`) : T(`Show ${n} done`, `झालेल्या ${n} दाखवा`, `पूरे हुए ${n} दिखाएँ`))[L];

/** Follow-up reminders tied to any record (project, RTI, paper…). They also show in Tasks, Pending and the dashboard. */
export function Reminders({ resource, recordId, recordTitle, suggest, onChange, compact }: {
  resource: string; recordId: string; recordTitle: string; suggest?: string; onChange?: () => void; compact?: boolean;
}) {
  const { base, mayRes } = useOffice();
  // Reminders are tasks: the box only for people who may see tasks, the form and ticks only for those who may add them.
  const canRead = mayRes('tasks', 'read'), canWrite = mayRes('tasks', 'write');
  const { lang } = useSession();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const members = useMembers();
  const [items, setItems] = useState<Row[] | null>(null);
  const [title, setTitle] = useState('');
  const [due, setDue] = useState(addDays(todayIso(), 7));
  const [who, setWho] = useState('');
  const [showDone, setShowDone] = useState(false);
  const load = useCallback(() => {
    if (!canRead) return;
    api.get<{ items: Row[] }>(`${base}/r/tasks?link_resource=${resource}&link_id=${recordId}&limit=200`).then((r) => setItems(r.items)).catch(() => setItems((x) => x ?? []));
  }, [base, resource, recordId, canRead]);
  useEffect(() => { load(); }, [load]);
  useRefresh(load);

  async function add(e?: React.FormEvent, quickDays?: number) {
    e?.preventDefault();
    const text = title.trim() || suggest || RX.followUp[L];
    const date = quickDays !== undefined ? addDays(todayIso(), quickDays) : due;
    try {
      await api.post(`${base}/r/tasks`, { title: text, due_date: date, assigned_to: who || null, priority: 'normal', link_resource: resource, link_id: recordId, link_title: recordTitle.slice(0, 300) });
      setTitle('');
      toast(setFor(dateIn(date, L), L));
      load(); onChange?.();
    } catch (err) { toast((err as Error).message, 'error'); }
  }
  async function toggle(t: Row) {
    await api.patch(`${base}/r/tasks/${t.id}`, { done: Number(t.done) ? 0 : 1 }).catch((e) => toast((e as Error).message, 'error'));
    load(); onChange?.();
  }
  async function remove(t: Row) {
    if (!confirm(RX.delAsk[L])) return;
    await api.del(`${base}/r/tasks/${t.id}`).catch((e) => toast((e as Error).message, 'error'));
    load(); onChange?.();
  }
  const today = todayIso();
  const open = (items ?? []).filter((t) => !Number(t.done));
  const done = (items ?? []).filter((t) => Number(t.done));
  const name = (id: unknown) => members.find((m) => m.user_id === id)?.full_name as string | undefined;
  if (!canRead) return null;

  return (
    <div>
      {!compact && <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold"><BellRing size={15} className="text-amber-500" /> {RX.title[L]} {open.length ? <span className="chip bg-amber-100 text-amber-800">{open.length}</span> : null}</h3>}
      {items && open.length === 0 && <p className="mb-2 text-xs text-slate-500">{(canWrite ? RX.none : RX.noneView)[L]}</p>}
      <ul className="mb-2 space-y-1">
        {open.map((t) => {
          const late = String(t.due_date ?? '') < today;
          const isToday = String(t.due_date ?? '') === today;
          return (
            <li key={t.id} className="group flex items-start gap-2 rounded-lg px-1 py-1 text-sm hover:bg-slate-50">
              {/* A 40 px tap area around the small box. */}
              {canWrite ? (
                <button onClick={() => toggle(t)} className="group/box -my-2.5 -ml-3 -mr-1 flex h-10 w-10 shrink-0 items-center justify-center" aria-label={RX.markDone[L]} title={RX.markDone[L]}>
                  <span className="h-4 w-4 rounded border border-slate-300 bg-white group-hover/box:border-brand-500" />
                </button>
              ) : <BellRing size={14} className="mt-1 shrink-0 text-amber-500" />}
              <div className="min-w-0 flex-1">
                <div className="text-slate-800">{String(t.title)}</div>
                <div className={`text-xs ${late ? 'font-medium text-red-600' : isToday ? 'font-medium text-amber-700' : 'text-slate-500'}`}>
                  {late ? `${RX.overdue[L]} · ` : isToday ? `${RX.today[L]} · ` : ''}{dateIn(t.due_date, L)}{name(t.assigned_to) ? ` · ${name(t.assigned_to)}` : ''}
                </div>
              </div>
              {mayRes('tasks', 'remove') && <button className="-my-2.5 hidden h-10 w-10 shrink-0 items-center justify-center text-slate-400 hover:text-red-500 group-hover:flex pointer-coarse:flex" onClick={() => remove(t)} aria-label={RX.del[L]} title={RX.del[L]}><Trash2 size={14} /></button>}
            </li>
          );
        })}
      </ul>
      {canWrite && <form onSubmit={add} className="space-y-1.5 rounded-lg border border-dashed border-slate-200 p-2">
        <input className="input py-1.5 text-sm" placeholder={suggest ? `${RX.eg[L]} ${suggest}` : RX.what[L]} value={title} onChange={(e) => setTitle(e.target.value)} />
        <div className="flex flex-wrap items-center gap-1.5">
          {[3, 7, 15, 30].map((d) => <button key={d} type="button" className="btn-ghost btn-sm border border-slate-200 px-2" onClick={() => add(undefined, d)}>{daysText(d, L)}</button>)}
          <input type="date" className="input w-auto py-1 text-sm" value={due} onChange={(e) => setDue(e.target.value)} />
          {members.length > 1 && (
            <select className="input w-auto py-1 text-sm" value={who} onChange={(e) => setWho(e.target.value)}>
              <option value="">{RX.anyone[L]}</option>
              {members.filter(canTake('tasks')).map((m) => <option key={String(m.user_id)} value={String(m.user_id)}>{String(m.full_name)}</option>)}
            </select>
          )}
          <button className="btn-soft btn-sm">{RX.set[L]}</button>
        </div>
      </form>}
      {done.length > 0 && (
        <button className="mt-1 min-h-10 text-xs text-slate-500 hover:text-brand-700" onClick={() => setShowDone((s) => !s)}>{doneText(showDone, done.length, L)}</button>
      )}
      {showDone && (
        <ul className="mt-1 space-y-1">
          {done.map((t) => (
            <li key={t.id} className="flex items-center gap-2 text-xs text-slate-400">
              {canWrite ? <button onClick={() => toggle(t)} className="-my-3 -ml-3 -mr-1 flex h-10 w-10 shrink-0 items-center justify-center" aria-label={RX.markNotDone[L]} title={RX.markNotDone[L]}><span className="flex h-4 w-4 items-center justify-center rounded bg-emerald-500 text-white"><Check size={11} /></span></button>
                : <Check size={14} className="shrink-0 text-emerald-500" />}
              <span className="line-through">{String(t.title)}</span> · {dateIn(t.due_date, L)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
