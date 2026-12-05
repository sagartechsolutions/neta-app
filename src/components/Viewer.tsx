// Opens photos and PDFs inside the app instead of a new browser tab. (Owned by the files feature.)
// Matters most when the app is installed on a phone: a new tab would take the person out of the app.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Download, FileText, Loader2, Maximize2, Minus, Plus, RotateCw, Share2, X } from 'lucide-react';
import { useSession } from '../lib/session';
import { useBackClose, useEscape } from '../lib/layers';
import { loadPdfjs, pdfOpts } from '../lib/compress';
import { T, type Lang } from '../../shared/library/types';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { toast } from './ui';

export type ViewItem = { url: string; name?: string; mime?: string };
type ViewEvent = ViewItem & { list?: ViewItem[] };

/** Open a file in the in-app viewer. Pass `list` to let the person swipe through several (the item must be in it). */
export function openViewer(v: ViewItem, list?: ViewItem[]) { window.dispatchEvent(new CustomEvent<ViewEvent>('neta:view', { detail: { ...v, list } })); }

const TX = {
  close: T('Close', 'बंद करा', 'बंद करें'),
  download: T('Download', 'डाउनलोड', 'डाउनलोड'),
  share: T('Share', 'पाठवा', 'भेजें'),
  rotate: T('Turn', 'फिरवा', 'घुमाएँ'),
  prev: T('Previous', 'मागील', 'पिछला'),
  next: T('Next', 'पुढील', 'अगला'),
  zoomIn: T('Bigger', 'मोठे करा', 'बड़ा करें'),
  zoomOut: T('Smaller', 'लहान करा', 'छोटा करें'),
  fit: T('Fit to screen', 'स्क्रीनएवढे', 'स्क्रीन जितना'),
  opening: T('Opening…', 'उघडत आहे…', 'खुल रहा है…'),
  noPhoto: T('This photo could not be opened. Check the internet and try again, or download it.', 'हा फोटो उघडता आला नाही. इंटरनेट तपासून पुन्हा प्रयत्न करा, किंवा डाउनलोड करा.', 'यह फोटो नहीं खुल सका. इंटरनेट जाँचकर फिर कोशिश करें, या डाउनलोड करें.'),
  noPdf: T('This PDF could not be opened here. Check the internet and try again, or download it.', 'ही PDF इथे उघडता आली नाही. इंटरनेट तपासून पुन्हा प्रयत्न करा, किंवा डाउनलोड करा.', 'यह PDF यहाँ नहीं खुल सकी. इंटरनेट जाँचकर फिर कोशिश करें, या डाउनलोड करें.'),
  password: T('This PDF is locked with a password. Download it and open it on the phone.', 'ही PDF पासवर्डने बंद आहे. डाउनलोड करून फोनवर उघडा.', 'यह PDF पासवर्ड से बंद है. डाउनलोड करके फोन पर खोलें.'),
  other: T('This file opens in another app on your phone or computer.', 'ही फाईल फोन किंवा कॉम्प्युटरवरील दुसऱ्या ॲपमध्ये उघडते.', 'यह फाइल फोन या कंप्यूटर के किसी दूसरे ऐप में खुलती है.'),
  shareFailed: T('This phone cannot send the file directly, so it was downloaded.', 'हा फोन फाईल थेट पाठवू शकत नाही, म्हणून ती डाउनलोड केली.', 'यह फोन फाइल सीधे नहीं भेज सकता, इसलिए वह डाउनलोड की गई.'),
  retry: T('Try again', 'पुन्हा प्रयत्न करा', 'फिर कोशिश करें'),
};

