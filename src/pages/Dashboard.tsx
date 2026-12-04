import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlarmClock, ArrowLeftRight, ArrowRight, Cake, CalendarDays, Flag, Heart, HardHat, IndianRupee, ListChecks, Mail, Megaphone, MessageCircle, Plus,
  ScanLine, Sparkles, UsersRound, AlertTriangle, Check,
} from 'lucide-react';
import { openAssistant } from '../components/Assistant';
import { stageLabel } from '../projects/stages';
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
  const works = s?.works.reduce((a, w) => ({ n: a.n + w.n, sanc: a.sanc + (w.sanctioned || 0), done: a.done + (['completed', 'handed_over', 'done'].includes(w.status) ? w.n : 0) }), { n: 0, sanc: 0, done: 0 });
  const hour = new Date().getHours();
  const greet = L === 'mr' ? 'नमस्कार' : L === 'hi' ? 'नमस्कार' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const leaderSign = lhFor(profile, office, L).name || office.leader_name;
  const maxCat = Math.max(1, ...(s?.openByCategory.map((c) => c.n) ?? [1]));

  const quick: { to?: string; ai?: string; l: string; i: typeof Flag; c: string }[] = [
    { to: 'issues?new=1', l: 'New issue', i: Flag, c: 'from-rose-400 to-red-500' },
    { to: 'darbar?new=1', l: 'Darbar visitor', i: UsersRound, c: 'from-sky-400 to-blue-600' },
    ...(can(['leader', 'pa', 'staff']) ? [{ to: 'letters/new', l: 'Write letter', i: Mail, c: 'from-violet-400 to-purple-600' }, { to: 'projects?new=1', l: 'Add project', i: HardHat, c: 'from-amber-400 to-orange-500' }] : []),
    { to: 'scan', l: 'Scan paper', i: ScanLine, c: 'from-emerald-400 to-teal-600' },
    { to: 'tasks?new=1', l: 'Add task', i: ListChecks, c: 'from-indigo-400 to-indigo-600' },
    { ai: 'whatsapp', l: 'WhatsApp message', i: MessageCircle, c: 'from-green-400 to-emerald-600' },
    { ai: '', l: 'Ask AI', i: Sparkles, c: 'from-fuchsia-500 via-pink-500 to-orange-400' },
  ];
  const tile = 'group flex shrink-0 flex-col items-center gap-1.5 rounded-2xl bg-white/95 px-2 py-2.5 text-center text-[12.5px] font-medium leading-tight text-slate-700 shadow-sm ring-1 ring-slate-900/5 transition hover:-translate-y-0.5 hover:shadow-md sm:w-auto';

  return (
    <div>
      <section className="hero-panel relative mb-5 overflow-hidden rounded-3xl px-5 pb-4 pt-5 text-white shadow-lg shadow-brand-900/10 sm:px-7 sm:pt-6">
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[13px] text-white/75">{formatDate(s?.today ?? new Date().toISOString().slice(0, 10), L, 'long_day')}</div>
            <h1 className="mt-0.5 text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{greet}, {me?.user?.full_name?.split(' ')[0] ?? ''} <span className="inline-block origin-bottom-right animate-[wave_1.6s_ease-in-out_1]">🙏</span></h1>
            <div className="mt-0.5 truncate text-sm text-white/80">{office.name}</div>
          </div>
          {s && (
            <div className="flex flex-wrap gap-2 text-xs">
              {[
                { n: n(['new', 'in_progress', 'with_department']), l: 'open issues', s: 'issues', to: 'issues' },
                { n: s.darbarWaiting, l: 'waiting in darbar', s: 'waiting', to: 'darbar' },
                { n: s.pendingReplies, l: 'letters to reply', s: 'to reply', to: 'documents' },
              ].map((x) => (
                <Link key={x.l} to={`${base}/${x.to}`} className="rounded-xl bg-white/12 px-2.5 py-1 ring-1 ring-white/20 backdrop-blur-sm transition hover:bg-white/20 sm:px-3 sm:py-1.5">
                  <b className="text-sm font-semibold sm:text-base">{x.n}</b> <span className="text-white/80 sm:hidden">{x.s}</span><span className="hidden text-white/80 sm:inline">{x.l}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="no-scrollbar relative z-10 -mx-5 mt-5 flex gap-2.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0 lg:grid-cols-8">
          {quick.map((q) => {
            const inner = <><span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm transition group-hover:scale-105 ${q.c}`}><q.i size={19} /></span><span className="w-[4.6rem] sm:w-auto">{q.l}</span></>;
            return q.ai !== undefined
              ? <button key={q.l} onClick={() => openAssistant(q.ai || undefined)} className={tile}>{inner}</button>
              : <Link key={q.l} to={`${base}/${q.to}`} className={tile}>{inner}</Link>;
          })}
        </div>
      </section>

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
            <Stat icon={<HardHat size={18} />} tone="green" label="Projects & works" value={(works?.n ?? 0) - (works?.done ?? 0)} hint={`active · ${works?.done ?? 0} completed · ${inr(works?.sanc)} sanctioned`} onClick={() => nav(`${base}/projects`)} />
            {s.ledger && ['cash', 'bank'].map((m) => (
              <Stat key={m} icon={<IndianRupee size={18} />} tone="amber" label={`${m === 'cash' ? 'Cash' : 'Bank'} balance (tracker)`} value={inr(s.ledger!.find((l) => l.mode === m)?.bal ?? 0)} onClick={() => nav(`${base}/ledger`)} />
            ))}
          </div>

          <FollowUps />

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

type Follow = {
  reminders: { id: string; title: string; due_date: string; link_resource: string | null; link_id: string | null; link_title: string | null }[];
  projects: { id: string; ref_no: string; title: string; status: string; next_followup: string; department: string | null }[];
  letters: { id: string; ref_no: string | null; subject: string; followup_date: string; department: string | null }[];
  rti: { id: string; ref_no: string; subject: string; next: { note: string; due: string } }[];
  today: string;
};

/** Everything whose follow-up date has come: reminders, projects, letters awaiting reply and RTI deadlines. */
function FollowUps() {
  const { base } = useOffice();
  const { lang } = useSession();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const [f, setF] = useState<Follow | null>(null);
  const load = () => api.get<Follow>(`${base}/followups`).then(setF).catch(() => {});
  useEffect(() => { load(); }, [base]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!f) return null;
  const route = (r: Follow['reminders'][number]) => (r.link_resource === 'works' ? `projects/${r.link_id}` : r.link_resource === 'rti' ? `rti?open=${r.link_id}` : r.link_resource === 'documents' ? `documents?open=${r.link_id}` : `tasks?open=${r.id}`);
  const items = [
    ...f.reminders.map((r) => ({ key: 't' + r.id, to: route(r), title: r.title, sub: r.link_title ?? 'Reminder', due: r.due_date, tone: 'bg-amber-100 text-amber-800', tag: 'Reminder', done: r.id })),
    ...f.projects.map((p) => ({ key: 'p' + p.id, to: `projects/${p.id}`, title: p.title, sub: [p.ref_no, stageLabel(p.status, L), p.department].filter(Boolean).join(' · '), due: p.next_followup, tone: 'bg-brand-100 text-brand-800', tag: 'Project', done: null })),
    ...f.letters.map((l) => ({ key: 'l' + l.id, to: `letters/${l.id}`, title: l.subject, sub: [l.ref_no ? `No. ${l.ref_no}` : null, l.department, 'check for their reply'].filter(Boolean).join(' · '), due: l.followup_date, tone: 'bg-violet-100 text-violet-800', tag: 'Letter', done: null })),
    ...f.rti.map((r) => ({ key: 'r' + r.id, to: `rti?open=${r.id}`, title: r.subject, sub: `${r.ref_no} · ${r.next.note}`, due: r.next.due, tone: 'bg-orange-100 text-orange-800', tag: 'RTI', done: null })),
  ].sort((a, b) => (a.due < b.due ? -1 : 1));
  if (!items.length) return null;
  return (
    <div className="card mt-5 min-w-0 border-amber-200 p-4">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-semibold"><AlarmClock size={17} className="text-amber-600" /> Follow up today <span className="chip bg-amber-100 text-amber-800">{items.length}</span></h3>
        <Link to={`${base}/pending`} className="flex items-center gap-1 text-sm text-brand-700 hover:underline">All pending <ArrowRight size={14} /></Link>
      </div>
      <ul className="divide-y divide-slate-100">
        {items.slice(0, 12).map((i) => (
          <li key={i.key} className="flex items-center gap-3 py-2 text-sm">
            <span className={`chip w-16 shrink-0 justify-center ${i.tone}`}>{i.tag}</span>
            <Link to={`${base}/${i.to}`} className="min-w-0 flex-1 hover:text-brand-700">
              <div className="truncate font-medium text-slate-900">{i.title}</div>
              <div className="truncate text-xs text-slate-500">{i.sub}</div>
            </Link>
            <span className={`shrink-0 text-xs ${i.due < f.today ? 'font-medium text-red-600' : 'text-slate-500'}`}>{i.due < f.today ? fmtDate(i.due) : i.due === f.today ? 'Today' : fmtDate(i.due)}</span>
            {i.done && <button className="btn-ghost btn-sm shrink-0 px-2" title="Mark done" onClick={async () => { await api.patch(`${base}/r/tasks/${i.done}`, { done: 1 }); load(); }}><Check size={14} /></button>}
          </li>
        ))}
      </ul>
    </div>
  );
}
