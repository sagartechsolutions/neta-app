import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Chip, ErrorNote, PageHeader, Spinner, Stat } from '../components/ui';
import { api, fmtDate, fmtDateTime, inr, label } from '../lib/api';
import { useOffice, useSession } from '../lib/session';

type Summary = {
  deadlines: { kind: string; title: string; due: string; path: string }[];
  issues: { status: string; n: number }[];
  visitorsToday: number;
  works: { status: string; n: number; sanctioned: number; spent: number }[];
  openTasks: number;
  upcoming: { id: string; title: string; kind: string; starts_at: string; place: string }[];
  ledger: { mode: string; bal: number }[] | null;
  openIssues: { id: string; ref_no: string; title: string; status: string; priority: string; created_at: string }[];
};

export function Dashboard() {
  const { base, office } = useOffice();
  const { me } = useSession();
  const [s, setS] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { api.get<Summary>(`${base}/summary`).then(setS).catch((e) => setError(e.message)); }, [base]);

  const n = (st: string[]) => s?.issues.filter((i) => st.includes(i.status)).reduce((a, i) => a + i.n, 0) ?? 0;
  const works = s?.works.reduce((a, w) => ({ n: a.n + w.n, sanc: a.sanc + (w.sanctioned || 0) }), { n: 0, sanc: 0 });
  const hour = new Date().getHours();

  return (
    <div>
      <PageHeader title={`${hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'}, ${me?.user?.full_name?.split(' ')[0] ?? ''}`} subtitle={office.name} />
      {office.verification_status === 'pending' && office.role === 'leader' && (
        <div className="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Your office is not yet verified. You can use every feature now; verification adds a badge and is needed before party or public features later.
        </div>
      )}
      <ErrorNote error={error} />
      {!s ? <Spinner /> : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Open issues" value={n(['new', 'in_progress', 'with_department'])} hint={`${n(['new'])} new`} />
            <Stat label="Resolved issues" value={n(['resolved', 'closed'])} />
            <Stat label="Visitors today" value={s.visitorsToday} />
            <Stat label="Pending tasks" value={s.openTasks} />
            <Stat label="Development works" value={works?.n ?? 0} hint={`${inr(works?.sanc)} sanctioned`} />
            {s.ledger && ['cash', 'bank'].map((m) => (
              <Stat key={m} label={`${m === 'cash' ? 'Cash' : 'Bank'} balance (tracker)`} value={inr(s.ledger!.find((l) => l.mode === m)?.bal ?? 0)} />
            ))}
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="card min-w-0 overflow-hidden p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold">Issues needing attention</h3>
                <Link to={`${base}/issues`} className="text-sm text-brand-700 hover:underline">All issues →</Link>
              </div>
              {s.openIssues.length === 0 ? <p className="text-sm text-slate-500">Nothing open. Add issues as people bring them to you.</p> : (
                <ul className="divide-y divide-slate-100">
                  {s.openIssues.map((i) => (
                    <li key={i.id}>
                      <Link to={`${base}/issues/${i.id}`} className="flex items-center justify-between gap-2 py-2 text-sm hover:text-brand-700">
                        <span className="truncate"><span className="text-xs text-slate-400">{i.ref_no}</span> {i.title}</span>
                        <span className="flex shrink-0 gap-1"><Chip value={i.priority} /><Chip value={i.status} /></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="card min-w-0 overflow-hidden p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold">Coming up</h3>
                <Link to={`${base}/events`} className="text-sm text-brand-700 hover:underline">Calendar →</Link>
              </div>
              {s.upcoming.length === 0 ? <p className="text-sm text-slate-500">No upcoming events.</p> : (
                <ul className="divide-y divide-slate-100">
                  {s.upcoming.map((e) => (
                    <li key={e.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                      <span className="truncate">{e.title}{e.place ? <span className="text-slate-400"> · {e.place}</span> : null}</span>
                      <span className="shrink-0 text-xs text-slate-500">{fmtDateTime(e.starts_at)} · {label(e.kind)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {s.deadlines.length > 0 && (
            <div className="card mt-4 p-4">
              <h3 className="mb-2 font-semibold">Due in the next 14 days</h3>
              <ul className="divide-y divide-slate-100">
                {s.deadlines.map((d, i) => (
                  <li key={i}>
                    <Link to={`${base}/${['legal', 'hoardings', 'family'].includes(d.path) ? 'm/' + d.path : d.path}`} className="flex items-center justify-between gap-2 py-2 text-sm hover:text-brand-700">
                      <span className="truncate"><span className="text-xs text-slate-400">{d.kind}</span> {d.title}</span>
                      <span className="shrink-0 text-xs font-medium text-amber-700">{fmtDate(d.due)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[['issues', '+ New issue'], ['darbar', '+ Darbar visitor'], ['ai', '✦ Draft a letter'], ['tasks', '+ Task']].map(([to, l]) => (
              <Link key={to} to={`${base}/${to}`} className="card p-3 text-center text-sm font-medium text-brand-700 hover:bg-brand-50">{l}</Link>
            ))}
          </div>
          <p className="mt-6 text-xs text-slate-400">Updated {fmtDate(new Date().toISOString())}</p>
        </>
      )}
    </div>
  );
}
