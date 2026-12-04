import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Mail, Plus, ScanLine, Search, Sparkles } from 'lucide-react';
import { api, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { formatDate, todayIso, type Lang } from '../lib/format';
import { Chip, Empty, ErrorNote, PageHeader, Spinner, Tabs } from '../components/ui';
import { TEMPLATES, tplById } from './templates';
import { TemplateGallery } from './Composer';
import type { CustomTpl } from './model';

const QUICK = ['recommend_work', 'forward_complaint', 'fund_demand', 'reminder', 'medical_help', 'residence_cert', 'invitation', 'press_note'];
const LANG_L: Record<string, string> = { mr: 'मराठी', hi: 'हिंदी', en: 'English' };

export function LettersPage() {
  const { base } = useOffice();
  const { t, lang } = useSession();
  const nav = useNavigate();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const [status, setStatus] = useState<'all' | 'draft' | 'final' | 'sent' | 'replied' | 'cancelled'>('all');
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<Row[] | null>(null);
  const [total, setTotal] = useState(0);
  const [gallery, setGallery] = useState(false);
  const [custom, setCustom] = useState<CustomTpl[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (more = false) => {
    try {
      const u = new URLSearchParams({ limit: '50', offset: String(more ? rows?.length ?? 0 : 0) });
      if (status !== 'all') u.set('status', status);
      if (q) u.set('q', q);
      const r = await api.get<{ items: Row[]; total: number }>(`${base}/r/letters?${u}`);
      setRows((x) => (more ? [...(x ?? []), ...r.items] : r.items));
      setTotal(r.total);
    } catch (e) { setError((e as Error).message); setRows([]); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, status, q]);
  useEffect(() => { const h = setTimeout(() => load(), q ? 250 : 0); return () => clearTimeout(h); }, [load, q]);
  useEffect(() => { api.get<{ items: CustomTpl[] }>(`${base}/r/letter_templates?limit=200`).then((r) => setCustom(r.items)).catch(() => {}); }, [base]);

  return (
    <div>
      <PageHeader
        icon={<Mail size={22} />}
        title={t('Letters')}
        subtitle="Ready formats in Marathi, Hindi and English on your letterhead. Every word, date and address can be changed. No AI needed."
        actions={<>
          <button className="btn-outline" onClick={() => nav(`${base}/scan`)}><ScanLine size={16} /> Scan a letter</button>
          <button className="btn-primary" onClick={() => setGallery(true)}><Plus size={16} /> New letter</button>
        </>}
      />

      <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {QUICK.map((id, i) => {
          const tp = TEMPLATES.find((x) => x.id === id)!;
          const tone = ['from-violet-400 to-purple-600', 'from-sky-400 to-blue-600', 'from-amber-400 to-orange-500', 'from-emerald-400 to-teal-600', 'from-pink-400 to-rose-600', 'from-indigo-400 to-indigo-600', 'from-lime-400 to-green-600', 'from-cyan-400 to-sky-600'][i % 8];
          return (
            <button key={id} onClick={() => nav(`${base}/letters/new?tpl=${id}`)} className="card flex items-center gap-2.5 p-3 text-left transition hover:-translate-y-0.5 hover:shadow-md">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm ${tone}`}><FileText size={17} /></span>
              <span className="line-clamp-2 text-sm font-medium text-slate-800">{tp.title[L]}</span>
            </button>
          );
        })}
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Tabs value={status} onChange={setStatus} items={[{ k: 'all', l: 'All' }, { k: 'draft', l: 'Drafts' }, { k: 'final', l: 'Final' }, { k: 'sent', l: 'Sent, awaiting reply' }, { k: 'replied', l: 'Replied' }, { k: 'cancelled', l: 'Cancelled' }]} />
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          <input className="input pl-9" placeholder="Search subject, recipient, number…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <ErrorNote error={error} />
      {!rows ? <Spinner /> : rows.length === 0 ? (
        <Empty icon={<Mail size={22} />} action={<button className="btn-primary" onClick={() => setGallery(true)}><Plus size={16} /> Write your first letter</button>}>
          No letters here yet. Pick a ready format, fill a few details, and print it on your letterhead.
        </Empty>
      ) : (
        <div className="card divide-y divide-slate-100">
          {rows.map((r) => {
            const tp = tplById(r.template_id as string);
            return (
              <button key={r.id} onClick={() => nav(`${base}/letters/${r.id}`)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50">
                <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700 sm:flex">
                  {r.template_id ? <FileText size={18} /> : <Sparkles size={18} />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className={`truncate text-sm font-medium ${r.status === 'cancelled' ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{String(r.subject)}</div>
                  <div className="truncate text-xs text-slate-500">
                    {[r.addressed_to, tp?.title[L], LANG_L[String(r.lang)]].filter(Boolean).join(' · ')}
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <Chip value={r.status} />
                  <div className="mt-1 text-xs text-slate-500">{r.ref_no ? `No. ${r.ref_no} · ` : ''}{formatDate(String(r.letter_date || r.created_at || ''), 'en', 'dmy_slash')}</div>
                  {r.status === 'sent' && r.followup_date ? <div className={`text-[11px] ${String(r.followup_date) <= todayIso() ? 'font-medium text-red-600' : 'text-slate-400'}`}>Follow up {formatDate(String(r.followup_date), 'en', 'dmy_slash')}</div> : null}
                </div>
              </button>
            );
          })}
          {rows.length < total && <div className="p-3 text-center"><button className="btn-ghost" onClick={() => load(true)}>Show more ({total - rows.length} more)</button></div>}
        </div>
      )}
      {gallery && <TemplateGallery lang={L} custom={custom} onClose={() => setGallery(false)} onPick={(tp) => nav(`${base}/letters/new?tpl=${typeof tp === 'string' ? tp : 'custom:' + tp.id}`)} />}
    </div>
  );
}
