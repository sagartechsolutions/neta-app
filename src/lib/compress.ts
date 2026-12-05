// Makes uploads smaller on the device before they go up, while keeping them clearly readable.
// (Owned by the files feature. Every upload in the app passes through prepareUpload via uploadFile in lib/api.ts.)
//  - Photos: turned the right way up, long side at most 2000 px (1400 on 'small'), saved as JPEG.
//  - Scanned or photographed PDFs: pages drawn again at about 150 dpi and saved as a new, lighter PDF.
//  - Files that pack well without any loss (csv, txt, old .doc / .xls, bmp, tiff, wav...): packed with gzip.
//    The server keeps them packed and the browser unpacks them when they are opened, so the person sees the same file.
// Any failure gives back the untouched file: making a file smaller must never stop an upload.

/** 'small' for weak networks, 'good' is the default (clear to read and print), 'original' leaves the file untouched. */
export type UploadQuality = 'small' | 'good' | 'original';
export type PrepareOpts = {
  quality?: UploadQuality;
  /** Never change this file: logos, signatures, stamps, and files the app has already processed (scans). */
  keep?: boolean;
};
export type Prepared = {
  file: File | Blob; name: string; before: number; after: number; changed: boolean;
  /** Set to 'gzip' when the bytes in `file` are gzip-packed (loss-free); the server stores them packed and serves them unpacked. */
  stored?: 'gzip';
  /** The real file type when `stored` is set (the packed blob itself has no useful type). */
  mime?: string;
};

export function getUploadQuality(): UploadQuality {
  const v = localStorage.getItem('upload_quality');
  return v === 'small' || v === 'original' ? v : 'good';
}
export function setUploadQuality(q: UploadQuality) { localStorage.setItem('upload_quality', q); }

/** Largest file the server keeps (after making it smaller). */
export const MAX_UPLOAD = 15 * 1024 * 1024;

const LEVEL = {
  good: { side: 2000, q: 0.82, dpi: 150, pdfQ: 0.8 },
  small: { side: 1400, q: 0.7, dpi: 120, pdfQ: 0.7 },
} as const;
type Level = (typeof LEVEL)[keyof typeof LEVEL];

const EXT: Record<string, string> = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', jfif: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif', avif: 'image/avif',
  gif: 'image/gif', svg: 'image/svg+xml', bmp: 'image/bmp', tif: 'image/tiff', tiff: 'image/tiff',
  pdf: 'application/pdf', csv: 'text/csv', tsv: 'text/tab-separated-values', txt: 'text/plain', log: 'text/plain', md: 'text/markdown',
  json: 'application/json', xml: 'application/xml', html: 'text/html', htm: 'text/html', rtf: 'application/rtf', vcf: 'text/vcard',
  doc: 'application/msword', dot: 'application/msword', xls: 'application/vnd.ms-excel', ppt: 'application/vnd.ms-powerpoint', wav: 'audio/wav',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', odt: 'application/vnd.oasis.opendocument.text',
  zip: 'application/zip', mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', opus: 'audio/ogg', mp4: 'video/mp4', '3gp': 'video/3gpp', mov: 'video/quicktime',
};

/** The file's real type: what the phone says, or else what its name says. */
export function mimeOf(file: Blob, name = ''): string {
  const t = (file.type || '').toLowerCase().split(';')[0].trim();
  if (t && t !== 'application/octet-stream') return t;
  const ext = name.toLowerCase().split('.').pop() ?? '';
  return EXT[ext] ?? (t || 'application/octet-stream');
}

const PHOTO = /^image\/(jpeg|pjpeg|png|webp|heic|heif|avif)$/;
// Packs well and loses nothing. Already-packed kinds (docx, xlsx, zip, jpg, mp3, mp4...) are not in this list on purpose.
const PACK = /^(text\/|application\/(json|ld\+json|xml|rtf|msword|vnd\.ms-excel|vnd\.ms-powerpoint|x-ndjson|sql|x-sql|postscript)$|image\/(bmp|x-ms-bmp|tiff)$|audio\/(wav|x-wav|wave|vnd\.wave)$)/;

// The same file is often checked by a screen first (size, message) and then uploaded: do the work once.
const done = new WeakMap<Blob, { key: string; p: Promise<Prepared> }>();

