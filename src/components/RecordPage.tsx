import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, Camera, Download, FileUp, ImagePlus, Pencil, Plus, Printer, Search, SlidersHorizontal, Trash2, X } from 'lucide-react';
import { api, ApiError, CHANGED_EVENT, fileUrl, fmtDate, fmtDateTime, inr, label, uploadFile, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { RESOURCE_FEATURE } from '../../shared/features';
import { useBrand } from '../lib/brand';
import { downloadText, formatDate, parseCsv, toCsv, todayIso } from '../lib/format';
import { Chip, Drawer, Empty, ErrorNote, KV, Modal, PageHeader, Spinner, printContent, toast } from './ui';
import { Attachments } from './Attachments';
import { PhotoStrip } from './PhotoStrip';
import { ReportHeader } from '../letters/Sheet';
import { WaIcon, WhatsAppShare, type WaMsgs } from './WhatsApp';
import { lhFor } from '../lib/profile';
import { planLine } from '../lib/phone';
import { useRefresh } from '../lib/refresh';
import { PickContact } from './PickContact';
import { QueuedMark } from './Offline'; // offline feature: "waiting to upload" mark on rows made without network
import { T, type L3, type Lang } from '../../shared/library/types';

export type Field = {
  key: string;
  label: string;
  /** 'photo': one optional picture taken with the camera or chosen from the gallery; stored as `key` (file key) and `nameKey` (file name). */
  type?: 'text' | 'textarea' | 'number' | 'date' | 'datetime' | 'select' | 'checkbox' | 'tel' | 'email' | 'file' | 'url' | 'time' | 'photo';
  options?: string[];
  optionLabels?: Record<string, string>;
  suggest?: string[];
  required?: boolean;
  placeholder?: string;
  full?: boolean;
  default?: () => unknown;
  hint?: string;
  /** Saved with the record but not shown in the form. */
  hidden?: boolean;
  /** An Indian mobile number (10 digits, starting 6 to 9): checked in the form and in Excel import. Use with type 'tel'; pair with `mobile` on the resource in worker/resources.ts. */
  mobile?: boolean;
  /** For type 'photo': the column for the file name. Defaults to the key with "_key" changed to "_name". */
  nameKey?: string;
};

export type Column = {
  key: string;
  label: string;
  render?: (row: Row) => ReactNode;
  chip?: boolean;
  className?: string;
  text?: (row: Row) => string;
};

export type PhotoSlot = { tag: string; label: string; max?: number; hint?: string };

export type RecordPageProps = {
  resource: string;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  /** One record, e.g. "Citizen". A three-language text is best: the add button reads naturally in each language. */
  singular: string | L3;
  fields: Field[];
  columns: Column[];
  filters?: { key: string; label: string; options: string[]; labels?: Record<string, string> }[];
  extraActions?: ReactNode;
  rowActions?: (row: Row, reload: () => void) => ReactNode;
  onRowClick?: (row: Row) => void;
  header?: (rows: Row[], total: number) => ReactNode;
  query?: Record<string, string>;
  emptyText?: string;
  dateFilter?: string;
  attachments?: boolean;
  /** Named photo places on a record, e.g. "Programme photos" (at most `max`, 3 by default). Shown above the general files list. */
  photoSlots?: PhotoSlot[];
  importable?: boolean;
  detail?: (row: Row, reload: () => void, close: () => void) => ReactNode;
  detailActions?: (row: Row, reload: () => void, close: () => void) => ReactNode;
  initial?: () => Record<string, unknown>;
  pageSize?: number;
  below?: (rows: Row[]) => ReactNode;
  /** Use your own add screen instead of the standard form. */
  onAdd?: () => void;
  hideHeader?: boolean;
  /** Change this to reload the list. */
  reloadKey?: unknown;
  /** Called after a record is added, changed or deleted. */
  onChanged?: () => void;
  /** WhatsApp button on a record. By default it appears when the record has a mobile number. */
  whatsapp?: false | ((row: Row, sign: string) => WaShare | null);
  /** Top of the record panel in place of the plain list of fields (e.g. a profile card). */
  card?: (row: Row) => ReactNode;
  /** Draw each row of the phone list yourself (tapping the row opens the record). Wider screens keep the table. */
  phoneRow?: (row: Row) => ReactNode;
};
export type WaShare = { phone?: string; messages: WaMsgs; title?: string };

// ---------- Words of the list screen, in three languages ----------
const RX = {
  search: T('Search…', 'शोधा…', 'खोजें…'),
  all: T('all', 'सर्व', 'सभी'),
  showAll: T('Show all', 'सर्व दाखवा', 'सब दिखाएँ'),
  filters: T('Choose what to show', 'काय दाखवायचे ते निवडा', 'क्या दिखाना है चुनें'),
  importBtn: T('From Excel', 'Excel मधून', 'Excel से'),
  importTitle: T('Add many at once from an Excel sheet (CSV)', 'Excel शीटमधून (CSV) एकदम अनेक जोडा', 'Excel शीट (CSV) से एक साथ कई जोड़ें'),
  excelLocked: T('Excel download is in the City plan and above. Upgrade on the Plan and billing page.', 'Excel डाउनलोड City प्लॅन व त्यावरील प्लॅनमध्ये आहे. प्लॅन आणि बिल पानावर अपग्रेड करा.', 'Excel डाउनलोड City प्लान और उससे ऊपर में है. प्लान और बिल पेज पर अपग्रेड करें.'),
  excelTitle: T('Download for Excel', 'Excel साठी डाउनलोड करा', 'Excel के लिए डाउनलोड करें'),
  print: T('Print', 'प्रिंट', 'प्रिंट'),
  printTitle: T('Print list', 'यादी प्रिंट करा', 'सूची प्रिंट करें'),
  noMatch: T('Nothing matches your search or filters.', 'शोध किंवा निवडीशी जुळणारे काही नाही.', 'खोज या चुनाव से मेल खाता कुछ नहीं.'),
  showMore: T('Show more', 'आणखी दाखवा', 'और दिखाएँ'),
  edit: T('Edit', 'बदला', 'बदलें'),
  del: T('Delete', 'काढून टाका', 'हटाएँ'),
  delAsk: T('Delete this record? This cannot be undone.', 'ही नोंद काढून टाकायची? ती परत आणता येणार नाही.', 'यह प्रविष्टि हटाएँ? इसे वापस नहीं लाया जा सकता.'),
  deleted: T('Deleted', 'काढून टाकले', 'हटा दिया'),
  saved: T('Saved', 'जतन केले', 'सहेजा गया'),
  token: T('Token', 'टोकन', 'टोकन'),
  added: T('Added', 'जोडले', 'जोड़ा'),
  addedOn: T('Added on', 'जोडल्याची तारीख', 'जोड़ने की तारीख़'),
  file: T('File', 'फाईल', 'फ़ाइल'),
  open: T('Open', 'उघडा', 'खोलें'),
  yes: T('Yes', 'हो', 'हाँ'),
  no: T('No', 'नाही', 'नहीं'),
  saving: T('Saving…', 'जतन होत आहे…', 'सहेज रहे हैं…'),
  notSet: T('Not chosen', 'निवडलेले नाही', 'नहीं चुना'),
  current: T('Current file:', 'सध्याची फाईल:', 'मौजूदा फ़ाइल:'),
  from: T('From', 'पासून', 'से'),
  to: T('To', 'पर्यंत', 'तक'),
  records: T('records', 'नोंदी', 'प्रविष्टियाँ'),
  cancel: T('Cancel', 'रद्द करा', 'रद्द करें'),
  save: T('Save', 'जतन करा', 'सहेजें'),
  saveAnyway: T('Save anyway', 'तरीही जतन करा', 'फिर भी सहेजें'),
  mobileNeeded: T('Enter the 10-digit mobile number.', '10 अंकी मोबाईल नंबर लिहा.', '10 अंकों का मोबाइल नंबर लिखें.'),
  mobileWrong: T('This mobile number is not right. It should have 10 digits and start with 6, 7, 8 or 9.', 'हा मोबाईल नंबर बरोबर नाही. तो 10 अंकी असावा आणि 6, 7, 8 किंवा 9 ने सुरू व्हावा.', 'यह मोबाइल नंबर सही नहीं है. यह 10 अंकों का हो और 6, 7, 8 या 9 से शुरू हो.'),
  mobileOld: T('This entry has no mobile number yet. Add it to save the changes.', 'या नोंदीत अजून मोबाईल नंबर नाही. बदल जतन करण्यासाठी तो लिहा.', 'इस प्रविष्टि में अभी मोबाइल नंबर नहीं है. बदलाव सहेजने के लिए उसे लिखें.'),
  takePhoto: T('Take photo', 'फोटो काढा', 'फ़ोटो लें'),
  gallery: T('Gallery', 'गॅलरी', 'गैलरी'),
  removePhoto: T('Remove photo', 'फोटो हटवा', 'फ़ोटो हटाएँ'),
  photoOptional: T('Optional', 'हवा असल्यास', 'चाहें तो'),
  photoBad: T('This photo could not be opened. Please choose another.', 'हा फोटो उघडला नाही. कृपया दुसरा निवडा.', 'यह फ़ोटो नहीं खुली. कृपया दूसरी चुनें.'),
  waTitle: T('Send on WhatsApp', 'WhatsApp वर पाठवा', 'WhatsApp पर भेजें'),
  noAccess: T('This list is not open for your role. Ask the leader or PA if you need it.', 'ही यादी तुमच्या भूमिकेसाठी खुली नाही. गरज असल्यास नेते किंवा स्वीय सहायकांना विचारा.', 'यह सूची आपकी भूमिका के लिए खुली नहीं है. ज़रूरत हो तो नेता या निजी सहायक से पूछें.'),
};
/** Marks a list this role may not open (said in the person's language when shown). */
const NO_ACCESS = '\u0000no-access';
const lx = (lang: string): Lang => (lang === 'mr' || lang === 'hi' ? lang : 'en');
/** A singular name given as plain text (already in the person's language) or in three languages. */
const nameIn = (s: string | L3, L: Lang) => (typeof s === 'string' ? s : s[L] || s.en);
const addText = (s: string, L: Lang) => (L === 'mr' ? `${s} जोडा` : L === 'hi' ? `${s} जोड़ें` : `Add ${s.toLowerCase()}`);
const editText = (s: string, L: Lang) => (L === 'mr' ? `${s} बदला` : L === 'hi' ? `${s} बदलें` : `Edit ${s.toLowerCase()}`);
const showingText = (n: number, t: number, L: Lang) => (L === 'mr' ? `${t} पैकी ${n} दाखवले` : L === 'hi' ? `${t} में से ${n} दिखाए` : `Showing ${n} of ${t}`);
const sameText = (p: { name: string; phone: string; village: string }, L: Lang) => {
  const who = [p.name, p.village, p.phone].filter(Boolean).join(', ');
  return T(`${who} is already in your citizens. If this is a different person, add their own mobile number or village. Or tap Save anyway.`,
    `${who} आधीच नागरिकांमध्ये आहे. ही वेगळी व्यक्ती असल्यास तिचा स्वतःचा मोबाईल नंबर किंवा गाव लिहा. किंवा "तरीही जतन करा" दाबा.`,
    `${who} पहले से नागरिकों में हैं. अगर यह अलग व्यक्ति है तो उनका अपना मोबाइल नंबर या गाँव लिखें. या "फिर भी सहेजें" दबाएँ.`)[L];
};
const dupText = (names: string, L: Lang) => T(`This number is already saved for: ${names}. You can still save.`, `हा नंबर आधीच यांच्या नावे जतन आहे: ${names}. तरीही जतन करू शकता.`, `यह नंबर पहले से इनके नाम सहेजा है: ${names}. फिर भी सहेज सकते हैं.`)[L];
/** 10 digits (a leading +91 or 0 is dropped), or '' when nothing was typed. */
const mobile10 = (v: unknown) => { const d = String(v ?? '').replace(/\D/g, ''); return d.length === 12 && d.startsWith('91') ? d.slice(2) : d.length === 11 && d.startsWith('0') ? d.slice(1) : d; };
const validMobile = (v: string) => /^[6-9]\d{9}$/.test(v);
const photoName = (f: Field) => f.nameKey ?? f.key.replace(/_key$/, '') + '_name';
/** A date in the person's language ("5 डिसेंबर 2026"); a saved time counts on this phone's own day. English keeps the short style. */
function dateIn(v: unknown, L: Lang): string {
  const s = String(v ?? '');
  if (!s || L === 'en') return fmtDate(v);
  if (s.length <= 10) return formatDate(s, L, 'long');
  const d = new Date(/[TZ]/.test(s) ? s : s.replace(' ', 'T') + 'Z');
  if (isNaN(d.getTime())) return s;
  return formatDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, L, 'long');
}
function dateTimeIn(v: unknown, L: Lang): string {
  if (!v || L === 'en') return fmtDateTime(v);
  const d = new Date(String(v));
  return isNaN(d.getTime()) ? String(v) : `${dateIn(v, L)}, ${d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`;
}

