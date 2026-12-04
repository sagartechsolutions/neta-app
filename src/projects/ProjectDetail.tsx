import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle, ArrowLeft, ArrowRight, Check, CheckCircle2, ExternalLink, FileText, Images, IndianRupee, Landmark, Link2, Mail, MessageCircle, Pencil,
  Phone, Plus, Printer, ScanLine, ScrollText, Send, Unlink, UserSearch,
} from 'lucide-react';
import { RecordForm } from '../components/RecordPage';
import { Attachments } from '../components/Attachments';
import { Reminders } from '../components/Reminders';
import { PickModal } from '../components/Pickers';
import { Chip, ErrorNote, KV, Menu, MenuItem, Modal, Segmented, Spinner, Tabs, printContent, toast } from '../components/ui';
import { api, fileUrl, fmtDate, inr, label, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { useMembers } from '../lib/members';
import { useDepartments } from '../lib/departments';
import { daysBetween, todayIso, waLink, type Lang } from '../lib/format';
import { lhFor } from '../lib/profile';
import { Letterhead } from '../letters/Sheet';
import { TEMPLATES, CATEGORIES } from '../letters/templates';
import { docFields } from '../pages/Records';
import { addDays, rtiNext } from '../../shared/rti';
import { CLOSED, KINDS, SIDE_STAGES, STAGE_LETTERS, UPDATE_KIND, isClosed, projectShareText, stageLabel, stagesFor } from './stages';
import { StageChip, fundName, mailto, prefillLetter, uiLang, useFunds } from './common';
import { ProjectForm } from './ProjectForm';

type Full = { project: Row; updates: Row[]; documents: Row[]; letters: Row[]; tasks: Row[]; rti: Row[]; grs: Row[]; fund: Row | null };
type DTab = 'timeline' | 'papers' | 'letters' | 'rti' | 'grs' | 'photos';

const tplTitle = (id: string, L: Lang) => TEMPLATES.find((t) => t.id === id)?.title[L] ?? label(id);

export function ProjectDetail() {
  const { projectId } = useParams();
  const { base, can } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const { profile, img, office } = useBrand();
  const nav = useNavigate();
  const members = useMembers();
  const depts = useDepartments();
  const [data, setData] = useState<Full | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<DTab>('timeline');
  const [editing, setEditing] = useState(false);
  const [stageTo, setStageTo] = useState<string | null>(null);
  const [money, setMoney] = useState(false);
  const [addPaper, setAddPaper] = useState<null | 'inward' | 'outward'>(null);
  const [linking, setLinking] = useState<null | 'documents' | 'letters' | 'rti' | 'grs'>(null);
  const writable = can(['leader', 'pa', 'staff']);
  const office_ = can(['leader', 'pa', 'staff']);

  const load = useCallback(async () => {
    try { setData(await api.get<Full>(`${base}/projects/${projectId}/full`)); } catch (e) { setError((e as Error).message); }
  }, [base, projectId]);
  useEffect(() => { load(); }, [load]);
  const stepRef = useRef<HTMLOListElement>(null);
  const curStage = data ? String(data.project.status) : '';
  useEffect(() => {
    // On a phone the stepper scrolls sideways: bring the current stage into view.
    const ol = stepRef.current; const li = ol?.querySelector<HTMLElement>('[data-cur]');
    if (ol && li) ol.scrollLeft += li.getBoundingClientRect().left - ol.getBoundingClientRect().left - ol.clientWidth / 2 + li.clientWidth / 2;
  }, [curStage]);

  const timeline = useMemo(() => {
    if (!data) return [];
    const t: { date: string; kind: string; title: string; sub?: string; tone: string; to?: string; stage?: string }[] = [];
    for (const u of data.updates) t.push({ date: String(u.update_date || u.created_at).slice(0, 10), kind: String(u.kind || 'update'), title: String(u.note), tone: u.kind === 'stage' ? 'bg-brand-600' : u.kind === 'reply_received' ? 'bg-emerald-500' : 'bg-slate-300', stage: u.stage as string });
    for (const d of data.documents) t.push({ date: String(d.doc_date || d.created_at).slice(0, 10), kind: d.direction === 'inward' ? 'paper_in' : 'paper_out', title: String(d.subject), sub: [d.from_to, d.ref_no ? `No. ${d.ref_no}` : null].filter(Boolean).join(' · '), tone: d.direction === 'inward' ? 'bg-sky-500' : 'bg-violet-500', to: `documents?open=${d.id}` });
    for (const l of data.letters) t.push({ date: String(l.letter_date || l.created_at).slice(0, 10), kind: 'letter', title: String(l.subject), sub: [l.addressed_to, l.ref_no ? `No. ${l.ref_no}` : null, label(l.status)].filter(Boolean).join(' · '), tone: 'bg-violet-500', to: `letters/${l.id}` });
    for (const r of data.rti) t.push({ date: String(r.application_date || '').slice(0, 10), kind: 'rti', title: String(r.subject), sub: `${r.ref_no} · ${label(r.status)}`, tone: 'bg-amber-500', to: `rti?open=${r.id}` });
    t.push({ date: String(data.project.created_at).slice(0, 10), kind: 'created', title: 'Project added', tone: 'bg-slate-400' });
    return t.filter((x) => x.date).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }, [data]);

  if (!data) return error ? <ErrorNote error={error} /> : <Spinner />;
  const p = data.project;
  const kind = p.kind === 'subject' ? 'subject' : 'work';
  const work = kind === 'work';
  const stages = stagesFor(kind);
  const status = String(p.status || stages[0]);
  const idx = stages.indexOf(status);
  const closed = isClosed(status);
  const next = idx >= 0 && idx < stages.length - 1 ? stages[idx + 1] : null;
  const today = todayIso();
  const late = !!(!closed && p.next_followup && String(p.next_followup) <= today);
  const inStage = Math.max(0, daysBetween(String(p.stage_changed_at || p.created_at), today));
  const stageDates: Record<string, string> = {};
  for (const u of [...data.updates].reverse()) if (u.kind === 'stage' && u.stage) stageDates[String(u.stage)] = String(u.update_date || u.created_at).slice(0, 10);
  const fundTxt = data.fund ? fundName(data.fund) : String(p.fund_source ?? '');
  const amountTxt = p.sanctioned_amount ? Number(p.sanctioned_amount).toLocaleString('en-IN') : undefined;
  const share = (l: Lang) => projectShareText(l, { title: String(p.title), location: String(p.village_ward || p.location || ''), stage: status, leader: lhFor(profile, office, l).name || office.leader_name, amount: amountTxt });
  const letterLang = (profile.default_lang as Lang) || 'mr';
  const writeLetter = (tpl: string) => nav(`${base}/letters/new?tpl=${tpl}&project=${p.id}&lang=${letterLang}`);
  const suggested = STAGE_LETTERS[status] ?? [];
  const projectLetters = TEMPLATES.filter((t) => t.cat === 'project' && !suggested.includes(t.id));
  const openPapers = data.documents.filter((d) => d.direction === 'inward' && ['open', 'pending_reply'].includes(String(d.status)));
  const waitingLetters = data.letters.filter((l) => l.status === 'sent' && l.followup_date);
  const balance = Number(p.sanctioned_amount || 0) - Number(p.spent_amount || 0);
  const emailBody = [
    `Respected Sir / Madam,`, '',
    `Subject: ${p.title}${p.village_ward ? `, ${p.village_ward}` : ''}`,
    `Our ref.: ${p.ref_no}${p.sanction_no ? ` · Sanction no. ${p.sanction_no}` : ''}`, '',
    `This is regarding the above ${work ? 'work' : 'subject'}, presently at the stage "${stageLabel(status, 'en')}". Kindly let us know the present position and the expected date of the next step.`, '',
    `Regards,`, `Office of ${lhFor(profile, office, 'en').name || office.leader_name}`, profile.phone || office.phone || '',
  ].join('\n');

  async function setFollowup(date: string | null) {
    try { await api.patch(`${base}/r/works/${p.id}`, { next_followup: date }); toast(date ? `Next follow-up ${fmtDate(date)}` : 'Follow-up date removed'); load(); } catch (e) { toast((e as Error).message, 'error'); }
  }
  async function assign(userId: string) {
    try { await api.patch(`${base}/r/works/${p.id}`, { assigned_to: userId || null }); load(); } catch (e) { toast((e as Error).message, 'error'); }
  }
  async function unlinkPaper(id: string, resource: 'documents' | 'letters' | 'rti') {
    if (!confirm('Remove the link to this project? The record itself stays.')) return;
    await api.patch(`${base}/r/${resource}/${id}`, { project_id: null }).catch((e) => toast((e as Error).message, 'error'));
    load();
  }
  async function unlinkGr(linkId: string) {
    await api.del(`${base}/gr-links/${linkId}`).catch((e) => toast((e as Error).message, 'error'));
    load();
  }

  function printSummary() {
    const cell = { padding: '3px 6px', borderBottom: '1px solid #ddd', verticalAlign: 'top' as const };
    const rows: [string, unknown][] = [
      ['Project no.', p.ref_no], ['Type', KINDS.find((k) => k.k === kind)!.t.en], ['Stage', `${stageLabel(status, 'en')} (since ${fmtDate(p.stage_changed_at || p.created_at)})`],
      ['Department', p.department], ['Village / ward', p.village_ward], ['Place', p.location], ['Fund / scheme', fundTxt], ['Financial year', p.financial_year],
      ['Estimated cost', p.estimated_cost ? inr(p.estimated_cost) : ''], ['Sanctioned', p.sanctioned_amount ? inr(p.sanctioned_amount) : ''], ['Released', p.released_amount ? inr(p.released_amount) : ''],
      ['Spent', p.spent_amount ? inr(p.spent_amount) : ''], ['Progress', p.progress ? `${p.progress}%` : ''], ['Sanction no. / date', [p.sanction_no, fmtDate(p.sanction_date)].filter(Boolean).join(' / ')],
      ['Work order no. / date', [p.work_order_no, fmtDate(p.work_order_date)].filter(Boolean).join(' / ')], ['Contractor', p.contractor], ['Officer', [p.officer_name, p.officer_phone].filter(Boolean).join(' · ')],
      ['Next follow-up', fmtDate(p.next_followup)],
    ];
    printContent(
      <div className="sheet" style={{ fontFamily: 'var(--font-sans)', fontSize: '10pt', lineHeight: 1.45 }}>
        <Letterhead profile={profile} office={office} lang="en" img={img} compact />
        <div style={{ fontSize: '13pt', fontWeight: 700, margin: '6px 0 2px' }}>{String(p.title)}</div>
        {p.description ? <p style={{ margin: '0 0 8px', whiteSpace: 'pre-wrap' }}>{String(p.description)}</p> : null}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 10 }}><tbody>
          {rows.filter(([, v]) => v).map(([k, v]) => <tr key={k}><td style={{ ...cell, width: '30%', color: '#555' }}>{k}</td><td style={cell}>{String(v)}</td></tr>)}
        </tbody></table>
        <div style={{ fontWeight: 700, margin: '8px 0 4px' }}>History</div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}><tbody>
          {timeline.map((x, i) => <tr key={i}><td style={{ ...cell, width: '16%', whiteSpace: 'nowrap' }}>{fmtDate(x.date)}</td><td style={{ ...cell, width: '18%' }}>{kindName(x.kind, 'en')}</td><td style={cell}>{x.title}{x.sub ? <div style={{ color: '#666', fontSize: '9pt' }}>{x.sub}</div> : null}</td></tr>)}
        </tbody></table>
        <div style={{ marginTop: 10, fontSize: '9pt', color: '#666' }}>Printed on {fmtDate(today)}</div>
      </div>,
    );
  }

  const linkRender = (r: Row) => (
    <>
      <div className="font-medium text-slate-900">{String(r.subject ?? r.title ?? '')}</div>
      <div className="text-xs text-slate-500">{[r.ref_no, r.gr_no, fmtDate(r.doc_date || r.letter_date || r.application_date || r.gr_date), r.from_to || r.addressed_to || r.department, r.project_id ? 'linked to a project' : null].filter(Boolean).join(' · ')}</div>
    </>
  );

  return (
    <div>
      <button className="btn-ghost -ml-2 mb-2" onClick={() => nav(`${base}/projects`)}><ArrowLeft size={16} /> All projects</button>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-mono text-slate-500">{String(p.ref_no ?? '')}</span>
            <StageChip stage={status} lang={L} />
            {kind === 'subject' && <span className="chip bg-sky-50 text-sky-700">{KINDS[1].t[L]}</span>}
            {['high', 'urgent'].includes(String(p.priority)) && <Chip value={p.priority} />}
            {late && <span className="chip bg-red-100 text-red-700">Follow-up due</span>}
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{String(p.title)}</h1>
          <div className="mt-1 text-sm text-slate-500">{[p.village_ward || p.location, p.department, fundTxt, p.financial_year].filter(Boolean).join(' · ') || 'Add department and place with Edit'}</div>
        </div>
        <div className="flex flex-wrap gap-2">
          {writable && <button className="btn-primary" onClick={() => setStageTo(next ?? status)}><ArrowRight size={16} /> Change stage</button>}
          {office_ && (
            <Menu button={(o) => <button className="btn-outline" onClick={o}><Mail size={16} /> Write letter</button>}>
              {(close) => (<div className="max-h-[60vh] overflow-y-auto">
                {suggested.length > 0 && <div className="px-3 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wide text-brand-700">For this stage</div>}
                {suggested.map((id) => <MenuItem key={id} icon={<FileText size={15} className="text-brand-600" />} onClick={() => { close(); writeLetter(id); }}>{tplTitle(id, L)}</MenuItem>)}
                <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{CATEGORIES.find((c) => c.k === 'project')?.t[L] ?? 'Projects'}</div>
                {projectLetters.map((t) => <MenuItem key={t.id} onClick={() => { close(); writeLetter(t.id); }}>{t.title[L]}</MenuItem>)}
                <div className="my-1 border-t border-slate-100" />
                {['reminder', 'meeting_request', 'general'].filter((id) => !suggested.includes(id)).map((id) => <MenuItem key={id} onClick={() => { close(); writeLetter(id); }}>{tplTitle(id, L)}</MenuItem>)}
              </div>)}
            </Menu>
          )}
          <Menu button={(o) => <button className="btn-outline" onClick={o}><MessageCircle size={16} /> Share</button>}>
            {(close) => (<>
              {p.officer_email ? <MenuItem icon={<Mail size={15} />} href={mailto(p.officer_email, `${p.title} (${p.ref_no})`, emailBody)} onClick={close}>Email the officer</MenuItem> : null}
              {p.officer_phone ? <MenuItem icon={<Phone size={15} />} href={`tel:${p.officer_phone}`} onClick={close}>Call the officer</MenuItem> : null}
              {(['mr', 'hi', 'en'] as Lang[]).map((l) => <MenuItem key={l} icon={<Send size={15} />} href={waLink('', share(l))} onClick={close}>WhatsApp update in {l === 'mr' ? 'मराठी' : l === 'hi' ? 'हिंदी' : 'English'}</MenuItem>)}
              <MenuItem icon={<Mail size={15} />} href={mailto('', `${p.title} (${p.ref_no})`, emailBody)} onClick={close}>Email (choose recipient)</MenuItem>
            </>)}
          </Menu>
          <button className="btn-outline" onClick={printSummary}><Printer size={16} /> Print</button>
          {writable && <button className="btn-outline" onClick={() => setEditing(true)}><Pencil size={16} /> Edit</button>}
        </div>
      </div>
      <ErrorNote error={error} />

      {/* Stage by stage */}
      <div className="card mb-4 p-4">
        {SIDE_STAGES.includes(status as never) && (
          <div className={`mb-3 flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${status === 'stalled' ? 'bg-red-50 text-red-800' : 'bg-slate-100 text-slate-700'}`}>
            <AlertTriangle size={16} /> {stageLabel(status, L)} since {fmtDate(p.stage_changed_at)}. {status === 'stalled' ? 'Write a delay letter or ask for a meeting to restart it.' : ''}
          </div>
        )}
        <ol ref={stepRef} className="no-scrollbar flex items-start gap-0 overflow-x-auto pb-1">
          {stages.map((s, i) => {
            const done = idx > i || (closed && status !== 'cancelled' && idx === -1);
            const cur = idx === i;
            return (
              <li key={s} data-cur={cur ? 1 : undefined} className="flex min-w-[92px] flex-1 flex-col items-center text-center">
                <div className="flex w-full items-center">
                  <div className={`h-0.5 flex-1 ${i === 0 ? 'invisible' : done || cur ? 'bg-brand-500' : 'bg-slate-200'}`} />
                  <button disabled={!writable} onClick={() => setStageTo(s)} title={`Move to: ${stageLabel(s, L)}`}
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition ${cur ? 'bg-brand-600 text-white ring-4 ring-brand-100' : done ? 'bg-brand-500 text-white' : 'border-2 border-slate-200 bg-white text-slate-400 hover:border-brand-300'}`}>
                    {done ? <Check size={14} /> : i + 1}
                  </button>
                  <div className={`h-0.5 flex-1 ${i === stages.length - 1 ? 'invisible' : done ? 'bg-brand-500' : 'bg-slate-200'}`} />
                </div>
                <div className={`mt-1.5 px-1 text-[11.5px] leading-tight ${cur ? 'font-semibold text-brand-800' : done ? 'text-slate-700' : 'text-slate-400'}`}>{stageLabel(s, L)}</div>
                {stageDates[s] && <div className="text-[10.5px] text-slate-400">{fmtDate(stageDates[s])}</div>}
              </li>
            );
          })}
        </ol>
        {!closed && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-sm">
            <span className="text-slate-500">In this stage for <b className={inStage > 60 ? 'text-amber-700' : 'text-slate-800'}>{inStage} days</b>.</span>
            {next && <span className="text-slate-500">Next: <b className="text-slate-800">{stageLabel(next, L)}</b>.</span>}
            {office_ && suggested.slice(0, 3).map((id) => (
              <button key={id} className="btn-soft btn-sm" onClick={() => writeLetter(id)}><FileText size={14} /> {tplTitle(id, L)}</button>
            ))}
            {writable && next && <button className="btn-outline btn-sm ml-auto" onClick={() => setStageTo(next)}>Done, move to {stageLabel(next, L)} <ArrowRight size={14} /></button>}
          </div>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 space-y-4">
          {(openPapers.length > 0 || waitingLetters.length > 0) && (
            <div className="card border-amber-200 bg-amber-50/50 p-4">
              <h3 className="mb-2 text-sm font-semibold text-amber-900">Waiting for action</h3>
              <ul className="space-y-1.5 text-sm">
                {openPapers.map((d) => (
                  <li key={d.id} className="flex items-start gap-2">
                    <span className="chip shrink-0 bg-sky-100 text-sky-800">Reply</span>
                    <button className="min-w-0 text-left hover:text-brand-700" onClick={() => nav(`${base}/letters/new?tpl=reply_ack&doc=${d.id}&project=${p.id}&lang=${letterLang}`)}>
                      {String(d.subject)} <span className="text-xs text-slate-500">· from {String(d.from_to ?? '')} · {fmtDate(d.doc_date)}</span>
                    </button>
                  </li>
                ))}
                {waitingLetters.map((l) => (
                  <li key={l.id} className="flex items-start gap-2">
                    <span className={`chip shrink-0 ${String(l.followup_date) <= today ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>Their reply</span>
                    <button className="min-w-0 text-left hover:text-brand-700" onClick={() => nav(`${base}/letters/${l.id}`)}>
                      {String(l.subject)} <span className="text-xs text-slate-500">· sent {fmtDate(l.letter_date)} · follow up {fmtDate(l.followup_date)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {work && (
            <div className="card p-4">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-semibold"><IndianRupee size={15} className="text-emerald-600" /> Money</h3>
                {writable && <button className="btn-ghost btn-sm" onClick={() => setMoney(true)}><Pencil size={13} /> Update</button>}
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {[['Estimated', p.estimated_cost], ['Sanctioned', p.sanctioned_amount], ['Released', p.released_amount], ['Spent', p.spent_amount]].map(([k, v]) => (
                  <div key={String(k)} className="rounded-lg bg-slate-50 px-2.5 py-1.5">
                    <div className="text-[11px] text-slate-500">{String(k)}</div>
                    <div className="font-semibold text-slate-900">{v ? inr(v) : '—'}</div>
                  </div>
                ))}
              </div>
              {Number(p.sanctioned_amount) > 0 && (
                <div className="mt-2 text-xs text-slate-500">Balance from sanction: <b className={balance < 0 ? 'text-red-600' : 'text-slate-800'}>{inr(balance)}</b>
                  {Number(p.released_amount) > 0 ? ` · ${Math.round((Number(p.released_amount) / Number(p.sanctioned_amount)) * 100)}% released` : ''}</div>
              )}
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-xs text-slate-500"><span>Work done on site</span><span>{Number(p.progress || 0)}%</span></div>
                <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-emerald-500" style={{ width: `${Math.min(100, Number(p.progress || 0))}%` }} /></div>
              </div>
            </div>
          )}

          <div className="card p-4">
            <div className="divide-y divide-slate-100">
              <KV k="Department" v={p.department ? <button className="text-brand-700 hover:underline" onClick={() => nav(`${base}/departments/view?name=${encodeURIComponent(String(p.department))}`)}>{String(p.department)}</button> : null} />
              <KV k="Village / ward" v={p.village_ward as string} />
              <KV k="Place" v={p.location as string} />
              <KV k="Fund / scheme" v={fundTxt} />
              <KV k="Financial year" v={p.financial_year as string} />
              <KV k="Sanction" v={[p.sanction_no, fmtDate(p.sanction_date)].filter(Boolean).join(' · ')} />
              <KV k="Work order" v={[p.work_order_no, fmtDate(p.work_order_date)].filter(Boolean).join(' · ')} />
              <KV k="Contractor" v={p.contractor as string} />
              <KV k="Started" v={fmtDate(p.start_date)} />
              <KV k="Target" v={p.end_date ? <span className={!closed && String(p.end_date) < today ? 'font-medium text-red-600' : ''}>{fmtDate(p.end_date)}{!closed && String(p.end_date) < today ? ' (passed)' : ''}</span> : null} />
              <KV k="Completed" v={fmtDate(p.completed_date)} />
              <div className="grid grid-cols-[minmax(7rem,35%)_1fr] items-center gap-3 py-1.5 text-sm">
                <div className="text-slate-500">Handled by</div>
                <select className="input py-1" disabled={!writable} value={String(p.assigned_to ?? '')} onChange={(e) => assign(e.target.value)}>
                  <option value="">— Nobody —</option>
                  {members.map((m) => <option key={String(m.user_id)} value={String(m.user_id)}>{String(m.full_name)}</option>)}
                </select>
              </div>
            </div>
            {p.description ? <div className="mt-3 border-t border-slate-100 pt-3"><div className="mb-1 text-xs text-slate-500">Details</div><p className="whitespace-pre-wrap text-sm">{String(p.description)}</p></div> : null}
            {p.notes ? <div className="mt-3 border-t border-slate-100 pt-3"><div className="mb-1 text-xs text-slate-500">Office notes</div><p className="whitespace-pre-wrap text-sm">{String(p.notes)}</p></div> : null}
          </div>

          <div className="card p-4">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold"><UserSearch size={15} className="text-sky-600" /> Officer</h3>
            {p.officer_name || p.officer_phone ? (
              <>
                <div className="text-sm font-medium text-slate-900">{String(p.officer_name ?? '')}</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {p.officer_phone ? <a className="btn-outline btn-sm" href={`tel:${p.officer_phone}`}><Phone size={14} /> {String(p.officer_phone)}</a> : null}
                  {p.officer_phone ? <a className="btn-outline btn-sm" href={waLink(p.officer_phone, `Namaskar. Regarding "${p.title}" (${p.ref_no}). `)} target="_blank" rel="noreferrer"><MessageCircle size={14} /> WhatsApp</a> : null}
                  {p.officer_email ? <a className="btn-outline btn-sm" href={mailto(p.officer_email, `${p.title} (${p.ref_no})`, emailBody)}><Mail size={14} /> Email</a> : null}
                </div>
              </>
            ) : <p className="text-xs text-slate-500">No officer added. Use Edit to add the officer handling this {work ? 'work' : 'subject'}.</p>}
          </div>

          <div className="card p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-slate-500">Next follow-up:</span>
              <input type="date" className={`input w-auto py-1 ${late ? 'border-red-300 text-red-700' : ''}`} disabled={!writable} value={String(p.next_followup ?? '')} onChange={(e) => setFollowup(e.target.value || null)} />
              {writable && [7, 15].map((d) => <button key={d} className="btn-ghost btn-sm border border-slate-200 px-2" onClick={() => setFollowup(addDays(today, d))}>+{d}d</button>)}
            </div>
            <Reminders resource="works" recordId={p.id} recordTitle={String(p.title)} suggest={next ? `Follow up for ${stageLabel(next, L)}` : 'Follow up with the department'} onChange={load} />
          </div>
        </div>

        <div className="min-w-0 lg:col-span-2">
          <Tabs value={tab} onChange={setTab} items={[
            { k: 'timeline', l: 'History', n: timeline.length },
            { k: 'papers', l: 'Papers', n: data.documents.length },
            ...(office_ ? [{ k: 'letters' as DTab, l: 'Letters', n: data.letters.length }, { k: 'rti' as DTab, l: 'RTI', n: data.rti.length }] : []),
            { k: 'grs', l: 'GR / orders', n: data.grs.length },
            { k: 'photos', l: 'Photos & files' },
          ]} />
          <div className="card p-4">
            {tab === 'timeline' && (<>
              {writable && <AddUpdate project={p} letters={data.letters} onDone={load} />}
              <ol className="relative mt-4 space-y-3.5 border-l-2 border-slate-100 pl-5">
                {timeline.map((x, i) => (
                  <li key={i} className="relative text-sm">
                    <span className={`absolute -left-[27px] top-1 h-3.5 w-3.5 rounded-full ring-4 ring-white ${x.tone}`} />
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{fmtDate(x.date)}</span>
                      <span className="font-medium text-slate-600">{kindName(x.kind, L)}</span>
                      {x.stage ? <StageChip stage={x.stage} lang={L} /> : null}
                    </div>
                    {x.to ? (
                      <button className="text-left text-slate-800 hover:text-brand-700" onClick={() => nav(`${base}/${x.to}`)}>{x.title} <ExternalLink size={11} className="inline text-slate-400" /></button>
                    ) : <p className="whitespace-pre-wrap text-slate-800">{x.title}</p>}
                    {x.sub ? <div className="text-xs text-slate-500">{x.sub}</div> : null}
                  </li>
                ))}
              </ol>
            </>)}

            {tab === 'papers' && (<>
              <div className="mb-3 flex flex-wrap gap-2">
                {writable && <button className="btn-primary btn-sm" onClick={() => setAddPaper('inward')}><Plus size={14} /> Paper received</button>}
                {writable && <button className="btn-outline btn-sm" onClick={() => setAddPaper('outward')}><Plus size={14} /> Paper sent</button>}
                {writable && <button className="btn-outline btn-sm" onClick={() => nav(`${base}/scan?project=${p.id}`)}><ScanLine size={14} /> Scan a paper</button>}
                {writable && <button className="btn-ghost btn-sm" onClick={() => setLinking('documents')}><Link2 size={14} /> Link from register</button>}
              </div>
              {data.documents.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">No papers yet. Add estimates, sanction orders, replies and letters received for this {work ? 'work' : 'subject'}.</p> : (
                <ul className="divide-y divide-slate-100">
                  {data.documents.map((d) => (
                    <li key={d.id} className="flex items-start gap-3 py-2.5 text-sm">
                      <Chip value={d.direction} />
                      <div className="min-w-0 flex-1">
                        <button className="text-left font-medium text-slate-900 hover:text-brand-700" onClick={() => nav(`${base}/documents?open=${d.id}`)}>{String(d.subject)}</button>
                        <div className="text-xs text-slate-500">{[fmtDate(d.doc_date), d.from_to, d.ref_no ? `No. ${d.ref_no}` : null].filter(Boolean).join(' · ')}</div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <Chip value={d.status} />
                          {d.file_key ? <a className="text-xs text-brand-700 hover:underline" href={fileUrl(base, d.file_key, true)} target="_blank" rel="noreferrer">Open file</a> : null}
                          {d.direction === 'inward' && ['open', 'pending_reply'].includes(String(d.status)) && office_ && (
                            <button className="text-xs font-medium text-brand-700 hover:underline" onClick={() => nav(`${base}/letters/new?tpl=reply_ack&doc=${d.id}&project=${p.id}&lang=${letterLang}`)}>Write reply</button>
                          )}
                          {d.direction === 'inward' && ['open', 'pending_reply'].includes(String(d.status)) && writable && (
                            <button className="text-xs text-slate-500 hover:text-emerald-700" onClick={async () => { await api.patch(`${base}/r/documents/${d.id}`, { status: 'replied' }); load(); }}>Mark replied</button>
                          )}
                        </div>
                      </div>
                      {writable && <button className="text-slate-300 hover:text-red-500" title="Remove link" onClick={() => unlinkPaper(d.id, 'documents')}><Unlink size={14} /></button>}
                    </li>
                  ))}
                </ul>
              )}
            </>)}

            {tab === 'letters' && (<>
              <div className="mb-3 flex flex-wrap gap-2">
                {suggested.slice(0, 2).map((id) => <button key={id} className="btn-primary btn-sm" onClick={() => writeLetter(id)}><Plus size={14} /> {tplTitle(id, L)}</button>)}
                <button className="btn-outline btn-sm" onClick={() => writeLetter('reminder')}><Plus size={14} /> {tplTitle('reminder', L)}</button>
                <button className="btn-ghost btn-sm" onClick={() => setLinking('letters')}><Link2 size={14} /> Link a letter</button>
              </div>
              {data.letters.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">No letters yet. Every letter you write from here is kept with this project.</p> : (
                <ul className="divide-y divide-slate-100">
                  {data.letters.map((l) => (
                    <li key={l.id} className="flex items-start gap-3 py-2.5 text-sm">
                      <Mail size={16} className="mt-0.5 shrink-0 text-violet-500" />
                      <div className="min-w-0 flex-1">
                        <button className="text-left font-medium text-slate-900 hover:text-brand-700" onClick={() => nav(`${base}/letters/${l.id}`)}>{String(l.subject)}</button>
                        <div className="text-xs text-slate-500">{[fmtDate(l.letter_date || l.created_at), l.addressed_to, l.ref_no ? `No. ${l.ref_no}` : null].filter(Boolean).join(' · ')}</div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <Chip value={l.status} />
                          {l.followup_date && l.status === 'sent' ? <span className={`text-xs ${String(l.followup_date) <= today ? 'font-medium text-red-600' : 'text-slate-500'}`}>Reply expected by {fmtDate(l.followup_date)}</span> : null}
                          {l.status === 'sent' && <button className="text-xs font-medium text-emerald-700 hover:underline" onClick={async () => {
                            await api.patch(`${base}/r/letters/${l.id}`, { status: 'replied', followup_date: null });
                            await api.post(`${base}/r/project_updates`, { project_id: p.id, kind: 'reply_received', note: `Reply received to letter ${l.ref_no ? `No. ${l.ref_no} ` : ''}"${l.subject}"`, update_date: today });
                            toast('Marked as replied'); load();
                          }}>Reply received</button>}
                          {l.status === 'sent' && <button className="text-xs text-brand-700 hover:underline" onClick={() => {
                            prefillLetter({ earlier_ref: l.ref_no, earlier_date: l.letter_date, earlier_subject: l.subject });
                            writeLetter('reminder');
                          }}>Send reminder</button>}
                        </div>
                      </div>
                      <button className="text-slate-300 hover:text-red-500" title="Remove link" onClick={() => unlinkPaper(l.id, 'letters')}><Unlink size={14} /></button>
                    </li>
                  ))}
                </ul>
              )}
            </>)}

            {tab === 'rti' && (<>
              <div className="mb-3 flex flex-wrap gap-2">
                <button className="btn-primary btn-sm" onClick={() => nav(`${base}/rti?new=1&project=${p.id}`)}><Plus size={14} /> New RTI for this {work ? 'work' : 'subject'}</button>
                <button className="btn-ghost btn-sm" onClick={() => setLinking('rti')}><Link2 size={14} /> Link an RTI</button>
              </div>
              <p className="mb-3 text-xs text-slate-500">When a department does not share the estimate, sanction or reason for delay, ask for it under the RTI Act. Deadlines are tracked for you.</p>
              {data.rti.length === 0 ? <p className="py-4 text-center text-sm text-slate-500">No RTI application for this project.</p> : (
                <ul className="divide-y divide-slate-100">
                  {data.rti.map((r) => {
                    const n = rtiNext(r, today);
                    return (
                      <li key={r.id} className="flex items-start gap-3 py-2.5 text-sm">
                        <ScrollText size={16} className="mt-0.5 shrink-0 text-amber-500" />
                        <div className="min-w-0 flex-1">
                          <button className="text-left font-medium text-slate-900 hover:text-brand-700" onClick={() => nav(`${base}/rti?open=${r.id}`)}>{String(r.subject)}</button>
                          <div className="text-xs text-slate-500">{String(r.ref_no)} · filed {fmtDate(r.application_date)} · {label(r.status)}</div>
                          {n.due && <div className={`text-xs ${n.due < today ? 'font-medium text-red-600' : 'text-amber-700'}`}>{n.note}: {fmtDate(n.due)}</div>}
                        </div>
                        <button className="text-slate-300 hover:text-red-500" title="Remove link" onClick={() => unlinkPaper(r.id, 'rti')}><Unlink size={14} /></button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>)}

            {tab === 'grs' && (<>
              <div className="mb-3 flex flex-wrap gap-2">
                {writable && <button className="btn-primary btn-sm" onClick={() => setLinking('grs')}><Link2 size={14} /> Link a GR / order</button>}
                {writable && <button className="btn-outline btn-sm" onClick={() => nav(`${base}/grs?new=1`)}><Plus size={14} /> Add to GR library</button>}
              </div>
              <p className="mb-3 text-xs text-slate-500">Keep the government resolution, circular or sanction order this {work ? 'work' : 'subject'} depends on. Quote it in letters.</p>
              {data.grs.length === 0 ? <p className="py-4 text-center text-sm text-slate-500">No GR linked.</p> : (
                <ul className="divide-y divide-slate-100">
                  {data.grs.map((g) => (
                    <li key={String(g.link_id)} className="flex items-start gap-3 py-2.5 text-sm">
                      <Landmark size={16} className="mt-0.5 shrink-0 text-slate-500" />
                      <div className="min-w-0 flex-1">
                        <button className="text-left font-medium text-slate-900 hover:text-brand-700" onClick={() => nav(`${base}/grs?open=${g.id}`)}>{String(g.subject)}</button>
                        <div className="text-xs text-slate-500">{[g.gr_no ? `No. ${g.gr_no}` : null, fmtDate(g.gr_date), g.department].filter(Boolean).join(' · ')}</div>
                      </div>
                      {writable && <button className="text-slate-300 hover:text-red-500" title="Remove link" onClick={() => unlinkGr(String(g.link_id))}><Unlink size={14} /></button>}
                    </li>
                  ))}
                </ul>
              )}
            </>)}

            {tab === 'photos' && (<>
              <p className="mb-3 flex items-center gap-1.5 text-xs text-slate-500"><Images size={14} /> Add site photos before, during and after the work, and the estimate or sanction PDF.</p>
              <Attachments resource="works" recordId={p.id} canWrite={writable} />
            </>)}
          </div>
        </div>
      </div>

      {editing && <ProjectForm row={p} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); load(); toast('Saved'); }} />}
      {stageTo && <StageModal project={p} initial={stageTo} onClose={() => setStageTo(null)} onDone={(s) => {
        setStageTo(null); load(); toast(`Stage: ${stageLabel(s, L)}`);
      }} />}
      {money && <MoneyModal project={p} onClose={() => setMoney(false)} onDone={() => { setMoney(false); load(); }} />}
      {addPaper && (
        <RecordForm resource="documents" title={addPaper === 'inward' ? 'Paper received for this project' : 'Paper sent for this project'} fields={docFields(depts)}
          row={null} initial={{ direction: addPaper, project_id: p.id, department: p.department ?? '', status: addPaper === 'inward' ? 'open' : 'closed' }}
          onClose={() => setAddPaper(null)} onSaved={() => { setAddPaper(null); load(); toast('Paper added'); }} />
      )}
      {linking && linking !== 'grs' && (
        <PickModal resource={linking} title={linking === 'documents' ? 'Link a paper from the register' : linking === 'letters' ? 'Link a letter' : 'Link an RTI application'}
          render={linkRender} onClose={() => setLinking(null)}
          onPick={async (r) => { await api.patch(`${base}/r/${linking}/${r.id}`, { project_id: p.id }).catch((e) => toast((e as Error).message, 'error')); load(); toast('Linked'); }} />
      )}
      {linking === 'grs' && (
        <PickModal resource="grs" title="Link a GR / order" render={linkRender} onClose={() => setLinking(null)}
          onPick={async (r) => { await api.post(`${base}/gr-links`, { gr_id: r.id, resource: 'works', record_id: p.id }).catch((e) => toast((e as Error).message, 'error')); load(); toast('GR linked'); }} />
      )}
    </div>
  );
}

function kindName(k: string, L: Lang) {
  const extra: Record<string, [string, string, string]> = {
    paper_in: ['Paper received', 'आवक पत्र', 'आवक पत्र'], paper_out: ['Paper sent', 'जावक पत्र', 'जावक पत्र'], letter: ['Letter', 'पत्र', 'पत्र'],
    rti: ['RTI', 'माहिती अधिकार', 'सूचना का अधिकार'], created: ['Added', 'नोंद', 'दर्ज'],
  };
  if (extra[k]) return extra[k][L === 'mr' ? 1 : L === 'hi' ? 2 : 0];
  return UPDATE_KIND[k]?.[L] ?? label(k);
}

/** Add a note, call, meeting, site visit or reply to the history. */
function AddUpdate({ project, letters, onDone }: { project: Row; letters: Row[]; onDone: () => void }) {
  const { base } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const [kind, setKind] = useState('update');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayIso());
  const [letterId, setLetterId] = useState('');
  const [busy, setBusy] = useState(false);
  const sent = letters.filter((l) => l.status === 'sent');
  const hints: Record<string, string> = {
    update: 'What happened? e.g. File is with the Deputy Engineer for checking',
    call: 'Whom did you call and what did they say?',
    meeting: 'Who attended, what was decided?',
    site_visit: 'What did you see on site? Add photos under Photos & files.',
    reply_received: 'What did the department reply?',
  };
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const l = sent.find((x) => x.id === letterId);
    const text = note.trim() || (l ? `Reply received to letter ${l.ref_no ? `No. ${l.ref_no} ` : ''}"${l.subject}"` : '');
    if (!text) return;
    setBusy(true);
    try {
      await api.post(`${base}/r/project_updates`, { project_id: project.id, kind, note: text, update_date: date });
      if (l) await api.patch(`${base}/r/letters/${l.id}`, { status: 'replied', followup_date: null });
      setNote(''); setLetterId('');
      toast('Added to history');
      onDone();
    } catch (err) { toast((err as Error).message, 'error'); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={save} className="space-y-2 rounded-xl bg-slate-50 p-3">
      <div className="no-scrollbar overflow-x-auto">
        <Segmented size="sm" value={kind} onChange={setKind} items={['update', 'call', 'meeting', 'site_visit', 'reply_received'].map((k) => ({ k, l: UPDATE_KIND[k][L] }))} />
      </div>
      <textarea className="input min-h-16 bg-white" placeholder={hints[kind]} value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="flex flex-wrap items-center gap-2">
        <input type="date" className="input w-auto bg-white py-1.5" value={date} onChange={(e) => setDate(e.target.value)} />
        {kind === 'reply_received' && sent.length > 0 && (
          <select className="input w-auto bg-white py-1.5" value={letterId} onChange={(e) => setLetterId(e.target.value)}>
            <option value="">Reply to which letter? (optional)</option>
            {sent.map((l) => <option key={l.id} value={l.id}>{String(l.subject).slice(0, 60)}{l.ref_no ? ` (No. ${l.ref_no})` : ''}</option>)}
          </select>
        )}
        <button className="btn-primary btn-sm ml-auto" disabled={busy || (!note.trim() && !letterId)}>Add to history</button>
      </div>
    </form>
  );
}

/** Move the project to a stage, with the details that stage brings and a reminder for the next step. */
function StageModal({ project, initial, onClose, onDone }: { project: Row; initial: string; onClose: () => void; onDone: (stage: string) => void }) {
  const { base } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const funds = useFunds();
  const kind = project.kind === 'subject' ? 'subject' : 'work';
  const [stage, setStage] = useState(initial);
  const [date, setDate] = useState(todayIso());
  const [note, setNote] = useState('');
  const [x, setX] = useState<Record<string, string>>({});
  const [remind, setRemind] = useState(15);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const closed = CLOSED.includes(stage);
  const v = (k: string) => x[k] ?? String(project[k] ?? '');
  const field = (k: string, l: string, type = 'text'): ReactNode => (
    <div key={k}>
      <label className="label">{l}</label>
      <input className="input" type={type} value={v(k)} onChange={(e) => setX((o) => ({ ...o, [k]: e.target.value }))} inputMode={type === 'number' ? 'decimal' : undefined} />
    </div>
  );
  const extra: Record<string, ReactNode[]> = {
    estimate: [field('estimated_cost', 'Estimate amount (₹)', 'number')],
    technical_sanction: [field('estimated_cost', 'Technically sanctioned amount (₹)', 'number')],
    admin_approval: [field('sanction_no', 'Approval / sanction no.'), field('sanction_date', 'Sanction date', 'date'), field('sanctioned_amount', 'Sanctioned amount (₹)', 'number'),
      funds.length ? (
        <div key="fund"><label className="label">Fund</label>
          <select className="input" value={v('fund_id')} onChange={(e) => setX((o) => ({ ...o, fund_id: e.target.value }))}>
            <option value="">—</option>{funds.map((f) => <option key={f.id} value={f.id}>{fundName(f)}</option>)}
          </select></div>
      ) : field('fund_source', 'Fund / scheme')],
    work_order: [field('work_order_no', 'Work order no.'), field('work_order_date', 'Work order date', 'date'), field('contractor', 'Contractor / agency')],
    in_progress: [field('start_date', 'Work started on', 'date'), field('end_date', 'Target completion', 'date'), field('progress', 'Progress %', 'number')],
    completed: [field('spent_amount', 'Total spent (₹)', 'number')],
    with_department: [field('department', 'Department'), field('officer_name', 'Officer handling it')],
  };
  const placeholder: Record<string, string> = {
    stalled: 'Why is it stuck? e.g. Land dispute, funds not released',
    cancelled: 'Why was it dropped?',
    reply_received: 'What did the department reply?',
    completed: 'e.g. Work completed and checked on site',
  };
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const patch: Record<string, unknown> = {};
      for (const [k, val] of Object.entries(x)) patch[k] = val === '' ? null : ['estimated_cost', 'sanctioned_amount', 'spent_amount', 'progress'].includes(k) ? Number(val) : val;
      if (patch.fund_id) patch.fund_source = funds.find((f) => f.id === patch.fund_id)?.name ?? null;
      if (stage === 'in_progress' && !v('start_date')) patch.start_date = date;
      const follow = !closed && remind ? addDays(todayIso(), remind) : null;
      patch.next_followup = follow;
      await api.patch(`${base}/r/works/${project.id}`, patch);
      await api.post(`${base}/projects/${project.id}/stage`, { stage, date, note: note.trim() || stageLabel(stage, L) });
      onDone(stage);
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  return (
    <Modal title="Change stage" onClose={onClose}
      footer={<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" form="stage-form" disabled={busy}>{busy ? 'Saving…' : 'Save stage'}</button></div>}>
      <form id="stage-form" onSubmit={save} className="space-y-3">
        <ErrorNote error={error} />
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {[...stagesFor(kind), ...SIDE_STAGES].map((s) => (
            <button type="button" key={s} onClick={() => setStage(s)}
              className={`rounded-lg border px-2 py-1.5 text-left text-xs font-medium ${stage === s ? 'border-brand-500 bg-brand-50 text-brand-800 ring-1 ring-brand-500' : s === project.status ? 'border-slate-300 bg-slate-50 text-slate-600' : 'border-slate-200 text-slate-700 hover:border-slate-300'}`}>
              {stageLabel(s, L)}{s === project.status ? ' (now)' : ''}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div><label className="label">Date</label><input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          {extra[stage]}
        </div>
        <div>
          <label className="label">Note</label>
          <textarea className="input min-h-16" value={note} onChange={(e) => setNote(e.target.value)} placeholder={placeholder[stage] ?? 'Optional. e.g. Order received from the Executive Engineer'} />
        </div>
        {!closed && (
          <label className="flex flex-wrap items-center gap-2 text-sm">
            <CheckCircle2 size={16} className="text-amber-500" /> Remind to follow up after
            <select className="input w-auto py-1" value={remind} onChange={(e) => setRemind(Number(e.target.value))}>
              <option value={0}>no reminder</option>
              {[3, 7, 15, 30, 45, 60].map((d) => <option key={d} value={d}>{d} days</option>)}
            </select>
          </label>
        )}
      </form>
    </Modal>
  );
}

function MoneyModal({ project, onClose, onDone }: { project: Row; onClose: () => void; onDone: () => void }) {
  const { base } = useOffice();
  const keys: [string, string][] = [['estimated_cost', 'Estimated (₹)'], ['sanctioned_amount', 'Sanctioned (₹)'], ['released_amount', 'Released so far (₹)'], ['spent_amount', 'Spent so far (₹)'], ['progress', 'Work done on site (%)']];
  const [x, setX] = useState<Record<string, string>>(() => Object.fromEntries(keys.map(([k]) => [k, project[k] === null || project[k] === undefined ? '' : String(project[k])])));
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.patch(`${base}/r/works/${project.id}`, Object.fromEntries(keys.map(([k]) => [k, x[k] === '' ? null : Number(x[k])])));
      const changes = keys.filter(([k]) => String(project[k] ?? '') !== x[k]).map(([k, l]) => `${l.replace(/ \(.*\)/, '')}: ${k === 'progress' ? `${x[k]}%` : inr(x[k])}`);
      if (changes.length || note.trim()) await api.post(`${base}/r/project_updates`, { project_id: project.id, kind: 'update', note: [note.trim(), changes.join(', ')].filter(Boolean).join('\n'), update_date: todayIso() });
      toast('Money updated');
      onDone();
    } catch (err) { toast((err as Error).message, 'error'); } finally { setBusy(false); }
  }
  return (
    <Modal title="Update money and progress" onClose={onClose}
      footer={<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary" form="money-form" disabled={busy}>Save</button></div>}>
      <form id="money-form" onSubmit={save} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {keys.map(([k, l]) => (
          <div key={k}><label className="label">{l}</label><input className="input" type="number" min={0} step="any" inputMode="decimal" value={x[k]} onChange={(e) => setX((o) => ({ ...o, [k]: e.target.value }))} /></div>
        ))}
        <div className="sm:col-span-2"><label className="label">Note (optional)</label><input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Second instalment released" /></div>
        <p className="text-xs text-slate-500 sm:col-span-2">This is a record for your office only. No money is moved.</p>
      </form>
    </Modal>
  );
}
