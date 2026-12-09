// The printed letterhead paper of a post (Round 5, positions part): printed paper or plain, the space the printed part
// takes at the top, and a test page to print on that paper. Shared by Settings › Letterhead (and its words by onboarding).
import { Minus, Plus, Printer } from 'lucide-react';
import { T, type Lang } from '../../../shared/library/types';
import { PAPER_LIMITS, type Paper } from '../../../shared/positions';
import { printContent } from '../../components/ui';
import { PW } from './postWords';

const W = {
  paper: T('Paper', 'कागद', 'काग़ज़'),
  top: T('Space at top', 'वरची मोकळी जागा', 'ऊपर की खाली जगह'),
  bottom: T('Space at bottom', 'खालची मोकळी जागा', 'नीचे की खाली जगह'),
  cm: T('cm', 'सेमी', 'सेमी'),
  less: T('Less', 'कमी', 'कम'),
  more: T('More', 'जास्त', 'ज़्यादा'),
  test: T('Print a test page', 'चाचणी पान छापा', 'जाँच पेज छापें'),
  testHint: T(
    'Put one sheet of your letterhead paper in the printer and print at actual size (100%). The ruler on the left shows where your printed part ends. Set the space a little below it.',
    'प्रिंटरमध्ये तुमच्या लेटरहेडचा एक कागद ठेवा आणि मूळ आकारात (100%) छापा. डावीकडील पट्टीवर तुमचा छापील भाग कुठे संपतो ते दिसेल. जागा त्याच्या थोडी खाली ठेवा.',
    'प्रिंटर में अपने लेटरहेड का एक काग़ज़ रखें और असली आकार (100%) में छापें. बाईं ओर की पट्टी पर दिखेगा कि आपका छपा हिस्सा कहाँ ख़त्म होता है. जगह उससे थोड़ा नीचे रखें.',
  ),
  moreOptions: T('More', 'आणखी', 'और'),
  pdfLh: T('Add the letterhead to PDF and WhatsApp copies', 'PDF व WhatsApp प्रतीवर लेटरहेड जोडा', 'PDF और WhatsApp प्रति पर लेटरहेड जोड़ें'),
  pdfLhHint: T('The paper copy stays on your printed paper; the copy sent on the phone gets the letterhead the app makes.', 'कागदी प्रत तुमच्या छापील कागदावरच; फोनवरून पाठवलेल्या प्रतीवर ॲप लेटरहेड जोडेल.', 'काग़ज़ी प्रति आपके छपे काग़ज़ पर ही; फ़ोन से भेजी प्रति पर ऐप लेटरहेड जोड़ेगा.'),
  noCode: T('No code is needed to change the paper.', 'कागद बदलण्यासाठी कोड लागत नाही.', 'काग़ज़ बदलने के लिए कोड नहीं लगता.'),
  starts: (cm: string): string[] => [`Letter text starts here (${cm} cm)`, `पत्राचा मजकूर येथून सुरू (${cm} सेमी)`, `पत्र का मजमून यहाँ से शुरू (${cm} सेमी)`],
  ends: T('Letter text ends here', 'पत्राचा मजकूर येथे संपतो', 'पत्र का मजमून यहाँ ख़त्म होता है'),
  sample: T('This is a test page. Hold it against the light over your letterhead paper to see where the text falls.', 'हे चाचणी पान आहे. तुमच्या लेटरहेडच्या कागदावर ठेवून उजेडात पाहा, मजकूर कुठे येतो ते दिसेल.', 'यह जाँच पेज है. अपने लेटरहेड काग़ज़ पर रखकर रोशनी में देखें कि मजमून कहाँ आता है.'),
};

const cm = (mm: number) => (mm / 10).toFixed(1);
const li = (L: Lang) => (L === 'mr' ? 1 : L === 'hi' ? 2 : 0);

// The spacing every letter on printed paper had before Round 5 (shared/positions.ts gives it to existing offices). It stays one of
// the stepper's stops, so after trying other values it can always be picked again.
const OLD_MM = { top: 56, bottom: 14 } as const;