/** Plain greeting in three languages, signed by the office. */
export function greetMsgs(name: string, sign: string, body: Partial<Record<'mr' | 'hi' | 'en', string>> = {}): WaMsgs {
  const n = name.trim();
  return {
    mr: `नमस्कार${n ? ` ${n} जी` : ''},\n\n${body.mr ?? ''}\n\n- ${sign}`,
    hi: `नमस्ते${n ? ` ${n} जी` : ''},\n\n${body.hi ?? ''}\n\n- ${sign}`,
    en: `Namaskar${n ? ` ${n} ji` : ''},\n\n${body.en ?? ''}\n\n- ${sign}`,
  };
}

export function fmtValue(f: Field | undefined, v: unknown, L: Lang = 'en'): ReactNode {
  if (v === null || v === undefined || v === '') return null;
  switch (f?.type) {
    case 'date': return dateIn(v, L);
    case 'datetime': return dateTimeIn(v, L);
    case 'checkbox': return Number(v) ? RX.yes[L] : RX.no[L];
    case 'photo': return null;
    case 'select': return f.optionLabels?.[String(v)] ?? label(v);
    case 'number': return f.label.includes('₹') ? inr(v) : Number(v).toLocaleString('en-IN');
    case 'tel': return <a className="text-brand-700 hover:underline" href={`tel:${v}`}>{String(v)}</a>;
    case 'email': return <a className="text-brand-700 hover:underline" href={`mailto:${v}`}>{String(v)}</a>;
    case 'url': return /^https?:\/\//.test(String(v)) ? <a className="text-brand-700 hover:underline" href={String(v)} target="_blank" rel="noreferrer">{String(v)}</a> : String(v);
    default: return String(v);
  }
}

