import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, Inbox, Loader2, X } from 'lucide-react';
import { useBackClose, useEscape } from '../lib/layers';
import { offlineLang } from '../lib/offline';

// The app language as last chosen on this phone, else the one in the person's profile, for the few words this file shows by itself (screen readers read them).
const uiLang = offlineLang;
const CLOSE = { en: 'Close', mr: 'बंद करा', hi: 'बंद करें' };

export function Modal({ title, onClose, children, wide, size, footer }: {
  title: ReactNode; onClose: () => void; children: ReactNode; wide?: boolean; size?: 'md' | 'lg' | 'xl' | 'full'; footer?: ReactNode;
}) {
  useEscape(onClose);
  useBackClose(onClose);
  const w = size === 'full' ? 'sm:max-w-[min(96vw,1400px)]' : size === 'xl' ? 'sm:max-w-5xl' : size === 'lg' || wide ? 'sm:max-w-3xl' : 'sm:max-w-lg';
  // On phones: a sheet from the bottom, never taller than the visible screen, with the buttons kept above the keyboard.
  return createPortal(
    <div className="pb-kb anim-fade fixed inset-0 z-modal flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] sm:items-center sm:px-4 sm:pt-4" onMouseDown={onClose}>
      <div
        className={`max-h-screen-kb anim-sheet flex w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:mb-4 sm:max-h-[calc(100dvh-var(--kb)-2rem)] sm:rounded-2xl ${w}`}
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog" aria-modal="true"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 py-2 pl-4 pr-2 sm:pl-5 sm:pr-3">
          <h2 className="line-clamp-2 min-w-0 break-words text-base font-semibold leading-snug text-slate-900">{title}</h2>
          <button className="btn-ghost h-10 w-10 shrink-0 p-0" onClick={onClose} aria-label={CLOSE[uiLang()]} title={CLOSE[uiLang()]}><X size={18} /></button>
        </div>
        <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 ${footer ? '' : 'pb-[max(1rem,var(--safe-b))]'}`}>{children}</div>
        {footer && <div className="shrink-0 border-t border-slate-100 bg-slate-50/70 px-4 pb-[max(0.75rem,var(--safe-b))] pt-3 sm:px-5">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

/** Side panel for record details. On phones it fills the screen. */
export function Drawer({ title, subtitle, onClose, children, actions, width = 'max-w-2xl' }: {
  title: ReactNode; subtitle?: ReactNode; onClose: () => void; children: ReactNode; actions?: ReactNode; width?: string;
}) {
  useEscape(onClose);
  useBackClose(onClose);
  return createPortal(
    <div className="pb-kb anim-fade fixed inset-0 z-drawer flex justify-end bg-slate-900/40" onMouseDown={onClose}>
      <aside className={`flex h-full w-full ${width} flex-col bg-white shadow-2xl`} onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 pb-3 pl-4 pr-2 pt-[max(0.75rem,var(--safe-t))] sm:pl-5 sm:pr-3">
          <div className="min-w-0 pt-1">
            <h2 className="break-words text-lg font-semibold leading-snug text-slate-900">{title}</h2>
            {subtitle && <div className="mt-0.5 break-words text-sm text-slate-500">{subtitle}</div>}
          </div>
          <button className="btn-ghost h-10 w-10 shrink-0 p-0" onClick={onClose} aria-label={CLOSE[uiLang()]} title={CLOSE[uiLang()]}><X size={18} /></button>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 sm:px-5">{actions}</div>}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1.25rem,var(--safe-b))] pt-4 sm:px-5 sm:pt-5">{children}</div>
      </aside>
    </div>,
    document.body,
  );
}

export function PageHeader({ title, subtitle, actions, icon }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        {icon && <div className="icon-badge hidden h-11 w-11 sm:flex [&>svg]:h-5 [&>svg]:w-5">{icon}</div>}
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{title}</h1>
          {subtitle && <p className="mt-0.5 max-w-3xl text-sm text-slate-500">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Empty({ children, icon, action }: { children: ReactNode; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center text-sm text-slate-500">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">{icon ?? <Inbox size={22} />}</div>
      <div className="max-w-md">{children}</div>
      {action}
    </div>
  );
}

export function ErrorNote({ error }: { error: string | null }) {
  if (!error) return null;
  return <div className="mb-3 flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-700"><AlertTriangle size={16} className="mt-0.5 shrink-0" />{error}</div>;
}

export function Note({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'warn' | 'ok' }) {
  const c = tone === 'warn' ? 'border-amber-200 bg-amber-50 text-amber-900' : tone === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-brand-100 bg-brand-50 text-brand-900';
  return <div className={`rounded-lg border px-3 py-2 text-sm ${c}`}>{children}</div>;
}

const tones: Record<string, string> = {
  new: 'bg-sky-100 text-sky-800',
  in_progress: 'bg-amber-100 text-amber-800',
  with_department: 'bg-violet-100 text-violet-800',
  resolved: 'bg-emerald-100 text-emerald-800',
  closed: 'bg-slate-200 text-slate-700',
  rejected: 'bg-red-100 text-red-700',
  urgent: 'bg-red-100 text-red-700',
  high: 'bg-orange-100 text-orange-800',
  normal: 'bg-slate-100 text-slate-700',
  low: 'bg-slate-100 text-slate-500',
  completed: 'bg-emerald-100 text-emerald-800',
  stalled: 'bg-red-100 text-red-700',
  sanctioned: 'bg-sky-100 text-sky-800',
  tendered: 'bg-violet-100 text-violet-800',
  proposed: 'bg-slate-100 text-slate-700',
  open: 'bg-sky-100 text-sky-800',
  pending_reply: 'bg-amber-100 text-amber-800',
  replied: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-700',
  in: 'bg-emerald-100 text-emerald-800',
  out: 'bg-red-100 text-red-700',
  cash: 'bg-amber-100 text-amber-800',
  bank: 'bg-sky-100 text-sky-800',
  pending: 'bg-amber-100 text-amber-800',
  verified: 'bg-emerald-100 text-emerald-800',
  draft: 'bg-slate-100 text-slate-700',
  final: 'bg-sky-100 text-sky-800',
  sent: 'bg-emerald-100 text-emerald-800',
  waiting: 'bg-amber-100 text-amber-800',
  meeting: 'bg-sky-100 text-sky-800',
  done: 'bg-emerald-100 text-emerald-800',
  left: 'bg-slate-200 text-slate-600',
  inward: 'bg-sky-100 text-sky-800',
  outward: 'bg-violet-100 text-violet-800',
  internal: 'bg-slate-100 text-slate-700',
  overdue: 'bg-red-100 text-red-700',
  filed: 'bg-sky-100 text-sky-800',
  transferred: 'bg-sky-100 text-sky-800',
  reply_received: 'bg-indigo-100 text-indigo-800',
  info_incomplete: 'bg-amber-100 text-amber-800',
  first_appeal: 'bg-violet-100 text-violet-800',
  first_appeal_decided: 'bg-indigo-100 text-indigo-800',
  second_appeal: 'bg-red-100 text-red-700',
  in_force: 'bg-emerald-100 text-emerald-800',
  amended: 'bg-amber-100 text-amber-800',
  superseded: 'bg-slate-200 text-slate-600',
  suspended: 'bg-red-100 text-red-700',
  active: 'bg-emerald-100 text-emerald-800',
};

export function Chip({ value, text }: { value: unknown; text?: string }) {
  if (value === null || value === undefined || value === '') return null;
  const v = String(value);
  return <span className={`chip ${tones[v] ?? 'bg-slate-100 text-slate-700'}`}>{text ?? v.replace(/_/g, ' ')}</span>;
}

const STAT_TONES = {
  brand: 'from-brand-500 to-brand-700', red: 'from-rose-400 to-red-600', amber: 'from-amber-400 to-orange-500',
  green: 'from-emerald-400 to-teal-600', sky: 'from-sky-400 to-blue-600', violet: 'from-violet-400 to-purple-600',
} as const;
export function Stat({ label, value, hint, icon, tone, onClick }: {
  label: ReactNode; value: ReactNode; hint?: ReactNode; icon?: ReactNode; tone?: keyof typeof STAT_TONES; onClick?: () => void;
}) {
  const g = STAT_TONES[tone ?? 'brand'];
  const Comp = onClick ? 'button' : 'div';
  // An amount of ten crore or more is wider than a card on a phone: smaller, so its last digit never drops to a second line.
  const size = typeof value === 'string' && value.length > 12 ? 'text-base' : 'text-xl';
  return (
    <Comp onClick={onClick} className={`card relative flex w-full items-start gap-3 overflow-hidden p-3 text-left sm:p-4 ${onClick ? 'transition hover:-translate-y-0.5 hover:shadow-md' : ''}`}>
      {icon && <div className={`hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm sm:flex ${g}`}>{icon}</div>}
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-1.5">
          {icon && <span className={`mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-gradient-to-br text-white sm:hidden [&>svg]:h-3 [&>svg]:w-3 ${g}`}>{icon}</span>}
          <div className="line-clamp-2 text-xs font-medium leading-snug text-slate-500">{label}</div>
        </div>
        <div className={`mt-0.5 break-words ${size} font-semibold tracking-tight text-slate-900 sm:text-2xl`}>{value}</div>
        {hint && <div className="mt-0.5 line-clamp-2 text-xs text-slate-500">{hint}</div>}
      </div>
      <div className={`pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br opacity-[0.09] ${g}`} />
    </Comp>
  );
}

const LOADING = { en: 'Loading…', mr: 'उघडत आहे…', hi: 'खुल रहा है…' };

export function Spinner({ label }: { label?: string }) {
  return <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-400"><Loader2 size={16} className="animate-spin" />{label ?? LOADING[uiLang()]}</div>;
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { k: T; l: ReactNode; n?: number }[] }) {
  // On a narrow phone the row scrolls sideways: keep the chosen tab in sight (the page itself is not moved).
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = row.current;
    const on = el?.querySelector<HTMLElement>('[data-on]');
    if (!el || !on) return;
    const box = el.getBoundingClientRect(), b = on.getBoundingClientRect();
    if (b.left < box.left + 4) el.scrollLeft += b.left - box.left - 12;
    else if (b.right > box.right - 4) el.scrollLeft += b.right - box.right + 12;
  }, [value]);
  return (
    <div ref={row} className="no-scrollbar -mx-1 mb-3 flex gap-1 overflow-x-auto px-1">
      {items.map((i) => (
        <button key={i.k} onClick={() => onChange(i.k)} data-on={value === i.k ? '' : undefined}
          className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition pointer-coarse:min-h-10 ${value === i.k ? 'bg-white text-brand-700 shadow-sm ring-1 ring-slate-200' : 'text-slate-600 hover:bg-white/70'}`}>
          {i.l}
          {i.n !== undefined && <span className={`rounded-full px-1.5 text-[11px] ${value === i.k ? 'bg-brand-100 text-brand-800' : 'bg-slate-200 text-slate-600'}`}>{i.n}</span>}
        </button>
      ))}
    </div>
  );
}

