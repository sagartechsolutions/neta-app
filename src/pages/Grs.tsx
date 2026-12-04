import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, ExternalLink, FileText, HardHat, Landmark, Link2, Loader2, ScanText, Send, Unlink } from 'lucide-react';
import { RecordPage, type Field } from '../components/RecordPage';
import { PickModal } from '../components/Pickers';
import { Menu, MenuItem, Note, toast } from '../components/ui';
import { api, fileUrl, fmtDate, label, type Row } from '../lib/api';
import { useOffice } from '../lib/session';
import { useBrand } from '../lib/brand';
import { useDepartments } from '../lib/departments';
import { formatDate, waLink, type Lang } from '../lib/format';
import { prefillLetter } from '../projects/common';

const TYPES = ['gr', 'circular', 'notification', 'order', 'act_rule', 'scheme_guideline', 'court_order', 'other'];
const TYPE_L: Record<string, string> = { gr: 'Government resolution (GR)', circular: 'Circular', notification: 'Notification', order: 'Government / sanction order', act_rule: 'Act or rules', scheme_guideline: 'Scheme guidelines', court_order: 'Court order', other: 'Other' };
const VALID = ['in_force', 'amended', 'superseded', 'withdrawn'];
const VALID_L: Record<string, string> = { in_force: 'In force', amended: 'Amended', superseded: 'Replaced by a newer one', withdrawn: 'Withdrawn' };

const NAME: Record<string, Record<Lang, string>> = {
  gr: { mr: 'शासन निर्णय', hi: 'शासन निर्णय', en: 'Government Resolution' },
  circular: { mr: 'शासन परिपत्रक', hi: 'परिपत्र', en: 'Circular' },
  notification: { mr: 'अधिसूचना', hi: 'अधिसूचना', en: 'Notification' },
  order: { mr: 'शासन आदेश', hi: 'शासन आदेश', en: 'Government Order' },
};

/** "शासन निर्णय क्र. X, दिनांक Y" in the letter's language. */
export function citeGr(g: Row, L: Lang) {
  const n = NAME[String(g.doc_type)] ?? NAME.gr;
  const dept = g.department ? (L === 'en' ? `, ${g.department}` : `, ${g.department}`) : '';
  const no = g.gr_no ? (L === 'en' ? ` No. ${g.gr_no}` : ` क्रमांक ${g.gr_no}`) : '';
  const date = g.gr_date ? (L === 'en' ? ` dated ${formatDate(String(g.gr_date), 'en', 'dmy_dot')}` : `, दिनांक ${formatDate(String(g.gr_date), L, 'dmy_dot')}`) : '';
  return `${n[L]}${dept}${no}${date}`;
}