export function RecordPage(p: RecordPageProps) {
  const { base, mayRes, office } = useOffice();
  const { lang } = useSession();
  const L = lx(lang);
  const one = nameIn(p.singular, L);
  const brand = useBrand();
  const [sp, setSp] = useSearchParams();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Record<string, string>>({});
  const [range, setRange] = useState({ from: '', to: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const [viewing, setViewing] = useState<Row | null>(null);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wa, setWa] = useState<WaShare | null>(null);
  const size = p.pageSize ?? 50;

  const qs = useMemo(() => {
    const u = new URLSearchParams({ ...(p.query ?? {}), ...Object.fromEntries(Object.entries(filter).filter(([, v]) => v)) });
    if (q) u.set('q', q);
    if (range.from) u.set('from', range.from);
    if (range.to) u.set('to', range.to);
    return u.toString();
  }, [q, filter, p.query, range]);

  const load = useCallback(async (more = false) => {
    try {
      const off = more ? rowsRef.current?.length ?? 0 : 0;
      const r = await api.get<{ items: Row[]; total: number }>(`${base}/r/${p.resource}?${qs}&limit=${size}&offset=${off}`);
      setRows((x) => (more ? [...(x ?? []), ...r.items] : r.items));
      setTotal(r.total ?? r.items.length);
      setError(null);
    } catch (e) {
      // Keep what is already on screen (e.g. the network went away); a list this role may not open says so plainly.
      setError(e instanceof ApiError && e.status === 403 ? NO_ACCESS : (e as Error).message);
      setRows((x) => x ?? []);
    }
  }, [base, p.resource, qs, size]);
  const rowsRef = useRef(rows);
  rowsRef.current = rows;

  useEffect(() => {
    const h = setTimeout(() => load(), q ? 250 : 0);
    return () => clearTimeout(h);
  }, [load, q, p.reloadKey]);
  // Other parts of the app (voice entry, upload after reconnect) announce saved records with notifyChanged(); reload when it is ours.
  useEffect(() => {
    const h = (e: Event) => { if ((e as CustomEvent<{ resource?: string }>).detail?.resource === p.resource) load(); };
    window.addEventListener(CHANGED_EVENT, h);
    return () => window.removeEventListener(CHANGED_EVENT, h);
  }, [load, p.resource]);
  // Back in the app: show what others added or changed meanwhile. As many rows as are on screen, so the list does not jump.
  useRefresh(() => {
    const n = rowsRef.current?.length ?? 0;
    if (n <= size) load();
    else api.get<{ items: Row[]; total: number }>(`${base}/r/${p.resource}?${qs}&limit=${n}&offset=0`).then((r) => { setRows(r.items); setTotal(r.total); }).catch(() => {});
    if (viewing) refreshOpen(viewing.id);
  });

  // Deep links: ?new=1 opens the add form, ?open=<id> opens a record.
  useEffect(() => {
    // The add form only for people who may add this kind of record (others would fill a form the server refuses).
    if (sp.get('new') === '1') { if (mayRes(p.resource, 'write')) { if (p.onAdd) p.onAdd(); else setEditing('new'); } sp.delete('new'); setSp(sp, { replace: true }); }
    const open = sp.get('open');
    if (open) {
      api.get<{ item: Row }>(`${base}/r/${p.resource}/${open}`).then((r) => (p.onRowClick ? p.onRowClick(r.item) : setViewing(r.item))).catch(() => {});
      sp.delete('open'); setSp(sp, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sp]);

  // Add, edit and delete buttons follow what the server lets this person do with this record type (shared/access.ts).
  const writable = mayRes(p.resource, 'write');
  const deletable = mayRes(p.resource, 'remove');
  // The answer may come late on a weak network: it counts only while that record is still open, so a closed or deleted one stays closed.
  const refreshOpen = (id: string, gone?: () => void) => { api.get<{ item: Row }>(`${base}/r/${p.resource}/${id}`).then((r) => setViewing((v) => (v?.id === id ? r.item : v))).catch(() => gone?.()); };
  const reload = () => { load(); if (viewing) refreshOpen(viewing.id, () => setViewing((v) => (v?.id === viewing.id ? null : v))); };
  const activeFilters = Object.values(filter).filter(Boolean).length + (range.from || range.to ? 1 : 0);

  const textOf = (c: Column, r: Row) => {
    if (c.text) return c.text(r);
    const f = p.fields.find((x) => x.key === c.key);
    const v = r[c.key];
    if (f?.type === 'date') return dateIn(v, L);
    if (f?.type === 'datetime') return dateTimeIn(v, L);
    if (f?.type === 'select') return f.optionLabels?.[String(v)] ?? label(v);
    if (f?.type === 'checkbox') return v === null || v === undefined ? '' : Number(v) ? RX.yes[L] : RX.no[L];
    return v === null || v === undefined ? '' : String(v);
  };

  async function allRows() {
    const r = await api.get<{ items: Row[] }>(`${base}/r/${p.resource}?${qs}&limit=2000`);
    return r.items;
  }
  async function exportCsv() {
    // Excel opens from the City plan; entries of a feature the plan has closed can always be taken out (shared/features.ts).
    if (office.locked?.includes('excel') && !office.locked.includes(RESOURCE_FEATURE[p.resource] ?? '')) { toast(planLine(RX.excelLocked[L]), 'error'); return; }
    try {
      const items = await allRows();
      const cols = p.fields.filter((f) => f.type !== 'file' && f.type !== 'photo').map((f) => ({ key: f.key, label: f.label, value: (r: Record<string, unknown>) => f.type === 'select' ? (f.optionLabels?.[String(r[f.key])] ?? r[f.key]) : r[f.key] }));
      const extra = ['ref_no', 'token_no', 'voucher_no'].filter((k) => items[0] && k in items[0]).map((k) => ({ key: k, label: label(k) }));
      downloadText(`${p.title.replace(/[^\wऀ-ॿ]+/g, '-')}-${todayIso()}.csv`, toCsv(items, [...extra, ...cols, { key: 'created_at', label: RX.addedOn[L] }]), 'text/csv;charset=utf-8');
    } catch (e) { toast((e as Error).message, 'error'); }
  }
  async function printList() {
    const items = await allRows();
    printContent(
      <div className="sheet" style={{ fontFamily: 'var(--font-sans)', fontSize: '9.5pt', lineHeight: 1.4 }}>
        <ReportHeader office={brand.office} title={p.title} sub={`${items.length} ${RX.records[L]} · ${dateIn(todayIso(), L)}`} />
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>{['#', ...p.columns.map((c) => c.label)].map((h) => <th key={h} style={{ textAlign: 'left', borderBottom: '1.5px solid #333', padding: '4px 6px' }}>{h}</th>)}</tr></thead>
          <tbody>{items.map((r, i) => (
            <tr key={r.id}><td style={{ borderBottom: '1px solid #ddd', padding: '4px 6px', verticalAlign: 'top' }}>{i + 1}</td>
              {p.columns.map((c) => <td key={c.key} style={{ borderBottom: '1px solid #ddd', padding: '4px 6px', verticalAlign: 'top' }}>{textOf(c, r)}</td>)}</tr>
          ))}</tbody>
        </table>
      </div>,
    );
  }

  const open = (r: Row) => (p.onRowClick ? p.onRowClick(r) : setViewing(r));

  return (
    <div>
      {!p.hideHeader && <PageHeader
        title={p.title}
        subtitle={p.subtitle}
        icon={p.icon}
        actions={
          <>
            {p.extraActions}
            {writable && (
              <button className="btn-primary" onClick={() => (p.onAdd ? p.onAdd() : setEditing('new'))}>
                <Plus size={16} /> {addText(one, L)}
              </button>
            )}
          </>
        }
      />}
      {p.header && rows && p.header(rows, total)}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[12rem] flex-1 sm:max-w-xs">
          <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
          <input className="input pl-9" placeholder={RX.search[L]} aria-label={RX.search[L]} value={q} onChange={(e) => setQ(e.target.value)} />
          {q && <button className="absolute right-0.5 top-0.5 flex h-9 w-9 items-center justify-center text-slate-400 hover:text-slate-600" onClick={() => setQ('')} aria-label={RX.showAll[L]}><X size={16} /></button>}
        </div>
        <div className="hidden flex-wrap gap-2 md:flex">
          {p.filters?.map((f) => (
            <select key={f.key} className="input w-auto" value={filter[f.key] ?? ''} onChange={(e) => setFilter({ ...filter, [f.key]: e.target.value })} aria-label={f.label}>
              <option value="">{f.label}: {RX.all[L]}</option>
              {f.options.map((o) => <option key={o} value={o}>{f.labels?.[o] ?? label(o)}</option>)}
            </select>
          ))}
          {p.dateFilter && (
            <div className="flex items-center gap-1 text-sm text-slate-500">
              <input type="date" className="input w-auto" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} title={RX.from[L]} aria-label={RX.from[L]} />
              <span>-</span>
              <input type="date" className="input w-auto" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} title={RX.to[L]} aria-label={RX.to[L]} />
            </div>
          )}
        </div>
        {(p.filters?.length || p.dateFilter) ? (
          <button className="btn-outline md:hidden" onClick={() => setShowFilters((s) => !s)} aria-label={RX.filters[L]} title={RX.filters[L]} aria-expanded={showFilters}><SlidersHorizontal size={16} />{activeFilters ? ` ${activeFilters}` : ''}</button>
        ) : null}
        {activeFilters > 0 && <button className="btn-ghost btn-sm" onClick={() => { setFilter({}); setRange({ from: '', to: '' }); }}>{RX.showAll[L]}</button>}
        <div className="ml-auto flex gap-1">
          {p.importable && writable && <button className="btn-ghost btn-sm min-h-10" onClick={() => setImporting(true)} title={RX.importTitle[L]} aria-label={RX.importTitle[L]}><FileUp size={15} /><span className="hidden sm:inline">{RX.importBtn[L]}</span></button>}
          <button className="btn-ghost btn-sm min-h-10" onClick={exportCsv} title={RX.excelTitle[L]} aria-label={RX.excelTitle[L]}><Download size={15} /><span className="hidden sm:inline">Excel</span></button>
          <button className="btn-ghost btn-sm min-h-10" onClick={printList} title={RX.printTitle[L]} aria-label={RX.printTitle[L]}><Printer size={15} /><span className="hidden sm:inline">{RX.print[L]}</span></button>
        </div>
      </div>
      {showFilters && (
        <div className="card mb-3 grid gap-2 p-3 md:hidden">
          {p.filters?.map((f) => (
            <select key={f.key} className="input" value={filter[f.key] ?? ''} onChange={(e) => setFilter({ ...filter, [f.key]: e.target.value })} aria-label={f.label}>
              <option value="">{f.label}: {RX.all[L]}</option>
              {f.options.map((o) => <option key={o} value={o}>{f.labels?.[o] ?? label(o)}</option>)}
            </select>
          ))}
          {p.dateFilter && (
            <div className="grid grid-cols-2 gap-2">
              <input type="date" className="input" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} aria-label={RX.from[L]} />
              <input type="date" className="input" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} aria-label={RX.to[L]} />
            </div>
          )}
        </div>
      )}
      <ErrorNote error={error === NO_ACCESS ? RX.noAccess[L] : error} />
      {rows === null ? (
        <Spinner />
      ) : rows.length === 0 ? (error ? null :
        <Empty action={writable && !q && !activeFilters ? <button className="btn-primary" onClick={() => (p.onAdd ? p.onAdd() : setEditing('new'))}><Plus size={16} /> {addText(one, L)}</button> : undefined}>
          {q || activeFilters ? RX.noMatch[L] : p.emptyText ?? T(`No ${p.title.toLowerCase()} yet.`, `${p.title}: अजून एकही नोंद नाही.`, `${p.title}: अभी कोई प्रविष्टि नहीं.`)[L]}
        </Empty>
      ) : (
        <>
          <div className="card hidden overflow-x-auto sm:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  {p.columns.map((c) => <th key={c.key} className={`px-3 py-2.5 font-semibold ${c.className ?? ''}`}>{c.label}</th>)}
                  {p.rowActions && <th className="px-3 py-2" />}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.id} className="cursor-pointer hover:bg-brand-50/40" onClick={() => open(r)}>
                    {p.columns.map((c, ci) => (
                      <td key={c.key} className={`px-3 py-2.5 align-top ${c.className ?? ''}`}>
                        {c.render ? c.render(r) : c.chip ? <Chip value={r[c.key]} /> : textOf(c, r)}
                        {ci === 0 && <QueuedMark row={r} /* offline feature */ />}
                      </td>
                    ))}
                    {p.rowActions && <td className="whitespace-nowrap px-3 py-2 text-right" onClick={(e) => e.stopPropagation()}>{p.rowActions(r, load)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card divide-y divide-slate-100 sm:hidden">
            {rows.map((r) => p.phoneRow ? (
              <div key={r.id} className="cursor-pointer px-3 py-2.5" onClick={() => open(r)}>
                {p.phoneRow(r)}
                <QueuedMark row={r} /* offline feature */ />
              </div>
            ) : (
              <div key={r.id} className="px-3 py-3" onClick={() => open(r)}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 text-sm">{p.columns[0].render ? p.columns[0].render(r) : <span className="font-medium">{textOf(p.columns[0], r)}</span>}</div>
                  {p.columns.filter((c) => c.chip).slice(0, 2).map((c) => <Chip key={c.key} value={r[c.key]} text={c.text?.(r)} />)}
                </div>
                <QueuedMark row={r} /* offline feature */ />
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-500">
                  {p.columns.slice(1).filter((c) => !c.chip).map((c) => { const v = textOf(c, r); return v ? <span key={c.key}>{v}</span> : null; })}
                </div>
                {p.rowActions && <div className="mt-2 flex gap-2" onClick={(e) => e.stopPropagation()}>{p.rowActions(r, load)}</div>}
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>{showingText(rows.length, total, L)}</span>
            {rows.length < total && <button className="btn-outline btn-sm min-h-10" onClick={() => load(true)}>{RX.showMore[L]}</button>}
          </div>
          {p.below?.(rows)}
        </>
      )}

      {wa && <WhatsAppShare title={wa.title ?? RX.waTitle[L]} phone={wa.phone} messages={wa.messages} defaultLang={L} onClose={() => setWa(null)} />}
      {viewing && (
        <Drawer
          title={String(viewing.name || viewing.title || viewing.subject || viewing.full_name || viewing.description || viewing[p.columns[0].key] || one).slice(0, 120)}
          subtitle={[viewing.ref_no, viewing.token_no ? `${RX.token[L]} ${viewing.token_no}` : null, viewing.voucher_no, viewing.created_at ? `${RX.added[L]} ${dateIn(viewing.created_at, L)}` : null].filter(Boolean).join(' · ')}
          onClose={() => setViewing(null)}
          actions={<>
            {(() => {
              if (p.whatsapp === false) return null;
              const sign = lhFor(brand.profile, brand.office, 'mr').name || brand.office.leader_name || brand.office.name;
              const telKey = p.fields.find((f) => f.type === 'tel' && viewing[f.key])?.key;
              const share = p.whatsapp ? p.whatsapp(viewing, String(sign ?? '')) : telKey ? { phone: String(viewing[telKey]), messages: greetMsgs(String(viewing.name ?? viewing.full_name ?? viewing.citizen_name ?? ''), String(sign ?? '')) } : null;
              return share ? <button className="btn-wa btn-sm" onClick={() => setWa(share)}><WaIcon size={15} /> WhatsApp</button> : null;
            })()}
            {writable && <button className="btn-outline btn-sm" onClick={() => setEditing(viewing)}><Pencil size={14} /> {RX.edit[L]}</button>}
            {p.detailActions?.(viewing, reload, () => setViewing(null))}
            {deletable && (
              <button className="btn-danger btn-sm ml-auto" onClick={async () => {
                if (!confirm(RX.delAsk[L])) return;
                try { await api.del(`${base}/r/${p.resource}/${viewing.id}`); setViewing(null); load(); toast(RX.deleted[L]); } catch (e) { toast((e as Error).message, 'error'); }
              }}><Trash2 size={14} /> {RX.del[L]}</button>
            )}
          </>}
        >
          {p.card ? p.card(viewing) : (
            <div className="divide-y divide-slate-100">
              {p.fields.filter((f) => f.type === 'photo' && viewing[f.key]).map((f) => (
                <div key={f.key} className="pb-3"><img src={fileUrl(base, viewing[f.key], true)} alt={f.label} className="h-28 w-28 rounded-2xl bg-slate-100 object-cover" /></div>
              ))}
              {p.fields.filter((f) => f.type !== 'file' && f.type !== 'photo' && !f.hidden).map((f) => <KV key={f.key} k={f.label} v={fmtValue(f, viewing[f.key], L)} />)}
              {viewing.file_key ? <KV k={RX.file[L]} v={<a className="text-brand-700 hover:underline" href={`/api${base}/files/${encodeURIComponent(String(viewing.file_key))}?inline=1`} target="_blank" rel="noreferrer">{String(viewing.file_name ?? RX.open[L])}</a>} /> : null}
            </div>
          )}
          {p.detail && <div className="mt-5">{p.detail(viewing, reload, () => setViewing(null))}</div>}
          {p.photoSlots?.map((ps) => (
            <div key={ps.tag} className="mt-5">
              <PhotoStrip resource={p.resource} recordId={viewing.id} tag={ps.tag} label={ps.label} max={ps.max} hint={ps.hint} canWrite={writable} />
            </div>
          ))}
          {p.attachments !== false && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <Attachments resource={p.resource} recordId={viewing.id} canWrite={writable} />
            </div>
          )}
        </Drawer>
      )}

      {editing && (
        <RecordForm
          resource={p.resource}
          title={editing === 'new' ? addText(one, L) : editText(one, L)}
          fields={p.fields}
          row={editing === 'new' ? null : editing}
          initial={editing === 'new' ? p.initial?.() : undefined}
          canDelete={deletable}
          onClose={() => setEditing(null)}
          onSaved={(id, deleted) => {
            setEditing(null);
            load();
            if (deleted) setViewing(null);
            else if (viewing) refreshOpen(id);
            toast(deleted ? RX.deleted[L] : RX.saved[L]);
            p.onChanged?.();
          }}
        />
      )}
      {importing && <ImportCsv resource={p.resource} fields={p.fields} onClose={() => setImporting(false)} onDone={() => { setImporting(false); load(); }} />}
    </div>
  );
}

export function RecordForm({ resource, title, fields, row, canDelete, onClose, onSaved, initial }: {
  resource: string; title: string; fields: Field[]; row: Row | null; canDelete?: boolean;
  onClose: () => void; onSaved: (id: string, deleted?: boolean) => void; initial?: Record<string, unknown>;
}) {
  const { base } = useOffice();
  const { lang } = useSession();
  const L = lx(lang);
  const [data, setData] = useState<Record<string, unknown>>(() => {
    if (row) return { ...row };
    const d: Record<string, unknown> = { ...(initial ?? {}) };
    for (const f of fields) if (f.default && d[f.key] === undefined) d[f.key] = f.default();
    return d;
  });
  const [file, setFile] = useState<File | null>(null);
  /** New pictures for photo fields: a File, or null when the photo was removed. */
  const [photos, setPhotos] = useState<Record<string, File | null>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bad, setBad] = useState<Record<string, string>>({});
  const [dup, setDup] = useState<{ key: string; phone: string; names: string } | null>(null);
  /** Citizens: the server found the same person already saved (name + mobile, or name + village). `sig` is what was sent. */
  const [same, setSame] = useState<{ sig: string; name: string; phone: string; village: string } | null>(null);
  const saving = useRef(false);
  const personSig = () => [data.name, data.phone, data.village_ward].map((v) => String(v ?? '').trim().toLowerCase()).join('|');
  const mobiles = fields.filter((f) => f.mobile && !f.hidden);
  const oldNoMobile = !!row && mobiles.some((f) => !mobile10(row[f.key]));

  const set = (k: string, v: unknown) => setData((d) => ({ ...d, [k]: v }));
  /** A person chosen from the phone's contacts: the number, and the name where it is still empty ("phone" with "name", "citizen_phone" with "citizen_name"). */
  const fromContact = (f: Field, c: { name: string; phone: string }) => setData((d) => {
    const nameKey = f.key.replace(/phone$/, 'name');
    const fill = nameKey !== f.key && c.name && fields.some((x) => x.key === nameKey) && !d[nameKey];
    return { ...d, [f.key]: c.phone, ...(fill ? { [nameKey]: c.name } : {}) };
  });

  /** Names of other records with this number (a warning only). Nothing without network. */
  async function sameNumber(f: Field, phone: string) {
    try {
      const r = await api.get<{ items: Row[] }>(`${base}/r/${resource}?q=${encodeURIComponent(phone)}&limit=20`);
      const same = r.items.filter((x) => x.id !== row?.id && mobile10(x[f.key]) === phone);
      return same.length ? same.map((x) => String(x.name ?? x.full_name ?? x.title ?? '').trim()).filter(Boolean).slice(0, 3).join(', ') || '…' : null;
    } catch { return null; }
  }
  function mobileError(f: Field, v: unknown) {
    const ph = mobile10(v);
    if (!ph) return f.required || oldNoMobile ? RX.mobileNeeded[L] : null;
    return validMobile(ph) ? null : RX.mobileWrong[L];
  }
  async function checkMobile(f: Field) {
    const err = String(data[f.key] ?? '').trim() ? mobileError(f, data[f.key]) : null;
    setBad((b) => { const n = { ...b }; if (err) n[f.key] = err; else delete n[f.key]; return n; });
    const ph = mobile10(data[f.key]);
    if (err || !ph || (row && mobile10(row[f.key]) === ph)) { if (dup?.key === f.key) setDup(null); return; }
    if (dup?.key === f.key && dup.phone === ph) return;
    const names = await sameNumber(f, ph);
    setDup(names ? { key: f.key, phone: ph, names } : null);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const errs: Record<string, string> = {};
    for (const f of mobiles) { const m = mobileError(f, data[f.key]); if (m) errs[f.key] = m; }
    setBad(errs);
    if (Object.keys(errs).length) return;
    if (saving.current) return; // a second tap while the first is still saving
    saving.current = true;
    setBusy(true);
    try {
      // Same number already in the list: warn once, then "Save anyway" goes ahead.
      for (const f of mobiles) {
        const ph = mobile10(data[f.key]);
        if (!ph || (row && mobile10(row[f.key]) === ph) || (dup?.key === f.key && dup.phone === ph)) continue;
        const names = await sameNumber(f, ph);
        if (names) { setDup({ key: f.key, phone: ph, names }); setBusy(false); return; }
      }
      const payload: Record<string, unknown> = {};
      for (const f of fields) {
        if (f.type === 'file' || f.type === 'photo') continue;
        let v = data[f.key];
        if (f.type === 'number' && v !== '' && v !== undefined && v !== null) v = Number(v);
        if (f.type === 'datetime' && v) v = new Date(String(v)).toISOString();
        if (f.mobile) v = mobile10(v);
        payload[f.key] = v === '' ? null : v;
      }
      for (const f of fields.filter((x) => x.type === 'photo')) {
        if (!(f.key in photos)) continue;
        const pic = photos[f.key];
        if (pic) {
          const up = await uploadFile(base, pic, pic.name || 'photo.jpg');
          payload[f.key] = up.file_key;
          payload[photoName(f)] = up.file_name;
        } else { payload[f.key] = null; payload[photoName(f)] = null; }
      }
      if (file) {
        const up = await uploadFile(base, file);
        payload.file_key = up.file_key;
        payload.file_name = up.file_name;
      }
      if (row) {
        await api.edit(`${base}/r/${resource}/${row.id}`, row, payload);
        onSaved(row.id);
      } else {
        if (same && same.sig === personSig()) payload.allow_duplicate = true;
        const r = await api.post<{ id: string }>(`${base}/r/${resource}`, payload);
        onSaved(r.id);
      }
    } catch (err) {
      const code = err instanceof ApiError ? err.code : undefined;
      if (code === 'citizen_exists') {
        const ex = ((err as ApiError).data?.existing ?? {}) as Record<string, unknown>;
        setSame({ sig: personSig(), name: String(ex.name ?? data.name ?? ''), phone: String(ex.phone ?? ''), village: String(ex.village_ward ?? '') });
        return;
      }
      setError(code === 'mobile_required' ? RX.mobileNeeded[L] : code === 'mobile_invalid' ? RX.mobileWrong[L]
        : code === 'bad_option' ? T('One of the choices is not in the list. Please choose it again from the list and save.', 'एक निवड यादीत नाही. कृपया ती यादीतून पुन्हा निवडा आणि जतन करा.', 'एक चुनाव सूची में नहीं है. कृपया उसे सूची से फिर से चुनें और सहेजें.')[L] // options check
        : (err as Error).message);
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  async function remove() {
    if (!row || !confirm(RX.delAsk[L])) return;
    setBusy(true);
    try {
      await api.del(`${base}/r/${resource}/${row.id}`);
      onSaved(row.id, true);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const warnSame = same && same.sig === personSig() ? same : null;
  const warnDup = dup && mobile10(data[dup.key]) === dup.phone ? dup : null;
  return (
    <Modal title={title} onClose={onClose} wide={fields.filter((f) => !f.hidden).length > 7}
      footer={
        <div className="flex items-center justify-between gap-2">
          <div>{row && canDelete && <button type="button" className="btn-danger" onClick={remove} disabled={busy}><Trash2 size={15} /> {RX.del[L]}</button>}</div>
          <div className="flex gap-2">
            <button type="button" className="btn-ghost" onClick={onClose}>{RX.cancel[L]}</button>
            <button className="btn-primary" form="record-form" disabled={busy}>{busy ? RX.saving[L] : warnDup || warnSame ? RX.saveAnyway[L] : RX.save[L]}</button>
          </div>
        </div>
      }>
      <form id="record-form" onSubmit={save} noValidate={mobiles.length > 0 ? false : undefined}>
        <ErrorNote error={error} />
        {warnSame && <div className="mb-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"><AlertTriangle size={16} className="mt-0.5 shrink-0" />{sameText(warnSame, L)}</div>}
        {oldNoMobile && <div className="mb-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"><AlertTriangle size={16} className="mt-0.5 shrink-0" />{RX.mobileOld[L]}</div>}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {fields.filter((f) => !f.hidden).map((f) => (
            <div key={f.key} className={f.full || f.type === 'textarea' || f.type === 'photo' ? 'sm:col-span-2' : ''}>
              {f.type === 'photo' ? (
                <PhotoField label={f.label} L={L} file={photos[f.key]} url={f.key in photos ? undefined : data[f.key] ? fileUrl(base, data[f.key], true) : undefined}
                  onPick={(pic) => setPhotos((x) => ({ ...x, [f.key]: pic }))} />
              ) : <>
                {f.type !== 'checkbox' && <label className="label" htmlFor={`rf-${f.key}`}>{f.label}{(f.required || (f.mobile && oldNoMobile)) && <span className="text-red-500"> *</span>}</label>}
                {f.mobile ? (
                  <div className="flex items-center gap-1"><input id={`rf-${f.key}`} type="tel" inputMode="tel" autoComplete="off" maxLength={16} className={`input ${bad[f.key] ? 'border-red-400 ring-2 ring-red-100' : ''}`} value={String(data[f.key] ?? '')} placeholder={f.placeholder ?? '98XXXXXXXX'}
                    aria-invalid={!!bad[f.key]} onChange={(e) => { set(f.key, e.target.value); if (bad[f.key]) setBad((b) => { const n = { ...b }; delete n[f.key]; return n; }); }} onBlur={() => checkMobile(f)} />
                    <PickContact L={L} onPick={(c) => { fromContact(f, c); setBad((b) => { const n = { ...b }; delete n[f.key]; return n; }); }} /></div>
                ) : <FieldInput f={f} value={data[f.key]} onChange={(v) => set(f.key, v)} onContact={(c) => fromContact(f, c)} onFile={setFile} current={row?.file_name as string | undefined} id={`rf-${f.key}`} />}
                {bad[f.key] && <p className="mt-1 text-xs font-medium text-red-600">{bad[f.key]}</p>}
                {warnDup?.key === f.key && !bad[f.key] && <p className="mt-1 flex items-start gap-1 text-xs text-amber-800"><AlertTriangle size={13} className="mt-px shrink-0" />{dupText(warnDup.names, L)}</p>}
                {f.hint && <p className="mt-1 text-xs text-slate-500">{f.hint}</p>}
              </>}
            </div>
          ))}
        </div>
      </form>
    </Modal>
  );
}

/** One optional photo: camera or gallery, with a preview. Photos are made smaller when uploaded. */
function PhotoField({ label: l, L, file, url, onPick }: { label: string; L: Lang; file?: File | null; url?: string; onPick: (f: File | null) => void }) {
  const cam = useRef<HTMLInputElement>(null);
  const gal = useRef<HTMLInputElement>(null);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  // Picture links made here are let go when the form closes.
  const made = useRef<string[]>([]);
  useEffect(() => { if (preview) made.current.push(preview); }, [preview]);
  useEffect(() => () => { made.current.forEach((u) => URL.revokeObjectURL(u)); made.current = []; }, []);
  /** The picture that could not be shown (a new pick clears the message). */
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  const src = preview ?? (file === null ? undefined : url);
  const broken = !!src && brokenSrc === src;
  const take = async (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onPick(await profileSize(f)); };
  return (
    <div>
      <div className="label">{l} <span className="font-normal text-slate-400">({RX.photoOptional[L]})</span></div>
      <div className="flex items-center gap-3">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 text-slate-300">
          {src && !broken ? <img src={src} alt="" className="h-full w-full object-cover" onError={() => setBrokenSrc(src)} /> : <Camera size={26} />}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-soft btn-sm min-h-10" onClick={() => cam.current?.click()}><Camera size={15} /> {RX.takePhoto[L]}</button>
          <button type="button" className="btn-outline btn-sm min-h-10" onClick={() => gal.current?.click()}><ImagePlus size={15} /> {RX.gallery[L]}</button>
          {src && <button type="button" className="btn-ghost btn-sm min-h-10 text-red-600 hover:bg-red-50" onClick={() => onPick(null)}><Trash2 size={15} /> {RX.removePhoto[L]}</button>}
        </div>
      </div>
      {broken && <p className="mt-1 text-xs text-red-600">{RX.photoBad[L]}</p>}
      <input ref={cam} type="file" accept="image/*" capture="environment" className="hidden" onChange={take} />
      <input ref={gal} type="file" accept="image/*" className="hidden" onChange={take} />
    </div>
  );
}

/** A profile photo does not need to be big: at most 720 px on the long side, so lists with many photos stay light on mobile data.
 * Anything the browser cannot open (e.g. some HEIC photos) goes as it is; uploadFile handles it. */
async function profileSize(f: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp|heic|heif|avif)$/i.test(f.type)) return f;
  const url = URL.createObjectURL(f);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const s = Math.min(1, 720 / Math.max(img.naturalWidth, img.naturalHeight));
    if (!img.naturalWidth || (s === 1 && f.size < 150 * 1024)) return f;
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
    const ctx = c.getContext('2d');
    if (!ctx) return f;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const b = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/jpeg', 0.84));
    return b && b.size < f.size ? new File([b], 'photo.jpg', { type: 'image/jpeg' }) : f;
  } catch { return f; } finally { URL.revokeObjectURL(url); }
}

function toLocalInput(v: unknown) {
  if (!v) return '';
  const d = new Date(String(v));
  if (isNaN(d.getTime())) return '';
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export function FieldInput({ f, value, onChange, onFile, onContact, current, id }: { f: Field; value: unknown; onChange: (v: unknown) => void; onFile?: (f: File | null) => void; onContact?: (c: { name: string; phone: string }) => void; current?: string; id?: string }) {
  const { lang } = useSession();
  const L = lx(lang);
  const v = value === null || value === undefined ? '' : value;
  const listId = f.suggest?.length ? `sug-${f.key}` : undefined;
  switch (f.type) {
    case 'textarea':
      return <textarea id={id} className="input min-h-24" value={String(v)} placeholder={f.placeholder} required={f.required} onChange={(e) => onChange(e.target.value)} />;
    case 'select':
      return (
        <select id={id} className="input" value={String(v)} required={f.required} onChange={(e) => onChange(e.target.value)}>
          {!f.required && <option value="">{RX.notSet[L]}</option>}
          {f.options?.map((o) => <option key={o} value={o}>{f.optionLabels?.[o] ?? label(o)}</option>)}
        </select>
      );
    case 'checkbox':
      return (
        <label className="flex min-h-10 items-center gap-2 pt-5 text-sm">
          <input id={id} type="checkbox" className="h-5 w-5" checked={!!Number(v) || v === true} onChange={(e) => onChange(e.target.checked ? 1 : 0)} />
          {f.label}
        </label>
      );
    case 'datetime':
      return <input id={id} type="datetime-local" className="input" value={toLocalInput(v)} required={f.required} onChange={(e) => onChange(e.target.value)} />;
    case 'file':
      return (
        <div>
          <input id={id} type="file" className="input" onChange={(e) => onFile?.(e.target.files?.[0] ?? null)} />
          {current && <p className="mt-1 text-xs text-slate-500">{RX.current[L]} {current}</p>}
        </div>
      );
    case 'tel':
      return (
        <div className="flex items-center gap-1">
          <input id={id} type="tel" inputMode="tel" className="input" value={String(v)} placeholder={f.placeholder} required={f.required} onChange={(e) => onChange(e.target.value)} />
          <PickContact L={L} onPick={(c) => (onContact ? onContact(c) : onChange(c.phone))} />
        </div>
      );
    case 'photo':
      return null; // drawn by RecordForm (needs the office for the preview)
    default:
      return (
        <>
          <input
            id={id}
            type={f.type ?? 'text'}
            className="input"
            value={String(v)}
            placeholder={f.placeholder}
            required={f.required}
            list={listId}
            inputMode={f.type === 'number' ? 'decimal' : undefined}
            step={f.type === 'number' ? 'any' : undefined}
            min={f.type === 'number' ? 0 : undefined}
            onChange={(e) => onChange(e.target.value)}
          />
          {listId && <datalist id={listId}>{f.suggest!.map((s) => <option key={s} value={s} />)}</datalist>}
        </>
      );
  }
}

// ---------- Import from Excel ----------
const IX = {
  title: T('Add from Excel', 'Excel मधून जोडा', 'Excel से जोड़ें'),
  how: T('In Excel, choose File › Save As › CSV UTF-8, then pick the file here. The first row must have column headings like:', 'Excel मध्ये File › Save As › CSV UTF-8 निवडा, मग ती फाईल येथे निवडा. पहिल्या ओळीत स्तंभांची नावे असावीत, उदा.:', 'Excel में File › Save As › CSV UTF-8 चुनें, फिर वह फ़ाइल यहाँ चुनें. पहली पंक्ति में कॉलम के नाम हों, जैसे:'),
  template: T('Download empty sheet with headings', 'शीर्षके असलेली रिकामी शीट डाउनलोड करा', 'शीर्षकों वाली ख़ाली शीट डाउनलोड करें'),
  mobileRule: T('A 10-digit mobile number is required for every row. Rows without it, or with a wrong number, are skipped.', 'प्रत्येक ओळीत 10 अंकी मोबाईल नंबर आवश्यक आहे. तो नसलेल्या किंवा चुकीचा असलेल्या ओळी सोडल्या जातील.', 'हर पंक्ति में 10 अंकों का मोबाइल नंबर ज़रूरी है. जिनमें नंबर नहीं है या ग़लत है, वे पंक्तियाँ छोड़ दी जाएँगी.'),
  found: (n: number, L: Lang) => T(`Rows found: ${n}. Check which column goes where:`, `सापडलेल्या ओळी: ${n}. कोणता स्तंभ कुठे जातो ते तपासा:`, `मिली पंक्तियाँ: ${n}. कौन सा कॉलम कहाँ जाए, जाँचें:`)[L],
  column: T('Column', 'स्तंभ', 'कॉलम'),
  skip: T('Leave out', 'घेऊ नका', 'न लें'),
  pickMobile: T('Choose which column has the mobile number.', 'मोबाईल नंबर कोणत्या स्तंभात आहे ते निवडा.', 'मोबाइल नंबर किस कॉलम में है, चुनें.'),
  skipDup: T('Leave out numbers that are already in the list', 'यादीत आधीच असलेले नंबर घेऊ नका', 'सूची में पहले से मौजूद नंबर न लें'),
  run: (n: number, L: Lang) => T(n === 1 ? 'Add 1 row' : `Add ${n} rows`, `ओळी जोडा (${n})`, `पंक्तियाँ जोड़ें (${n})`)[L],
  doing: (d: number, n: number, L: Lang) => T(`Adding ${d} of ${n}…`, `${n} पैकी ${d} जोडत आहे…`, `${n} में से ${d} जोड़ रहे हैं…`)[L],
  added: (n: number, L: Lang) => T(`Added: ${n}.`, `जोडलेल्या नोंदी: ${n}.`, `जोड़ी गई प्रविष्टियाँ: ${n}.`)[L],
  noMobile: (n: number, L: Lang) => T(`Left out, no mobile number: ${n}.`, `मोबाईल नंबर नसल्याने सोडलेल्या ओळी: ${n}.`, `मोबाइल नंबर न होने से छोड़ी गई पंक्तियाँ: ${n}.`)[L],
  wrongMobile: (n: number, L: Lang) => T(`Left out, wrong mobile number: ${n}.`, `मोबाईल नंबर चुकीचा असल्याने सोडलेल्या ओळी: ${n}.`, `मोबाइल नंबर ग़लत होने से छोड़ी गई पंक्तियाँ: ${n}.`)[L],
  dupSkipped: (n: number, L: Lang) => T(`Left out, number already in the list: ${n}.`, `नंबर आधीच यादीत असल्याने सोडलेल्या ओळी: ${n}.`, `नंबर पहले से सूची में होने से छोड़ी गई पंक्तियाँ: ${n}.`)[L],
  dupAdded: (n: number, L: Lang) => T(`Added with a number already in the list: ${n}.`, `आधीच यादीत असलेल्या नंबरसह जोडलेल्या ओळी: ${n}.`, `पहले से सूची में मौजूद नंबर के साथ जोड़ी गई पंक्तियाँ: ${n}.`)[L],
  failed: (n: number, L: Lang) => T(`Could not be saved: ${n}. Please try them again.`, `जतन न झालेल्या ओळी: ${n}. त्या पुन्हा जोडून पाहा.`, `सहेजी न जा सकी पंक्तियाँ: ${n}. उन्हें फिर से जोड़कर देखें.`)[L],
  preNoMobile: (a: number, b: number, L: Lang) => T(`Rows without a mobile number: ${a}. Rows with a wrong number: ${b}. These will be left out.`, `मोबाईल नंबर नसलेल्या ओळी: ${a}. चुकीचा नंबर असलेल्या ओळी: ${b}. या ओळी सोडल्या जातील.`, `बिना मोबाइल नंबर वाली पंक्तियाँ: ${a}. ग़लत नंबर वाली पंक्तियाँ: ${b}. ये पंक्तियाँ छोड़ दी जाएँगी.`)[L],
  preDup: (n: number, L: Lang) => T(`Rows with a number already in your list (or twice in the sheet): ${n}.`, `तुमच्या यादीत आधीच असलेल्या (किंवा शीटमध्ये दोनदा आलेल्या) नंबरच्या ओळी: ${n}.`, `आपकी सूची में पहले से मौजूद (या शीट में दो बार आए) नंबर वाली पंक्तियाँ: ${n}.`)[L],
  done: T('Done', 'झाले', 'हो गया'),
  cancel: T('Cancel', 'रद्द करा', 'रद्द करें'),
  bad: T('This file could not be read. Save it from Excel as CSV UTF-8 and try again.', 'ही फाईल वाचता आली नाही. Excel मधून CSV UTF-8 म्हणून जतन करून पुन्हा प्रयत्न करा.', 'यह फ़ाइल पढ़ी नहीं जा सकी. Excel से CSV UTF-8 के रूप में सहेजकर फिर कोशिश करें.'),
};
const MOBILE_HEAD = /mobile|phone|mob\b|contact|मोबा|फोन|फ़ोन|संपर्क/i;
/** Headings compared without spaces, dots and slashes: "Village / ward" matches the key village_ward, "Booth no." matches booth_no. */
const squash = (v: string) => v.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '');

/** Import rows from an Excel sheet saved as CSV. Columns are matched by heading. A mobile field is checked the same way as in the form. */
function ImportCsv({ resource, fields, onClose, onDone }: { resource: string; fields: Field[]; onClose: () => void; onDone: () => void }) {
  const { base } = useOffice();
  const { lang } = useSession();
  const L = lx(lang);
  const [rows, setRows] = useState<string[][] | null>(null);
  const [map, setMap] = useState<Record<number, string>>({});
  const [have, setHave] = useState<Set<string>>(new Set());
  const [skipDup, setSkipDup] = useState(true);
  const [progress, setProgress] = useState<{ done: number; failed: number } | null>(null);
  const [result, setResult] = useState<string[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const usable = fields.filter((f) => !['file', 'checkbox', 'photo'].includes(f.type ?? '') && !f.hidden);
  const mob = usable.find((f) => f.mobile);
  const mobCol = mob ? Number(Object.entries(map).find(([, k]) => k === mob.key)?.[0] ?? -1) : -1;
  const body = rows ? rows.slice(1).filter((r) => r.some((c) => c?.trim())) : [];

  async function onFile(f: File | undefined) {
    if (!f) return;
    setErr(null);
    let data: string[][];
    try { data = parseCsv(await f.text()); } catch { setErr(IX.bad[L]); return; }
    if (!data.length || !data[0]?.length) { setErr(IX.bad[L]); return; }
    setRows(data);
    const m: Record<number, string> = {};
    data[0].forEach((h, i) => {
      const n = h.replace(/^﻿/, '').replace(/\*/g, '').trim().toLowerCase();
      const sq = squash(n);
      if (!sq) return;
      const free = (x: Field) => !Object.values(m).includes(x.key);
      const hit = usable.find((x) => free(x) && (x.key === n || squash(x.key) === sq || x.label.toLowerCase() === n || squash(x.label) === sq))
        ?? usable.find((x) => free(x) && sq.length >= 3 && (squash(x.label).startsWith(sq) || sq.startsWith(squash(x.key))))
        ?? usable.find((x) => free(x) && x.type === 'tel' && MOBILE_HEAD.test(n));
      if (hit) m[i] = hit.key;
    });
    setMap(m);
    // Numbers already in the list, for the warning (no network: no warning).
    if (mob) {
      try {
        const r = await api.get<{ items: Row[] }>(`${base}/r/${resource}?limit=2000`);
        setHave(new Set(r.items.map((x) => mobile10(x[mob.key])).filter(Boolean)));
      } catch { setHave(new Set()); }
    }
  }

  // What the sheet looks like before adding: rows without a number, with a wrong one, and repeated numbers.
  const pre = { none: 0, wrong: 0, dup: 0 };
  if (mob && mobCol >= 0) {
    const seen = new Set<string>();
    for (const r of body) {
      const ph = mobile10(r[mobCol]);
      if (!ph) pre.none++;
      else if (!validMobile(ph)) pre.wrong++;
      else { if (have.has(ph) || seen.has(ph)) pre.dup++; seen.add(ph); }
    }
  }

  async function run() {
    if (!rows) return;
    let done = 0, failed = 0, none = 0, wrong = 0, dupSkip = 0, dupAdd = 0;
    const seen = new Set<string>();
    setProgress({ done, failed });
    for (const r of body) {
      const rec: Record<string, unknown> = {};
      Object.entries(map).forEach(([i, k]) => { if (k && r[Number(i)]?.trim()) rec[k] = r[Number(i)].trim(); });
      for (const f of fields) if (rec[f.key] === undefined && f.default) rec[f.key] = f.default();
      if (mob) {
        const ph = mobile10(rec[mob.key]);
        if (!ph) { none++; continue; }
        if (!validMobile(ph)) { wrong++; continue; }
        rec[mob.key] = ph;
        const repeated = have.has(ph) || seen.has(ph);
        seen.add(ph);
        if (repeated && skipDup) { dupSkip++; continue; }
        if (repeated) dupAdd++;
      }
      try { await api.post(`${base}/r/${resource}`, rec); done++; } catch (e) { if (e instanceof ApiError && e.code === 'citizen_exists') dupSkip++; else failed++; }
      setProgress({ done, failed });
    }
    const lines = [IX.added(done, L)];
    if (none) lines.push(IX.noMobile(none, L));
    if (wrong) lines.push(IX.wrongMobile(wrong, L));
    if (dupSkip) lines.push(IX.dupSkipped(dupSkip, L));
    if (dupAdd) lines.push(IX.dupAdded(dupAdd, L));
    if (failed) lines.push(IX.failed(failed, L));
    setResult(lines);
    toast(lines.join(' '));
  }
  return (
    <Modal title={IX.title[L]} onClose={result ? onDone : onClose} wide>
      {result ? (
        <div className="space-y-3 text-sm">
          <ul className="space-y-1.5">{result.map((t, i) => <li key={i} className={i === 0 ? 'font-semibold text-emerald-700' : 'text-amber-800'}>{t}</li>)}</ul>
          <div className="flex justify-end"><button className="btn-primary" onClick={onDone}>{IX.done[L]}</button></div>
        </div>
      ) : !rows ? (
        <div className="space-y-3 text-sm">
          <ErrorNote error={err} />
          <p>{IX.how[L]} <b>{usable.slice(0, 5).map((f) => f.label).join(', ')}</b>.</p>
          {mob && <p className="rounded-lg bg-amber-50 px-3 py-2 text-amber-900">{IX.mobileRule[L]}</p>}
          <input type="file" accept=".csv,text/csv" className="input" onChange={(e) => onFile(e.target.files?.[0])} />
          <button className="btn-ghost btn-sm min-h-10" onClick={() => downloadText(`${resource}-template.csv`, toCsv([], usable.map((f) => ({ key: f.key, label: f.label }))), 'text/csv;charset=utf-8')}><Download size={14} /> {IX.template[L]}</button>
        </div>
      ) : (
        <div className="space-y-3 text-sm">
          <p className="font-medium">{IX.found(body.length, L)}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {rows[0].map((h, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-28 shrink-0 truncate text-slate-600 sm:w-32" title={h}>{h || `${IX.column[L]} ${i + 1}`}</span>
                <select className="input min-w-0" value={map[i] ?? ''} onChange={(e) => setMap({ ...map, [i]: e.target.value })} aria-label={h || `${IX.column[L]} ${i + 1}`}>
                  <option value="">{IX.skip[L]}</option>
                  {usable.map((f) => <option key={f.key} value={f.key}>{f.label}</option>)}
                </select>
              </div>
            ))}
          </div>
          {mob && mobCol < 0 && <p className="rounded-lg bg-red-50 px-3 py-2 font-medium text-red-700">{IX.pickMobile[L]}</p>}
          {mob && mobCol >= 0 && (pre.none > 0 || pre.wrong > 0) && <p className="rounded-lg bg-amber-50 px-3 py-2 text-amber-900">{IX.preNoMobile(pre.none, pre.wrong, L)}</p>}
          {mob && mobCol >= 0 && pre.dup > 0 && (
            <div className="rounded-lg bg-amber-50 px-3 py-2 text-amber-900">
              <p>{IX.preDup(pre.dup, L)}</p>
              <label className="mt-1.5 flex min-h-10 items-center gap-2 font-medium"><input type="checkbox" className="h-5 w-5" checked={skipDup} onChange={(e) => setSkipDup(e.target.checked)} /> {IX.skipDup[L]}</label>
            </div>
          )}
          {progress && <p className="text-slate-600">{IX.doing(progress.done + progress.failed, body.length, L)}</p>}
          <div className="flex justify-end gap-2">
            <button className="btn-ghost" onClick={onClose} disabled={!!progress}>{IX.cancel[L]}</button>
            <button className="btn-primary" disabled={!!progress || !Object.values(map).some(Boolean) || (!!mob && mobCol < 0)} onClick={run}>{IX.run(body.length, L)}</button>
          </div>
        </div>
      )}
    </Modal>
  );
}
