import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, BookmarkPlus, Check, ChevronDown, Copy, FileDown, FileText, Hash, LayoutTemplate, Loader2, MoreHorizontal, Printer,
  RotateCcw, Send, Sparkles, UserRound, Users, Wand2, Files, MailCheck, HardHat, AtSign, Ban, History,
} from 'lucide-react';
import { api, fmtDate, fmtDateTime, label, type Row } from '../lib/api';
import { addDays as addDaysIso } from '../../shared/rti';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { DATE_STYLES, formatDate, todayIso, type Lang, type DateStyle } from '../lib/format';
import { Chip, Drawer, ErrorNote, Menu, MenuItem, Modal, Segmented, Spinner, printContent, toast } from '../components/ui';
import { PickModal } from '../components/Pickers';
import { CATEGORIES, TEMPLATES, fieldLabel, tplById, type Template } from './templates';
import { applyTemplate, blanksIn, docToRow, newDoc, parseDoc, plainText, switchLang, type CustomTpl, type LetterDoc } from './model';
import { LetterSheet } from './Sheet';
import { downloadWord, inlineImages } from './word';
import { sheetToPdf, safeFileName } from '../lib/pdf';
import { WaIcon, WhatsAppShare } from '../components/WhatsApp';

export const LANGS: { k: Lang; l: string }[] = [{ k: 'mr', l: 'मराठी' }, { k: 'hi', l: 'हिंदी' }, { k: 'en', l: 'English' }];
const uiLang = (l: string): Lang => (l === 'mr' || l === 'hi' ? l : 'en');

