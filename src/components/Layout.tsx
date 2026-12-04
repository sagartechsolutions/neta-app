import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, useParams, Navigate, Link } from 'react-router-dom';
import {
  ArrowLeftRight, Ban, Building2, CalendarDays, Car, ChartColumn, ChevronDown, ClipboardList, Contact, Flag, Gavel, Gift, HandHeart,
  HardHat, House, IndianRupee, Landmark, LayoutDashboard, ListChecks, Lock, LogOut, Mail, Menu as MenuIcon, MessageCircle, Newspaper,
  Plus, QrCode, ScanLine, Search, Settings, ShieldCheck, Signpost, Sparkles, Tent, Trophy, UserCheck, Users, UsersRound, Vote, Wallet,
  Briefcase, FileStack, X, CornerDownLeft, ScrollText, BookOpenCheck, BadgeCheck, Lightbulb, Scale,
} from 'lucide-react';
import { api, fileUrl, type Role } from '../lib/api';
import { OfficeContext, useSession } from '../lib/session';
import { APP_NAME } from '../config';
import { MODULES } from '../../shared/modules';
import { applyTheme } from '../lib/theme';
import { parseProfile } from '../lib/profile';
import { Menu, MenuItem } from './ui';
import { AssistantPanel } from './Assistant';
import { VoiceAddHost } from './Voice';

type Icon = ComponentType<{ size?: number; className?: string }>;
type NavItem = { to: string; label: string; icon: Icon; roles?: Role[]; levels?: string[] };

const MODULE_ICONS: Record<string, Icon> = {
  donations: Gift, payroll: Wallet, vehicles: Car, 'election-expenses': Vote, booths: Flag, surveys: ClipboardList, schemes: FileStack,
  camps: Tent, media: Newspaper, hoardings: Signpost, assembly: Landmark, party: Flag, legal: Gavel, relief: HandHeart, archive: Trophy, family: House,
};

const NAV: { group: string; items: NavItem[] }[] = [
  { group: 'Today', items: [
    { to: '', label: 'Dashboard', icon: LayoutDashboard },
    { to: 'pending', label: 'Pending subjects', icon: ClipboardList, roles: ['leader', 'pa', 'staff', 'accountant'] },
    { to: 'issues', label: 'Issues & grievances', icon: Flag },
    { to: 'darbar', label: 'Janata Darbar', icon: UsersRound },
    { to: 'tasks', label: 'Tasks & reminders', icon: ListChecks },
    { to: 'events', label: 'Calendar & events', icon: CalendarDays },
  ] },
  { group: 'Projects & departments', items: [
    { to: 'scheme-finder', label: 'Scheme finder', icon: Lightbulb },
    { to: 'projects', label: 'Projects', icon: HardHat },
    { to: 'departments', label: 'Departments', icon: Building2 },
    { to: 'funds', label: 'Funds', icon: Wallet, roles: ['leader', 'pa', 'staff', 'accountant'] },
    { to: 'grs', label: 'GR library', icon: Landmark },
    { to: 'rti', label: 'RTI', icon: ScrollText, roles: ['leader', 'pa', 'staff'] },
  ] },
  { group: 'Papers & letters', items: [
    { to: 'letters', label: 'Letters', icon: Mail, roles: ['leader', 'pa', 'staff'] },
    { to: 'documents', label: 'Inward / outward', icon: ArrowLeftRight, roles: ['leader', 'pa', 'staff', 'accountant'] },
    { to: 'scan', label: 'Scan papers', icon: ScanLine },
  ] },
  { group: 'People', items: [
    { to: 'citizens', label: 'Citizens', icon: Contact },
    { to: 'karyakartas', label: 'Karyakartas', icon: UserCheck, roles: ['leader', 'pa', 'staff'] },
    { to: 'officers', label: 'Officer contacts', icon: Briefcase },
    { to: 'team', label: 'Team', icon: Users },
  ] },
  { group: 'Outreach', items: [
    { to: 'scheme-guide', label: 'Scheme guide', icon: BookOpenCheck },
    { to: 'messages', label: 'Messages', icon: MessageCircle, roles: ['leader', 'pa', 'staff'] },
    { to: 'citizen-link', label: 'Citizen complaint link', icon: QrCode, roles: ['leader', 'pa'] },
  ] },
  { group: 'Finance', items: [
    { to: 'ledger', label: 'Cash book', icon: IndianRupee, roles: ['leader', 'accountant'] },
    { to: 'tijori', label: 'Tijori', icon: Lock },
  ] },
  { group: 'Election', items: [] },
  { group: 'Assembly & party', items: [
    { to: 'rights', label: 'Rights & duties', icon: Scale },
  ] },
  { group: 'Personal', items: [] },
  { group: 'Tools', items: [
    { to: 'reports', label: 'Reports', icon: ChartColumn, roles: ['leader', 'pa', 'staff'] },
    { to: 'ai', label: 'AI assistant', icon: Sparkles },
  ] },
];
for (const m of MODULES) {
  const g = NAV.find((x) => x.group === m.group) ?? NAV.find((x) => x.group === 'Tools')!;
  const item: NavItem = { to: `m/${m.id}`, label: m.title, icon: MODULE_ICONS[m.id] ?? Building2, roles: m.read === 'all' ? undefined : m.read, levels: m.levels };
  if (m.group === 'Finance') g.items.splice(g.items.length - 1, 0, item); else g.items.push(item);
}