// ---------- What kind of file ----------
// The stored key is "office/id/name.pdf", sent as one encoded path part: the name is its last piece.
const nameOf = (v: ViewItem) => {
  if (v.name) return v.name;
  try { return decodeURIComponent(new URL(v.url, location.href).pathname.split('/').pop() || '').split('/').pop() || 'file'; } catch { return 'file'; }
};
function kindOf(v: ViewItem): 'image' | 'pdf' | 'other' {
  const m = (v.mime || '').toLowerCase();
  if (/^image\/(jpeg|png|webp|gif|avif)$/.test(m)) return 'image';
  if (m === 'application/pdf') return 'pdf';
  const ext = (nameOf(v).split('.').pop() || '').toLowerCase();
  const fromUrl = (new URL(v.url, location.href).pathname.split('.').pop() || '').toLowerCase();
  for (const e of [ext, fromUrl]) {
    if (['jpg', 'jpeg', 'jfif', 'png', 'webp', 'gif', 'avif'].includes(e)) return 'image';
    if (e === 'pdf') return 'pdf';
  }
  return 'other';
}
const withInline = (url: string, on: boolean) => {
  const u = new URL(url, location.href);
  if (on) u.searchParams.set('inline', '1'); else u.searchParams.delete('inline');
  return u.origin === location.origin ? u.pathname + u.search : u.href;
};
const FILE_PATH = /^\/api\/o\/[^/]+\/files\//;

function downloadNow(url: string, name: string) {
  const a = document.createElement('a');
  a.href = withInline(url, false);
  a.download = name;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** Mounted once in App. Shows the viewer, and catches clicks on file links anywhere in the app. */
export function ViewerHost() {
  const [open, setOpen] = useState<{ list: ViewItem[]; i: number } | null>(null);
  useEffect(() => {
    const onView = (e: Event) => {
      const d = (e as CustomEvent<ViewEvent>).detail;
      if (!d?.url) return;
      const item: ViewItem = { url: d.url, name: d.name, mime: d.mime };
      const list = (d.list ?? []).filter((x) => kindOf(x) !== 'other');
      let i = list.findIndex((x) => x.url === d.url);
      if (i < 0) { list.splice(0, list.length, item); i = 0; }
      if (kindOf(list[i]) === 'other') { downloadNow(list[i].url, nameOf(list[i])); return; }
      setOpen({ list, i });
    };
    // Links to the app's own files, anywhere in the app: photos and PDFs open in the viewer, other files download in place.
    // Capture phase, so links whose row stops the click (to keep the row from opening) are caught too.
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.hasAttribute('download') || 'noViewer' in a.dataset) return;
      let u: URL;
      try { u = new URL(a.href, location.href); } catch { return; }
      if (u.origin !== location.origin || !FILE_PATH.test(u.pathname)) return;
      e.preventDefault();
      const text = (a.textContent ?? '').trim();
      const item: ViewItem = { url: u.pathname + u.search, name: a.dataset.name || (/^[^\n]{1,200}\.[a-z0-9]{2,5}$/i.test(text) ? text : undefined), mime: a.dataset.mime };
      if (kindOf(item) === 'other') { downloadNow(item.url, nameOf(item)); return; }
      setOpen({ list: [{ ...item, url: withInline(item.url, true) }], i: 0 });
    };
    window.addEventListener('neta:view', onView);
    document.addEventListener('click', onClick, true);
    return () => { window.removeEventListener('neta:view', onView); document.removeEventListener('click', onClick, true); };
  }, []);
  if (!open) return null;
  return <Viewer list={open.list} start={open.i} onClose={() => setOpen(null)} />;
}