/** − 5.5 cm + in steps of 0.5 cm, with `home` as one more stop. */
function Stepper({ id, label, mm, range, home, onChange, L }: { id: string; label: string; mm: number; range: readonly [number, number]; home: number; onChange: (mm: number) => void; L: Lang }) {
  const step = (d: 1 | -1) => {
    const grid = d < 0 ? Math.ceil(mm / 5) * 5 - 5 : Math.floor(mm / 5) * 5 + 5;
    const v = (d < 0 ? home < mm && home > grid : home > mm && home < grid) ? home : grid;
    return Math.min(range[1], Math.max(range[0], v));
  };
  const down = step(-1), up = step(1);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span id={id} className="text-sm font-medium text-slate-800">{label}</span>
      <div className="flex items-center gap-1" role="group" aria-labelledby={id}>
        <button type="button" className="btn-outline h-11 w-11 p-0" disabled={mm <= range[0]} onClick={() => onChange(down)} aria-label={`${label}: ${W.less[L]}`}><Minus size={16} /></button>
        <output className="min-w-20 whitespace-nowrap px-1 text-center text-base font-semibold tabular-nums text-slate-900" aria-live="polite">{cm(mm)} {W.cm[L]}</output>
        <button type="button" className="btn-outline h-11 w-11 p-0" disabled={mm >= range[1]} onClick={() => onChange(up)} aria-label={`${label}: ${W.more[L]}`}><Plus size={16} /></button>
      </div>
    </div>
  );
}

/** A small A4 sheet: the grey bands are the printed parts of the paper, the lines the letter text. */
function MiniSheet({ paper }: { paper: Paper }) {
  const h = 127, k = h / 297;
  return (
    <div aria-hidden className="relative shrink-0 overflow-hidden rounded-sm border border-slate-300 bg-white shadow-sm" style={{ width: 90, height: h }}>
      <div className="absolute inset-x-0 top-0 bg-slate-300/80" style={{ height: paper.top_mm * k - 3 }} />
      <div className="absolute inset-x-0 bottom-0 bg-slate-200" style={{ height: Math.max(0, paper.bottom_mm - 8) * k }} />
      <div className="absolute inset-x-2.5 space-y-1.5" style={{ top: paper.top_mm * k }}>
        {[80, 100, 92, 100, 64].map((w, i) => <div key={i} className="h-[3px] rounded bg-slate-400/70" style={{ width: `${w}%` }} />)}
      </div>
    </div>
  );
}

