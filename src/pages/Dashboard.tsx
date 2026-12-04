import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlarmClock, ArrowLeftRight, ArrowRight, Cake, CalendarDays, Flag, Heart, HardHat, IndianRupee, ListChecks, Mail, Megaphone, MessageCircle, Plus,
  ScanLine, UsersRound, AlertTriangle,
} from 'lucide-react';
import { Chip, ErrorNote, Spinner, Stat } from '../components/ui';
import { api, fmtDate, fmtDateTime, inr, label } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { formatDate, waLink, type Lang } from '../lib/format';
import { lhFor } from '../lib/profile';
import { GREETINGS, fillGreeting } from '../lib/greetings';

type Summary = {
  deadlines: { kind: string; title: string; due: string; path: string }[];
  issues: { status: string; n: number }[];
  visitorsToday: number;
  works: { status: string; n: number; sanctioned: number; spent: number }[];
  openTasks: number;
  upcoming: { id: string; title: string; kind: string; starts_at: string; place: string }[];
  ledger: { mode: string; bal: number }[] | null;
  openIssues: { id: string; ref_no: string; title: string; status: string; priority: string; created_at: string }[];
  celebrations: { id: string; name: string; phone: string; village_ward: string; d: string; kind: 'birthday' | 'anniversary'; who: string }[];
  today: string;
  overdueIssues: number;
  darbarWaiting: number;
  pendingReplies: number;
  announcements: { id: string; title: string; body: string; tone: string }[];
  openByCategory: { category: string; n: number }[];
};