function Viewer({ list, start, onClose }: { list: ViewItem[]; start: number; onClose: () => void }) {
  const { lang } = useSession();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const [i, setI] = useState(start);
  const item = list[i];
  const name = nameOf(item);
  const kind = kindOf(item);
  const many = list.length > 1;
  const go = useCallback((d: number) => setI((x) => (x + d + list.length) % list.length), [list.length]);
  useBackClose(onClose);
  useEscape(onClose);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (!many) return; if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [go, many]);

  async function share() {
    try {
      const r = await fetch(withInline(item.url, true), { credentials: 'same-origin' });
      if (!r.ok) throw new Error('fetch');
      const blob = await r.blob();
      const file = new File([blob], name, { type: blob.type || item.mime || 'application/octet-stream' });
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: name }); return; }
      throw new Error('cannot share');
    } catch (e) {
      if ((e as Error).name === 'AbortError') return; // the person closed the share sheet
      downloadNow(item.url, name);
      toast(TX.shareFailed[L]);
    }
  }

  const bar = 'flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg px-2 text-sm text-white/90 hover:bg-white/15 active:bg-white/25';
  return createPortal(
    <div className="anim-fade fixed inset-0 z-modal flex flex-col bg-slate-950 text-white" role="dialog" aria-modal="true" aria-label={name}>
      <div className="flex shrink-0 items-center gap-1 bg-slate-900/95 pb-1.5 pl-[max(0.5rem,var(--safe-l))] pr-[max(0.5rem,var(--safe-r))] pt-[max(0.375rem,var(--safe-t))] shadow">
        <button className={bar} onClick={onClose} aria-label={TX.close[L]} title={TX.close[L]}><X size={20} /></button>
        <div className="min-w-0 flex-1 px-1">
          <div className="truncate text-sm font-medium" title={name}>{name}</div>
          {many && <div className="text-xs text-white/60">{i + 1} / {list.length}</div>}
        </div>
        {typeof navigator.share === 'function' && <button className={bar} onClick={share} title={TX.share[L]}><Share2 size={18} /><span className="hidden sm:inline">{TX.share[L]}</span></button>}
        <a className={bar} href={withInline(item.url, false)} download={name} data-no-viewer title={TX.download[L]}><Download size={18} /><span className="hidden sm:inline">{TX.download[L]}</span></a>
      </div>
      <div className="relative min-h-0 flex-1">
        {kind === 'image' && <ImageView key={item.url} url={withInline(item.url, true)} L={L} onSwipe={many ? go : undefined} />}
        {kind === 'pdf' && <PdfView key={item.url} url={withInline(item.url, true)} L={L} />}
        {kind === 'other' && <Center><FileText size={40} className="text-white/50" /><p className="max-w-xs text-sm text-white/80">{TX.other[L]}</p>
          <a className="btn-primary" href={withInline(item.url, false)} download={name} data-no-viewer><Download size={16} /> {TX.download[L]}</a></Center>}
        {many && kind !== 'pdf' && (<>
          <button className="absolute left-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60 sm:flex" onClick={() => go(-1)} aria-label={TX.prev[L]}><ChevronLeft size={26} /></button>
          <button className="absolute right-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60 sm:flex" onClick={() => go(1)} aria-label={TX.next[L]}><ChevronRight size={26} /></button>
        </>)}
      </div>
      {many && kind === 'pdf' && (
        <div className="flex shrink-0 justify-center gap-2 bg-slate-900/95 pb-[max(0.5rem,var(--safe-b))] pt-1.5">
          <button className={bar} onClick={() => go(-1)}><ChevronLeft size={18} /> {TX.prev[L]}</button>
          <button className={bar} onClick={() => go(1)}>{TX.next[L]} <ChevronRight size={18} /></button>
        </div>
      )}
    </div>,
    document.body,
  );
}

function Center({ children }: { children: ReactNode }) {
  return <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">{children}</div>;
}