/** Printed paper or plain, and for printed paper the space at the top (and under More the bottom and PDF copies). */
export function PaperCard({ paper, onChange, L, title }: { paper: Paper; onChange: (p: Paper) => void; L: Lang; title?: string }) {
  const choice = (printed: boolean, label: string, hint: string) => (
    <label className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border p-3 ${paper.printed === printed ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-100' : 'border-slate-200 hover:border-slate-400'}`}>
      <input type="radio" className="mt-1" name="paper" checked={paper.printed === printed} onChange={() => onChange({ ...paper, printed })} />
      <span><span className="block text-sm font-medium text-slate-900">{label}</span><span className="block text-xs text-slate-500">{hint}</span></span>
    </label>
  );
  return (
    <div className="card space-y-3 p-4 sm:p-5">
      <div>
        <h3 className="font-semibold">{W.paper[L]}{title ? <span className="font-normal text-slate-500"> · {title}</span> : null}</h3>
        <p className="text-xs text-slate-500">{W.noCode[L]}</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {choice(true, PW.paperPrinted[L], PW.paperPrintedHint[L])}
        {choice(false, PW.paperPlain[L], PW.paperPlainHint[L])}
      </div>
      {paper.printed && (
        <>
          <div className="flex items-center gap-4">
            <MiniSheet paper={paper} />
            <div className="min-w-0 flex-1 space-y-3">
              <Stepper id="paper-top" label={W.top[L]} mm={paper.top_mm} range={PAPER_LIMITS.top} home={OLD_MM.top} onChange={(top_mm) => onChange({ ...paper, top_mm })} L={L} />
              <button type="button" className="btn-outline min-h-11 w-full" onClick={() => printContent(<TestSheet paper={paper} L={L} />)}><Printer size={16} /> {W.test[L]}</button>
            </div>
          </div>
          <p className="text-xs text-slate-600">{W.testHint[L]}</p>
          <details className="rounded-xl border border-slate-200 px-3 text-sm">
            <summary className="flex min-h-11 cursor-pointer items-center font-medium text-slate-700">{W.moreOptions[L]}</summary>
            <div className="space-y-3 pb-3">
              <Stepper id="paper-bottom" label={W.bottom[L]} mm={paper.bottom_mm} range={PAPER_LIMITS.bottom} home={OLD_MM.bottom} onChange={(bottom_mm) => onChange({ ...paper, bottom_mm })} L={L} />
              <label className="flex min-h-11 cursor-pointer items-start gap-3">
                <input type="checkbox" className="mt-1" checked={paper.pdf_lh !== false} onChange={(e) => onChange({ ...paper, pdf_lh: e.target.checked })} />
                <span><span className="text-slate-800">{W.pdfLh[L]}</span><span className="block text-xs text-slate-500">{W.pdfLhHint[L]}</span></span>
              </label>
            </div>
          </details>
        </>
      )}
    </div>
  );
}

/**
 * The test page: A4 at actual size with no page margins, a ruler in cm down the left edge (a mark every 0.5 cm, numbers
 * every cm), a dashed line where the letter text starts and one where it ends.
 */
export function TestSheet({ paper, L }: { paper: Paper; L: Lang }) {
  const marks = Array.from({ length: 59 }, (_, i) => i + 1);
  const line = { position: 'absolute', left: '22mm', right: '16mm', borderTop: '0.4mm dashed #111' } as const;
  const font = { fontFamily: "'Noto Sans Devanagari', 'Noto Sans', system-ui, sans-serif", color: '#111' };
  return (
    <div className="test-sheet" style={{ position: 'relative', width: '210mm', height: '296mm', overflow: 'hidden', background: 'white', ...font }}>
      <style>{'@media print { @page { size: A4; margin: 0 } }'}</style>
      {marks.map((i) => (
        <div key={i} style={{ position: 'absolute', left: 0, top: `${i * 5}mm`, width: i % 2 ? '4mm' : '8mm', borderTop: '0.3mm solid #111' }}>
          {i % 2 === 0 && <span style={{ position: 'absolute', left: '9mm', top: '-2.2mm', fontSize: '8pt', lineHeight: 1 }}>{i / 2}</span>}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, borderLeft: '0.3mm solid #111' }} />
      <div style={{ ...line, top: `${paper.top_mm}mm` }}>
        <span style={{ position: 'absolute', left: 0, top: '-5mm', fontSize: '10pt', fontWeight: 600 }}>{W.starts(cm(paper.top_mm))[li(L)]}</span>
      </div>
      <div style={{ position: 'absolute', left: '22mm', right: '16mm', top: `${paper.top_mm + 4}mm`, fontSize: '12pt', lineHeight: 1.7 }}>
        <p style={{ margin: 0 }}>{W.sample[L]}</p>
        <p style={{ margin: 0 }}>{L === 'en' ? 'To, The Collector, Pune.' : L === 'hi' ? 'प्रति, ज़िलाधिकारी, पुणे.' : 'प्रति, मा. जिल्हाधिकारी, पुणे.'}</p>
        <p style={{ margin: 0 }}>{L === 'en' ? 'Subject: Test page' : L === 'hi' ? 'विषय: जाँच पेज' : 'विषय: चाचणी पान'}</p>
      </div>
      <div style={{ ...line, top: `${297 - paper.bottom_mm}mm` }}>
        <span style={{ position: 'absolute', left: 0, top: '1.5mm', fontSize: '10pt', fontWeight: 600 }}>{W.ends[L]} ({cm(paper.bottom_mm)} {W.cm[L]})</span>
      </div>
    </div>
  );
}