export function Dashboard() {
  const { base, office, can } = useOffice();
  const { me, lang } = useSession();
  const { profile } = useBrand();
  const nav = useNavigate();
  const [s, setS] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { api.get<Summary>(`${base}/summary`).then(setS).catch((e) => setError(e.message)); }, [base]);

  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const n = (st: string[]) => s?.issues.filter((i) => st.includes(i.status)).reduce((a, i) => a + i.n, 0) ?? 0;
  const works = s?.works.reduce((a, w) => ({ n: a.n + w.n, sanc: a.sanc + (w.sanctioned || 0), done: a.done + (w.status === 'completed' ? w.n : 0) }), { n: 0, sanc: 0, done: 0 });
  const hour = new Date().getHours();
  const greet = L === 'mr' ? 'नमस्कार' : L === 'hi' ? 'नमस्कार' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const leaderSign = lhFor(profile, office, L).name || office.leader_name;
  const maxCat = Math.max(1, ...(s?.openByCategory.map((c) => c.n) ?? [1]));

  const quick = [
    { to: 'issues?new=1', l: 'New issue', i: Flag },
    { to: 'darbar?new=1', l: 'Darbar visitor', i: UsersRound },
    ...(can(['leader', 'pa', 'staff']) ? [{ to: 'letters/new', l: 'Write letter', i: Mail }] : []),
    { to: 'scan', l: 'Scan paper', i: ScanLine },
    { to: 'tasks?new=1', l: 'Add task', i: ListChecks },
  ];

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-sm text-slate-500">{formatDate(s?.today ?? new Date().toISOString().slice(0, 10), L, 'long_day')}</div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{greet}, {me?.user?.full_name?.split(' ')[0] ?? ''}</h1>
          <div className="text-sm text-slate-500">{office.name}</div>
        </div>
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
          {quick.map((q) => (
            <Link key={q.to} to={`${base}/${q.to}`} className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:border-brand-300 hover:text-brand-700">
              <q.i size={16} className="text-brand-600" /> {q.l}
            </Link>
          ))}
        </div>
      </div>

      {office.verification_status === 'pending' && office.role === 'leader' && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Your office is not yet verified. You can use every feature now; verification adds a badge and is needed before party or public features later.
        </div>
      )}
      {s?.announcements.map((a) => (
        <div key={a.id} className={`mb-3 flex gap-3 rounded-xl border px-4 py-3 text-sm ${a.tone === 'warning' ? 'border-amber-200 bg-amber-50 text-amber-900' : a.tone === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-brand-100 bg-brand-50 text-brand-900'}`}>
          <Megaphone size={18} className="mt-0.5 shrink-0" />
          <div><b>{a.title}</b>{a.body ? <div className="mt-0.5 whitespace-pre-wrap opacity-90">{a.body}</div> : null}</div>
        </div>
      ))}
      <ErrorNote error={error} />
      {!s ? <Spinner /> : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat icon={<Flag size={18} />} label="Open issues" value={n(['new', 'in_progress', 'with_department'])}
              hint={s.overdueIssues ? <span className="font-medium text-red-600">{s.overdueIssues} past follow-up date</span> : `${n(['new'])} new · ${n(['resolved', 'closed'])} solved`}
              tone={s.overdueIssues ? 'red' : 'brand'} onClick={() => nav(`${base}/issues${s.overdueIssues ? '?tab=overdue' : ''}`)} />
            <Stat icon={<UsersRound size={18} />} tone="sky" label="Janata Darbar today" value={s.visitorsToday} hint={s.darbarWaiting ? `${s.darbarWaiting} waiting now` : 'No one waiting'} onClick={() => nav(`${base}/darbar`)} />
            <Stat icon={<ArrowLeftRight size={18} />} tone="amber" label="Letters to reply" value={s.pendingReplies} hint="Inward papers marked pending reply" onClick={() => nav(`${base}/documents`)} />
            <Stat icon={<ListChecks size={18} />} tone="violet" label="Pending tasks" value={s.openTasks} onClick={() => nav(`${base}/tasks`)} />
            <Stat icon={<HardHat size={18} />} tone="green" label="Development works" value={works?.n ?? 0} hint={`${works?.done ?? 0} completed · ${inr(works?.sanc)} sanctioned`} onClick={() => nav(`${base}/works`)} />
            {s.ledger && ['cash', 'bank'].map((m) => (
              <Stat key={m} icon={<IndianRupee size={18} />} tone="amber" label={`${m === 'cash' ? 'Cash' : 'Bank'} balance (tracker)`} value={inr(s.ledger!.find((l) => l.mode === m)?.bal ?? 0)} onClick={() => nav(`${base}/ledger`)} />
            ))}
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <div className="card min-w-0 p-4 lg:col-span-2">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-semibold"><AlertTriangle size={17} className="text-amber-500" /> Needs attention</h3>
                <Link to={`${base}/issues`} className="flex items-center gap-1 text-sm text-brand-700 hover:underline">All issues <ArrowRight size={14} /></Link>
              </div>
              {s.openIssues.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">Nothing open. Add issues as people bring them to you.</p> : (
                <ul className="divide-y divide-slate-100">
                  {s.openIssues.map((i) => (
                    <li key={i.id}>
                      <Link to={`${base}/issues/${i.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-brand-700">
                        <span className="min-w-0 truncate"><span className="mr-1.5 font-mono text-xs text-slate-400">{i.ref_no}</span>{i.title}</span>
                        <span className="flex shrink-0 items-center gap-1.5"><Chip value={i.priority} /><Chip value={i.status} /></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="card min-w-0 p-4">
              <h3 className="mb-3 font-semibold">Open issues by type</h3>
              {s.openByCategory.length === 0 ? <p className="text-sm text-slate-500">No open issues.</p> : (
                <div className="space-y-2.5">
                  {s.openByCategory.map((c) => (
                    <Link key={c.category} to={`${base}/issues?category=${c.category}`} className="block text-sm hover:text-brand-700">
                      <div className="flex justify-between"><span>{label(c.category)}</span><span className="text-slate-500">{c.n}</span></div>
                      <div className="mt-1 h-1.5 rounded bg-slate-100"><div className="h-1.5 rounded bg-brand-500" style={{ width: `${(c.n / maxCat) * 100}%` }} /></div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <div className="card min-w-0 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-semibold"><AlarmClock size={17} className="text-brand-600" /> Due soon</h3>
              </div>
              {s.deadlines.length === 0 ? <p className="text-sm text-slate-500">Nothing due in the next 14 days.</p> : (
                <ul className="divide-y divide-slate-100">
                  {s.deadlines.map((d, i) => (
                    <li key={i}>
                      <Link to={`${base}/${['legal', 'hoardings', 'family'].includes(d.path) ? 'm/' + d.path : d.path}`} className="flex items-center justify-between gap-2 py-2 text-sm hover:text-brand-700">
                        <span className="min-w-0 truncate"><span className="text-xs text-slate-400">{d.kind}</span> {d.title}</span>
                        <span className={`shrink-0 text-xs font-medium ${d.due <= s.today ? 'text-red-600' : 'text-amber-700'}`}>{d.due === s.today ? 'Today' : fmtDate(d.due)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="card min-w-0 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-semibold"><CalendarDays size={17} className="text-brand-600" /> Coming up</h3>
                <Link to={`${base}/events`} className="text-sm text-brand-700 hover:underline">Calendar</Link>
              </div>
              {s.upcoming.length === 0 ? <p className="text-sm text-slate-500">No upcoming events. <Link className="text-brand-700 hover:underline" to={`${base}/events?new=1`}>Add one</Link></p> : (
                <ul className="divide-y divide-slate-100">
                  {s.upcoming.map((e) => (
                    <li key={e.id} className="py-2 text-sm">
                      <div className="truncate font-medium text-slate-800">{e.title}</div>
                      <div className="text-xs text-slate-500">{fmtDateTime(e.starts_at)} · {label(e.kind)}{e.place ? ` · ${e.place}` : ''}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="card min-w-0 p-4">
              <h3 className="mb-3 flex items-center gap-2 font-semibold"><Cake size={17} className="text-pink-500" /> Birthdays & anniversaries</h3>
              {s.celebrations.length === 0 ? (
                <p className="text-sm text-slate-500">None in the next 7 days. Add dates of birth to citizens and karyakartas to get reminders here.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {s.celebrations.map((c) => {
                    const isToday = c.d.slice(5, 10) === s.today.slice(5, 10);
                    const g = GREETINGS.find((x) => x.id === c.kind)!;
                    return (
                      <li key={c.kind + c.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                        <span className="min-w-0">
                          <span className="flex items-center gap-1.5 font-medium">{c.kind === 'birthday' ? <Cake size={14} className="text-pink-500" /> : <Heart size={14} className="text-rose-500" />}{c.name}</span>
                          <span className="text-xs text-slate-500">{isToday ? 'Today' : formatDate(s.today.slice(0, 4) + c.d.slice(4, 10), 'en', 'long').replace(/ \d{4}$/, '')} · {label(c.who)}{c.village_ward ? ` · ${c.village_ward}` : ''}</span>
                        </span>
                        {c.phone ? (
                          <a className="btn-soft btn-sm shrink-0" target="_blank" rel="noreferrer" href={waLink(c.phone, fillGreeting(g.text[L], c.name, leaderSign))}><MessageCircle size={14} /> Wish</a>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
          <div className="mt-6 flex justify-center">
            <Link to={`${base}/issues?new=1`} className="btn-ghost text-sm"><Plus size={15} /> Someone at the door? Add their issue in 20 seconds</Link>
          </div>
        </>
      )}
    </div>
  );
}
