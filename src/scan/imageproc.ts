// Document scanning done fully in the browser: find the page, straighten it, and clean it up.
// No server or AI is involved, so it is free and works on slow connections.

export type Pt = { x: number; y: number };
export type Quad = [Pt, Pt, Pt, Pt]; // top-left, top-right, bottom-right, bottom-left
export type Filter = 'original' | 'clean' | 'gray' | 'bw';

const MAX_SIDE = 2400;

/** Load a photo (EXIF rotation applied) into a canvas, scaled so the long side is at most 2400px. */
export async function fileToCanvas(file: Blob): Promise<HTMLCanvasElement> {
  let bmp: ImageBitmap | HTMLImageElement;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    bmp = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = URL.createObjectURL(file);
    });
  }
  const w0 = bmp.width, h0 = bmp.height;
  const s = Math.min(1, MAX_SIDE / Math.max(w0, h0));
  const c = document.createElement('canvas');
  c.width = Math.round(w0 * s);
  c.height = Math.round(h0 * s);
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  if ('close' in bmp) bmp.close();
  return c;
}

export function defaultQuad(w: number, h: number, inset = 0.04): Quad {
  const dx = w * inset, dy = h * inset;
  return [{ x: dx, y: dy }, { x: w - dx, y: dy }, { x: w - dx, y: h - dy }, { x: dx, y: h - dy }];
}

/** Find the paper in the photo: the largest bright region, and its four corners. */
export function detectQuad(src: HTMLCanvasElement): Quad {
  const W = 360;
  const s = W / src.width;
  const w = W, h = Math.max(1, Math.round(src.height * s));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(src, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h).data;
  const g = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) g[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
  const b = boxBlur(g, w, h, 2);
  // Otsu threshold
  const hist = new Array(256).fill(0);
  for (let i = 0; i < b.length; i++) hist[Math.min(255, Math.max(0, Math.round(b[i])))]++;
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sumB = 0, wB = 0, best = 0, thr = 128;
  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (!wB) continue;
    const wF = b.length - wB;
    if (!wF) break;
    sumB += t * hist[t];
    const mB = sumB / wB, mF = (sum - sumB) / wF;
    const between = wB * wF * (mB - mF) * (mB - mF);
    if (between > best) { best = between; thr = t; }
  }
  // Largest connected bright region (4-neighbour flood fill)
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < b.length; i++) mask[i] = b[i] > thr ? 1 : 0;
  const label = new Int32Array(w * h);
  let bestLabel = 0, bestSize = 0, cur = 0;
  const stack = new Int32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if (!mask[i] || label[i]) continue;
    cur++;
    let sp = 0, size = 0;
    stack[sp++] = i; label[i] = cur;
    while (sp) {
      const p = stack[--sp];
      size++;
      const x = p % w, y = (p / w) | 0;
      if (x > 0 && mask[p - 1] && !label[p - 1]) { label[p - 1] = cur; stack[sp++] = p - 1; }
      if (x < w - 1 && mask[p + 1] && !label[p + 1]) { label[p + 1] = cur; stack[sp++] = p + 1; }
      if (y > 0 && mask[p - w] && !label[p - w]) { label[p - w] = cur; stack[sp++] = p - w; }
      if (y < h - 1 && mask[p + w] && !label[p + w]) { label[p + w] = cur; stack[sp++] = p + w; }
    }
    if (size > bestSize) { bestSize = size; bestLabel = cur; }
  }
  const area = bestSize / (w * h);
  if (area < 0.12 || area > 0.97) return defaultQuad(src.width, src.height);
  let tl = { v: Infinity, x: 0, y: 0 }, br = { v: -Infinity, x: 0, y: 0 }, tr = { v: -Infinity, x: 0, y: 0 }, bl = { v: Infinity, x: 0, y: 0 };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (label[y * w + x] !== bestLabel) continue;
      const s1 = x + y, s2 = x - y;
      if (s1 < tl.v) tl = { v: s1, x, y };
      if (s1 > br.v) br = { v: s1, x, y };
      if (s2 > tr.v) tr = { v: s2, x, y };
      if (s2 < bl.v) bl = { v: s2, x, y };
    }
  }
  const k = 1 / s;
  const q: Quad = [{ x: tl.x * k, y: tl.y * k }, { x: tr.x * k, y: tr.y * k }, { x: br.x * k, y: br.y * k }, { x: bl.x * k, y: bl.y * k }];
  // Reject shapes that are clearly not a page.
  const minSide = Math.min(dist(q[0], q[1]), dist(q[1], q[2]), dist(q[2], q[3]), dist(q[3], q[0]));
  if (minSide < Math.min(src.width, src.height) * 0.2) return defaultQuad(src.width, src.height);
  return q;
}

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

function boxBlur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  // Integral image box blur
  const I = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    let row = 0;
    for (let x = 0; x < w; x++) {
      row += src[y * w + x];
      I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + row;
    }
  }
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1);
      const s = I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0];
      out[y * w + x] = s / ((x1 - x0) * (y1 - y0));
    }
  }
  return out;
}

/** Solve the 3x3 projective transform that maps 4 points `from` onto `to`. */
function homography(from: Pt[], to: Pt[]): number[] {
  const A: number[][] = [];
  for (let i = 0; i < 4; i++) {
    const { x, y } = from[i], { x: u, y: v } = to[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  }
  // Gaussian elimination
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k];
    }
  }
  const h = A.map((r, i) => r[8] / r[i]);
  return [...h, 1];
}