// ---------- Photos: fit, pinch and double-tap zoom, drag, turn, swipe to the next ----------
type Pt = { x: number; y: number };
function ImageView({ url, L, onSwipe }: { url: string; L: Lang; onSwipe?: (d: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });   // the screen area
  const [nat, setNat] = useState({ w: 0, h: 0 });     // the photo
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [tries, setTries] = useState(0);
  const [rot, setRot] = useState(0);
  const [v, setV] = useState({ s: 1, x: 0, y: 0 });   // zoom and shift, relative to "fit to screen"
  const vr = useRef(v);
  useLayoutEffect(() => { vr.current = v; }, [v]);
  const [held, setHeld] = useState(false); // a finger is on the photo: no easing while it moves
  const pts = useRef(new Map<number, Pt>());
  const g = useRef<{ s0: number; d0: number; m0: Pt; x0: number; y0: number; start: Pt; moved: boolean; t: number } | null>(null);
  const lastTap = useRef<{ t: number; p: Pt } | null>(null);
  const [slide, setSlide] = useState(0); // finger drag while not zoomed, for swiping

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  const turned = rot % 180 !== 0;
  const rw = turned ? nat.h : nat.w, rh = turned ? nat.w : nat.h;
  const fit = rw && rh && size.w && size.h ? Math.min(size.w / rw, size.h / rh, 4) : 0;
  const dispW = nat.w * fit, dispH = nat.h * fit;
  const clamp = useCallback((n: { s: number; x: number; y: number }) => {
    const s = Math.min(6, Math.max(1, n.s));
    const bw = (turned ? dispH : dispW) * s, bh = (turned ? dispW : dispH) * s;
    const mx = Math.max(0, (bw - size.w) / 2), my = Math.max(0, (bh - size.h) / 2);
    return { s, x: Math.min(mx, Math.max(-mx, n.x)), y: Math.min(my, Math.max(-my, n.y)) };
  }, [dispW, dispH, size.w, size.h, turned]);
  // Zoom around a point (relative to the middle of the screen), keeping that point under the finger.
  const zoomAt = useCallback((s: number, p: Pt, from = vr.current) => {
    const k = Math.min(6, Math.max(1, s)) / from.s;
    setV(clamp({ s: from.s * k, x: p.x - (p.x - from.x) * k, y: p.y - (p.y - from.y) * k }));
  }, [clamp]);
  const rel = (e: { clientX: number; clientY: number }): Pt => {
    const r = box.current!.getBoundingClientRect();
    return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 };
  };

  function down(e: React.PointerEvent) {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setHeld(true);
    pts.current.set(e.pointerId, rel(e));
    const ps = [...pts.current.values()];
    const c = vr.current;
    if (ps.length === 1) g.current = { s0: c.s, d0: 0, m0: ps[0], x0: c.x, y0: c.y, start: ps[0], moved: false, t: Date.now() };
    else if (ps.length === 2) {
      const m = { x: (ps[0].x + ps[1].x) / 2, y: (ps[0].y + ps[1].y) / 2 };
      g.current = { s0: c.s, d0: Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y) || 1, m0: m, x0: c.x, y0: c.y, start: m, moved: true, t: Date.now() };
      setSlide(0);
    }
  }
  function move(e: React.PointerEvent) {
    if (!pts.current.has(e.pointerId) || !g.current) return;
    pts.current.set(e.pointerId, rel(e));
    const ps = [...pts.current.values()];
    const G = g.current;
    if (ps.length >= 2) {
      const m = { x: (ps[0].x + ps[1].x) / 2, y: (ps[0].y + ps[1].y) / 2 };
      const d = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
      const s = Math.min(6, Math.max(1, G.s0 * (d / G.d0)));
      const k = s / G.s0;
      setV(clamp({ s, x: m.x - (G.m0.x - G.x0) * k, y: m.y - (G.m0.y - G.y0) * k }));
      return;
    }
    const p = ps[0];
    const dx = p.x - G.start.x, dy = p.y - G.start.y;
    if (Math.hypot(dx, dy) > 8) G.moved = true;
    if (vr.current.s > 1.01) setV(clamp({ s: vr.current.s, x: G.x0 + dx, y: G.y0 + dy }));
    else if (onSwipe && Math.abs(dx) > Math.abs(dy)) setSlide(dx);
  }
  function up(e: React.PointerEvent) {
    const G = g.current;
    const p = pts.current.get(e.pointerId);
    pts.current.delete(e.pointerId);
    if (pts.current.size === 1) { // one finger left after a pinch: carry on dragging from here
      const c = vr.current, q = [...pts.current.values()][0];
      g.current = { s0: c.s, d0: 0, m0: q, x0: c.x, y0: c.y, start: q, moved: true, t: Date.now() };
      return;
    }
    if (pts.current.size > 0) return;
    setHeld(false);
    if (!G || !p) return;
    g.current = null;
    if (slide) {
      const s = slide;
      setSlide(0);
      if (onSwipe && Math.abs(s) > Math.min(90, size.w / 5)) { onSwipe(s < 0 ? 1 : -1); return; }
    }
    if (G.moved || e.type === 'pointercancel') return;
    const now = Date.now();
    const lt = lastTap.current;
    if (lt && now - lt.t < 320 && Math.hypot(lt.p.x - p.x, lt.p.y - p.y) < 40) { // double tap: zoom in there, or back to fit
      lastTap.current = null;
      if (vr.current.s > 1.05) setV({ s: 1, x: 0, y: 0 }); else zoomAt(2.5, p);
    } else lastTap.current = { t: now, p };
  }
  function wheel(e: React.WheelEvent) {
    const p = rel(e);
    zoomAt(vr.current.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15), p);
  }
  const reset = () => setV({ s: 1, x: 0, y: 0 });

  const ctl = 'flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white shadow hover:bg-black/70 active:bg-black/80';
  return (
    <div ref={box} className="absolute inset-0 touch-none select-none overflow-hidden" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={wheel}>
      {state === 'loading' && <Center><Loader2 size={26} className="animate-spin text-white/70" /><span className="text-sm text-white/70">{TX.opening[L]}</span></Center>}
      {state === 'error' && <Center><p className="max-w-xs text-sm text-white/85">{TX.noPhoto[L]}</p><button className="btn-outline" onClick={() => { setState('loading'); setTries((t) => t + 1); }}>{TX.retry[L]}</button></Center>}
      <img
        key={tries}
        src={tries ? `${url}${url.includes('?') ? '&' : '?'}r=${tries}` : url}
        alt=""
        draggable={false}
        onLoad={(e) => { setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight }); setState('ok'); }}
        onError={() => setState('error')}
        className={`pointer-events-none absolute left-1/2 top-1/2 max-w-none ${state === 'ok' && fit ? '' : 'invisible'} ${held ? '' : 'transition-transform duration-150'}`}
        style={{ width: dispW || undefined, height: dispH || undefined, transform: `translate(-50%, -50%) translate(${v.x + slide}px, ${v.y}px) scale(${v.s}) rotate(${rot}deg)` }}
      />
      {state === 'ok' && (
        <div className="absolute bottom-[max(0.75rem,var(--safe-b))] right-3 flex gap-2" onPointerDown={(e) => e.stopPropagation()}>
          {v.s > 1.05 && <button className={ctl} onClick={reset} aria-label={TX.fit[L]} title={TX.fit[L]}><Maximize2 size={18} /></button>}
          <button className={ctl} onClick={() => zoomAt(vr.current.s * 1.6, { x: 0, y: 0 })} aria-label={TX.zoomIn[L]} title={TX.zoomIn[L]}><Plus size={20} /></button>
          <button className={ctl} onClick={() => { setRot((r) => (r + 90) % 360); reset(); }} aria-label={TX.rotate[L]} title={TX.rotate[L]}><RotateCw size={18} /></button>
        </div>
      )}
    </div>
  );
}