export function prepareUpload(file: File | Blob, name?: string, opts: PrepareOpts = {}): Promise<Prepared> {
  const nm = name ?? (file as File).name ?? 'file';
  const q: UploadQuality | 'keep' = opts.keep ? 'keep' : opts.quality ?? getUploadQuality();
  const key = `${q}|${nm}`;
  const hit = done.get(file);
  if (hit && hit.key === key) return hit.p;
  const untouched: Prepared = { file, name: nm, before: file.size, after: file.size, changed: false };
  const p = (q === 'keep' || q === 'original' ? Promise.resolve(null) : shrink(file, nm, LEVEL[q]))
    .catch(() => null)
    .then((r) => r ?? untouched);
  done.set(file, { key, p });
  return p;
}

async function shrink(file: Blob, name: string, lv: Level): Promise<Prepared | null> {
  const type = mimeOf(file, name);
  if (PHOTO.test(type)) return withTime(shrinkPhoto(file, name, type, lv), 45000);
  if (type === 'application/pdf') return withTime(shrinkPdf(file, name, lv), 120000);
  if (PACK.test(type)) return withTime(pack(file, name, type), 45000);
  return null;
}

/** Give up (and keep the original) when a step takes too long on a slow phone. */
function withTime<T>(p: Promise<T | null>, ms: number): Promise<T | null> {
  return Promise.race([p, new Promise<null>((res) => setTimeout(() => res(null), ms))]);
}

const toBlob = (c: HTMLCanvasElement, type: string, q: number) =>
  new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('encode'))), type, q));

const jpgName = (name: string) => `${name.replace(/\.(jpe?g|jfif|png|webp|heic|heif|avif)$/i, '') || 'photo'}.jpg`;

function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); res(img); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('decode')); };
    img.src = url;
  });
}

// ---------- Photos ----------
async function shrinkPhoto(file: Blob, name: string, type: string, lv: Level): Promise<Prepared | null> {
  if (file.size < 120 * 1024) return null; // already small
  const img = await loadImage(file); // the browser turns it by its EXIF mark; fails for HEIC where the browser cannot read it
  const w0 = img.naturalWidth, h0 = img.naturalHeight;
  if (!w0 || !h0) return null;
  const s = Math.min(1, lv.side / Math.max(w0, h0)); // never enlarge
  const w = Math.max(1, Math.round(w0 * s)), h = Math.max(1, Math.round(h0 * s));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  try {
    const ctx = c.getContext('2d', { willReadFrequently: type !== 'image/jpeg' });
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    let drawn = false;
    // Very big photos (50 MP and more) are decoded straight to the smaller size, which needs far less memory on a phone.
    if (w0 * h0 > 16e6 && typeof createImageBitmap === 'function') {
      try {
        const b = await createImageBitmap(file, { imageOrientation: 'from-image', resizeWidth: w, resizeHeight: h, resizeQuality: 'high' });
        if (b.width === w && b.height === h) { ctx.drawImage(b, 0, 0); drawn = true; }
        b.close();
      } catch { /* draw it the ordinary way below */ }
    }
    if (!drawn) ctx.drawImage(img, 0, 0, w, h);
    // A logo or a sticker with see-through parts would turn black as a JPEG: keep those as they are.
    if (type !== 'image/jpeg' && type !== 'image/pjpeg' && hasSeeThrough(ctx, w, h)) return null;
    const out = await toBlob(c, 'image/jpeg', lv.q);
    if (out.size > file.size * 0.9) return null; // not worth it
    const nm = jpgName(name);
    return { file: new File([out], nm, { type: 'image/jpeg' }), name: nm, before: file.size, after: out.size, changed: true };
  } finally {
    c.width = 0; c.height = 0; // give the memory back at once (phones)
  }
}

function hasSeeThrough(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const d = ctx.getImageData(0, 0, w, h).data;
  for (let i = 3; i < d.length; i += 4) if (d[i] < 250) return true;
  return false;
}

// ---------- PDFs ----------
type Pdfjs = typeof import('pdfjs-dist');
let pdfjsP: Promise<Pdfjs> | null = null;
/** The PDF reader, loaded only when first needed. Also used by the file viewer. */
export function loadPdfjs(): Promise<Pdfjs> {
  pdfjsP ??= Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]).then(([m, w]) => {
    m.GlobalWorkerOptions.workerSrc = w.default;
    return m;
  }).catch((e) => { pdfjsP = null; throw e; });
  return pdfjsP;
}
/** Options for opening a PDF: the image decoders for scanned pages (JBIG2, JPEG 2000) are served from /pdfjs/. */
export const pdfOpts = () => ({ wasmUrl: new URL('/pdfjs/', location.href).href });