function LinkedTo({ gr }: { gr: Row }) {
  const { base, can } = useOffice();
  const nav = useNavigate();
  const [items, setItems] = useState<Row[] | null>(null);
  const [pick, setPick] = useState(false);
  const load = () => api.get<{ items: Row[] }>(`${base}/gr-links?gr_id=${gr.id}`).then((r) => setItems(r.items)).catch(() => setItems([]));
  useEffect(() => { load(); }, [gr.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const to = (l: Row) => (l.resource === 'works' ? `projects/${l.record_id}` : l.resource === 'rti' ? `rti?open=${l.record_id}` : `issues/${l.record_id}`);
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold">Used in projects</h3>
        {can(['leader', 'pa', 'staff']) && <button className="btn-ghost btn-sm" onClick={() => setPick(true)}><Link2 size={14} /> Link to a project</button>}
      </div>
      {items && items.length === 0 && <p className="text-xs text-slate-500">Not linked yet. Link it to the projects that depend on it.</p>}
      <ul className="space-y-1">
        {(items ?? []).map((l) => (
          <li key={String(l.id)} className="flex items-center gap-2 text-sm">
            <HardHat size={14} className="text-slate-400" />
            <button className="min-w-0 flex-1 truncate text-left hover:text-brand-700" onClick={() => nav(`${base}/${to(l)}`)}>{String(l.title ?? 'Record')}</button>
            <button className="text-slate-300 hover:text-red-500" title="Remove link" onClick={async () => { await api.del(`${base}/gr-links/${l.id}`); load(); }}><Unlink size={13} /></button>
          </li>
        ))}
      </ul>
      {pick && <PickModal resource="works" title="Link to a project" onClose={() => setPick(false)}
        render={(r) => <><div className="font-medium text-slate-900">{String(r.title)}</div><div className="text-xs text-slate-500">{[r.ref_no, r.department, r.village_ward].filter(Boolean).join(' · ')}</div></>}
        onPick={async (r) => { await api.post(`${base}/gr-links`, { gr_id: gr.id, resource: 'works', record_id: r.id }).catch((e) => toast((e as Error).message, 'error')); load(); toast('Linked'); }} />}
    </div>
  );
}

/** Pull the text out of a PDF that has a text layer, so the GR becomes searchable. Loads the reader only when used. */
async function pdfText(url: string): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const doc = await pdfjs.getDocument({ url }).promise;
  const out: string[] = [];
  for (let i = 1; i <= Math.min(doc.numPages, 40); i++) {
    const page = await doc.getPage(i);
    const c = await page.getTextContent();
    let line = '';
    let lastY: number | null = null;
    for (const it of c.items as { str: string; transform: number[]; hasEOL?: boolean }[]) {
      const y = it.transform?.[5];
      if (lastY !== null && y !== undefined && Math.abs(y - lastY) > 2) { out.push(line); line = ''; }
      line += it.str;
      if (it.hasEOL) { out.push(line); line = ''; }
      lastY = y ?? lastY;
    }
    if (line) out.push(line);
    out.push('');
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function GrsPage() {
  const { base, office } = useOffice();
  const { profile } = useBrand();
  const nav = useNavigate();
  const depts = useDepartments();
  const [busy, setBusy] = useState<string | null>(null);
  const L: Lang = profile.default_lang || 'mr';
  const mh = /maharashtra/i.test(String(office.state ?? ''));

  const fields: Field[] = [
    { key: 'subject', label: 'Subject', required: true, full: true, placeholder: 'e.g. Guidelines for MLA local development programme 2024-25' },
    { key: 'doc_type', label: 'Type', type: 'select', options: TYPES, optionLabels: TYPE_L, default: () => 'gr' },
    { key: 'gr_no', label: 'GR / order number', placeholder: 'e.g. स्थाविका-2024/प्र.क्र.12/का.1481' },
    { key: 'gr_date', label: 'Date', type: 'date' },
    { key: 'department', label: 'Department', suggest: depts },
    { key: 'scheme', label: 'Scheme / topic', placeholder: 'e.g. MLA fund, PMAY, crop loss' },
    { key: 'valid', label: 'Still valid?', type: 'select', options: VALID, optionLabels: VALID_L, default: () => 'in_force' },
    { key: 'summary', label: 'In short (what it says)', type: 'textarea' },
    { key: 'key_points', label: 'Key points, limits and conditions', type: 'textarea', placeholder: 'e.g. Maximum ₹25 lakh per work. Technical sanction needed before admin approval.' },
    { key: 'tags', label: 'Tags', placeholder: 'roads, water, schools' },
    { key: 'url', label: 'Link on the government website', type: 'url' },
    { key: 'file', label: 'PDF or scan', type: 'file', full: true },
    { key: 'ocr_text', label: 'Full text (makes it searchable)', type: 'textarea' },
    { key: 'notes', label: 'Office notes', type: 'textarea' },
  ];

  async function extract(r: Row, reload: () => void) {
    setBusy('Reading the PDF…');
    try {
      const text = await pdfText(fileUrl(base, r.file_key, true));
      if (text.replace(/\s/g, '').length < 40) { toast('This PDF has no text layer (it is a scan). Open Scan papers, add the pages as photos and press Read text.', 'error'); return; }
      await api.patch(`${base}/r/grs/${r.id}`, { ocr_text: text });
      toast('Text saved. The GR can now be found by any word in it.');
      reload();
    } catch (e) { toast(`Could not read the PDF: ${(e as Error).message}`, 'error'); } finally { setBusy(null); }
  }

  return (
    <div>
      <RecordPage
        resource="grs" title="GR library" singular="GR" icon={<Landmark size={22} />}
        subtitle="Government resolutions, circulars and orders your office relies on. Search any word, quote one in a letter in a click, and link it to the projects it applies to."
        canWrite={['leader', 'pa', 'staff']}
        dateFilter="gr_date"
        extraActions={<button className="btn-outline" onClick={() => nav(`${base}/scan`)}><ScanText size={16} /> Scan a GR</button>}
        filters={[{ key: 'department', label: 'Department', options: depts }, { key: 'doc_type', label: 'Type', options: TYPES, labels: TYPE_L }, { key: 'valid', label: 'Validity', options: VALID, labels: VALID_L }]}
        fields={fields}
        columns={[
          { key: 'subject', label: 'GR / order', text: (r) => String(r.subject), render: (r) => (
            <div><div className="font-medium text-slate-900">{String(r.subject)}</div><div className="text-xs text-slate-500">{[r.gr_no ? `No. ${r.gr_no}` : null, r.department, r.scheme].filter(Boolean).join(' · ')}</div></div>
          ) },
          { key: 'gr_date', label: 'Date', text: (r) => fmtDate(r.gr_date) },
          { key: 'doc_type', label: 'Type', text: (r) => TYPE_L[String(r.doc_type)] ?? label(r.doc_type), render: (r) => <span className="text-xs text-slate-600">{TYPE_L[String(r.doc_type)]?.replace(/ \(GR\)/, '') ?? label(r.doc_type)}</span> },
          { key: 'valid', label: 'Valid', text: (r) => VALID_L[String(r.valid)] ?? '', render: (r) => <span className={`chip ${r.valid === 'in_force' ? 'bg-emerald-100 text-emerald-800' : r.valid === 'amended' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-600'}`}>{VALID_L[String(r.valid)] ?? '—'}</span> },
        ]}
        detailActions={(r, reload) => (<>
          <Menu button={(o) => <button className="btn-primary btn-sm" onClick={o}><Copy size={14} /> Quote</button>}>
            {(close) => (['mr', 'hi', 'en'] as Lang[]).map((l) => (
              <MenuItem key={l} onClick={() => { close(); navigator.clipboard.writeText(citeGr(r, l)); toast('Copied: ' + citeGr(r, l)); }}>
                <span className="text-xs">{citeGr(r, l)}</span>
              </MenuItem>
            ))}
          </Menu>
          <button className="btn-outline btn-sm" onClick={() => { prefillLetter({}, { reference: citeGr(r, L) }); nav(`${base}/letters/new?tpl=general&lang=${L}`); }}><FileText size={14} /> Use in a letter</button>
          <a className="btn-outline btn-sm" href={waLink('', [citeGr(r, L), String(r.subject), r.summary ? String(r.summary) : '', r.url ? String(r.url) : ''].filter(Boolean).join('\n'))} target="_blank" rel="noreferrer"><Send size={14} /> WhatsApp</a>
          {r.file_key && /\.pdf$/i.test(String(r.file_name)) && !r.ocr_text ? <button className="btn-ghost btn-sm" disabled={!!busy} onClick={() => extract(r, reload)}>{busy ? <Loader2 size={14} className="animate-spin" /> : <ScanText size={14} />} Make text searchable</button> : null}
          {r.url ? <a className="btn-ghost btn-sm" href={String(r.url)} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Open on site</a> : null}
        </>)}
        detail={(r) => <div className="border-t border-slate-100 pt-4"><LinkedTo gr={r} /></div>}
        emptyText="No GRs saved yet. Add the GRs and circulars your office refers to often, with the PDF."
        below={() => mh ? (
          <div className="mt-4"><Note>Maharashtra GRs can be searched and downloaded from the state's official GR site, <a className="font-medium underline" href="https://gr.maharashtra.gov.in" target="_blank" rel="noreferrer">gr.maharashtra.gov.in</a>. Save the PDF here to keep it with your projects.</Note></div>
        ) : null}
      />
      {busy && <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60"><div className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm shadow-xl ring-1 ring-slate-200"><Loader2 size={16} className="animate-spin" /> {busy}</div></div>}
    </div>
  );
}
