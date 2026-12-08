import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Camera, Check, ChevronLeft, ChevronRight, Copy, Crop, Download, FileText, ImagePlus, Loader2, Mail, Maximize, Plus, RotateCcw,
  RotateCw, ScanLine, ScanText, Sparkles, Trash2, Upload, WandSparkles, Flag, Landmark,
} from 'lucide-react';
import { api, uploadFile } from '../lib/api';
import { MAX_UPLOAD } from '../lib/compress';
import { useOffice, useSession } from '../lib/session';
import { uiL } from '../lib/uploads';
import { T, type Lang } from '../../shared/library/types';
import { useDepartments } from '../lib/departments';
import { todayIso } from '../lib/format';
import { ErrorNote, Note, PageHeader, Segmented, toast } from '../components/ui';
import { applyFilter, defaultQuad, detectQuad, fileToCanvas, makePdf, rotate, toBlob, warp, type Filter, type Quad } from './imageproc';
import { OCR_LANGS, joinLines, readText, type OcrLang } from './ocr';

type Page = { id: number; orig: HTMLCanvasElement; quad: Quad; rot: 0 | 90 | 180 | 270; filter: Filter; out: HTMLCanvasElement; thumb: string };
type EditState = { orig: HTMLCanvasElement; quad: Quad; rot: Page['rot']; filter: Filter; replace?: number };
let pid = 0;

const FILTERS: { k: Filter; t: ReturnType<typeof T> }[] = [
  { k: 'clean', t: T('Clean scan', 'स्वच्छ स्कॅन', 'साफ़ स्कैन') },
  { k: 'bw', t: T('Black & white', 'काळा-पांढरा', 'श्वेत-श्याम') },
  { k: 'gray', t: T('Grey', 'राखाडी', 'स्लेटी') },
  { k: 'original', t: T('Original', 'मूळ', 'मूल') },
];
const useTr = () => { const { lang } = useSession(); const L = uiL(lang); return { L, tr: (en: string, mr: string, hi: string) => T(en, mr, hi)[L] }; };

function render(orig: HTMLCanvasElement, quad: Quad, rot: Page['rot'], filter: Filter) {
  let c = applyFilter(warp(orig, quad), filter);
  if (rot === 90) c = rotate(c, 90);
  else if (rot === 180) c = rotate(c, 180);
  else if (rot === 270) c = rotate(c, -90);
  return c;
}
function thumbOf(c: HTMLCanvasElement) {
  const t = document.createElement('canvas');
  const s = 220 / Math.max(c.width, c.height);
  t.width = Math.round(c.width * s); t.height = Math.round(c.height * s);
  t.getContext('2d')!.drawImage(c, 0, 0, t.width, t.height);
  return t.toDataURL('image/jpeg', 0.7);
}