/** Cut out the page and straighten it (perspective correction). */
export function warp(src: HTMLCanvasElement, q: Quad): HTMLCanvasElement {
  let W = Math.round((dist(q[0], q[1]) + dist(q[3], q[2])) / 2);
  let H = Math.round((dist(q[0], q[3]) + dist(q[1], q[2])) / 2);
  const s = Math.min(1, MAX_SIDE / Math.max(W, H));
  W = Math.max(10, Math.round(W * s)); H = Math.max(10, Math.round(H * s));
  const m = homography([{ x: 0, y: 0 }, { x: W, y: 0 }, { x: W, y: H }, { x: 0, y: H }], q);
  const sw = src.width, sh = src.height;
  const sd = src.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, sw, sh).data;
  const out = document.createElement('canvas');
  out.width = W; out.height = H;
  const octx = out.getContext('2d', { willReadFrequently: true })!;
  const od = octx.createImageData(W, H);
  const o = od.data;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const z = m[6] * x + m[7] * y + m[8];
      const fx = (m[0] * x + m[1] * y + m[2]) / z;
      const fy = (m[3] * x + m[4] * y + m[5]) / z;
      const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const oi = (y * W + x) * 4;
      if (x0 < 0 || y0 < 0 || x0 >= sw - 1 || y0 >= sh - 1) { o[oi] = o[oi + 1] = o[oi + 2] = 255; o[oi + 3] = 255; continue; }
      const ax = fx - x0, ay = fy - y0;
      const i00 = (y0 * sw + x0) * 4, i10 = i00 + 4, i01 = i00 + sw * 4, i11 = i01 + 4;
      for (let ch = 0; ch < 3; ch++) {
        const top = sd[i00 + ch] * (1 - ax) + sd[i10 + ch] * ax;
        const bot = sd[i01 + ch] * (1 - ax) + sd[i11 + ch] * ax;
        o[oi + ch] = top * (1 - ay) + bot * ay;
      }
      o[oi + 3] = 255;
    }
  }
  octx.putImageData(od, 0, 0);
  return out;
}

export function rotate(src: HTMLCanvasElement, deg: 90 | -90 | 180): HTMLCanvasElement {
  const c = document.createElement('canvas');
  const swap = deg !== 180;
  c.width = swap ? src.height : src.width;
  c.height = swap ? src.width : src.height;
  const ctx = c.getContext('2d')!;
  ctx.translate(c.width / 2, c.height / 2);
  ctx.rotate((deg * Math.PI) / 180);
  ctx.drawImage(src, -src.width / 2, -src.height / 2);
  return c;
}

/** Apply a scan look. 'clean' removes shadows and whitens paper, 'bw' is crisp black text for small files. */
export function applyFilter(src: HTMLCanvasElement, f: Filter): HTMLCanvasElement {
  const w = src.width, h = src.height;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(src, 0, 0);
  if (f === 'original') return c;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const n = w * h;
  const L = new Float32Array(n);
  for (let i = 0; i < n; i++) L[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];

  if (f === 'gray') {
    const [lo, hi] = percentiles(L, 0.01, 0.99);
    for (let i = 0; i < n; i++) { const v = clamp(((L[i] - lo) / Math.max(1, hi - lo)) * 255); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; }
  } else {
    // Background (paper) brightness estimated with a large blur; dividing by it removes shadows.
    const r = Math.max(8, Math.round(Math.min(w, h) / 28));
    const bg = boxBlur(L, w, h, r);
    if (f === 'bw') {
      for (let i = 0; i < n; i++) {
        const v = L[i] / Math.max(1, bg[i]);
        const on = v < 0.82;
        d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = on ? 0 : 255;
      }
    } else {
      for (let i = 0; i < n; i++) {
        const k = 245 / Math.max(30, bg[i]);
        for (let ch = 0; ch < 3; ch++) {
          let v = d[i * 4 + ch] * k;
          v = (v - 255) * 1.25 + 255; // a little more contrast for the ink
          d[i * 4 + ch] = clamp(v);
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function percentiles(a: Float32Array, p1: number, p2: number): [number, number] {
  const hist = new Uint32Array(256);
  for (let i = 0; i < a.length; i++) hist[clamp(a[i])]++;
  let acc = 0, lo = 0, hi = 255;
  const t1 = a.length * p1, t2 = a.length * p2;
  for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc >= t1) { lo = i; break; } }
  acc = 0;
  for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc >= t2) { hi = i; break; } }
  return [lo, hi];
}
const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v | 0);

export const toBlob = (c: HTMLCanvasElement, type = 'image/jpeg', q = 0.85) =>
  new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Could not save image'))), type, q));

/** Join scanned pages into one PDF (A4 width, page height follows the scan). */
export async function makePdf(pages: Blob[], title = 'Scan'): Promise<Blob> {
  const { PDFDocument } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  pdf.setTitle(title);
  pdf.setProducer('Neta App scanner');
  for (const p of pages) {
    const bytes = new Uint8Array(await p.arrayBuffer());
    const img = p.type === 'image/png' ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
    const W = 595.28;
    const H = (img.height / img.width) * W;
    const page = pdf.addPage([W, H]);
    page.drawImage(img, { x: 0, y: 0, width: W, height: H });
  }
  const out = await pdf.save();
  return new Blob([out as BlobPart], { type: 'application/pdf' });
}