// ---------- PDFs: pages drawn as they come into view, zoom, page count ----------
type PdfDoc = PDFDocumentProxy;
function PdfView({ url, L }: { url: string; L: Lang }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<PdfDoc | null>(null);
  const [sizes, setSizes] = useState<{ w: number; h: number }[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [width, setWidth] = useState(0); // the reading area
  const [zoom, setZoom] = useState(1);   // 1 = page as wide as the screen
  const [pinch, setPinch] = useState(1); // live pinch, before the pages are drawn again
  const [cur, setCur] = useState(1);
  const zoomRef = useRef(zoom);
  useLayoutEffect(() => { zoomRef.current = zoom; }, [zoom]);

  useEffect(() => {
    let dead = false;
    let task: { destroy: () => Promise<void> } | null = null;
    (async () => {
      try {
        const r = await fetch(url, { credentials: 'same-origin' });
        if (!r.ok) throw new Error('fetch');
        const data = new Uint8Array(await r.arrayBuffer());
        const pdfjs = await loadPdfjs();
        if (dead) return;
        const t = pdfjs.getDocument({ data, ...pdfOpts() });
        task = t;
        const d = await t.promise;
        // Page sizes first, so the pages can be laid out before they are drawn.
        const s: { w: number; h: number }[] = [];
        for (let i = 1; i <= d.numPages && !dead; i++) {
          const vp = (await d.getPage(i)).getViewport({ scale: 1 });
          s.push({ w: vp.width, h: vp.height });
        }
        if (dead) return;
        setSizes(s); setDoc(d);
      } catch (e) {
        if (!dead) setErr((e as Error)?.name === 'PasswordException' ? TX.password[L] : TX.noPdf[L]);
      }
    })();
    return () => { dead = true; task?.destroy(); };
  }, [url, tries, L]);

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  // Pinch with two fingers to zoom; the page keeps scrolling with one finger.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let d0 = 0, z0 = 1, ratio = 1, focus = { x: 0, y: 0 };
    const dist = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const start = (e: TouchEvent) => {
      if (e.touches.length !== 2) return;
      d0 = dist(e.touches); z0 = zoomRef.current; ratio = 1;
      const r = el.getBoundingClientRect();
      focus = { x: (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left, y: (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top };
    };
    const moveT = (e: TouchEvent) => {
      if (e.touches.length !== 2 || !d0) return;
      e.preventDefault();
      ratio = Math.min(5 / z0, Math.max(0.5 / z0, dist(e.touches) / d0));
      setPinch(ratio);
    };
    const end = (e: TouchEvent) => {
      if (!d0 || e.touches.length >= 2) return;
      const z = Math.min(5, Math.max(0.5, z0 * ratio));
      const k = z / z0;
      const sx = (el.scrollLeft + focus.x) * k - focus.x, sy = (el.scrollTop + focus.y) * k - focus.y;
      d0 = 0;
      setPinch(1); setZoom(z);
      requestAnimationFrame(() => { el.scrollLeft = sx; el.scrollTop = sy; });
    };
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', moveT, { passive: false });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
    return () => { el.removeEventListener('touchstart', start); el.removeEventListener('touchmove', moveT); el.removeEventListener('touchend', end); el.removeEventListener('touchcancel', end); };
  }, []);

  const setZoomKeep = (z: number) => {
    const el = scroller.current;
    const nz = Math.min(5, Math.max(0.5, z));
    if (!el) { setZoom(nz); return; }
    const k = nz / zoomRef.current;
    const cx = el.clientWidth / 2, cy = el.clientHeight / 2;
    const sx = (el.scrollLeft + cx) * k - cx, sy = (el.scrollTop + cy) * k - cy;
    setZoom(nz);
    requestAnimationFrame(() => { el.scrollLeft = sx; el.scrollTop = sy; });
  };
  function onWheel(e: React.WheelEvent) {
    if (!e.ctrlKey) return; // ctrl + wheel (and trackpad pinch) zooms on a computer
    e.preventDefault();
    setZoomKeep(zoomRef.current * (e.deltaY < 0 ? 1.12 : 1 / 1.12));
  }
  function onScroll() {
    const el = scroller.current;
    if (!el) return;
    const mid = el.scrollTop + el.clientHeight / 2;
    const kids = el.querySelectorAll<HTMLElement>('[data-page]');
    for (const k of kids) if (k.offsetTop + k.offsetHeight >= mid) { setCur(Number(k.dataset.page)); break; }
  }

  const pageW = Math.max(100, (width - 16) * zoom);
  const ctl = 'flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white shadow hover:bg-black/70 active:bg-black/80';
  return (
    <div className="absolute inset-0">
      <div ref={scroller} className="absolute inset-0 overflow-auto overscroll-contain" onScroll={onScroll} onWheel={onWheel}>
        {err ? <Center><p className="max-w-xs text-sm text-white/85">{err}</p><button className="btn-outline" onClick={() => { setErr(null); setDoc(null); setTries((t) => t + 1); }}>{TX.retry[L]}</button></Center>
          : !doc ? <Center><Loader2 size={26} className="animate-spin text-white/70" /><span className="text-sm text-white/70">{TX.opening[L]}</span></Center>
          : (
            <div className="mx-auto flex w-max min-w-full flex-col items-center gap-2 px-2 pb-24 pt-2" style={{ transform: pinch !== 1 ? `scale(${pinch})` : undefined, transformOrigin: 'top center' }}>
              {sizes.map((s, i) => <PdfPage key={i} doc={doc} n={i + 1} w={pageW} h={(pageW * s.h) / s.w} root={scroller} />)}
            </div>
          )}
      </div>
      {doc && (
        <>
          <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white">{T(`Page ${cur} of ${sizes.length}`, `पान ${cur} / ${sizes.length}`, `पेज ${cur} / ${sizes.length}`)[L]}</div>
          <div className="absolute bottom-[max(0.75rem,var(--safe-b))] right-3 flex gap-2">
            {zoom !== 1 && <button className={ctl} onClick={() => setZoomKeep(1)} aria-label={TX.fit[L]} title={TX.fit[L]}><Maximize2 size={18} /></button>}
            <button className={ctl} onClick={() => setZoomKeep(zoom / 1.3)} aria-label={TX.zoomOut[L]} title={TX.zoomOut[L]}><Minus size={20} /></button>
            <button className={ctl} onClick={() => setZoomKeep(zoom * 1.3)} aria-label={TX.zoomIn[L]} title={TX.zoomIn[L]}><Plus size={20} /></button>
          </div>
        </>
      )}
    </div>
  );
}

/** One page: drawn when it comes near the screen, let go when far away (so a long PDF does not fill a phone's memory). */
function PdfPage({ doc, n, w, h, root }: { doc: PdfDoc; n: number; w: number; h: number; root: React.RefObject<HTMLDivElement | null> }) {
  const holder = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const drawnOnce = useRef(false);
  useEffect(() => {
    const el = holder.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { root: root.current, rootMargin: '150% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [root]);
  useEffect(() => {
    const c = canvas.current;
    if (!near || !c) {
      if (c) { c.width = 0; c.height = 0; }
      setDrawn(false);
      return;
    }
    let task: { cancel: () => void; promise: Promise<void> } | null = null;
    let dead = false;
    // Wait a moment after a zoom so the page is drawn once, not at every step.
    const timer = setTimeout(async () => {
      try {
        const page = await doc.getPage(n);
        if (dead) return;
        const base = page.getViewport({ scale: 1 });
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        // Keep each drawn page within about 16 million pixels: enough to read, safe for a phone.
        const scale = Math.min((w * ratio) / base.width, Math.sqrt(16e6 / (base.width * base.height)));
        const vp = page.getViewport({ scale });
        const off = document.createElement('canvas');
        off.width = Math.ceil(vp.width); off.height = Math.ceil(vp.height);
        task = page.render({ canvas: off, viewport: vp });
        await task.promise;
        if (dead) { off.width = 0; return; }
        c.width = off.width; c.height = off.height;
        c.getContext('2d')?.drawImage(off, 0, 0);
        off.width = 0; off.height = 0;
        setDrawn(true);
      } catch { /* cancelled, or this page could not be drawn */ }
    }, drawnOnce.current ? 180 : 0);
    drawnOnce.current = true;
    return () => { dead = true; clearTimeout(timer); task?.cancel(); };
  }, [near, w, doc, n]);
  return (
    <div ref={holder} data-page={n} className="relative shrink-0 bg-white shadow-lg" style={{ width: w, height: h }}>
      <canvas ref={canvas} className="block h-full w-full" />
      {!drawn && <div className="absolute inset-0 flex items-center justify-center text-sm text-slate-400"><Loader2 size={18} className="animate-spin" /></div>}
    </div>
  );
}