// Each menu section has its own colour, so the menu is easy to scan.
const TONES: Record<string, { light: string; dark: string; dot: string }> = {
  'Today': { light: 'bg-sky-100 text-sky-600', dark: 'bg-sky-400/15 text-sky-200', dot: 'bg-sky-400' },
  'Projects & departments': { light: 'bg-amber-100 text-amber-600', dark: 'bg-amber-400/15 text-amber-200', dot: 'bg-amber-400' },
  'Papers & letters': { light: 'bg-violet-100 text-violet-600', dark: 'bg-violet-400/15 text-violet-200', dot: 'bg-violet-400' },
  'People': { light: 'bg-emerald-100 text-emerald-600', dark: 'bg-emerald-400/15 text-emerald-200', dot: 'bg-emerald-400' },
  'Outreach': { light: 'bg-pink-100 text-pink-600', dark: 'bg-pink-400/15 text-pink-200', dot: 'bg-pink-400' },
  'Finance': { light: 'bg-lime-100 text-lime-700', dark: 'bg-lime-400/15 text-lime-200', dot: 'bg-lime-400' },
  'Election': { light: 'bg-orange-100 text-orange-600', dark: 'bg-orange-400/15 text-orange-200', dot: 'bg-orange-400' },
  'Assembly & party': { light: 'bg-indigo-100 text-indigo-600', dark: 'bg-indigo-400/15 text-indigo-200', dot: 'bg-indigo-400' },
  'Personal': { light: 'bg-rose-100 text-rose-600', dark: 'bg-rose-400/15 text-rose-200', dot: 'bg-rose-400' },
  'Tools': { light: 'bg-fuchsia-100 text-fuchsia-600', dark: 'bg-fuchsia-400/15 text-fuchsia-200', dot: 'bg-fuchsia-400' },
};
const toneOf = (g: string) => TONES[g] ?? TONES.Tools;

const DEFAULT_OPEN = ['Today', 'Projects & departments', 'Papers & letters'];
function useOpenGroups() {
  const [open, setOpen] = useState<string[]>(() => {
    try { const v = JSON.parse(localStorage.getItem('nav_open') || 'null'); return Array.isArray(v) ? v : DEFAULT_OPEN; } catch { return DEFAULT_OPEN; }
  });
  const toggle = (g: string) => setOpen((o) => {
    const n = o.includes(g) ? o.filter((x) => x !== g) : [...o, g];
    localStorage.setItem('nav_open', JSON.stringify(n));
    return n;
  });
  return { open, toggle };
}