const PDF_MAX_PAGES = 60;

async function shrinkPdf(file: Blob, name: string, lv: Level): Promise<Prepared | null> {
  if (file.size < 700 * 1024) return null;
  const head = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  if (String.fromCharCode(...head) !== '%PDF-') return null;
  const [pdfjs, { PDFDocument }] = await Promise.all([loadPdfjs(), import('pdf-lib')]);
  const started = Date.now();
  // A password-protected PDF fails to open here, and is then left as it is.
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), ...pdfOpts() }).promise;
  try {
    const n = doc.numPages;
    if (!n || n > PDF_MAX_PAGES) return null;
    if (file.size / n < 350 * 1024) return null; // light pages: typed letters, already small scans
    // PDFs with real text (typed, or scanned with readable text) stay as they are, so the text can still be searched and copied.
    for (let i = 1; i <= Math.min(n, 3); i++) {
      const tc = await (await doc.getPage(i)).getTextContent();
      const chars = tc.items.reduce((a, it) => a + ('str' in it ? it.str.trim().length : 0), 0);
      if (chars > 60) return null;
    }
    const out = await PDFDocument.create();
    for (let i = 1; i <= n; i++) {
      if (Date.now() - started > 100000) return null; // too slow on this phone: keep the original
      const page = await doc.getPage(i);
      const at1 = page.getViewport({ scale: 1 }); // in points, page turn included
      const scale = Math.min(lv.dpi / 72, 3000 / Math.max(at1.width, at1.height)); // very large sheets (maps) stay within 3000 px
      const vp = page.getViewport({ scale });
      const c = document.createElement('canvas');
      c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
      try {
        const ctx = c.getContext('2d', { willReadFrequently: true });
        if (!ctx) return null;
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, c.width, c.height);
        await page.render({ canvas: c, canvasContext: ctx, viewport: vp }).promise;
        // A heavy page that comes out empty means its picture could not be read: never save that.
        if (nearlyBlank(ctx, c.width, c.height)) return null;
        const jpg = await toBlob(c, 'image/jpeg', lv.pdfQ);
        const im = await out.embedJpg(new Uint8Array(await jpg.arrayBuffer()));
        out.addPage([at1.width, at1.height]).drawImage(im, { x: 0, y: 0, width: at1.width, height: at1.height });
      } finally {
        c.width = 0; c.height = 0;
        page.cleanup();
      }
    }
    const bytes = await out.save();
    if (bytes.length > file.size * 0.75) return null; // keep only when clearly smaller
    const nm = /\.pdf$/i.test(name) ? name : `${name}.pdf`;
    return { file: new File([bytes as BlobPart], nm, { type: 'application/pdf' }), name: nm, before: file.size, after: bytes.length, changed: true };
  } finally {
    doc.loadingTask.destroy();
  }
}

function nearlyBlank(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const d = ctx.getImageData(0, 0, w, h).data;
  let ink = 0;
  const step = 4 * 7; // every 7th pixel is enough to tell
  for (let i = 0; i < d.length; i += step) if (d[i] < 200 || d[i + 1] < 200 || d[i + 2] < 200) ink++;
  return ink < (d.length / step) * 0.002;
}

// ---------- Loss-free packing ----------
async function pack(file: Blob, name: string, type: string): Promise<Prepared | null> {
  if (file.size < 4 * 1024 || typeof CompressionStream === 'undefined') return null;
  const packed = await new Response(file.stream().pipeThrough(new CompressionStream('gzip'))).blob();
  if (packed.size > file.size * 0.85) return null; // saves less than 15%
  return { file: new Blob([packed], { type: 'application/gzip' }), name, before: file.size, after: packed.size, changed: true, stored: 'gzip', mime: type };
}

// ---------- Words for the screens ----------
/** "4.2 MB", "480 KB". */
export function fmtSize(n: number) {
  if (n >= 1024 * 1024) return `${(n / 1024 / 1024).toFixed(n >= 10 * 1024 * 1024 ? 0 : 1)} MB`;
  return `${Math.max(1, Math.round(n / 1024))} KB`;
}