export function Segmented<T extends string>({ value, onChange, items, size }: { value: T; onChange: (v: T) => void; items: { k: T; l: ReactNode }[]; size?: 'sm' }) {
  return (
    <div className="inline-flex max-w-full rounded-lg bg-slate-100 p-0.5">
      {items.map((i) => (
        <button type="button" key={i.k} onClick={() => onChange(i.k)}
          className={`inline-flex items-center justify-center rounded-md ${size === 'sm' ? 'px-2 py-0.5 text-xs pointer-coarse:min-h-10 pointer-coarse:px-2.5' : 'px-3 py-1 text-sm pointer-coarse:min-h-10'} font-medium transition ${value === i.k ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>
          {i.l}
        </button>
      ))}
    </div>
  );
}

/** Small dropdown menu. It is drawn on top of whatever it was opened from and always stays inside the screen. */
export function Menu({ button, children, align = 'right' }: { button: (open: () => void) => ReactNode; children: (close: () => void) => ReactNode; align?: 'left' | 'right' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<CSSProperties | null>(null);
  // The phone's Back button closes an open menu (like a dialog) instead of leaving the page. An item that opens
  // another page leaves the menu's history step behind; Back steps over it (see lib/layers).
  useBackClose(() => setOpen(false), open);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent | TouchEvent) => { const t = e.target as Node; if (!ref.current?.contains(t) && !pop.current?.contains(t)) setOpen(false); };
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', h);
    document.addEventListener('touchstart', h, { passive: true });
    document.addEventListener('keydown', k);
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('touchstart', h); document.removeEventListener('keydown', k); };
  }, [open]);
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const b = ref.current?.getBoundingClientRect(), m = pop.current;
      if (!b || !m) return;
      const vw = document.documentElement.clientWidth, vh = window.visualViewport?.height ?? window.innerHeight, gap = 8;
      const w = Math.min(m.offsetWidth, vw - 2 * gap), h = m.scrollHeight + 2;
      const left = Math.max(gap, Math.min(align === 'right' ? b.right - w : b.left, vw - w - gap));
      const below = vh - b.bottom - gap - 4, above = b.top - gap - 4;
      const up = h > below && above > below;
      // One step above the layer it was opened from (a menu inside a dialog must not hide behind the dialog).
      let z = 0;
      for (let el: HTMLElement | null = ref.current; el; el = el.parentElement) { const v = Number(getComputedStyle(el).zIndex); if (v > z) z = v; }
      setAt({ left, maxWidth: vw - 2 * gap, maxHeight: Math.max(120, up ? above : below), zIndex: z >= 35 ? z + 1 : undefined, ...(up ? { bottom: window.innerHeight - b.top + 4 } : { top: b.bottom + 4 }) });
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => { window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true); };
  }, [open, align]);
  return (
    <div className="relative" ref={ref}>
      {button(() => setOpen((o) => !o))}
      {open && createPortal(
        <div ref={pop} role="menu" style={at ?? { left: 0, top: 0, visibility: 'hidden' }}
          className="anim-pop fixed z-menu min-w-52 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white py-1 shadow-xl"
          onMouseDown={(e) => e.stopPropagation()}>
          {children(() => setOpen(false))}
        </div>,
        document.body,
      )}
    </div>
  );
}

export function MenuItem({ icon, children, onClick, href, danger }: { icon?: ReactNode; children: ReactNode; onClick?: () => void; href?: string; danger?: boolean }) {
  const cls = `flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm [&>svg]:shrink-0 pointer-coarse:min-h-11 pointer-coarse:px-3.5 ${danger ? 'text-red-600 hover:bg-red-50' : 'text-slate-700 hover:bg-slate-50'}`;
  if (href) return <a className={cls} href={href} target="_blank" rel="noreferrer" onClick={onClick}>{icon}{children}</a>;
  return <button type="button" className={cls} onClick={onClick}>{icon}{children}</button>;
}

// ---------- Toasts ----------
type ToastMsg = { id: number; text: string; tone: 'ok' | 'error' };
let push: ((t: ToastMsg) => void) | null = null;
let seq = 0;
export function toast(text: string, tone: 'ok' | 'error' = 'ok') { push?.({ id: ++seq, text, tone }); }

export function Toaster() {
  const [items, setItems] = useState<ToastMsg[]>([]);
  useEffect(() => {
    push = (t) => {
      setItems((x) => [...x, t]);
      setTimeout(() => setItems((x) => x.filter((i) => i.id !== t.id)), t.tone === 'error' ? 6000 : 3000);
    };
    return () => { push = null; };
  }, []);
  return createPortal(
    <div className="bottom-bar no-print pointer-events-none fixed inset-x-0 z-toast flex flex-col items-center gap-2 px-4 lg:bottom-6">
      {items.map((t) => (
        <div key={t.id} role="status" className={`pointer-events-auto flex max-w-md items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white shadow-lg ${t.tone === 'error' ? 'bg-red-600' : 'bg-slate-900'}`}>
          {t.tone === 'error' ? <AlertTriangle size={16} className="shrink-0" /> : <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />}
          <span className="min-w-0 break-words">{t.text}</span>
        </div>
      ))}
    </div>,
    document.body,
  );
}

export function KV({ k, v }: { k: ReactNode; v: ReactNode }) {
  if (v === null || v === undefined || v === '') return null;
  return (
    <div className="grid grid-cols-[minmax(7rem,35%)_1fr] gap-3 py-1.5 text-sm">
      <div className="text-slate-500">{k}</div>
      <div className="min-w-0 whitespace-pre-wrap break-words text-slate-900">{v}</div>
    </div>
  );
}

/** Renders children into the print-only root, so window.print() prints just this content. */
export function PrintPortal({ children }: { children: ReactNode }) {
  const [el] = useState(() => {
    const d = document.createElement('div');
    d.className = 'print-only';
    return d;
  });
  useEffect(() => {
    document.body.appendChild(el);
    return () => { el.remove(); };
  }, [el]);
  return createPortal(children, el);
}

// ---------- Printing ----------
// One print host in the app. printContent() renders the given content into it, waits for images and fonts, then prints.
let setPrint: ((n: ReactNode) => void) | null = null;
export function printContent(node: ReactNode) {
  if (!setPrint) return;
  setPrint(node);
  setTimeout(async () => {
    const host = document.querySelector('.print-only');
    const imgs = Array.from(host?.querySelectorAll('img') ?? []);
    await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; }))));
    await document.fonts?.ready;
    window.print();
  }, 80);
}
export function PrintHost() {
  const [node, setNode] = useState<ReactNode>(null);
  useEffect(() => {
    setPrint = setNode;
    const after = () => setNode(null);
    window.addEventListener('afterprint', after);
    return () => { setPrint = null; window.removeEventListener('afterprint', after); };
  }, []);
  if (!node) return null;
  return <PrintPortal>{node}</PrintPortal>;
}