export function LetterComposer() {
  const { letterId: param } = useParams();
  const letterId = param === 'new' ? undefined : param;
  const created = useRef<string | null>(null);
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const { base, can } = useOffice();
  const { lang: ui } = useSession();
  const { profile, img, office } = useBrand();
  const [doc, setDoc] = useState<LetterDoc | null>(null);
  const [row, setRow] = useState<Row | null>(null);
  const [id, setId] = useState<string | null>(letterId ?? null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [custom, setCustom] = useState<CustomTpl[]>([]);
  const [gallery, setGallery] = useState(false);
  const [pick, setPick] = useState<null | 'officer' | 'citizen'>(null);
  const [tab, setTab] = useState<'details' | 'letter'>('details');
  const [aiBusy, setAiBusy] = useState(false);
  const [sending, setSending] = useState<string | null>(null);
  const [follow, setFollow] = useState('');
  const [wa, setWa] = useState<null | 'pdf' | 'text'>(null);
  const [cancelling, setCancelling] = useState(false);
  const [history, setHistory] = useState(false);
  const dateRef = useRef<HTMLInputElement>(null);

  // Load an existing letter, or start a new one (optionally from an issue, an OCR text, or a template).
  useEffect(() => {
    let live = true;
    if (letterId && letterId === created.current) return; // just saved this new letter; keep editing as is
    (async () => {
      try {
        api.get<{ items: CustomTpl[] }>(`${base}/r/letter_templates?limit=200`).then((r) => live && setCustom(r.items)).catch(() => {});
        if (letterId) {
          setDoc(null);
          const r = await api.get<{ item: Row }>(`${base}/r/letters/${letterId}`);
          if (!live) return;
          setId(letterId);
          setDirty(false);
          setRow(r.item);
          setDoc(parseDoc(r.item, office, profile));
          return;
        }
        setId(null); setRow(null); setDirty(false); created.current = null;
        const tpl = sp.get('tpl') || 'general';
        const lang = (sp.get('lang') as Lang) || profile.default_lang || 'mr';
        let values: Record<string, string> = {};
        let issueId: string | null = null;
        let extra: Partial<LetterDoc> = {};
        const issue = sp.get('issue');
        if (issue) {
          const r = await api.get<{ item: Row }>(`${base}/r/issues/${issue}`);
          const i = r.item;
          issueId = i.id;
          const t0 = String(i.title ?? '').trim(), d0 = String(i.description ?? '').trim();
          const detail = !d0 || d0 === t0 ? t0 : d0.startsWith(t0) ? d0 : `${t0}\n${d0}`;
          values = {
            citizen_name: String(i.citizen_name ?? ''), citizen_address: String(i.area ?? ''), issue_ref: String(i.ref_no ?? ''),
            complaint: detail, work_detail: detail,
            area: String(i.area ?? ''), problem: String(i.description || i.title || ''),
          };
          if (i.department) extra = { to: String(i.department), to_auto: false };
        }
        // A letter for a project: fill the work details and send it to the project's department.
        const project = sp.get('project');
        let deptTo = '';
        if (project) {
          const r = await api.get<{ item: Row }>(`${base}/r/works/${project}`).catch(() => null);
          const w = r?.item;
          if (w) {
            let scheme = String(w.fund_source ?? '');
            if (w.fund_id) scheme = String((await api.get<{ item: Row }>(`${base}/r/funds/${w.fund_id}`).catch(() => null))?.item?.name ?? scheme);
            const detail = String(w.description ?? '').trim();
            values = {
              ...values,
              work_name: String(w.title ?? ''), location: String([w.location, w.village_ward].filter(Boolean).join(', ')), scheme, financial_year: String(w.financial_year ?? ''),
              estimated_cost: w.estimated_cost ? String(w.estimated_cost) : '', sanctioned_amount: w.sanctioned_amount ? String(w.sanctioned_amount) : '',
              sanction_no: String(w.sanction_no ?? ''), sanction_date: String(w.sanction_date ?? ''), work_order_no: String(w.work_order_no ?? ''), work_order_date: String(w.work_order_date ?? ''),
              contractor: String(w.contractor ?? ''), justification: detail, problem: detail, work_detail: detail || String(w.title ?? ''), area: String(w.village_ward ?? ''),
              earlier_subject: String(w.title ?? ''),
            };
            for (const k of Object.keys(values)) if (!values[k]) delete values[k];
            extra = { ...extra, project_id: w.id, department: (w.department as string) ?? null };
            deptTo = String(w.department ?? '');
          }
        }
        // A reply to a paper received: fill their letter's details.
        const docId = sp.get('doc');
        if (docId) {
          const r = await api.get<{ item: Row }>(`${base}/r/documents/${docId}`).catch(() => null);
          const x = r?.item;
          if (x) {
            values = { ...values, their_subject: String(x.subject ?? ''), their_ref: String(x.ref_no ?? ''), their_date: String(x.doc_date ?? ''), earlier_subject: String(x.subject ?? ''), earlier_ref: String(x.ref_no ?? ''), earlier_date: String(x.doc_date ?? '') };
            for (const k of Object.keys(values)) if (!values[k]) delete values[k];
            if (x.from_to) extra = { ...extra, to: String(x.from_to), to_auto: false };
            if (x.project_id && !extra.project_id) extra = { ...extra, project_id: String(x.project_id) };
            if (x.department && !extra.department) extra = { ...extra, department: String(x.department) };
          }
        }
        // RTI application or appeal.
        const rtiId = sp.get('rti');
        if (rtiId) {
          const r = await api.get<{ item: Row }>(`${base}/r/rti/${rtiId}`).catch(() => null);
          const x = r?.item;
          if (x) {
            const fee = Number(x.bpl) ? (lang === 'en' ? 'I belong to the BPL category; a copy of the BPL card is enclosed, so no fee is payable.' : lang === 'hi' ? 'मैं गरीबी रेखा से नीचे (BPL) श्रेणी में हूँ; BPL कार्ड की प्रति संलग्न है, अतः शुल्क देय नहीं है।' : 'मी दारिद्र्य रेषेखालील (BPL) असून BPL कार्डची प्रत सोबत जोडली आहे, त्यामुळे शुल्क लागू नाही.')
              : x.fee_amount ? (lang === 'en' ? `Fee of ₹${x.fee_amount} paid by ${x.fee_mode || 'court fee stamp'}${x.postal_no ? ` (No. ${x.postal_no})` : ''}.` : lang === 'hi' ? `₹${x.fee_amount} शुल्क ${x.fee_mode || 'कोर्ट फी स्टांप'} द्वारा जमा${x.postal_no ? ` (क्र. ${x.postal_no})` : ''}।` : `₹${x.fee_amount} शुल्क ${x.fee_mode || 'कोर्ट फी स्टॅम्प'} द्वारे भरले आहे${x.postal_no ? ` (क्र. ${x.postal_no})` : ''}.`) : '';
            values = {
              ...values,
              public_authority: String([x.public_authority, x.pio_address].filter(Boolean).join(',\n')), applicant_name: String(x.applicant_name ?? ''),
              rti_subject: String(x.subject ?? ''), period: String(x.period ?? ''), information_sought: String(x.information_sought ?? ''), fee_detail: fee,
              rti_date: String(x.application_date ?? ''), pio_reply: String(x.reply_summary ?? ''), first_appeal_date: String(x.first_appeal_date ?? ''), faa_order: String(x.first_appeal_result ?? ''),
            };
            for (const k of Object.keys(values)) if (!values[k]) delete values[k];
            if (x.project_id) extra = { ...extra, project_id: String(x.project_id) };
            if (x.department) extra = { ...extra, department: String(x.department) };
          }
        }
        const pre = sessionStorage.getItem('neta_prefill');
        if (pre) {
          sessionStorage.removeItem('neta_prefill');
          try { const p = JSON.parse(pre) as { values?: Record<string, string>; doc?: Partial<LetterDoc> }; values = { ...values, ...(p.values ?? {}) }; extra = { ...extra, ...(p.doc ?? {}) }; } catch { /* ignore */ }
        }
        if (!live) return;
        let d = newDoc(office, profile, { template_id: tpl.startsWith('custom:') ? 'general' : tpl, lang, values, issue_id: issueId });
        d = applyTemplate({ ...d, ...extra }, office, profile);
        // Address an open "The Executive Engineer," line to the project's department.
        if (deptTo && d.to_auto && (d.to === '' || /,\s*$/.test(d.to.trim()))) d = { ...d, to: `${d.to.trim()}\n${deptTo}`.trim(), to_auto: false };
        setDoc(d);
        if (tpl.startsWith('custom:')) {
          const r = await api.get<{ item: CustomTpl }>(`${base}/r/letter_templates/${tpl.slice(7)}`).catch(() => null);
          if (r && live) setDoc(fromCustom(d, r.item));
        }
        if (!sp.get('tpl') && !issue && !pre && !project && !docId && !rtiId) setGallery(true);
      } catch (e) { setError((e as Error).message); }
    })();
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, letterId, letterId ? '' : sp.toString()]);

  const locked = useRef(false);
  const set = useCallback((patch: Partial<LetterDoc>) => {
    if (locked.current) { toast('This letter is cancelled. Make a copy to change it.', 'error'); return; }
    setDoc((d) => (d ? applyTemplate({ ...d, ...patch }, office, profile) : d));
    setDirty(true);
  }, [office, profile]);

  const save = useCallback(async (quiet = false): Promise<string | null> => {
    if (!doc || locked.current) return null;
    setSaving(true); setError(null);
    try {
      const payload = docToRow(doc);
      if (id) {
        await api.patch(`${base}/r/letters/${id}`, payload);
        setDirty(false);
        if (!quiet) toast('Saved');
        return id;
      }
      const r = await api.post<{ id: string }>(`${base}/r/letters`, { ...payload, status: 'draft' });
      created.current = r.id;
      setId(r.id);
      setRow({ id: r.id, status: 'draft' });
      setDirty(false);
      nav(`${base}/letters/${r.id}`, { replace: true });
      if (!quiet) toast('Draft saved');
      return r.id;
    } catch (e) { setError((e as Error).message); return null; } finally { setSaving(false); }
  }, [doc, id, base, nav]);

  // Autosave an existing letter a moment after each change.
  useEffect(() => {
    if (!dirty || !id) return;
    const h = setTimeout(() => save(true), 1500);
    return () => clearTimeout(h);
  }, [dirty, id, doc, save]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save(); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [save]);

  useEffect(() => {
    if (!dirty || id) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty, id]);

  const tpl = useMemo(() => tplById(doc?.template_id), [doc?.template_id]);
  const L = uiLang(ui);

  if (error && !doc) return <ErrorNote error={error} />;
  if (!doc) return <Spinner />;

  const status = String(row?.status ?? 'draft');
  locked.current = status === 'cancelled';
  const blanks = blanksIn(doc);
  const sheet = (mode: 'edit' | 'print', imgFn = img) => (
    <LetterSheet d={doc} profile={profile} office={office} img={imgFn} mode={mode} set={mode === 'edit' ? set : undefined}
      onDateClick={mode === 'edit' ? () => { try { dateRef.current?.showPicker(); } catch { dateRef.current?.focus(); } } : undefined} />
  );

  async function finalize() {
    const lid = id && !dirty ? id : await save(true);
    if (!lid) return;
    try {
      const r = await api.post<{ ref_no: string; status: string }>(`${base}/letters/${lid}/finalize`, { ref_no: doc!.ref_no || undefined });
      setDoc((d) => d && { ...d, ref_no: r.ref_no });
      setRow((x) => ({ ...(x ?? { id: lid }), status: r.status, ref_no: r.ref_no }));
      setDirty(true);
      toast(`Final. Outward no. ${r.ref_no} entered in the register`);
    } catch (e) { setError((e as Error).message); }
  }
  async function markSent() {
    const lid = id && !dirty ? id : await save(true);
    if (!lid) return;
    setFollow(addDaysIso(todayIso(), 15));
    setSending(lid);
  }
  async function confirmSent(lid: string, followup: string | null) {
    try {
      await api.patch(`${base}/r/letters/${lid}`, { status: 'sent', followup_date: followup });
      setRow((x) => ({ ...(x ?? { id: lid }), status: 'sent', followup_date: followup }));
      if (doc!.project_id) await api.post(`${base}/r/project_updates`, { project_id: doc!.project_id, kind: 'letter_sent', note: `Letter sent${doc!.ref_no ? ` (No. ${doc!.ref_no})` : ''}: ${doc!.subject}`, update_date: todayIso() }).catch(() => {});
      setSending(null);
      toast(followup ? `Marked as sent. Follow-up on ${fmtDate(followup)}` : 'Marked as sent');
    } catch (e) { toast((e as Error).message, 'error'); }
  }
  async function markReplied() {
    if (!id) return;
    await api.patch(`${base}/r/letters/${id}`, { status: 'replied', followup_date: null });
    setRow((x) => ({ ...(x ?? { id }), status: 'replied', followup_date: null }));
    if (doc!.project_id) await api.post(`${base}/r/project_updates`, { project_id: doc!.project_id, kind: 'reply_received', note: `Reply received to letter${doc!.ref_no ? ` No. ${doc!.ref_no}` : ''}: ${doc!.subject}`, update_date: todayIso() }).catch(() => {});
    toast('Marked as replied');
  }
  async function wordFile() {
    const fn = await inlineImages([profile.logo_key, profile.photo_key, doc!.show_signature ? profile.signature_key : undefined, doc!.show_stamp ? profile.stamp_key : undefined], (k) => img(k)!);
    await downloadWord(doc!.subject || 'Letter', sheet('print', fn));
  }
  async function duplicate() {
    const lid = id ?? (await save(true));
    if (!lid) return;
    const r = await api.post<{ id: string }>(`${base}/letters/${lid}/duplicate`);
    toast('Copy made. You are now editing the copy.');
    nav(`${base}/letters/${r.id}`);
  }
  async function pdfFile() {
    const fn = await inlineImages([profile.logo_key, profile.photo_key, doc!.show_signature ? profile.signature_key : undefined, doc!.show_stamp ? profile.stamp_key : undefined], (k) => img(k)!);
    return sheetToPdf(sheet('print', fn), safeFileName(`${doc!.ref_no ? doc!.ref_no.replace(/\//g, '-') + ' ' : ''}${doc!.subject || 'Letter'}`) + '.pdf');
  }
  async function downloadPdf() {
    try {
      const f = await pdfFile();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(f); a.download = f.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    } catch (e) { toast((e as Error).message, 'error'); }
  }
  const waText = (l: Lang) => {
    const no = doc!.ref_no ? (l === 'en' ? ` (No. ${doc!.ref_no})` : ` (जा.क्र. ${doc!.ref_no})`) : '';
    return l === 'en' ? `Namaskar,\nPlease find attached the letter regarding "${doc!.subject}"${no}.\n\n— ${office.name}`
      : l === 'hi' ? `नमस्कार,\n"${doc!.subject}" के संबंध में पत्र${no} संलग्न है।\n\n— ${office.name}`
      : `नमस्कार,\n"${doc!.subject}" बाबतचे पत्र${no} सोबत जोडले आहे.\n\n— ${office.name}`;
  };
  async function saveAsFormat() {
    const name = prompt('Name for this format (it will appear under "My formats"):', doc!.subject.slice(0, 60));
    if (!name) return;
    await api.post(`${base}/r/letter_templates`, { name, category: 'custom', lang: doc!.lang, subject: doc!.subject, body: doc!.body });
    const r = await api.get<{ items: CustomTpl[] }>(`${base}/r/letter_templates?limit=200`);
    setCustom(r.items);
    toast('Saved to My formats');
  }
  async function improve() {
    if (!confirm('Send the letter text to AI to correct language and tone? Facts, names and numbers are kept. This uses 1 AI request from today\'s limit.')) return;
    setAiBusy(true);
    try {
      const r = await api.post<{ text: string; left: number }>(`${base}/ai`, { task: 'improve', lang: doc!.lang, input: doc!.body });
      if (r.text) set({ body: r.text, body_auto: false });
      toast(`Improved. ${r.left} AI requests left today.`);
    } catch (e) { toast((e as Error).message, 'error'); } finally { setAiBusy(false); }
  }

  const tplTitle = doc.template_id?.startsWith('custom:')
    ? custom.find((c) => 'custom:' + c.id === doc.template_id)?.name ?? 'My format'
    : tpl?.title[L] ?? 'Letter';

  return (
    <div className="-mx-4 -mt-4 sm:-mx-6 sm:-mt-6">
      {/* Toolbar */}
      <div className="no-print sticky top-0 z-20 flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white/95 px-3 py-2 backdrop-blur sm:px-5">
        <button className="btn-ghost px-2" onClick={() => nav(`${base}/letters`)} aria-label="Back"><ArrowLeft size={18} /></button>
        <div className="mr-auto min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-semibold text-slate-900">{doc.subject || tplTitle}</span>
            <Chip value={status} />
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            {saving ? <><Loader2 size={12} className="animate-spin" /> Saving…</> : dirty ? (id ? 'Unsaved changes' : 'Not saved yet') : id ? <><Check size={12} /> Saved</> : 'New letter'}
            {doc.ref_no && <span>· No. {doc.ref_no}</span>}
          </div>
        </div>
        {blanks.length > 0 && <span className="chip hidden bg-amber-100 text-amber-800 md:inline-flex" title={blanks.join(', ')}>{blanks.length} blank{blanks.length > 1 ? 's' : ''} to fill</span>}
        {status !== 'cancelled' && <button className="btn-outline btn-sm" onClick={() => save()} disabled={saving}><Check size={15} /> Save</button>}
        {status === 'draft' ? (
          <button className="btn-soft btn-sm" onClick={finalize} title="Gives an outward number and enters the letter in the outward register"><Hash size={15} /> Finalize</button>
        ) : status === 'final' ? (
          <button className="btn-soft btn-sm" onClick={markSent}><Send size={15} /> Mark sent</button>
        ) : status === 'sent' ? (
          <button className="btn-soft btn-sm" onClick={markReplied} title={row?.followup_date ? `Follow-up on ${fmtDate(row.followup_date)}` : undefined}><MailCheck size={15} /> Reply received</button>
        ) : null}
        {doc.project_id && <button className="btn-ghost btn-sm hidden md:inline-flex" onClick={() => nav(`${base}/projects/${doc.project_id}`)}><HardHat size={15} /> Project</button>}
        <button className="btn-wa btn-sm" onClick={() => setWa('pdf')} title="Send the letter as a PDF on WhatsApp"><WaIcon size={15} /> <span className="hidden sm:inline">WhatsApp</span></button>
        <button className="btn-primary btn-sm" onClick={() => printContent(sheet('print'))}><Printer size={15} /> Print / PDF</button>
        <Menu button={(o) => <button className="btn-outline btn-sm px-2" onClick={o} aria-label="More"><MoreHorizontal size={16} /></button>}>
          {(close) => (
            <>
              <MenuItem icon={<FileDown size={16} />} onClick={() => { close(); wordFile(); }}>Download Word file</MenuItem>
              <MenuItem icon={<Copy size={16} />} onClick={() => { close(); navigator.clipboard.writeText(plainText(doc)); toast('Letter text copied'); }}>Copy text</MenuItem>
              <MenuItem icon={<FileDown size={16} />} onClick={() => { close(); downloadPdf(); }}>Download PDF</MenuItem>
              <MenuItem icon={<Send size={16} />} onClick={() => { close(); setWa('text'); }}>WhatsApp the letter text</MenuItem>
              <MenuItem icon={<AtSign size={16} />} href={`mailto:?subject=${encodeURIComponent(doc.subject)}&body=${encodeURIComponent(plainText(doc))}`} onClick={close}>Send by email</MenuItem>
              <MenuItem icon={<Files size={16} />} onClick={() => { close(); duplicate(); }}>Make a copy</MenuItem>
              <MenuItem icon={<BookmarkPlus size={16} />} onClick={() => { close(); saveAsFormat(); }}>Save as my format</MenuItem>
              <MenuItem icon={<Sparkles size={16} />} onClick={() => { close(); improve(); }}>Improve language with AI</MenuItem>
              {id && <MenuItem icon={<History size={16} />} onClick={() => { close(); setHistory(true); }}>History of changes</MenuItem>}
              {id && status !== 'cancelled' && can(['leader', 'pa']) && <MenuItem danger icon={<Ban size={16} />} onClick={() => { close(); setCancelling(true); }}>Cancel letter</MenuItem>}
            </>
          )}
        </Menu>
      </div>
      {error && <div className="px-4 pt-3"><ErrorNote error={error} /></div>}
      {status === 'cancelled' && (
        <div className="no-print flex flex-wrap items-center gap-2 border-b border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800">
          <Ban size={16} /> <b>Cancelled</b>{row?.cancelled_at ? ` on ${fmtDate(String(row.cancelled_at).slice(0, 10))}` : ''}{row?.cancel_reason ? `: ${String(row.cancel_reason)}` : ''}.
          <span className="text-red-700/80">The letter stays in the records and its number is not used again. Changes are locked.</span>
          <button className="btn-outline btn-sm ml-auto" onClick={duplicate}><Files size={14} /> Make a copy to send again</button>
        </div>
      )}
      {wa && (
        <WhatsAppShare title="Send the letter on WhatsApp" defaultLang={doc.lang}
          messages={wa === 'pdf' ? { mr: waText('mr'), hi: waText('hi'), en: waText('en') } : plainText(doc)}
          file={wa === 'pdf' ? pdfFile : undefined} onClose={() => setWa(null)} />
      )}
      {cancelling && id && <CancelLetter base={base} id={id} refNo={doc.ref_no} onClose={() => setCancelling(false)}
        onDone={(reason) => { setCancelling(false); setRow((x) => ({ ...(x ?? { id }), status: 'cancelled', cancel_reason: reason, cancelled_at: new Date().toISOString() })); toast('Letter cancelled'); }} />}
      {history && id && <LetterHistory base={base} id={id} onClose={() => setHistory(false)} />}

      <div className="no-print flex border-b border-slate-200 bg-white px-3 lg:hidden">
        {(['details', 'letter'] as const).map((k) => (
          <button key={k} onClick={() => setTab(k)} className={`flex-1 border-b-2 py-2 text-sm font-medium ${tab === k ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500'}`}>
            {k === 'details' ? 'Fill details' : 'Letter preview'}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[400px_1fr] xl:grid-cols-[430px_1fr]">
        {/* Form */}
        <div className={`${tab === 'details' ? 'block' : 'hidden'} border-r border-slate-200 bg-white lg:block lg:h-[calc(100vh-7.5rem)] lg:overflow-y-auto`}>
          <div className="space-y-5 p-4 sm:p-5">
            <Section title="Format">
              <button className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-sm hover:border-brand-400" onClick={() => setGallery(true)}>
                <span className="flex min-w-0 items-center gap-2"><LayoutTemplate size={16} className="shrink-0 text-brand-600" /><span className="truncate font-medium">{tplTitle}</span></span>
                <span className="shrink-0 text-xs text-brand-700">Change</span>
              </button>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="label mb-0">Letter language</span>
                <Segmented value={doc.lang} onChange={(l) => { setDoc(switchLang(doc, l, office, profile)); setDirty(true); }} items={LANGS} />
              </div>
            </Section>

            {tpl && tpl.fields.length > 0 && !doc.template_id?.startsWith('custom:') && (
              <Section title="Details" right={
                tpl.fields.some((f) => /name/.test(f.key)) ? <button className="btn-ghost btn-sm" onClick={() => setPick('citizen')}><UserRound size={14} /> From citizens</button> : undefined
              }>
                {tpl.hint && <p className="mb-2 rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-800">{tpl.hint[L]}</p>}
                <div className="grid grid-cols-2 gap-3">
                  {tpl.fields.map((f) => (
                    <div key={f.key} className={f.wide || f.type === 'textarea' ? 'col-span-2' : 'col-span-2 sm:col-span-1'}>
                      <label className="label">{fieldLabel(f.key, L)}{L !== doc.lang ? <span className="text-slate-400"> · {fieldLabel(f.key, doc.lang)}</span> : null}</label>
                      {f.type === 'textarea' ? (
                        <textarea className="input min-h-20" value={doc.values[f.key] ?? ''} onChange={(e) => set({ values: { ...doc.values, [f.key]: e.target.value } })} />
                      ) : (
                        <input className="input" type={f.type ?? 'text'} value={doc.values[f.key] ?? ''} onChange={(e) => set({ values: { ...doc.values, [f.key]: e.target.value } })} />
                      )}
                    </div>
                  ))}
                </div>
                {(!doc.body_auto || !doc.subject_auto) && (
                  <p className="mt-2 text-xs text-slate-500">
                    You edited the {!doc.body_auto ? 'letter text' : 'subject'} by hand, so these details no longer change it.{' '}
                    <button className="font-medium text-brand-700 hover:underline" onClick={() => set({ body_auto: true, subject_auto: true })}>Use the format again</button>
                  </p>
                )}
              </Section>
            )}

            <Section title="Number, date and place">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Outward no.</label>
                  <input className="input" value={doc.ref_no} placeholder="Given on Finalize" onChange={(e) => set({ ref_no: e.target.value })} />
                </div>
                <div>
                  <label className="label">Letter date (any date)</label>
                  <input ref={dateRef} className="input" type="date" value={doc.date} onChange={(e) => e.target.value && set({ date: e.target.value })} />
                </div>
                <div>
                  <label className="label">Date style</label>
                  <select className="input" value={doc.date_style} onChange={(e) => set({ date_style: e.target.value as DateStyle })}>
                    {DATE_STYLES.map((s) => <option key={s.k} value={s.k}>{formatDate('2026-12-04', doc.lang, s.k, doc.dev_digits)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Place</label>
                  <input className="input" value={doc.place} onChange={(e) => set({ place: e.target.value })} placeholder="e.g. Shirur" />
                </div>
                {doc.lang !== 'en' && (
                  <label className="col-span-2 flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={doc.dev_digits} onChange={(e) => set({ dev_digits: e.target.checked })} />
                    Devanagari digits in date (०४/१२/२०२६)
                  </label>
                )}
              </div>
            </Section>

            <Section title="To" right={
              <div className="flex gap-1">
                <button className="btn-ghost btn-sm" onClick={() => setPick('officer')}><Users size={14} /> Officers</button>
              </div>
            }>
              <textarea className="input min-h-20" value={doc.to} placeholder="Name / designation, office, address" onChange={(e) => set({ to: e.target.value, to_auto: false })} />
            </Section>

            <Section title="Subject, text and signature">
              <div className="space-y-3">
                <Labeled l="Subject" reset={!doc.subject_auto && !!tpl ? () => set({ subject_auto: true }) : undefined}>
                  <input className="input" value={doc.subject} onChange={(e) => set({ subject: e.target.value, subject_auto: false })} />
                </Labeled>
                <Labeled l="Reference (optional)">
                  <input className="input" value={doc.reference} onChange={(e) => set({ reference: e.target.value })} placeholder="e.g. Your letter no. 123 dated 01/11/2026" />
                </Labeled>
                {doc.kind !== 'letter' && (
                  <Labeled l="Heading" reset={!doc.heading_auto ? () => set({ heading_auto: true }) : undefined}>
                    <input className="input" value={doc.heading} onChange={(e) => set({ heading: e.target.value, heading_auto: false })} />
                  </Labeled>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <Labeled l="Salutation"><input className="input" value={doc.salutation} onChange={(e) => set({ salutation: e.target.value, salutation_auto: false })} /></Labeled>
                  <Labeled l="Closing"><input className="input" value={doc.closing} onChange={(e) => set({ closing: e.target.value, closing_auto: false })} /></Labeled>
                </div>
                <Labeled l="Letter text" reset={!doc.body_auto && !!tpl ? () => { if (confirm('Replace your edits with the format text?')) set({ body_auto: true }); } : undefined}>
                  <textarea className="input min-h-56 font-serif leading-relaxed" value={doc.body} onChange={(e) => set({ body: e.target.value, body_auto: false })} />
                </Labeled>
                <div className="grid grid-cols-2 gap-3">
                  <Labeled l="Signed by"><input className="input" value={doc.sign_name} onChange={(e) => set({ sign_name: e.target.value })} /></Labeled>
                  <Labeled l="Designation"><input className="input" value={doc.sign_designation} onChange={(e) => set({ sign_designation: e.target.value })} /></Labeled>
                </div>
                <Labeled l="Enclosures (optional)"><input className="input" value={doc.enclosures} onChange={(e) => set({ enclosures: e.target.value })} placeholder="e.g. Copy of application, photos" /></Labeled>
                <Labeled l="Copy to (optional, one per line)"><textarea className="input min-h-16" value={doc.cc} onChange={(e) => set({ cc: e.target.value })} /></Labeled>
              </div>
            </Section>

            <Section title="Printing">
              <div className="space-y-2 text-sm">
                <Toggle checked={doc.show_letterhead} onChange={(v) => set({ show_letterhead: v })} label="Print letterhead" hint="Turn off when printing on pre-printed letterhead paper" />
                <Toggle checked={doc.show_signature} disabled={!profile.signature_key} onChange={(v) => set({ show_signature: v })} label="Add signature image" hint={profile.signature_key ? 'Only for letters the leader has approved' : 'Upload a signature in Settings › Letterhead'} />
                <Toggle checked={doc.show_stamp} disabled={!profile.stamp_key} onChange={(v) => set({ show_stamp: v })} label="Add office stamp" hint={profile.stamp_key ? undefined : 'Upload a stamp in Settings › Letterhead'} />
                <div className="flex items-center gap-3 pt-1">
                  <span className="w-24 text-slate-600">Text size</span>
                  <input type="range" min={10.5} max={14.5} step={0.5} value={doc.font_size} onChange={(e) => set({ font_size: Number(e.target.value) })} className="flex-1 accent-[var(--color-brand-600)]" />
                  <span className="w-10 text-right text-xs text-slate-500">{doc.font_size}pt</span>
                </div>
                <button className="text-xs font-medium text-brand-700 hover:underline" onClick={() => nav(`${base}/settings?tab=letterhead`)}>Edit letterhead, logo and signature →</button>
              </div>
            </Section>
          </div>
        </div>

        {/* Preview */}
        <div className={`${tab === 'letter' ? 'block' : 'hidden'} bg-slate-200/70 lg:block lg:h-[calc(100vh-7.5rem)] lg:overflow-y-auto`}>
          <div className="no-print flex flex-wrap items-center justify-between gap-2 px-4 pt-3 text-xs text-slate-600">
            <span className="flex items-center gap-1.5"><Wand2 size={14} className="text-brand-600" /> Click any text on the page to change it. Yellow marks are blanks to fill.</span>
            <button className="btn-ghost btn-sm" onClick={improve} disabled={aiBusy}>{aiBusy ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />} Improve with AI</button>
          </div>
          <Scaled>{sheet('edit')}</Scaled>
        </div>
      </div>

      {sending && (
        <Modal title="Letter sent" onClose={() => setSending(null)}
          footer={<div className="flex justify-end gap-2">
            <button className="btn-ghost" onClick={() => confirmSent(sending, null)}>No follow-up needed</button>
            <button className="btn-primary" onClick={() => confirmSent(sending, follow || null)}>Save</button>
          </div>}>
          <p className="mb-3 text-sm text-slate-600">When should the office check for their reply? It will show in Pending and on the dashboard on that day.</p>
          <div className="flex flex-wrap items-center gap-2">
            {[7, 15, 30].map((d) => <button key={d} type="button" className={`btn-sm ${follow === addDaysIso(todayIso(), d) ? 'btn-soft' : 'btn-outline'}`} onClick={() => setFollow(addDaysIso(todayIso(), d))}>In {d} days</button>)}
            <input type="date" className="input w-auto" value={follow} onChange={(e) => setFollow(e.target.value)} />
          </div>
        </Modal>
      )}
      {gallery && (
        <TemplateGallery
          lang={L} custom={custom}
          onClose={() => setGallery(false)}
          onPick={(t) => {
            if (typeof t === 'string') {
              const next = applyTemplate({ ...doc, template_id: t, kind: tplById(t)?.kind ?? 'letter', subject_auto: true, body_auto: true, to_auto: doc.to_auto, heading_auto: true, salutation_auto: true, closing_auto: true }, office, profile);
              setDoc(next);
            } else setDoc(fromCustom(doc, t));
            setDirty(true);
            setGallery(false);
          }}
        />
      )}
      {pick === 'officer' && (
        <PickModal resource="officers" title="Choose officer" onClose={() => setPick(null)}
          onPick={(r) => {
            const pre = doc.lang === 'en' ? '' : 'मा. ';
            const to = [r.name ? `${pre}${r.name}` : '', r.designation ? (r.name ? '' : pre) + String(r.designation) + ',' : '', r.department ? String(r.department) : ''].filter(Boolean).join('\n');
            set({ to, to_auto: false });
          }} />
      )}
      {pick === 'citizen' && (
        <PickModal resource="citizens" title="Fill from a citizen" onClose={() => setPick(null)}
          onPick={(r) => {
            const name = String(r.name ?? ''), addr = [r.address, r.village_ward].filter(Boolean).join(', ');
            const v = { ...doc.values };
            for (const f of tpl?.fields ?? []) {
              if (/(^|_)name$/.test(f.key) && !/(event|scheme|work|road|meeting|deceased|parent|relation)/.test(f.key)) v[f.key] = name;
              if (/address$/.test(f.key) || f.key === 'address') v[f.key] = addr;
            }
            set({ values: v });
          }} />
      )}
    </div>
  );
}

function fromCustom(d: LetterDoc, t: CustomTpl): LetterDoc {
  return { ...d, template_id: 'custom:' + t.id, kind: 'letter', lang: (t.lang as Lang) || d.lang, subject: t.subject ?? '', body: t.body, subject_auto: false, body_auto: false };
}

function Section({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</h3>
        {right}
      </div>
      {children}
    </section>
  );
}

function Labeled({ l, reset, children }: { l: string; reset?: () => void; children: ReactNode }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="label">{l}</label>
        {reset && <button className="mb-1 flex items-center gap-1 text-[11px] font-medium text-brand-700 hover:underline" onClick={reset}><RotateCcw size={11} /> Use format text</button>}
      </div>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange, label, hint, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; disabled?: boolean }) {
  return (
    <label className={`flex items-start gap-3 ${disabled ? 'opacity-60' : 'cursor-pointer'}`}>
      <input type="checkbox" className="mt-1" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span><span className="text-slate-800">{label}</span>{hint && <span className="block text-xs text-slate-500">{hint}</span>}</span>
    </label>
  );
}

/** Shows the A4 page scaled to the available width. */
export function Scaled({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(1);
  const [h, setH] = useState(1123);
  useLayoutEffect(() => {
    const o = outer.current, i = inner.current;
    if (!o || !i) return;
    const ro = new ResizeObserver(() => {
      const w = o.clientWidth - 32;
      const sc = Math.min(1, w / 794);
      setS(sc);
      setH(i.offsetHeight * sc);
    });
    ro.observe(o); ro.observe(i);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={outer} className="px-4 py-4">
      <div style={{ height: h, width: 794 * s }} className="mx-auto">
        <div ref={inner} style={{ transform: `scale(${s})`, transformOrigin: 'top left', width: 794 }} className="shadow-xl ring-1 ring-slate-300/60">
          {children}
        </div>
      </div>
    </div>
  );
}

export function TemplateGallery({ lang, custom, onPick, onClose }: { lang: Lang; custom: CustomTpl[]; onPick: (t: string | CustomTpl) => void; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('all');
  const ql = q.trim().toLowerCase();
  const match = (t: Template) => !ql || Object.values(t.title).some((x) => x.toLowerCase().includes(ql));
  const list = TEMPLATES.filter((t) => (cat === 'all' || t.cat === cat) && match(t));
  const mine = custom.filter((c) => (cat === 'all' || cat === 'mine') && (!ql || c.name.toLowerCase().includes(ql)));
  return (
    <Modal title="Choose a letter format" onClose={onClose} size="xl">
      <div className="mb-3 flex flex-wrap gap-2">
        <input autoFocus className="input max-w-xs" placeholder="Search formats (English / मराठी / हिंदी)" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto">
        {[{ k: 'all', t: { en: 'All', mr: 'सर्व', hi: 'सभी' } }, ...CATEGORIES, { k: 'mine', t: { en: 'My formats', mr: 'माझे नमुने', hi: 'मेरे प्रारूप' } }].map((c) => (
          <button key={c.k} onClick={() => setCat(c.k)} className={`chip shrink-0 cursor-pointer px-3 py-1 ${cat === c.k ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{c.t[lang]}</button>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {cat !== 'mine' && list.map((t) => (
          <button key={t.id} onClick={() => onPick(t.id)} className="group rounded-xl border border-slate-200 p-3 text-left transition hover:border-brand-400 hover:bg-brand-50/60">
            <div className="flex items-start gap-2.5">
              <FileText size={18} className="mt-0.5 shrink-0 text-brand-600" />
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-900">{t.title[lang]}</div>
                <div className="mt-0.5 truncate text-xs text-slate-500">{lang === 'en' ? t.title.mr : t.title.en}</div>
                <div className="mt-1 text-[11px] text-slate-400">{CATEGORIES.find((c) => c.k === t.cat)?.t[lang]} · मराठी · हिंदी · English</div>
              </div>
            </div>
          </button>
        ))}
        {mine.map((c) => (
          <button key={c.id} onClick={() => onPick(c)} className="rounded-xl border border-dashed border-brand-300 p-3 text-left transition hover:bg-brand-50/60">
            <div className="flex items-start gap-2.5">
              <BookmarkPlus size={18} className="mt-0.5 shrink-0 text-brand-600" />
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-900">{c.name}</div>
                <div className="mt-0.5 truncate text-xs text-slate-500">{c.subject}</div>
                <div className="mt-1 text-[11px] text-slate-400">My format · {LANGS.find((l) => l.k === c.lang)?.l ?? ''}</div>
              </div>
            </div>
          </button>
        ))}
      </div>
      {cat === 'mine' && mine.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No saved formats yet. Open any letter and choose “Save as my format” from the ⋯ menu.</p>}
      <p className="mt-4 flex items-center gap-1 text-xs text-slate-500"><ChevronDown size={12} /> All formats are built in and work without AI. Every word stays editable.</p>
    </Modal>
  );
}

/** Cancel instead of delete: the letter and its number stay in the register, with the reason. */
function CancelLetter({ base, id, refNo, onClose, onDone }: { base: string; id: string; refNo?: string | null; onClose: () => void; onDone: (reason: string) => void }) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try { await api.post(`${base}/letters/${id}/cancel`, { reason }); onDone(reason); } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  return (
    <Modal title="Cancel this letter" onClose={onClose}
      footer={<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Keep it</button><button className="btn-primary bg-none bg-red-600 hover:bg-red-700" form="cancel-letter" disabled={busy || reason.trim().length < 3}>{busy ? 'Cancelling…' : 'Cancel letter'}</button></div>}>
      <form id="cancel-letter" onSubmit={go} className="space-y-3">
        <ErrorNote error={error} />
        <p className="text-sm text-slate-600">Letters are never deleted, so the office keeps a full record. A cancelled letter stays in the list and{refNo ? <> its outward number <b>{refNo}</b> stays in the register marked cancelled</> : ' is marked cancelled'}. Nobody can edit it after this.</p>
        <div>
          <label className="label">Why is it cancelled? *</label>
          <textarea className="input min-h-20" autoFocus value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Wrong officer address; a corrected letter was sent as No. 28/2026" />
        </div>
      </form>
    </Modal>
  );
}

/** Who created, numbered, changed, sent or cancelled the letter, and the earlier text of a numbered letter. */
function LetterHistory({ base, id, onClose }: { base: string; id: string; onClose: () => void }) {
  const [d, setD] = useState<{ activity: Row[]; revisions: Row[] } | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { api.get<{ activity: Row[]; revisions: Row[] }>(`${base}/letters/${id}/history`).then(setD).catch(() => setD({ activity: [], revisions: [] })); }, [base, id]);
  const when = (s: unknown) => fmtDateTime(String(s).replace(' ', 'T') + 'Z');
  return (
    <Drawer title="History of changes" subtitle="Kept for every letter. It cannot be edited." onClose={onClose}>
      {!d ? <Spinner /> : (
        <div className="space-y-5">
          <ol className="relative space-y-3 border-l-2 border-slate-100 pl-4">
            {d.activity.length === 0 && <li className="text-sm text-slate-500">No changes recorded yet.</li>}
            {d.activity.map((a, i) => (
              <li key={i} className="text-sm">
                <span className="absolute -left-[5px] mt-1.5 h-2 w-2 rounded-full bg-brand-500" />
                <div className="text-xs text-slate-400">{when(a.created_at)}</div>
                <div><b>{String(a.full_name ?? 'Platform admin')}</b> <span className="text-slate-600">{ACTION_L[String(a.action)] ?? label(a.action)}</span></div>
                {a.summary ? <div className="text-xs text-slate-500">{String(a.summary)}</div> : null}
              </li>
            ))}
          </ol>
          {d.revisions.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold">Earlier versions of the numbered letter</h4>
              <div className="space-y-2">
                {d.revisions.map((r) => (
                  <div key={r.id} className="rounded-xl border border-slate-200">
                    <button className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm" onClick={() => setOpen(open === r.id ? null : r.id)}>
                      <span>Before the change on <b>{when(r.created_at)}</b> by {String(r.full_name ?? '')}</span>
                      <span className="text-xs text-brand-700">{open === r.id ? 'Hide' : 'Show text'}</span>
                    </button>
                    {open === r.id && <div className="whitespace-pre-wrap border-t border-slate-100 bg-slate-50 px-3 py-2 text-[13px] text-slate-700"><b>{String(r.subject ?? '')}</b>{'\n'}{String(r.addressed_to ?? '')}{'\n\n'}{String(r.body ?? '')}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
}
const ACTION_L: Record<string, string> = { create: 'created the letter', update: 'changed the letter', finalize: 'gave the outward number', cancel: 'cancelled the letter', admin_delete: 'deleted the letter' };