export function ScanPage() {
  const { base, mayRes } = useOffice();
  const { L, tr } = useTr();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const attach = sp.get('attach'); // "resource:id" to attach the scan to a record
  const project = sp.get('project'); // save the paper under this project
  const depts = useDepartments();
  const [pages, setPages] = useState<Page[]>([]);
  const [edit, setEdit] = useState<EditState | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [ocrLang, setOcrLang] = useState<OcrLang>('mar+eng');
  const [ocrProgress, setOcrProgress] = useState<number | null>(null);
  const [meta, setMeta] = useState({ subject: '', direction: 'inward', from_to: '', doc_date: todayIso(), category: '', ref_no: '', due_date: '', department: '' });
  const camRef = useRef<HTMLInputElement>(null);
  const galRef = useRef<HTMLInputElement>(null);

  async function addFiles(files: FileList | File[] | null) {
    if (!files?.length) return;
    setError(null);
    setBusy(tr('Opening photo…', 'फोटो उघडत आहे…', 'फोटो खुल रहा है…'));
    try {
      const list = Array.from(files).filter((f) => f.type.startsWith('image/'));
      if (!list.length) throw new Error(tr('Please choose a photo (JPG or PNG). For PDF files, use Inward / outward › Add.', 'कृपया फोटो निवडा (JPG किंवा PNG). PDF फाईलसाठी आवक / जावक › जोडा वापरा.', 'कृपया फोटो चुनें (JPG या PNG). PDF फ़ाइल के लिए आवक / जावक › जोड़ें देखें.'));
      // One photo: open the crop screen. Several photos: add them with automatic crop.
      if (list.length === 1) {
        const orig = await fileToCanvas(list[0]);
        setEdit({ orig, quad: detectQuad(orig), rot: 0, filter: 'clean' });
      } else {
        const added: Page[] = [];
        for (const f of list) {
          const orig = await fileToCanvas(f);
          const quad = detectQuad(orig);
          const out = render(orig, quad, 0, 'clean');
          added.push({ id: ++pid, orig, quad, rot: 0, filter: 'clean', out, thumb: thumbOf(out) });
        }
        setPages((p) => [...p, ...added]);
      }
    } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }

  async function finishEdit() {
    if (!edit) return;
    setBusy(tr('Straightening page…', 'पान सरळ करत आहे…', 'पन्ना सीधा कर रहे हैं…'));
    await new Promise((r) => setTimeout(r, 30));
    try {
      const out = render(edit.orig, edit.quad, edit.rot, edit.filter);
      const pg: Page = { id: edit.replace ?? ++pid, orig: edit.orig, quad: edit.quad, rot: edit.rot, filter: edit.filter, out, thumb: thumbOf(out) };
      setPages((p) => (edit.replace ? p.map((x) => (x.id === edit.replace ? pg : x)) : [...p, pg]));
      setEdit(null);
    } finally { setBusy(null); }
  }

  const move = (i: number, d: -1 | 1) => setPages((p) => { const a = [...p]; const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; });

  async function blobs() { return Promise.all(pages.map((p) => toBlob(p.out, 'image/jpeg', p.filter === 'bw' ? 0.7 : 0.82))); }
  async function fileBlob(): Promise<{ blob: Blob; name: string }> {
    const b = await blobs();
    const stem = (meta.subject || 'Scan').replace(/[\\/:*?"<>|]+/g, ' ').slice(0, 60) + ' ' + meta.doc_date;
    const out = b.length === 1 ? { blob: b[0], name: stem + '.jpg' } : { blob: await makePdf(b, meta.subject || 'Scan'), name: stem + '.pdf' };
    if (out.blob.size > MAX_UPLOAD) throw new Error(tr('This scan is larger than 15 MB. Save fewer pages at a time, or choose "Black & white".', 'हा स्कॅन 15 MB पेक्षा मोठा आहे. एका वेळी कमी पाने जतन करा, किंवा "काळा-पांढरा" निवडा.', 'यह स्कैन 15 MB से बड़ा है. एक बार में कम पन्ने सहेजें, या "श्वेत-श्याम" चुनें.'));
    return out;
  }

  async function downloadPdf() {
    setBusy(tr('Making PDF…', 'PDF बनवत आहे…', 'PDF बना रहे हैं…'));
    try {
      const pdf = await makePdf(await blobs(), meta.subject || 'Scan');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(pdf);
      a.download = (meta.subject || 'Scan') + '.pdf';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    } finally { setBusy(null); }
  }

  async function ocr() {
    setError(null);
    setOcrProgress(0);
    try {
      const parts: string[] = [];
      for (let i = 0; i < pages.length; i++) {
        const t = await readText(pages[i].out, ocrLang, (p, s) => setOcrProgress(s.includes('recogn') ? (i + p) / pages.length : 0));
        parts.push(t);
      }
      const all = parts.join('\n\n* * *\n\n');
      setText(all);
      if (!all.trim()) toast(tr('No text found. Try "Clean scan" or "Black & white", or a sharper photo.', 'मजकूर सापडला नाही. "स्वच्छ स्कॅन" किंवा "काळा-पांढरा" वापरून पाहा, किंवा अधिक स्पष्ट फोटो घ्या.', 'कोई लिखावट नहीं मिली. "साफ़ स्कैन" या "श्वेत-श्याम" आज़माएँ, या साफ़ फोटो लें.'), 'error');
      if (all.trim()) {
        const g = guessMeta(all);
        setMeta((m) => ({
          ...m,
          subject: m.subject || guessSubject(all),
          ref_no: m.ref_no || g.ref_no,
          from_to: m.from_to || g.from_to,
          doc_date: m.doc_date === todayIso() && g.doc_date ? g.doc_date : m.doc_date,
        }));
      }
    } catch (e) { setError(tr('Could not read text: ', 'मजकूर वाचता आला नाही: ', 'लिखावट पढ़ी नहीं जा सकी: ') + (e as Error).message); } finally { setOcrProgress(null); }
  }

  async function aiRead() {
    if (!pages.length) return;
    if (!confirm(tr("Read this page with AI? Use it when the free reading is poor (handwriting, faint print). Uses 1 AI request from today's limit.", 'हे पान AI ने वाचायचे? मोफत वाचन नीट जमत नसेल (हस्ताक्षर, अस्पष्ट छपाई) तेव्हा वापरा. आजच्या मर्यादेतील 1 AI विनंती वापरली जाईल.', 'यह पन्ना AI से पढ़ें? जब मुफ़्त पढ़ाई ठीक न हो (हाथ की लिखावट, धुंधली छपाई) तब इस्तेमाल करें. आज की सीमा से 1 AI अनुरोध लगेगा.'))) return;
    setBusy(tr('Reading with AI…', 'AI ने वाचत आहे…', 'AI से पढ़ रहे हैं…'));
    try {
      const c = pages[0].out;
      const s = Math.min(1, 2000 / Math.max(c.width, c.height));
      const small = document.createElement('canvas');
      small.width = Math.round(c.width * s); small.height = Math.round(c.height * s);
      small.getContext('2d')!.drawImage(c, 0, 0, small.width, small.height);
      const fd = new FormData();
      fd.append('image', await toBlob(small, 'image/jpeg', 0.8), 'page.jpg');
      fd.append('lang', ocrLang.startsWith('hin') ? 'hi' : ocrLang === 'eng' ? 'en' : 'mr');
      const r = await api.post<{ text: string; left: number }>(`${base}/ai/ocr`, fd);
      setText(r.text);
      toast(T(`Read with AI. ${r.left} AI requests left today.`, `AI ने वाचले. आज ${r.left} AI विनंत्या बाकी.`, `AI से पढ़ा. आज ${r.left} AI अनुरोध बाकी.`)[L]);
    } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }

  async function aiFix() {
    if (!text.trim()) return;
    setBusy(tr('Correcting text…', 'मजकूर दुरुस्त करत आहे…', 'लिखावट सुधार रहे हैं…'));
    try {
      const r = await api.post<{ text: string; left: number }>(`${base}/ai`, { task: 'fix_ocr', lang: 'mr', input: text });
      setText(r.text);
      toast(T(`Corrected. ${r.left} AI requests left today.`, `दुरुस्त केले. आज ${r.left} AI विनंत्या बाकी.`, `सुधारा गया. आज ${r.left} AI अनुरोध बाकी.`)[L]);
    } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }

  async function saveToRegister() {
    if (!meta.subject.trim()) { setError(tr('Please give a subject so you can find this paper later.', 'नंतर हे पत्र सापडावे म्हणून विषय लिहा.', 'बाद में यह पत्र मिल सके, इसलिए विषय लिखें.')); return; }
    setBusy(tr('Saving…', 'जतन करत आहे…', 'सहेज रहे हैं…'));
    try {
      const { blob, name } = await fileBlob();
      const up = await uploadFile(base, blob, name, { keep: true });
      const r = await api.post<{ id: string }>(`${base}/r/documents`, {
        ...meta, status: meta.direction === 'inward' ? 'open' : 'closed', ocr_text: text || null, file_key: up.file_key, file_name: up.file_name,
        due_date: meta.due_date || null, department: meta.department || null, project_id: project || null,
      });
      toast(tr('Saved in the Inward / outward register', 'आवक / जावक नोंदवहीत जतन केले', 'आवक / जावक रजिस्टर में सहेजा'));
      nav(project ? `${base}/projects/${project}` : `${base}/documents?open=${r.id}`);
    } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }

  async function saveToGr() {
    if (!meta.subject.trim()) { setError(tr('Please give the subject of the GR so you can find it later.', 'नंतर सापडावा म्हणून शासन निर्णयाचा विषय लिहा.', 'बाद में मिल सके, इसलिए शासन निर्णय का विषय लिखें.')); return; }
    setBusy(tr('Saving to GR library…', 'शासन निर्णय संग्रहात जतन करत आहे…', 'शासन निर्णय संग्रह में सहेज रहे हैं…'));
    try {
      const { blob, name } = await fileBlob();
      const up = await uploadFile(base, blob, name, { keep: true });
      const r = await api.post<{ id: string }>(`${base}/r/grs`, {
        subject: meta.subject, gr_no: meta.ref_no || null, gr_date: meta.doc_date || null, department: meta.department || null,
        doc_type: /परिपत्रक|circular/i.test(text) ? 'circular' : 'gr', valid: 'in_force', ocr_text: text || null, file_key: up.file_key, file_name: up.file_name,
      });
      toast(tr('Saved in the GR library', 'शासन निर्णय संग्रहात जतन केले', 'शासन निर्णय संग्रह में सहेजा'));
      nav(`${base}/grs?open=${r.id}`);
    } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }

  async function saveAttachment() {
    if (!attach) return;
    const [resource, recordId] = attach.split(':');
    setBusy(tr('Attaching…', 'जोडत आहे…', 'जोड़ रहे हैं…'));
    try {
      const { blob, name } = await fileBlob();
      const up = await uploadFile(base, blob, name, { keep: true });
      await api.post(`${base}/attachments`, { resource, record_id: recordId, file_key: up.file_key, file_name: up.file_name, mime: blob.type, size: blob.size, kind: 'scan', ocr_text: text || null, caption: meta.subject || null });
      toast(tr('Scan attached', 'स्कॅन जोडला', 'स्कैन जोड़ा'));
      const back = sp.get('return');
      if (back && back.startsWith('/o/')) nav(back); else nav(-1);
    } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }

  function toLetter(kind: 'reply' | 'new') {
    if (kind === 'reply') {
      sessionStorage.setItem('neta_prefill', JSON.stringify({ values: { their_subject: meta.subject, their_ref: meta.ref_no, their_date: meta.doc_date } }));
      nav(`${base}/letters/new?tpl=reply_ack`);
    } else {
      sessionStorage.setItem('neta_prefill', JSON.stringify({ values: { content: text }, doc: { subject: meta.subject, subject_auto: false } }));
      nav(`${base}/letters/new?tpl=general`);
    }
  }
  async function toIssue() {
    setBusy(tr('Creating issue…', 'तक्रार नोंदवत आहे…', 'समस्या दर्ज कर रहे हैं…'));
    try {
      const r = await api.post<{ id: string }>(`${base}/r/issues`, { title: (meta.subject || guessSubject(text) || tr('Request received by letter', 'पत्राद्वारे आलेली मागणी', 'पत्र से आई माँग')).slice(0, 140), description: text, source: 'letter', category: 'other', priority: 'normal', status: 'new', citizen_name: meta.from_to || null });
      if (pages.length) {
        const { blob, name } = await fileBlob();
        const up = await uploadFile(base, blob, name, { keep: true });
        await api.post(`${base}/attachments`, { resource: 'issues', record_id: r.id, file_key: up.file_key, file_name: up.file_name, mime: blob.type, size: blob.size, kind: 'scan', ocr_text: text || null });
      }
      nav(`${base}/issues/${r.id}`);
    } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }

  return (
    <div>
      <PageHeader
        icon={<ScanLine size={22} />}
        title={tr('Scan papers', 'कागद स्कॅन करा', 'काग़ज़ स्कैन करें')}
        subtitle={tr('Take a photo of any letter, application or GR. The page is found and straightened automatically, and the text can be read for free on this device.', 'कोणत्याही पत्राचा, अर्जाचा किंवा शासन निर्णयाचा फोटो घ्या. पान आपोआप शोधून सरळ केले जाते, आणि मजकूर या फोनवरच मोफत वाचता येतो.', 'किसी भी पत्र, आवेदन या शासन निर्णय का फोटो लें. पन्ना अपने आप ढूँढकर सीधा किया जाता है, और लिखावट इसी डिवाइस पर मुफ़्त पढ़ी जा सकती है.')}
      />
      <input ref={camRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
      <input ref={galRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
      <ErrorNote error={error} />

      {edit ? (
        <CropEditor edit={edit} setEdit={setEdit} onDone={finishEdit} onCancel={() => setEdit(null)} busy={!!busy} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            {pages.length === 0 ? (
              <div
                className="card flex flex-col items-center gap-4 border-2 border-dashed border-slate-300 px-6 py-14 text-center"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"><ScanLine size={32} /></div>
                <div>
                  <div className="text-base font-semibold text-slate-900">{tr('Scan a paper', 'कागद स्कॅन करा', 'काग़ज़ स्कैन करें')}</div>
                  <p className="mt-1 max-w-sm text-sm text-slate-500">{tr('Place the paper on a dark surface in good light. You can add many pages; they are joined into one PDF.', 'कागद गडद पृष्ठभागावर चांगल्या उजेडात ठेवा. अनेक पाने जोडता येतात; ती एकाच PDF मध्ये जोडली जातात.', 'काग़ज़ को गहरे रंग की सतह पर अच्छी रोशनी में रखें. कई पन्ने जोड़ सकते हैं; वे एक ही PDF में जुड़ जाते हैं.')}</p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  <button className="btn-primary px-5 py-2.5" onClick={() => camRef.current?.click()}><Camera size={18} /> {tr('Take photo', 'फोटो काढा', 'फोटो लें')}</button>
                  <button className="btn-outline px-5 py-2.5" onClick={() => galRef.current?.click()}><ImagePlus size={18} /> {tr('Choose photos', 'फोटो निवडा', 'फोटो चुनें')}</button>
                </div>
                <p className="text-xs text-slate-400">{tr('On a computer you can also drag photos here.', 'संगणकावर फोटो इथे ओढूनही आणता येतात.', 'कंप्यूटर पर फोटो यहाँ खींचकर भी ला सकते हैं.')}</p>
              </div>
            ) : (
              <div className="card p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold">{T(`${pages.length} page${pages.length > 1 ? 's' : ''}`, `${pages.length} ${pages.length > 1 ? 'पाने' : 'पान'}`, `${pages.length} ${pages.length > 1 ? 'पन्ने' : 'पन्ना'}`)[L]}</h3>
                  <div className="flex gap-2">
                    <button className="btn-outline btn-sm" onClick={() => camRef.current?.click()}><Camera size={15} /> {tr('Add page', 'पान जोडा', 'पन्ना जोड़ें')}</button>
                    <button className="btn-outline btn-sm" onClick={() => galRef.current?.click()}><ImagePlus size={15} /> {tr('From gallery', 'गॅलरीतून', 'गैलरी से')}</button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {pages.map((p, i) => (
                    <div key={p.id} className="group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                      <img src={p.thumb} alt={`${tr('Page', 'पान', 'पन्ना')} ${i + 1}`} className="mx-auto h-44 w-full object-contain" />
                      <div className="absolute left-1.5 top-1.5 rounded bg-slate-900/70 px-1.5 text-xs font-medium text-white">{i + 1}</div>
                      <div className="flex items-center justify-between border-t border-slate-200 bg-white px-1 py-1">
                        <button className="btn-ghost px-1.5 py-1" onClick={() => move(i, -1)} disabled={i === 0} aria-label={tr('Move left', 'डावीकडे', 'बाएँ')}><ChevronLeft size={15} /></button>
                        <button className="btn-ghost px-1.5 py-1" onClick={() => setEdit({ orig: p.orig, quad: p.quad, rot: p.rot, filter: p.filter, replace: p.id })} aria-label={tr('Edit', 'बदला', 'बदलें')}><Crop size={15} /></button>
                        <button className="btn-ghost px-1.5 py-1 text-red-600" onClick={() => setPages((x) => x.filter((y) => y.id !== p.id))} aria-label={tr('Remove', 'काढा', 'हटाएँ')}><Trash2 size={15} /></button>
                        <button className="btn-ghost px-1.5 py-1" onClick={() => move(i, 1)} disabled={i === pages.length - 1} aria-label={tr('Move right', 'उजवीकडे', 'दाएँ')}><ChevronRight size={15} /></button>
                      </div>
                    </div>
                  ))}
                  <button onClick={() => camRef.current?.click()} className="flex h-[13.5rem] flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-slate-300 text-sm text-slate-500 hover:border-brand-400 hover:text-brand-700">
                    <Plus size={22} /> {tr('Add page', 'पान जोडा', 'पन्ना जोड़ें')}
                  </button>
                </div>
              </div>
            )}

            {pages.length > 0 && (
              <div className="card p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 font-semibold"><ScanText size={18} className="text-brand-600" /> {tr('Text from the paper', 'कागदावरील मजकूर', 'काग़ज़ की लिखावट')}</h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <select className="input w-auto py-1.5 text-xs" value={ocrLang} onChange={(e) => setOcrLang(e.target.value as OcrLang)} aria-label={tr('Language of the paper', 'कागदाची भाषा', 'काग़ज़ की भाषा')}>
                      {OCR_LANGS.map((l) => <option key={l.k} value={l.k}>{l.k === 'eng' ? tr('English only', 'फक्त English', 'केवल English') : l.l}</option>)}
                    </select>
                    <button className="btn-primary btn-sm" onClick={ocr} disabled={ocrProgress !== null}>
                      {ocrProgress !== null ? <><Loader2 size={14} className="animate-spin" /> {Math.round(ocrProgress * 100)}%</> : <><ScanText size={14} /> {tr('Read text (free)', 'मजकूर वाचा (मोफत)', 'लिखावट पढ़ें (मुफ़्त)')}</>}
                    </button>
                  </div>
                </div>
                {ocrProgress !== null && <div className="mb-3 h-1.5 overflow-hidden rounded bg-slate-100"><div className="h-full bg-brand-500 transition-all" style={{ width: `${Math.max(3, ocrProgress * 100)}%` }} /></div>}
                <textarea className="input min-h-64 font-serif text-[15px] leading-relaxed" value={text} onChange={(e) => setText(e.target.value)}
                  placeholder={tr('Press "Read text" to copy the text from the photo. You can then correct it here, copy it, or turn it into a letter or an issue. The first time, the reader downloads once (2 to 5 MB) and then works offline.', '"मजकूर वाचा" दाबा, फोटोतील मजकूर इथे येईल. मग तो इथे दुरुस्त करा, कॉपी करा, किंवा त्याचे पत्र किंवा तक्रार बनवा. पहिल्यांदा वाचक एकदाच डाउनलोड होतो (2 ते 5 MB) आणि नंतर इंटरनेटशिवाय चालतो.', '"लिखावट पढ़ें" दबाएँ, फोटो की लिखावट यहाँ आएगी. फिर उसे यहाँ सुधारें, कॉपी करें, या उससे पत्र या समस्या बनाएँ. पहली बार रीडर एक बार डाउनलोड होता है (2 से 5 MB) और फिर बिना इंटरनेट चलता है.')} />
                <div className="mt-3 flex flex-wrap gap-2">
                  <button className="btn-outline btn-sm" disabled={!text} onClick={() => { navigator.clipboard.writeText(text); toast(tr('Text copied', 'मजकूर कॉपी केला', 'लिखावट कॉपी की')); }}><Copy size={14} /> {tr('Copy', 'कॉपी', 'कॉपी')}</button>
                  <button className="btn-outline btn-sm" disabled={!text} onClick={() => setText(joinLines(text))}><WandSparkles size={14} /> {tr('Join broken lines', 'तुटलेल्या ओळी जोडा', 'टूटी पंक्तियाँ जोड़ें')}</button>
                  <button className="btn-outline btn-sm" disabled={!text} onClick={() => toLetter('new')}><FileText size={14} /> {tr('Use in a new letter', 'नवीन पत्रात वापरा', 'नए पत्र में इस्तेमाल करें')}</button>
                  <button className="btn-outline btn-sm" onClick={() => toLetter('reply')}><Mail size={14} /> {tr('Write a reply', 'उत्तर लिहा', 'जवाब लिखें')}</button>
                  <button className="btn-outline btn-sm" onClick={toIssue}><Flag size={14} /> {tr('Make an issue', 'तक्रार बनवा', 'समस्या बनाएँ')}</button>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span>{tr('Not good enough?', 'नीट नाही आले?', 'ठीक नहीं आया?')}</span>
                  <button className="btn-ghost btn-sm" disabled={!text} onClick={aiFix}><Sparkles size={14} /> {tr('Fix spelling with AI', 'AI ने शुद्धलेखन दुरुस्त करा', 'AI से वर्तनी सुधारें')}</button>
                  <button className="btn-ghost btn-sm" onClick={aiRead}><Sparkles size={14} /> {tr('Read page 1 with AI', 'पान 1 AI ने वाचा', 'पन्ना 1 AI से पढ़ें')}</button>
                  <span>{tr('Each uses 1 AI request.', 'प्रत्येकासाठी 1 AI विनंती लागते.', 'हर एक में 1 AI अनुरोध लगता है.')}</span>
                </div>
              </div>
            )}
          </div>

          {pages.length > 0 && (
            <div className="space-y-4">
              <div className="card space-y-3 p-4">
                <h3 className="font-semibold">{attach ? tr('Attach this scan', 'हा स्कॅन जोडा', 'यह स्कैन जोड़ें') : tr('Save the paper', 'कागद जतन करा', 'काग़ज़ सहेजें')}</h3>
                <div><label className="label">{tr('Subject', 'विषय', 'विषय')} *</label><input className="input" value={meta.subject} onChange={(e) => setMeta({ ...meta, subject: e.target.value })} placeholder={tr('e.g. Letter from Tahsildar about crop panchnama', 'उदा. पीक पंचनाम्याबाबत तहसीलदारांचे पत्र', 'जैसे फ़सल पंचनामे के बारे में तहसीलदार का पत्र')} /></div>
                {!attach && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div><label className="label">{tr('Type', 'प्रकार', 'प्रकार')}</label>
                        <select className="input" value={meta.direction} onChange={(e) => setMeta({ ...meta, direction: e.target.value })}>
                          <option value="inward">{tr('Inward (received)', 'आवक (आलेले)', 'आवक (आया)')}</option><option value="outward">{tr('Outward (sent)', 'जावक (पाठवलेले)', 'जावक (भेजा)')}</option><option value="internal">{tr('Internal', 'अंतर्गत', 'आंतरिक')}</option>
                        </select>
                      </div>
                      <div><label className="label">{tr('Date on paper', 'कागदावरील दिनांक', 'काग़ज़ पर दिनांक')}</label><input type="date" className="input" value={meta.doc_date} onChange={(e) => setMeta({ ...meta, doc_date: e.target.value })} /></div>
                    </div>
                    <div><label className="label">{meta.direction === 'outward' ? tr('Sent to', 'कोणाला पाठवले', 'किसे भेजा') : tr('Received from', 'कोणाकडून आले', 'किससे आया')}</label><input className="input" value={meta.from_to} onChange={(e) => setMeta({ ...meta, from_to: e.target.value })} /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><label className="label">{tr('Their letter no.', 'त्यांचा पत्र क्र.', 'उनका पत्र नं.')}</label><input className="input" value={meta.ref_no} onChange={(e) => setMeta({ ...meta, ref_no: e.target.value })} /></div>
                      <div><label className="label">{tr('Reply by', 'उत्तर देण्याची तारीख', 'जवाब की तारीख')}</label><input type="date" className="input" value={meta.due_date} onChange={(e) => setMeta({ ...meta, due_date: e.target.value })} /></div>
                    </div>
                    <div><label className="label">{tr('Department', 'विभाग', 'विभाग')}</label><input className="input" list="scan-depts" value={meta.department} onChange={(e) => setMeta({ ...meta, department: e.target.value })} />
                      <datalist id="scan-depts">{depts.map((x) => <option key={x} value={x} />)}</datalist>
                    </div>
                    <div><label className="label">{tr('Category', 'प्रकार', 'श्रेणी')}</label><input className="input" list="doc-cats" value={meta.category} onChange={(e) => setMeta({ ...meta, category: e.target.value })} placeholder={tr('e.g. Government letter, GR, Application', 'उदा. शासकीय पत्र, शासन निर्णय, अर्ज', 'जैसे सरकारी पत्र, शासन निर्णय, आवेदन')} />
                      <datalist id="doc-cats">{['Government letter', 'GR / Circular', 'Application', 'Complaint', 'Invitation', 'Court / legal', 'Bill / receipt', 'Other'].map((x) => <option key={x} value={x} />)}</datalist>
                    </div>
                  </>
                )}
                {attach ? (
                  <button className="btn-primary w-full" onClick={saveAttachment} disabled={!!busy}><Upload size={16} /> {tr('Attach scan', 'स्कॅन जोडा', 'स्कैन जोड़ें')}</button>
                ) : (
                  mayRes('documents', 'write') && <>
                    <button className="btn-primary w-full" onClick={saveToRegister} disabled={!!busy}><Check size={16} /> {project ? tr('Save to the project', 'प्रकल्पात जतन करा', 'परियोजना में सहेजें') : tr('Save to Inward / outward', 'आवक / जावक मध्ये जतन करा', 'आवक / जावक में सहेजें')}</button>
                    {!project && mayRes('grs', 'write') && <button className="btn-outline w-full" onClick={saveToGr} disabled={!!busy}><Landmark size={16} /> {tr('Save to GR library', 'शासन निर्णय संग्रहात जतन करा', 'शासन निर्णय संग्रह में सहेजें')}</button>}
                  </>
                )}
                <button className="btn-outline w-full" onClick={downloadPdf} disabled={!!busy}><Download size={16} /> {tr('Download PDF', 'PDF डाउनलोड करा', 'PDF डाउनलोड करें')}</button>
              </div>
              <Note>{tr('The photos stay on this phone or computer until you save. Reading text is free and runs on this device.', 'जतन करेपर्यंत फोटो याच फोनवर किंवा संगणकावर राहतात. मजकूर वाचणे मोफत आहे आणि याच उपकरणावर होते.', 'सहेजने तक फोटो इसी फोन या कंप्यूटर पर रहते हैं. लिखावट पढ़ना मुफ़्त है और इसी डिवाइस पर होता है.')}</Note>
            </div>
          )}
        </div>
      )}
      {busy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-sm">
          <div className="flex items-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-medium shadow-xl ring-1 ring-slate-200"><Loader2 size={18} className="animate-spin text-brand-600" /> {busy}</div>
        </div>
      )}
    </div>
  );
}

const DEV = '०१२३४५६७८९';
const toAscii = (s: string) => s.replace(/[०-९]/g, (c) => String(DEV.indexOf(c)));

/** Pull the paper's own number, date and sender out of the read text, without AI. */
function guessMeta(raw: string) {
  const t = toAscii(raw);
  const lines = t.split('\n').map((s) => s.trim()).filter(Boolean);
  const ref = raw.match(/(?:जा\.?\s*क्र\.?|जावक\s*क्र(?:मांक)?\.?|पत्र\s*क्र(?:मांक)?\.?|क्रमांक|क्र\.|Ref\.?\s*No\.?|Letter\s*No\.?|No\.)\s*[:：ः-]?\s*([A-Za-z0-9ऀ-ॿ][A-Za-z0-9ऀ-ॿ/\-.()]{2,40})/i);
  let doc_date = '';
  const dm = t.match(/(?:दिनांक|दि\.|तारीख|Date|Dated)\s*[:：ः-]?\s*(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})/i) ?? t.match(/\b(\d{1,2})[/.\-](\d{1,2})[/.\-](20\d{2})\b/);
  if (dm) {
    const d = +dm[1], mo = +dm[2];
    let y = +dm[3];
    if (y < 100) y += 2000;
    if (d >= 1 && d <= 31 && mo >= 1 && mo <= 12 && y > 1990 && y < 2100) doc_date = `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }
  // The sender is usually the office named at the top of the page.
  const top = lines.slice(0, 4).find((l) => /office|कार्यालय|विभाग|department|ग्रामपंचायत|पंचायत|nagar|नगर|collector|जिल्हाधिकारी|तहसील|tahsil|मंत्रालय|ministry|government|शासन/i.test(l)) ?? '';
  return { ref_no: ref ? ref[1].replace(/[.,]$/, '') : '', doc_date, from_to: top.replace(/^[^A-Za-zऀ-ॿ]+/, '').slice(0, 120) };
}

function guessSubject(t: string) {
  const m = t.match(/(?:विषय|Subject|Sub\.?)\s*[:：ः-]\s*([^\n]{4,140})/i);
  if (m) return m[1].trim();
  return (t.split('\n').map((s) => s.trim()).find((s) => s.length > 12) ?? '').slice(0, 120);
}

/** Drag the four corners onto the paper's corners. */
function CropEditor({ edit, setEdit, onDone, onCancel, busy }: {
  edit: EditState; setEdit: (e: EditState) => void; onDone: () => void; onCancel: () => void; busy: boolean;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [scale, setScale] = useState(1);
  const [drag, setDrag] = useState<number | null>(null);
  const set = (patch: Partial<EditState>) => setEdit({ ...edit, ...patch });
  const { orig, quad } = edit;
  const { L, tr } = useTr();

  useLayoutEffect(() => {
    const c = cv.current, w = wrap.current;
    if (!c || !w) return;
    const fit = () => {
      const maxW = w.clientWidth, maxH = Math.max(320, window.innerHeight * 0.62);
      const s = Math.min(maxW / orig.width, maxH / orig.height);
      setScale(s);
      c.width = Math.round(orig.width * s); c.height = Math.round(orig.height * s);
      c.getContext('2d')!.drawImage(orig, 0, 0, c.width, c.height);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(w);
    return () => ro.disconnect();
  }, [orig]);

  useEffect(() => {
    if (drag === null) return;
    const mv = (e: PointerEvent) => {
      const r = cv.current!.getBoundingClientRect();
      const x = Math.max(0, Math.min(orig.width, (e.clientX - r.left) / scale));
      const y = Math.max(0, Math.min(orig.height, (e.clientY - r.top) / scale));
      const q = [...quad] as Quad;
      q[drag] = { x, y };
      set({ quad: q });
    };
    const up = () => setDrag(null);
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
    return () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag, quad, scale, orig]);

  const pts = quad.map((p) => ({ x: p.x * scale, y: p.y * scale }));
  return (
    <div className="card p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm text-slate-600">{tr('Drag the 4 circles to the corners of the paper.', '4 वर्तुळे कागदाच्या कोपऱ्यांवर ओढा.', '4 गोलों को काग़ज़ के कोनों पर खींचें.')}{edit.rot ? <span className="ml-2 chip bg-brand-50 text-brand-700">{tr('Turned', 'फिरवले', 'घुमाया')} {edit.rot}°</span> : null}</div>
        <div className="flex flex-wrap gap-1.5">
          <button className="btn-outline btn-sm" onClick={() => set({ quad: detectQuad(orig) })}><ScanLine size={14} /> {tr('Auto find', 'आपोआप शोधा', 'अपने आप खोजें')}</button>
          <button className="btn-outline btn-sm" onClick={() => set({ quad: defaultQuad(orig.width, orig.height, 0) })}><Maximize size={14} /> {tr('Whole photo', 'पूर्ण फोटो', 'पूरा फोटो')}</button>
          <button className="btn-outline btn-sm px-2" onClick={() => set({ rot: ((edit.rot + 270) % 360) as Page['rot'] })} aria-label={tr('Rotate left', 'डावीकडे फिरवा', 'बाएँ घुमाएँ')}><RotateCcw size={14} /></button>
          <button className="btn-outline btn-sm px-2" onClick={() => set({ rot: ((edit.rot + 90) % 360) as Page['rot'] })} aria-label={tr('Rotate right', 'उजवीकडे फिरवा', 'दाएँ घुमाएँ')}><RotateCw size={14} /></button>
        </div>
      </div>
      <div ref={wrap} className="flex justify-center rounded-lg bg-slate-900/90 p-2">
        <div className="relative touch-none select-none">
          <canvas ref={cv} className="block" />
          <svg className="absolute inset-0" width="100%" height="100%">
            <polygon points={pts.map((p) => `${p.x},${p.y}`).join(' ')} fill="rgba(56,189,248,0.15)" stroke="#38bdf8" strokeWidth={2} />
            {pts.map((p, i) => (
              <g key={i} onPointerDown={(e) => { e.preventDefault(); setDrag(i); }} style={{ cursor: 'grab' }}>
                <circle cx={p.x} cy={p.y} r={22} fill="transparent" />
                <circle cx={p.x} cy={p.y} r={10} fill="white" stroke="#0284c7" strokeWidth={3} />
              </g>
            ))}
          </svg>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <Segmented value={edit.filter} onChange={(f) => set({ filter: f })} items={FILTERS.map((f) => ({ k: f.k, l: f.t[L as Lang] }))} size="sm" />
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={onCancel}>{tr('Cancel', 'रद्द करा', 'रद्द करें')}</button>
          <button className="btn-primary" onClick={onDone} disabled={busy}><Check size={16} /> {tr('Use this page', 'हे पान वापरा', 'यह पन्ना लें')}</button>
        </div>
      </div>
    </div>
  );
}