const QUICK: { to: string; label: string; icon: Icon; roles?: Role[] }[] = [
  { to: 'projects?new=1', label: 'Project / work', icon: HardHat, roles: ['leader', 'pa', 'staff'] },
  { to: 'issues?new=1', label: 'New issue', icon: Flag },
  { to: 'darbar?new=1', label: 'Darbar visitor', icon: UsersRound },
  { to: 'letters/new', label: 'Write a letter', icon: Mail, roles: ['leader', 'pa', 'staff'] },
  { to: 'scan', label: 'Scan a paper', icon: ScanLine },
  { to: 'tasks?new=1', label: 'Task / reminder', icon: ListChecks },
  { to: 'rti?new=1', label: 'RTI application', icon: ScrollText, roles: ['leader', 'pa', 'staff'] },
  { to: 'citizens?new=1', label: 'Citizen', icon: Contact },
  { to: 'events?new=1', label: 'Event', icon: CalendarDays, roles: ['leader', 'pa', 'staff'] },
];

export function Layout() {
  const { officeId } = useParams();
  const { me, refresh, t, lang, setLang } = useSession();
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const [assistant, setAssistant] = useState<false | { task?: string }>(false);
  useEffect(() => {
    const h = (e: Event) => setAssistant({ task: (e as CustomEvent<{ task?: string }>).detail?.task });
    window.addEventListener('neta:ai', h);
    return () => window.removeEventListener('neta:ai', h);
  }, []);
  const groups = useOpenGroups();
  const office = me?.offices?.find((o) => o.id === officeId && o.active);
  const ctx = useMemo(() => office && {
    office, role: office.role, base: `/o/${office.id}`,
    can: (roles: Role[]) => roles.includes(office.role),
  }, [office]);
  const profile = useMemo(() => parseProfile(office), [office]);

  useEffect(() => { applyTheme(profile.theme); }, [profile.theme]);
  useEffect(() => { setOpen(false); }, [loc.pathname]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch(true); }
      if (e.key === '/' && !(e.target as HTMLElement)?.closest('input,textarea,select,[contenteditable]')) { e.preventDefault(); setSearch(true); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  if (!office || !ctx) return <Navigate to="/" replace />;
  const active = me!.offices!.filter((o) => o.active);
  const base = ctx.base;
  const logo = profile.logo_key ? fileUrl(base, profile.logo_key, true) : null;
  const visible = (i: { roles?: Role[]; levels?: string[] }) => (!i.roles || i.roles.includes(office.role)) && (!('levels' in i) || !i.levels || i.levels.includes(office.level));
  const roleName = office.role === 'pa' ? 'PA' : office.role.charAt(0).toUpperCase() + office.role.slice(1);
  const wide = /\/letters\/(new|[\w-]{8,})/.test(loc.pathname);

  const dark = (profile.sidebar ?? 'brand') === 'brand';
  const sidebar = (
    <nav className={`relative flex h-full flex-col overflow-hidden ${dark ? 'sidebar-dark text-white' : 'bg-white'}`}>
      <div className="flex items-center gap-2.5 px-4 pb-3 pt-4">
        {logo ? <img src={logo} alt="" className={`h-9 w-9 rounded-xl bg-white object-contain p-0.5 ${dark ? '' : 'ring-1 ring-slate-200'}`} /> : (
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${dark ? 'bg-white/15 ring-1 ring-white/25' : 'icon-badge'}`}><Landmark size={18} /></div>
        )}
        <div className="min-w-0">
          <div className={`truncate text-sm font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>{APP_NAME}</div>
          <div className={`truncate text-[11px] ${dark ? 'text-white/60' : 'text-slate-500'}`}>Digital office</div>
        </div>
      </div>
      <div className="px-3 pb-2">
        {(() => {
          const card = (chev: boolean, onClick?: () => void) => (
            <button onClick={onClick} className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left ${dark ? 'bg-white/10 ring-1 ring-white/15 hover:bg-white/15' : 'border border-slate-200 bg-slate-50 hover:bg-slate-100'} ${onClick ? '' : 'cursor-default'}`}>
              <div className="min-w-0 flex-1">
                <div className={`truncate text-sm font-medium ${dark ? 'text-white' : 'text-slate-900'}`}>{office.name}</div>
                <div className={`flex items-center gap-1 text-[11px] ${dark ? 'text-white/60' : 'text-slate-500'}`}>{roleName}{office.verification_status === 'verified' ? <> · <BadgeCheck size={12} className={dark ? 'text-sky-200' : 'text-sky-600'} /> Verified</> : ''}</div>
              </div>
              {chev && <ChevronDown size={15} className={`shrink-0 ${dark ? 'text-white/60' : 'text-slate-400'}`} />}
            </button>
          );
          // Only people who belong to more than one office get a switcher.
          if (active.length < 2) return card(false);
          return (
            <Menu align="left" button={(o) => card(true, o)}>
              {(close) => active.map((o) => (
                <MenuItem key={o.id} onClick={() => { close(); nav(`/o/${o.id}`); }} icon={<Building2 size={15} />}>
                  <span className={o.id === office.id ? 'font-semibold' : ''}>{o.name}</span>
                </MenuItem>
              ))}
            </Menu>
          );
        })()}
      </div>
      <div className="no-scrollbar flex-1 space-y-1 overflow-y-auto px-3 pb-4 pt-1">
        {NAV.map((g) => {
          const items = g.items.filter(visible);
          if (!items.length) return null;
          const here = items.some((i) => (i.to === '' ? loc.pathname === base || loc.pathname === `${base}/` : loc.pathname.startsWith(`${base}/${i.to.split('?')[0]}`)));
          const isOpen = groups.open.includes(g.group) || here;
          const tone = toneOf(g.group);
          return (
            <div key={g.group}>
              <button onClick={() => groups.toggle(g.group)} aria-expanded={isOpen}
                className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-[10.5px] font-semibold uppercase tracking-wider ${dark ? 'text-white/50 hover:bg-white/5 hover:text-white/80' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
                <span className="flex-1">{t(g.group)}</span>
                {!isOpen && <span className={`rounded-full px-1.5 text-[10px] font-medium normal-case tracking-normal ${dark ? 'bg-white/10 text-white/70' : 'bg-slate-100 text-slate-500'}`}>{items.length}</span>}
                <ChevronDown size={13} className={`transition-transform ${isOpen ? '' : '-rotate-90'}`} />
              </button>
              {isOpen && <div className="space-y-0.5 pb-2">{items.map((i) => (
                <NavLink
                  key={i.to} end={i.to === ''} to={`${base}/${i.to}`}
                  className={({ isActive }) => `group flex items-center gap-2.5 rounded-xl px-1.5 py-1.5 text-[13.5px] transition ${isActive
                    ? (dark ? 'bg-white font-semibold text-brand-800 shadow-sm' : 'bg-gradient-to-r from-brand-600 to-brand-500 font-medium text-white shadow-sm')
                    : (dark ? 'text-white/80 hover:bg-white/10 hover:text-white' : 'text-slate-700 hover:bg-slate-100')}`}
                >
                  {({ isActive }) => (<>
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition ${isActive ? (dark ? 'bg-brand-600 text-white' : 'bg-white/20 text-white') : (dark ? tone.dark : tone.light)}`}><i.icon size={15} /></span>
                    <span className="truncate">{t(i.label)}</span>
                  </>)}
                </NavLink>
              ))}</div>}
            </div>
          );
        })}
      </div>
      <div className="tri-line opacity-70" />
    </nav>
  );

  return (
    <OfficeContext.Provider value={ctx}>
      <div className="flex h-full">
        <aside className={`no-print hidden w-64 shrink-0 lg:block ${dark ? '' : 'border-r border-slate-200'}`}>{sidebar}</aside>
        {open && (
          <div className="no-print fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] lg:hidden" onClick={() => setOpen(false)}>
            <aside className="h-full w-[290px] max-w-[85vw] shadow-2xl" onClick={(e) => e.stopPropagation()}>{sidebar}</aside>
          </div>
        )}
        <div className="bg-mesh flex min-w-0 flex-1 flex-col">
          <header className="no-print flex h-14 shrink-0 items-center gap-2 border-b border-slate-200/70 bg-white/80 px-3 backdrop-blur sm:px-5">
            <button className="btn-ghost px-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Menu"><MenuIcon size={20} /></button>
            <button onClick={() => setSearch(true)} className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-left text-sm text-slate-400 hover:border-slate-300 sm:max-w-md">
              <Search size={16} className="shrink-0" />
              <span className="truncate">Search people, projects, letters, papers, GRs…</span>
              <span className="kbd ml-auto hidden sm:inline">Ctrl K</span>
            </button>
            <div className="ml-auto flex items-center gap-1.5">
              <button className="btn-ai px-2.5 sm:px-3.5" onClick={() => setAssistant({})} title="AI assistant: write, translate, summarise"><Sparkles size={17} /><span className="hidden sm:inline">Ask AI</span></button>
              <Menu button={(o) => <button className="btn-primary px-2.5 sm:px-3.5" onClick={o}><Plus size={17} /><span className="hidden sm:inline">New</span></button>}>
                {(close) => QUICK.filter(visible).map((q) => <MenuItem key={q.to} icon={<q.icon size={16} className="text-slate-400" />} onClick={() => { close(); nav(`${base}/${q.to}`); }}>{q.label}</MenuItem>)}
              </Menu>
              <Menu button={(o) => (
                <button onClick={o} className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800 hover:ring-2 hover:ring-brand-200" aria-label="Account">
                  {(me?.user?.full_name ?? '?').trim().charAt(0).toUpperCase()}
                </button>
              )}>
                {(close) => (
                  <>
                    <div className="border-b border-slate-100 px-3 pb-2 pt-1.5">
                      <div className="text-sm font-medium text-slate-900">{me?.user?.full_name}</div>
                      <div className="text-xs text-slate-500">{me?.user?.email}</div>
                    </div>
                    <div className="flex gap-1 px-3 py-2">
                      {[['en', 'EN'], ['mr', 'मराठी'], ['hi', 'हिंदी']].map(([k, l]) => (
                        <button key={k} className={`chip cursor-pointer ${lang === k ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`} onClick={() => setLang(k)}>{l}</button>
                      ))}
                    </div>
                    <MenuItem icon={<Settings size={16} />} onClick={() => { close(); nav(`${base}/settings`); }}>{t('Settings')}</MenuItem>
                    {me?.user?.is_admin ? <MenuItem icon={<ShieldCheck size={16} />} onClick={() => { close(); nav('/admin'); }}>Platform admin</MenuItem> : null}
                    {me?.canClaimAdmin ? <MenuItem icon={<ShieldCheck size={16} />} onClick={() => { close(); nav('/admin'); }}>Set up platform admin</MenuItem> : null}
                    <MenuItem icon={<LogOut size={16} />} onClick={async () => { close(); await api.post('/auth/logout'); await refresh(); nav('/'); }}>{t('Log out')}</MenuItem>
                  </>
                )}
              </Menu>
            </div>
          </header>
          {!!office.suspended && (
            <div className="no-print flex items-center gap-2 bg-red-600 px-4 py-2 text-sm text-white"><Ban size={16} /> This office is paused by the platform. Please contact support.</div>
          )}
          <main className="flex-1 overflow-y-auto pb-20 lg:pb-0">
            <div className={wide ? 'p-4 sm:p-6' : 'mx-auto max-w-7xl p-4 sm:p-6'}>
              <Outlet />
            </div>
          </main>
          {/* Mobile bottom bar */}
          <nav className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200/80 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_-8px_rgb(15_23_42/0.12)] backdrop-blur lg:hidden">
            {[
              { to: '', l: 'Home', i: LayoutDashboard },
              { to: 'issues', l: 'Issues', i: Flag },
              { to: 'scan', l: 'Scan', i: ScanLine, big: true },
              { to: 'darbar', l: 'Darbar', i: UsersRound },
            ].map((x) => (
              <NavLink key={x.to} end={x.to === ''} to={`${base}/${x.to}`} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-1.5 text-[11px] ${isActive ? 'text-brand-700' : 'text-slate-500'}`}>
                {x.big ? <span className="icon-badge -mt-5 h-12 w-12 rounded-full shadow-lg ring-4 ring-white"><x.i size={22} /></span> : <x.i size={20} />}
                {x.l}
              </NavLink>
            ))}
            <button onClick={() => setOpen(true)} className="flex flex-col items-center gap-0.5 py-1.5 text-[11px] text-slate-500"><MenuIcon size={20} />More</button>
          </nav>
        </div>
      </div>
      {assistant && <AssistantPanel key={assistant.task ?? "-"} task={assistant.task} onClose={() => setAssistant(false)} />}
      <VoiceAddHost />
      {search && <SearchPalette base={base} onClose={() => setSearch(false)} nav={NAV.flatMap((g) => g.items.filter(visible))} t={t} />}
    </OfficeContext.Provider>
  );
}

type Hit = { id: string; title: string; sub?: string };
const ROUTE: Record<string, (id: string) => string> = {
  issues: (id) => `issues/${id}`, citizens: (id) => `citizens?open=${id}`, letters: (id) => `letters/${id}`, documents: (id) => `documents?open=${id}`,
  visitors: (id) => `darbar?open=${id}`, works: (id) => `projects/${id}`, projects: (id) => `projects/${id}`, officers: (id) => `officers?open=${id}`, karyakartas: (id) => `karyakartas?open=${id}`,
  grs: (id) => `grs?open=${id}`, rti: (id) => `rti?open=${id}`, departments: (id) => `departments/view?name=${encodeURIComponent(id)}`,
};

function SearchPalette({ base, onClose, nav: items, t }: { base: string; onClose: () => void; nav: NavItem[]; t: (s: string) => string }) {
  const [q, setQ] = useState('');
  const [groups, setGroups] = useState<{ key: string; label: string; items: Hit[] }[]>([]);
  const [busy, setBusy] = useState(false);
  const [sel, setSel] = useState(0);
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => {
    if (q.trim().length < 2) { setGroups([]); return; }
    setBusy(true);
    const h = setTimeout(() => {
      api.get<{ groups: { key: string; label: string; items: Hit[] }[] }>(`${base}/search?q=${encodeURIComponent(q.trim())}`)
        .then((r) => { setGroups(r.groups); setSel(0); }).catch(() => setGroups([])).finally(() => setBusy(false));
    }, 200);
    return () => clearTimeout(h);
  }, [q, base]);
  const pages = items.filter((i) => q && t(i.label).toLowerCase().includes(q.toLowerCase())).slice(0, 5);
  const flat: { path: string; title: string; sub?: string; group: string; icon?: Icon }[] = [
    ...pages.map((p) => ({ path: `${base}/${p.to}`, title: t(p.label), group: 'Go to', icon: p.icon })),
    ...groups.flatMap((g) => g.items.map((i) => ({ path: `${base}/${ROUTE[g.key]?.(i.id) ?? g.key}`, title: i.title, sub: i.sub, group: g.label }))),
  ];
  const go = (p: string) => { onClose(); navigate(p); };
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 p-3 pt-[10vh] backdrop-blur-[2px]" onMouseDown={onClose}>
      <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl" onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 border-b border-slate-100 px-4">
          <Search size={18} className="text-slate-400" />
          <input
            ref={input} value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(flat.length - 1, s + 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
              if (e.key === 'Enter' && flat[sel]) go(flat[sel].path);
            }}
            className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-slate-400"
            placeholder="Name, mobile number, issue no., letter subject…"
          />
          <button className="btn-ghost px-2" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {q.trim().length < 2 ? (
            <div className="grid grid-cols-2 gap-1 p-1 sm:grid-cols-3">
              {QUICK.map((x) => (
                <Link key={x.to} to={`${base}/${x.to}`} onClick={onClose} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"><x.icon size={16} className="text-brand-600" />{x.label}</Link>
              ))}
            </div>
          ) : flat.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">{busy ? 'Searching…' : 'Nothing found'}</p>
          ) : (
            flat.map((r, i) => (
              <div key={i}>
                {(i === 0 || flat[i - 1].group !== r.group) && <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{r.group}</div>}
                <button onMouseEnter={() => setSel(i)} onClick={() => go(r.path)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left ${sel === i ? 'bg-brand-50' : ''}`}>
                  {r.icon ? <r.icon size={16} className="text-slate-400" /> : null}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm text-slate-900">{r.title}</div>
                    {r.sub?.trim() && <div className="truncate text-xs text-slate-500">{r.sub}</div>}
                  </div>
                  {sel === i && <CornerDownLeft size={14} className="text-slate-400" />}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
