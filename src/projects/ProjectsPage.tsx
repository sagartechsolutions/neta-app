import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, CalendarClock, ChevronRight, CircleCheckBig, HardHat, Hourglass, IndianRupee, MessageCircleQuestion, X } from 'lucide-react';
import { RecordPage } from '../components/RecordPage';
import { Segmented, Stat, Tabs, toast } from '../components/ui';
import { api, inr, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useMembers } from '../lib/members';
import { useDepartments } from '../lib/departments';
import { daysBetween, todayIso } from '../lib/format';
import { CLOSED, KINDS, MARK_NO_REPLY, STUCK, SUBJECT_STAGES, WORK_STAGES, fyList, isClosed, noReplyDays, stageAs, stageGroup, stageLabel, stageSince, whoseText } from './stages';
import { NoReplyChip, StageChip, fundName, uiLang, useFunds } from './common';
import { moveStage, stageError } from './stageApi';
import { dateIn } from './dates';
import { ProjectForm } from './ProjectForm';
import { T } from '../../shared/library/types';
import { PRIORITY_W, wordsOf } from '../lib/words';
import { useRefresh } from '../lib/refresh';

type Tab = 'active' | 'due' | 'works' | 'subjects' | 'completed' | 'all';
type Stats = {
  stages: { k: string; kind: string; n: number; est: number; sanc: number; rel: number; spent: number }[]; due: number; stuck: number; today: string;
  // Round 5: both sides' totals, projects waiting for a reply and with an inquiry not answered (null: may not read inquiries).
  sides?: { ours: number; others: number }; noReply?: number; openInquiries?: number | null;
};
// Shown in the stage chips row instead of the stage of the same name: "No reply yet" there finds every project waiting
// for a reply (the stage, a subject raised 15+ days ago, or a sent letter past its reply-by date).
const CHIP_STAGES = [...STUCK.filter((s) => s !== 'no_reply'), 'cancelled'];

