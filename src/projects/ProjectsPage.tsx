import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, CalendarClock, ChevronRight, CircleCheckBig, HardHat, Hourglass, IndianRupee, Plus } from 'lucide-react';
import { RecordPage } from '../components/RecordPage';
import { Stat, Tabs } from '../components/ui';
import { api, fmtDate, inr } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useMembers } from '../lib/members';
import { useDepartments } from '../lib/departments';
import { daysBetween, todayIso } from '../lib/format';
import { CLOSED, KINDS, SIDE_STAGES, SUBJECT_STAGES, WORK_STAGES, fyList, isClosed, stageLabel } from './stages';
import { StageChip, fundName, uiLang, useFunds } from './common';
import { ProjectForm } from './ProjectForm';

type Tab = 'active' | 'due' | 'works' | 'subjects' | 'completed' | 'all';
type Stats = { stages: { k: string; kind: string; n: number; est: number; sanc: number; rel: number; spent: number }[]; due: number; stuck: number; today: string };

export function ProjectsPage() {
  const nav = useNavigate();
  const { base } = useOffice();
  const { lang, t } = useSession();
  const L = uiLang(lang);
  const [sp, setSp] = useSearchParams();
  const tab = (sp.get('tab') as Tab) || 'active';
  const stage = sp.get('stage') || '';
  const fund = sp.get('fund') || '';
  const depts = useDepartments();
  const funds = useFunds();
  const members = useMembers();
  const [stats, setStats] = useState<Stats | null>(null);
  const [adding, setAdding] = useState(false);
  useEffect(() => { api.get<Stats>(`${base}/projects/stats`).then(setStats).catch(() => {}); }, [base]);

  const query = useMemo(() => {
    const q: Record<string, string> = {};
    if (fund) q.fund_id = fund;
    if (stage) { q.status = stage; return q; }
    if (tab === 'active') q.open = '1';
    if (tab === 'due') q.due = '1';
    if (tab === 'works') { q.kind = 'work'; q.open = '1'; }
    if (tab === 'subjects') { q.kind = 'subject'; q.open = '1'; }
    if (tab === 'completed') q.closed = '1';
    return q;
  }, [tab, stage, fund]);

  const by = useMemo(() => {
    const m: Record<string, number> = {};
    for (const s of stats?.stages ?? []) m[s.k] = (m[s.k] ?? 0) + s.n;
    return m;
  }, [stats]);
  const sum = (f: (s: Stats['stages'][number]) => boolean, k: 'n' | 'sanc' | 'est') => (stats?.stages ?? []).filter(f).reduce((a, s) => a + Number(s[k] || 0), 0);
  const active = sum((s) => !CLOSED.includes(s.k), 'n');
  const done = sum((s) => ['completed', 'handed_over', 'done'].includes(s.k), 'n');
  const sanc = sum((s) => s.kind !== 'subject' && s.k !== 'cancelled', 'sanc');
  const subjects = sum((s) => s.kind === 'subject', 'n');
  const today = todayIso();
  const setParam = (k: string, v: string | null) => { if (v) sp.set(k, v); else sp.delete(k); setSp(sp, { replace: true }); };
  const fundMap = useMemo(() => Object.fromEntries(funds.map((f) => [f.id, fundName(f)])), [funds]);
  const memberMap = useMemo(() => Object.fromEntries(members.map((m) => [String(m.user_id), String(m.full_name)])), [members]);

  const strip = (list: readonly string[]) => (
    <div className="no-scrollbar flex items-center gap-1 overflow-x-auto pb-1">
      {list.map((s, i) => (
        <div key={s} className="flex shrink-0 items-center gap-1">
          {i > 0 && <ChevronRight size={14} className="text-slate-300" />}
          <button onClick={() => setParam('stage', stage === s ? null : s)}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${stage === s ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300'}`}>
            {stageLabel(s, L)}
            <span className={`rounded-full px-1.5 text-[11px] ${stage === s ? 'bg-white/25' : by[s] ? 'bg-brand-50 text-brand-800' : 'bg-slate-100 text-slate-400'}`}>{by[s] ?? 0}</span>
          </button>
        </div>
      ))}
    </div>
  );

  return (
    <div>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={<HardHat size={18} />} label="Active projects & subjects" value={active} hint={subjects ? `${subjects} follow-up subject${subjects > 1 ? 's' : ''}` : 'Works and subjects being followed'} onClick={() => { sp.delete('stage'); setParam('tab', 'active'); }} />
        <Stat icon={<CalendarClock size={18} />} tone={stats?.due ? 'red' : 'green'} label="Follow-up due today or earlier" value={stats?.due ?? 0} hint="Call or write to the department" onClick={() => { sp.delete('stage'); setParam('tab', 'due'); }} />
        <Stat icon={<Hourglass size={18} />} tone={stats?.stuck ? 'amber' : 'green'} label="No movement for 60+ days" value={stats?.stuck ?? 0} hint="Same stage for two months" />
        <Stat icon={<IndianRupee size={18} />} tone="violet" label="Sanctioned (all works)" value={inr(sanc)} hint={`${done} completed`} onClick={() => { sp.delete('stage'); setParam('tab', 'completed'); }} />
      </div>

      <div className="card mb-4 space-y-2 p-3">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
          <span>Development works, stage by stage</span>
          {stage && <button className="normal-case text-brand-700 hover:underline" onClick={() => setParam('stage', null)}>Show all stages</button>}
        </div>
        {strip(WORK_STAGES)}
        {(subjects > 0 || SUBJECT_STAGES.includes(stage as never)) && (<>
          <div className="pt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Follow-up subjects</div>
          {strip(SUBJECT_STAGES)}
        </>)}
        {(by.stalled || by.cancelled) ? <div className="flex gap-2 pt-1">{SIDE_STAGES.filter((s) => by[s]).map((s) => (
          <button key={s} onClick={() => setParam('stage', stage === s ? null : s)} className={`chip cursor-pointer ${stage === s ? 'bg-brand-600 text-white' : s === 'stalled' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'}`}>
            {s === 'stalled' && <AlertTriangle size={12} />} {stageLabel(s, L)}: {by[s]}
          </button>
        ))}</div> : null}
      </div>

      {fund && <div className="mb-2 text-sm text-slate-600">Works under <b>{fundMap[fund] ?? 'this fund'}</b> · <button className="text-brand-700 hover:underline" onClick={() => setParam('fund', null)}>show all funds</button></div>}
      {!stage && (
        <Tabs value={tab} onChange={(k) => setParam('tab', k)} items={[
          { k: 'active', l: 'Active' }, { k: 'due', l: 'Follow-up due', n: stats?.due || undefined }, { k: 'works', l: 'Works' }, { k: 'subjects', l: 'Subjects' },
          { k: 'completed', l: 'Completed' }, { k: 'all', l: 'All' },
        ]} />
      )}

      <RecordPage
        key={tab + stage + fund}
        resource="works" title={t('Projects')} singular="Project" icon={<HardHat size={22} />}
        subtitle="Every development work and every subject you pursue with a department: papers, letters, replies, reminders and money in one place."
        canWrite={['leader', 'pa', 'staff']}
        query={query}
        onAdd={() => setAdding(true)}
        onRowClick={(r) => nav(`${base}/projects/${r.id}`)}
        filters={[
          { key: 'department', label: 'Department', options: depts },
          ...(funds.length ? [{ key: 'fund_id', label: 'Fund', options: funds.map((f) => f.id), labels: fundMap }] : []),
          { key: 'financial_year', label: 'Year', options: fyList(today) },
          { key: 'priority', label: 'Priority', options: ['urgent', 'high', 'normal', 'low'] },
          ...(members.length > 1 ? [{ key: 'assigned_to', label: 'Handled by', options: members.map((m) => String(m.user_id)), labels: memberMap }] : []),
        ]}
        fields={[
          { key: 'title', label: 'Project' }, { key: 'ref_no', label: 'No.' }, { key: 'kind', label: 'Type' }, { key: 'status', label: 'Stage' },
          { key: 'department', label: 'Department' }, { key: 'village_ward', label: 'Village / ward' }, { key: 'location', label: 'Place' },
          { key: 'fund_source', label: 'Fund source' }, { key: 'financial_year', label: 'Year' },
          { key: 'estimated_cost', label: 'Estimated (₹)', type: 'number' }, { key: 'sanctioned_amount', label: 'Sanctioned (₹)', type: 'number' },
          { key: 'released_amount', label: 'Released (₹)', type: 'number' }, { key: 'spent_amount', label: 'Spent (₹)', type: 'number' },
          { key: 'progress', label: 'Progress %', type: 'number' }, { key: 'contractor', label: 'Contractor' },
          { key: 'sanction_no', label: 'Sanction no.' }, { key: 'sanction_date', label: 'Sanction date', type: 'date' },
          { key: 'work_order_no', label: 'Work order no.' }, { key: 'work_order_date', label: 'Work order date', type: 'date' },
          { key: 'officer_name', label: 'Officer' }, { key: 'officer_phone', label: 'Officer phone' },
          { key: 'next_followup', label: 'Next follow-up', type: 'date' }, { key: 'completed_date', label: 'Completed on', type: 'date' },
        ]}
        columns={[
          { key: 'title', label: 'Project', text: (r) => `${r.ref_no ?? ''} ${r.title}`, render: (r) => (
            <div>
              <div className="font-medium text-slate-900">{String(r.title)}</div>
              <div className="text-xs text-slate-500">
                <span className="font-mono">{String(r.ref_no ?? '')}</span>
                {r.kind === 'subject' ? <span className="ml-1 rounded bg-sky-50 px-1 text-sky-700">{KINDS[1].t[L]}</span> : null}
                {[r.village_ward || r.location, r.department].filter(Boolean).map((x) => ` · ${x}`).join('')}
              </div>
            </div>
          ) },
          { key: 'status', label: 'Stage', text: (r) => stageLabel(r.status, L), render: (r) => <StageChip stage={r.status} lang={L} /> },
          { key: 'sanctioned_amount', label: 'Amount', className: 'whitespace-nowrap text-right', text: (r) => (r.sanctioned_amount ? inr(r.sanctioned_amount) : r.estimated_cost ? `${inr(r.estimated_cost)} est.` : ''), render: (r) => (
            r.sanctioned_amount ? <span>{inr(r.sanctioned_amount)}</span> : r.estimated_cost ? <span className="text-slate-500">{inr(r.estimated_cost)} <span className="text-[11px]">est.</span></span> : null
          ) },
          { key: 'next_followup', label: 'Next follow-up', text: (r) => fmtDate(r.next_followup), render: (r) => {
            if (!r.next_followup || isClosed(r.status)) return null;
            const late = String(r.next_followup) <= today;
            return <span className={late ? 'font-medium text-red-600' : 'text-slate-700'}>{late && String(r.next_followup) < today ? 'Overdue · ' : String(r.next_followup) === today ? 'Today · ' : ''}{fmtDate(r.next_followup)}</span>;
          } },
          { key: 'stage_changed_at', label: 'In this stage', text: (r) => (r.stage_changed_at ? `${Math.max(0, daysBetween(String(r.stage_changed_at), today))} days` : ''), render: (r) => {
            if (isClosed(r.status)) return r.completed_date ? <span className="inline-flex items-center gap-1 text-xs text-emerald-700"><CircleCheckBig size={12} /> {fmtDate(r.completed_date)}</span> : null;
            const d = Math.max(0, daysBetween(String(r.stage_changed_at || r.created_at), today));
            return <span className={d > 60 ? 'font-medium text-amber-700' : 'text-slate-500'}>{d} d</span>;
          } },
        ]}
        emptyText="No projects here yet. Add a development work or a subject you are following up."
      />
      {adding && <ProjectForm row={null} onClose={() => setAdding(false)} onSaved={(id) => { setAdding(false); nav(`${base}/projects/${id}`); }} />}
      {!adding && <button className="btn-primary fixed bottom-20 right-4 z-20 h-12 w-12 rounded-full p-0 shadow-lg lg:hidden" onClick={() => setAdding(true)} aria-label="Add project"><Plus size={22} /></button>}
    </div>
  );
}