export function ProjectsPage() {
  const nav = useNavigate();
  const { base, mayRes } = useOffice();
  const { lang, t } = useSession();
  const L = uiLang(lang);
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  const dt = (v: unknown) => dateIn(v, L);
  const [sp, setSp] = useSearchParams();
  const tab = (sp.get('tab') as Tab) || 'active';
  const stage = sp.get('stage') || '';
  const fund = sp.get('fund') || '';
  // Round 5: our works or others' works (kept in the address), and filters the home screen opens with.
  const side = sp.get('side') === 'others' ? 'others' : 'ours';
  const stagesQ = (sp.get('stages') || '').split(',').filter((x) => /^[a-z_]+$/.test(x)).join(',');
  const kindQ = ['work', 'subject'].includes(sp.get('kind') || '') ? String(sp.get('kind')) : '';
  const noreply = sp.get('noreply') === '1';
  const inq = sp.get('inq') === '1';
  const special = !!(stagesQ || noreply || inq);
  const depts = useDepartments();
  const funds = useFunds();
  const members = useMembers();
  const [stats, setStats] = useState<Stats | null>(null);
  const [adding, setAdding] = useState(false); // ?new=1 (home screen, + sheet) opens it through RecordPage's onAdd
  // Subjects marked "No reply yet" from this list (the list itself is not loaded again).
  const [marked, setMarked] = useState<Record<string, string>>({});
  const [statsAt, setStatsAt] = useState(0);
  useEffect(() => { api.get<Stats>(`${base}/projects/stats?side=${side}`).then(setStats).catch(() => {}); }, [base, statsAt, side]);
  useRefresh(() => setStatsAt((x) => x + 1));
  const writable = mayRes('works', 'write');
  async function markNoReply(r: Row) {
    try {
      await moveStage(base, r.id, 'no_reply', stageLabel('no_reply', L));
      setMarked((m) => ({ ...m, [r.id]: 'no_reply' }));
      setStatsAt((n) => n + 1);
      toast(`${tr('Stage', 'टप्पा', 'चरण')}: ${stageLabel('no_reply', L)}`);
    } catch (e) { toast(stageError(e, L), 'error'); }
  }

  const query = useMemo(() => {
    const q: Record<string, string> = { side };
    if (fund) q.fund_id = fund;
    if (kindQ) q.kind = kindQ;
    // Chips and home-screen links: several stages, waiting for a reply, an inquiry not answered.
    if (special) { if (stagesQ) q.stages = stagesQ; if (noreply) q.noreply = '1'; if (inq) q.inq = '1'; return q; }
    // "Raised" also finds subjects saved as "With department" by an older app version.
    if (stage) { if (stageGroup(stage).length > 1) q.stages = stageGroup(stage).join(','); else q.status = stage; return q; }
    if (tab === 'active') q.open = '1';
    if (tab === 'due') q.due = '1';
    if (tab === 'works') { q.kind = 'work'; q.open = '1'; }
    if (tab === 'subjects') { q.kind = 'subject'; q.open = '1'; }
    if (tab === 'completed') q.closed = '1';
    return q;
  }, [tab, stage, fund, side, kindQ, special, stagesQ, noreply, inq]);

  const by = useMemo(() => {
    const m: Record<string, number> = {};
    for (const s of stats?.stages ?? []) m[stageAs(s.k)] = (m[stageAs(s.k)] ?? 0) + s.n;
    return m;
  }, [stats]);
  const sum = (f: (s: Stats['stages'][number]) => boolean, k: 'n' | 'sanc' | 'est') => (stats?.stages ?? []).filter(f).reduce((a, s) => a + Number(s[k] || 0), 0);
  const active = sum((s) => !CLOSED.includes(s.k), 'n');
  const done = sum((s) => ['completed', 'handed_over', 'done'].includes(s.k), 'n');
  const sanc = sum((s) => s.kind !== 'subject' && s.k !== 'cancelled', 'sanc');
  const subjects = sum((s) => s.kind === 'subject', 'n');
  const today = todayIso();
  const setParam = (k: string, v: string | null) => { if (v) sp.set(k, v); else sp.delete(k); setSp(sp, { replace: true }); };
  /** Clears the stage, chip and home-screen filters (the side stays), then sets `k`. */
  const only = (k: string | null, v: string | null) => {
    for (const x of ['stage', 'stages', 'noreply', 'inq', 'kind']) sp.delete(x);
    if (k) setParam(k, v); else setSp(sp, { replace: true });
  };
  const showSides = !!stats?.sides?.others || side === 'others';
  const others = side === 'others';
  const specialText = [
    stagesQ ? stagesQ.split(',').map((x) => stageLabel(x, L)).join(', ') : '',
    noreply ? stageLabel('no_reply', L) : '',
    inq ? tr('Inquiry awaiting answer', 'चौकशीचे उत्तर बाकी', 'पूछताछ का जवाब बाकी') : '',
  ].filter(Boolean).join(' · ');
  const fundMap = useMemo(() => Object.fromEntries(funds.map((f) => [f.id, fundName(f)])), [funds]);
  const memberMap = useMemo(() => Object.fromEntries(members.map((m) => [String(m.user_id), String(m.full_name)])), [members]);

  const strip = (list: readonly string[]) => (
    <div className="no-scrollbar flex items-center gap-1 overflow-x-auto pb-1">
      {list.map((s, i) => (
        <div key={s} className="flex shrink-0 items-center gap-1">
          {i > 0 && <ChevronRight size={14} className="text-slate-300" />}
          <button onClick={() => only('stage', stage === s ? null : s)}
            className={`flex min-h-10 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${stage === s ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300'}`}>
            {stageLabel(s, L)}
            <span className={`rounded-full px-1.5 text-[11px] ${stage === s ? 'bg-white/25' : by[s] ? 'bg-brand-50 text-brand-800' : 'bg-slate-100 text-slate-400'}`}>{by[s] ?? 0}</span>
          </button>
        </div>
      ))}
    </div>
  );

  return (
    <div>
      {showSides && (
        <div className="no-scrollbar mb-3 overflow-x-auto">
          <Segmented value={side} onChange={(k) => { sp.delete('tab'); only(null, null); setParam('side', k === 'others' ? 'others' : null); }} items={[
            { k: 'ours', l: `${tr('Our works', 'आपली कामे', 'हमारे कार्य')}${stats?.sides ? ` (${stats.sides.ours})` : ''}` },
            { k: 'others', l: `${tr("Others' works", 'इतरांची कामे', 'दूसरों के कार्य')}${stats?.sides ? ` (${stats.sides.others})` : ''}` },
          ]} />
        </div>
      )}
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={<HardHat size={18} />} label={tr('Active projects & subjects', 'चालू प्रकल्प व विषय', 'चालू परियोजनाएँ व विषय')} value={active} hint={subjects ? T(`${subjects} follow-up subject${subjects > 1 ? 's' : ''}`, `${subjects} पाठपुरावा विषय`, `${subjects} अनुवर्तन विषय`)[L] : tr('Works and subjects being followed', 'पाठपुरावा सुरू असलेली कामे व विषय', 'अनुवर्तन में कार्य व विषय')} onClick={() => { only(null, null); setParam('tab', 'active'); }} />
        <Stat icon={<CalendarClock size={18} />} tone={stats?.due ? 'red' : 'green'} label={tr('Follow-up due today or earlier', 'आज किंवा आधी पाठपुरावा बाकी', 'आज या पहले अनुवर्तन बाकी')} value={stats?.due ?? 0} hint={tr('Call or write to the department', 'विभागाला फोन करा किंवा लिहा', 'विभाग को फोन करें या लिखें')} onClick={() => { only(null, null); setParam('tab', 'due'); }} />
        <Stat icon={<Hourglass size={18} />} tone={stats?.stuck ? 'amber' : 'green'} label={tr('No movement for 60+ days', '60+ दिवस हालचाल नाही', '60+ दिन से कोई प्रगति नहीं')} value={stats?.stuck ?? 0} hint={tr('Same stage for two months', 'दोन महिने एकाच टप्प्यावर', 'दो महीने से एक ही चरण पर')} />
        <Stat icon={<IndianRupee size={18} />} tone="violet" label={others ? tr('Sanctioned as announced', 'जाहीर केल्याप्रमाणे मंजूर', 'घोषणा के अनुसार स्वीकृत') : showSides ? tr('Sanctioned (our works)', 'मंजूर (आपली कामे)', 'स्वीकृत (हमारे कार्य)') : tr('Sanctioned (all works)', 'मंजूर (सर्व कामे)', 'स्वीकृत (सभी कार्य)')} value={inr(sanc)} hint={T(`${done} completed`, `${done} पूर्ण`, `${done} पूर्ण`)[L]} onClick={() => { only(null, null); setParam('tab', 'completed'); }} />
      </div>

      <div className="card mb-4 space-y-2 p-3">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
          <span>{tr('Development works, stage by stage', 'विकास कामे, टप्प्याटप्प्याने', 'विकास कार्य, चरण दर चरण')}</span>
          {stage && <button className="min-h-10 normal-case text-brand-700 hover:underline" onClick={() => setParam('stage', null)}>{tr('Show all stages', 'सर्व टप्पे दाखवा', 'सभी चरण दिखाएँ')}</button>}
        </div>
        {strip(WORK_STAGES)}
        {(subjects > 0 || SUBJECT_STAGES.includes(stage as never)) && (<>
          <div className="pt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{tr('Follow-up subjects', 'पाठपुरावा विषय', 'अनुवर्तन विषय')}</div>
          {strip(SUBJECT_STAGES)}
        </>)}
        {/* Waiting for a reply, then the stuck ones (Need to escalate, Escalated, Stalled), Cancelled and inquiries not
            answered; only those with projects. */}
        {(stats?.noReply || noreply || CHIP_STAGES.some((s) => by[s] || stage === s) || stats?.openInquiries || inq) ? <div className="flex flex-wrap gap-2 pt-1">
          {(stats?.noReply || noreply) ? (
            <button onClick={() => only('noreply', noreply ? null : '1')} className={`chip min-h-10 cursor-pointer px-3 ${noreply ? 'bg-brand-600 text-white' : 'bg-orange-50 text-orange-800'}`}>
              <AlertTriangle size={12} /> {stageLabel('no_reply', L)}: {stats?.noReply ?? 0}
            </button>
          ) : null}
          {CHIP_STAGES.filter((s) => by[s] || stage === s).map((s) => (
            <button key={s} onClick={() => only('stage', stage === s ? null : s)} className={`chip min-h-10 cursor-pointer px-3 ${stage === s ? 'bg-brand-600 text-white' : STUCK.includes(s) ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'}`}>
              {STUCK.includes(s) && <AlertTriangle size={12} />} {stageLabel(s, L)}: {by[s] ?? 0}
            </button>
          ))}
          {(stats?.openInquiries || inq) ? (
            <button onClick={() => only('inq', inq ? null : '1')} className={`chip min-h-10 cursor-pointer px-3 ${inq ? 'bg-brand-600 text-white' : 'bg-sky-50 text-sky-800'}`}>
              <MessageCircleQuestion size={12} /> {tr('Inquiry awaiting answer', 'चौकशीचे उत्तर बाकी', 'पूछताछ का जवाब बाकी')}: {stats?.openInquiries ?? 0}
            </button>
          ) : null}
        </div> : null}
      </div>

      {fund && <div className="mb-2 text-sm text-slate-600">{tr('Works under', 'या निधीतील कामे:', 'इस निधि के कार्य:')} <b>{fundMap[fund] ?? tr('this fund', 'हा निधी', 'यह निधि')}</b> · <button className="min-h-10 text-brand-700 hover:underline" onClick={() => setParam('fund', null)}>{tr('show all funds', 'सर्व निधी दाखवा', 'सभी निधि दिखाएँ')}</button></div>}
      {special && (
        <div className="mb-2 flex flex-wrap items-center gap-2 text-sm text-slate-600">
          <span>{tr('Showing:', 'दाखवत आहे:', 'दिखा रहे हैं:')} <b>{specialText}</b></span>
          <button className="inline-flex min-h-10 items-center gap-1 text-brand-700 hover:underline" onClick={() => only(null, null)}><X size={14} /> {tr('Show all', 'सर्व दाखवा', 'सभी दिखाएँ')}</button>
        </div>
      )}
      {!stage && !special && (
        <Tabs value={tab} onChange={(k) => { sp.delete('kind'); setParam('tab', k); }} items={[
          { k: 'active', l: tr('Active', 'चालू', 'चालू') }, { k: 'due', l: tr('Follow-up due', 'पाठपुरावा बाकी', 'अनुवर्तन बाकी'), n: stats?.due || undefined },
          ...(others ? [] : [{ k: 'works' as Tab, l: tr('Works', 'कामे', 'कार्य') }, { k: 'subjects' as Tab, l: tr('Subjects', 'विषय', 'विषय') }]),
          { k: 'completed', l: tr('Completed', 'पूर्ण', 'पूर्ण') }, { k: 'all', l: tr('All', 'सर्व', 'सभी') },
        ]} />
      )}

      <RecordPage
        key={[tab, stage, fund, side, stagesQ, kindQ, noreply, inq].join('|')}
        resource="works" title={t('Projects')} singular={tr('Project', 'प्रकल्प', 'परियोजना')} icon={<HardHat size={22} />}
        subtitle={tr('Every development work and every subject you pursue with a department: papers, letters, replies, reminders and money in one place.', 'प्रत्येक विकास काम आणि विभागाकडे पाठपुरावा करत असलेला प्रत्येक विषय: कागदपत्रे, पत्रे, उत्तरे, आठवणी आणि रक्कम एकाच ठिकाणी.', 'हर विकास कार्य और विभाग से आगे बढ़ाया जा रहा हर विषय: कागज़ात, पत्र, जवाब, रिमाइंडर और राशि एक जगह.')}
        query={query}
        onAdd={() => setAdding(true)}
        onRowClick={(r) => nav(`${base}/projects/${r.id}`)}
        filters={[
          { key: 'department', label: tr('Department', 'विभाग', 'विभाग'), options: depts },
          ...(funds.length ? [{ key: 'fund_id', label: tr('Fund', 'निधी', 'निधि'), options: funds.map((f) => f.id), labels: fundMap }] : []),
          { key: 'financial_year', label: tr('Year', 'वर्ष', 'वर्ष'), options: fyList(today) },
          { key: 'priority', label: tr('Priority', 'प्राधान्य', 'प्राथमिकता'), options: ['urgent', 'high', 'normal', 'low'], labels: wordsOf(PRIORITY_W, L) },
          ...(members.length > 1 ? [{ key: 'assigned_to', label: tr('Handled by', 'जबाबदारी', 'ज़िम्मेदार'), options: members.map((m) => String(m.user_id)), labels: memberMap }] : []),
        ]}
        fields={[
          { key: 'title', label: tr('Project', 'प्रकल्प', 'परियोजना') }, { key: 'ref_no', label: tr('No.', 'क्र.', 'क्र.') }, { key: 'kind', label: tr('Type', 'प्रकार', 'प्रकार') }, { key: 'status', label: tr('Stage', 'टप्पा', 'चरण') },
          { key: 'department', label: tr('Department', 'विभाग', 'विभाग') }, { key: 'village_ward', label: tr('Village / ward', 'गाव / प्रभाग', 'गाँव / वार्ड') }, { key: 'location', label: tr('Place', 'ठिकाण', 'स्थान') },
          { key: 'fund_source', label: tr('Fund source', 'निधीचा स्रोत', 'निधि का स्रोत') }, { key: 'financial_year', label: tr('Year', 'वर्ष', 'वर्ष') },
          { key: 'estimated_cost', label: tr('Estimated (₹)', 'अंदाजित (₹)', 'अनुमानित (₹)'), type: 'number' }, { key: 'sanctioned_amount', label: tr('Sanctioned (₹)', 'मंजूर (₹)', 'स्वीकृत (₹)'), type: 'number' },
          { key: 'released_amount', label: tr('Released (₹)', 'वितरित (₹)', 'जारी (₹)'), type: 'number' }, { key: 'spent_amount', label: tr('Spent (₹)', 'खर्च (₹)', 'खर्च (₹)'), type: 'number' },
          { key: 'progress', label: tr('Progress %', 'प्रगती %', 'प्रगति %'), type: 'number' }, { key: 'contractor', label: tr('Contractor', 'ठेकेदार', 'ठेकेदार') },
          { key: 'sanction_no', label: tr('Sanction no.', 'मंजुरी क्रमांक', 'स्वीकृति क्रमांक') }, { key: 'sanction_date', label: tr('Sanction date', 'मंजुरी दिनांक', 'स्वीकृति दिनांक'), type: 'date' },
          { key: 'work_order_no', label: tr('Work order no.', 'कार्यारंभ आदेश क्रमांक', 'कार्यादेश क्रमांक') }, { key: 'work_order_date', label: tr('Work order date', 'कार्यारंभ आदेश दिनांक', 'कार्यादेश दिनांक'), type: 'date' },
          { key: 'officer_name', label: tr('Officer', 'अधिकारी', 'अधिकारी') }, { key: 'officer_phone', label: tr('Officer phone', 'अधिकाऱ्यांचा फोन', 'अधिकारी का फोन') },
          { key: 'next_followup', label: tr('Next follow-up', 'पुढील पाठपुरावा', 'अगला अनुवर्तन'), type: 'date' }, { key: 'completed_date', label: tr('Completed on', 'पूर्ण झाले', 'पूरा हुआ'), type: 'date' },
        ]}
        columns={[
          { key: 'title', label: tr('Project', 'प्रकल्प', 'परियोजना'), text: (r) => `${r.ref_no ?? ''} ${r.title}`, render: (r) => {
            const nr = marked[r.id] ? null : noReplyDays(r, today);
            // Round 5: a letter of the project waiting past its reply-by date (server: noreply_since) also shows the hint;
            // "Mark as No reply yet" stays for subjects at a step stage.
            const late = !nr && !marked[r.id] && r.noreply_since && !isClosed(r.status) && !STUCK.includes(String(r.status)) ? Math.max(0, daysBetween(String(r.noreply_since).slice(0, 10), today)) : null;
            const markable = r.kind === 'subject' && (nr !== null || (late !== null && ['raised', 'under_process'].includes(stageAs(r.status))));
            const openInq = Number(r.open_inquiries ?? 0);
            return (
              <div>
                <div className="font-medium text-slate-900">{String(r.title)}</div>
                <div className="text-xs text-slate-500">
                  <span className="font-mono">{String(r.ref_no ?? '')}</span>
                  {r.kind === 'subject' ? <span className="ml-1 rounded bg-sky-50 px-1 text-sky-700">{KINDS[1].t[L]}</span> : null}
                  {r.whose === 'others' ? <span className="ml-1 rounded bg-slate-100 px-1 text-slate-600 wrap-anywhere">{whoseText(r, L)}</span> : null}
                  {[r.village_ward || r.location, r.department].filter(Boolean).map((x) => ` · ${x}`).join('')}
                </div>
                {/* A subject raised 15+ days ago with no reply, or a letter waiting past its reply-by date: a hint, and one tap to record it. */}
                {(nr !== null || late !== null || openInq > 0) && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <NoReplyChip days={nr ?? late} lang={L} />
                    {openInq > 0 && <span className="chip bg-sky-50 text-sky-800"><MessageCircleQuestion size={12} /> {tr('Inquiry awaiting answer', 'चौकशीचे उत्तर बाकी', 'पूछताछ का जवाब बाकी')}{openInq > 1 ? `: ${openInq}` : ''}</span>}
                    {writable && markable && <button type="button" className="btn-outline btn-sm" onClick={(e) => { e.stopPropagation(); markNoReply(r); }}>{MARK_NO_REPLY[L]}</button>}
                  </div>
                )}
              </div>
            );
          } },
          { key: 'status', label: tr('Stage', 'टप्पा', 'चरण'), text: (r) => stageLabel(marked[r.id] ?? r.status, L, r.kind), render: (r) => <StageChip stage={marked[r.id] ?? r.status} lang={L} kind={r.kind} /> },
          { key: 'sanctioned_amount', label: tr('Amount', 'रक्कम', 'राशि'), className: 'whitespace-nowrap text-right', text: (r) => (r.sanctioned_amount ? inr(r.sanctioned_amount) : r.estimated_cost ? `${inr(r.estimated_cost)} ${tr('est.', 'अंदाजित', 'अनुमानित')}` : ''), render: (r) => (
            r.sanctioned_amount ? <span>{inr(r.sanctioned_amount)}</span> : r.estimated_cost ? <span className="text-slate-500">{inr(r.estimated_cost)} <span className="text-[11px]">{tr('est.', 'अंदाजित', 'अनुमानित')}</span></span> : null
          ) },
          { key: 'next_followup', label: tr('Next follow-up', 'पुढील पाठपुरावा', 'अगला अनुवर्तन'), text: (r) => dt(r.next_followup), render: (r) => {
            if (!r.next_followup || isClosed(r.status)) return null;
            const late = String(r.next_followup) <= today;
            return <span className={late ? 'font-medium text-red-600' : 'text-slate-700'}>{late && String(r.next_followup) < today ? `${tr('Overdue', 'मुदत उलटली', 'समय निकला')} · ` : String(r.next_followup) === today ? `${tr('Today', 'आज', 'आज')} · ` : ''}{dt(r.next_followup)}</span>;
          } },
          { key: 'stage_changed_at', label: tr('In this stage', 'या टप्प्यात', 'इस चरण में'), text: (r) => (r.stage_changed_at ? `${Math.max(0, daysBetween(marked[r.id] ? today : stageSince(r), today))} ${tr('days', 'दिवस', 'दिन')}` : ''), render: (r) => {
            if (isClosed(r.status)) return r.completed_date ? <span className="inline-flex items-center gap-1 text-xs text-emerald-700"><CircleCheckBig size={12} /> {dt(r.completed_date)}</span> : null;
            const d = Math.max(0, daysBetween(marked[r.id] ? today : stageSince(r), today));
            return <span className={d > 60 ? 'font-medium text-amber-700' : 'text-slate-500'}>{d} {tr('d', 'दि.', 'दि.')}</span>;
          } },
        ]}
        emptyText={tr('No projects here yet. Add a development work or a subject you are following up.', 'इथे अजून प्रकल्प नाहीत. विकास काम किंवा पाठपुरावा करत असलेला विषय जोडा.', 'यहाँ अभी कोई परियोजना नहीं. विकास कार्य या अनुवर्तन का विषय जोड़ें.')}
      />
      {adding && <ProjectForm row={null} initial={others ? { whose: 'others' } : undefined} onClose={() => setAdding(false)} onSaved={(id) => { setAdding(false); nav(`${base}/projects/${id}`); }} />}
    </div>
  );
}
