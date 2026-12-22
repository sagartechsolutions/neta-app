import { startTransition, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { FEATURES, ROUTE_FEATURE } from '../../shared/features';
import { NavLink, Outlet, useLocation, useNavigate, useParams, Navigate, Link } from 'react-router-dom';
import {
  BadgeCheck, Ban, Building2, Check, ChevronDown, CornerDownLeft, House, Languages, Lock, LogOut, Menu as MenuIcon, Plus, ScanLine, Search, Settings,
  ShieldCheck, Sparkles, UserRound, X, CreditCard,
} from 'lucide-react';
import { api, fileUrl, type Role } from '../lib/api';
import { plansShown } from '../lib/phone';
import { OfficeContext, useSession } from '../lib/session';
import { APP_NAME } from '../config';
import { BrandMark, MadeBy } from './Brand';
import { applyTheme } from '../lib/theme';
import { parseProfile } from '../lib/profile';
import { FRESH_EVENT, NAV, canOpen, countUse, navGroupOf, navName, navVisible, onOpenCreateSheet, screenIdOf, visibleCreate, type Icon, type NavItem } from '../lib/shortcuts';
import { mayDo, mayRes, type ActionId, type Op, type Who } from '../../shared/access';
import { backStepOnTop, useBackClose } from '../lib/layers';
import { T, type L3, type Lang } from '../../shared/library/types';
import { Empty, Menu, MenuItem } from './ui';
import { AssistantPanel } from './Assistant';
import { VoiceAddHost } from './Voice';
import { Avatar } from './Avatar';
import { InstallButton, SyncBadge } from './Offline';
import { CreateSheet } from './CreateSheet';
import { TextSizePicker } from './TextSize';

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

/**
 * The side menu shows one section open at a time, so it stays short and easy to see. Going to a page opens that page's
 * section (and closes the others); opening another section closes the open one; tapping the open one closes it.
 */
function useOpenGroup(path: string, here: string | null) {
  const [open, setOpen] = useState(here);
  const [seen, setSeen] = useState(path);
  if (seen !== path) { setSeen(path); setOpen(here); }
  return { open, toggle: (g: string) => setOpen((o) => (o === g ? null : g)) };
}
/** After a section opens, scroll the menu just enough to show it (its header stays in view). */
function showSection(section: HTMLElement | null) {
  const box = section?.closest('.overflow-y-auto');
  if (!section || !box) return;
  const s = section.getBoundingClientRect(), b = box.getBoundingClientRect();
  if (s.bottom > b.bottom) box.scrollTop += Math.min(s.bottom - b.bottom, s.top - b.top);
  else if (s.top < b.top) box.scrollTop -= b.top - s.top;
}

const ROLE_NAMES: Record<Role, L3> = {
  leader: T('Leader', 'नेते', 'नेता'),
  pa: T('PA', 'स्वीय सहाय्यक', 'निजी सहायक'),
  staff: T('Staff', 'कर्मचारी', 'कर्मचारी'),
  associate: T('Associate', 'सहकारी', 'सहयोगी'),
  accountant: T('Accountant', 'लेखापाल', 'लेखाकार'),
};
const LANGS: [Lang, string][] = [['en', 'English'], ['mr', 'मराठी'], ['hi', 'हिंदी']];
const TX = {
  tagline: T('Digital office', 'डिजिटल कार्यालय', 'डिजिटल कार्यालय'),
  verified: T('Verified', 'पडताळणी झाली', 'सत्यापित'),
  searchBox: T('Search people, projects, letters, papers, GRs…', 'लोक, प्रकल्प, पत्रे, कागद, GR शोधा…', 'लोग, परियोजनाएँ, पत्र, कागज़, GR खोजें…'),
  search: T('Search', 'शोधा', 'खोजें'),
  scan: T('Scan', 'स्कॅन', 'स्कैन'),
  scanTitle: T('Scan a paper with the camera', 'कॅमेऱ्याने कागद स्कॅन करा', 'कैमरे से कागज़ स्कैन करें'),
  askAi: T('Ask AI', 'AI ला विचारा', 'AI से पूछें'),
  askAiTitle: T('AI assistant: write, translate, summarise', 'AI सहाय्यक: लिहा, भाषांतर करा, सारांश काढा', 'AI सहायक: लिखें, अनुवाद करें, सार निकालें'),
  add: T('New', 'नवीन', 'नया'),
  addTitle: T('Add new', 'नवीन जोडा', 'नया जोड़ें'),
  language: T('Language', 'भाषा', 'भाषा'),
  account: T('My account', 'माझे खाते', 'मेरा खाता'),
  profile: T('My profile', 'माझे प्रोफाइल', 'मेरी प्रोफ़ाइल'),
  admin: T('Platform admin', 'प्लॅटफॉर्म प्रशासन', 'प्लेटफ़ॉर्म प्रशासन'),
  adminSetup: T('Set up platform admin', 'प्लॅटफॉर्म प्रशासन सुरू करा', 'प्लेटफ़ॉर्म प्रशासन शुरू करें'),
  more: T('More', 'आणखी', 'और'),
  menu: T('All screens', 'सर्व विभाग', 'सभी विभाग'),
  paused: T('This office is paused by the platform. Please contact support.', 'हे कार्यालय सध्या थांबवले आहे. कृपया मदत केंद्राशी संपर्क साधा.', 'यह कार्यालय अभी रोका गया है. कृपया सहायता केंद्र से संपर्क करें.'),
  billing: T('Plan and billing', 'प्लॅन आणि बिल', 'प्लान और बिल'),
  trialLeft: T('Free trial: {n} days left.', 'मोफत ट्रायल: {n} दिवस बाकी.', 'मुफ़्त ट्रायल: {n} दिन बाकी.'),
  planLeft: T('Your plan ends in {n} days.', 'तुमचा प्लॅन {n} दिवसांत संपेल.', 'आपका प्लान {n} दिन में खत्म होगा.'),
  graceLeft: T('Your plan has ended. Renew within {n} days to keep adding work.', 'तुमचा प्लॅन संपला आहे. काम जोडत राहण्यासाठी {n} दिवसांत नूतनीकरण करा.', 'आपका प्लान खत्म हो गया है. काम जोड़ते रहने के लिए {n} दिन में नवीनीकरण करें.'),
  expiredBar: T('Your plan has ended. You can read everything, but cannot add or change anything until it is renewed.', 'तुमचा प्लॅन संपला आहे. सर्व पाहता येईल, पण नूतनीकरणापर्यंत काही जोडता किंवा बदलता येणार नाही.', 'आपका प्लान खत्म हो गया है. सब देख सकते हैं, पर नवीनीकरण तक कुछ जोड़ या बदल नहीं सकते.'),
  lockedTag: T('Not in your plan', 'तुमच्या प्लॅनमध्ये नाही', 'आपके प्लान में नहीं'),
  lockedBar: T('{f} is not in your plan. You can see what is saved, but cannot add new entries.', '{f} तुमच्या प्लॅनमध्ये नाही. जतन केलेले पाहता येईल, पण नवीन नोंद करता येणार नाही.', '{f} आपके प्लान में नहीं है. सहेजा हुआ देख सकते हैं, पर नई प्रविष्टि नहीं कर सकते.'),
  askLeader: T('Ask your leader to upgrade.', 'अपग्रेडसाठी नेत्यांना सांगा.', 'अपग्रेड के लिए नेता से कहें.'),
  upgrade: T('Upgrade', 'अपग्रेड करा', 'अपग्रेड करें'),
  renew: T('Choose plan', 'प्लॅन निवडा', 'प्लान चुनें'),
  switchOffice: T('Change office', 'कार्यालय बदला', 'कार्यालय बदलें'),
  searchHint: T('Name, mobile number, issue no., letter subject…', 'नाव, मोबाईल नंबर, तक्रार क्र., पत्राचा विषय…', 'नाम, मोबाइल नंबर, शिकायत क्र., पत्र का विषय…'),
  searching: T('Searching…', 'शोधत आहे…', 'खोज रहे हैं…'),
  nothing: T('Nothing found', 'काही सापडले नाही', 'कुछ नहीं मिला'),
  goTo: T('Go to', 'येथे जा', 'यहाँ जाएँ'),
  close: T('Close', 'बंद करा', 'बंद करें'),
  closeMenu: T('Close menu', 'मेनू बंद करा', 'मेनू बंद करें'),
  openMenu: T('Menu: all screens', 'मेनू: सर्व विभाग', 'मेनू: सभी विभाग'),
  closed: T('This page is not open for you', 'हे पान तुमच्यासाठी उघडलेले नाही', 'यह पन्ना आपके लिए खुला नहीं है'),
  closedAsk: T('Ask the office head if you need it.', 'हवे असल्यास कार्यालय प्रमुखांना विचारा.', 'ज़रूरत हो तो कार्यालय प्रमुख से पूछें.'),
  home: T('Go to home screen', 'मुख्यपानावर जा', 'होम पर जाएँ'),
};

/** Is this address the page already open? Choosing it from a menu then only closes the menu, so no Back is spent on the same page. */
const openNow = (to: string) => { const [p, q = ''] = to.split('?'); return p.replace(/\/+$/, '') === location.pathname.replace(/\/+$/, '') && (q ? `?${q}` : '') === location.search; };

// The four places in the phone bottom bar, two on each side of the "+". A place the person may not open (the office set
// that part to None for them) gives way to the first spare one they may open, else stays empty.
const BAR_LEFT = ['', 'issues'], BAR_RIGHT = ['darbar'], BAR_SPARE = ['projects', 'tasks', 'events', 'letters'];
const navItem = (to: string) => NAV.flatMap((g) => g.items).find((i) => i.to === to)!;

/** The full menu as a panel from the side on phones. The Back button closes it. */
function SidePanel({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  useBackClose(onClose);
  return (
    <div className="no-print anim-fade fixed inset-0 z-drawer bg-slate-900/40 backdrop-blur-[1px] lg:hidden" onClick={onClose}>
      <aside className="h-full w-[calc(290px*var(--ts-w))] max-w-[88vw] shadow-2xl" onClick={(e) => e.stopPropagation()}>{children}</aside>
    </div>
  );
}

export function Layout() {
  const { officeId } = useParams();
  const { me, refresh, t, lang, setLang } = useSession();
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const [creating, setCreating] = useState(false);
  const [fresh, setFresh] = useState(0);
  const [assistant, setAssistant] = useState<false | { task?: string }>(false);
  useEffect(() => {
    const h = (e: Event) => setAssistant({ task: (e as CustomEvent<{ task?: string }>).detail?.task });
    // The router changes the address in a transition; the reload must wait for it, or the screen reopens with the old address.
    const f = () => startTransition(() => setFresh((n) => n + 1));
    window.addEventListener('neta:ai', h);
    window.addEventListener(FRESH_EVENT, f);
    const off = onOpenCreateSheet(() => setCreating(true));
    return () => { window.removeEventListener('neta:ai', h); window.removeEventListener(FRESH_EVENT, f); off(); };
  }, []);
  const office = me?.offices?.find((o) => o.id === officeId && o.active);
  const groups = useOpenGroup(loc.pathname, navGroupOf(loc.pathname.slice(`/o/${officeId}`.length)));
  const ctx = useMemo(() => {
    if (!office) return undefined;
    // Own access in this office (null: as the role). Stored access the app cannot read: view only, as the role (shared/access.ts).
    const who: Who = { role: office.role, access: office.access ?? null, staff_type: office.staff_type ?? null, readOnly: !!office.access_bad };
    return {
      office, role: office.role, base: `/o/${office.id}`, who,
      mayRes: (resource: string, op: Op) => mayRes(who, resource, op),
      mayDo: (action: ActionId) => mayDo(who, action),
      can: (roles: Role[]) => roles.includes(office.role),
    };
  }, [office]);
  const profile = useMemo(() => parseProfile(office), [office]);

  useEffect(() => { applyTheme(profile.theme); }, [profile.theme]);
  useEffect(() => { setOpen(false); setCreating(false); }, [loc.pathname]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch(true); }
      if (e.key === '/' && !(e.target as HTMLElement)?.closest('input,textarea,select,[contenteditable]')) { e.preventDefault(); setSearch(true); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  // Remember which screens this person opens (counts only), for their shortcuts. Opening a screen through an
  // "add new" link is counted as that add action, not as a visit.
  const lastScreen = useRef<string | null>(null);
  const who = ctx?.who, level = office?.level;
  useEffect(() => {
    if (!officeId || !who) return;
    const id = screenIdOf(loc.pathname.slice(`/o/${officeId}`.length));
    const item = id && NAV.flatMap((g) => g.items).find((i) => `s:${i.to}` === id);
    const adding = /[?&]new=1\b/.test(loc.search) || /\/letters\/new$/.test(loc.pathname);
    if (id && item && id !== lastScreen.current && !adding && navVisible(item, who, level ?? '')) countUse(officeId, id);
    lastScreen.current = id;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc.pathname, officeId, who, level]);

  if (!office || !ctx) return <Navigate to="/" replace />;
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const active = me!.offices!.filter((o) => o.active);
  const base = ctx.base;
  const logo = profile.logo_key ? fileUrl(base, profile.logo_key, true) : null;
  const visible = (i: NavItem) => navVisible(i, ctx.who, office.level);
  // The post in the office (as the leader wrote it) when there is one, else the role.
  const roleName = office.designation || (ROLE_NAMES[office.role]?.[L] ?? office.role);
  const verified = office.verification_status === 'verified';
  const wide = /\/letters\/(new|[\w-]{8,})/.test(loc.pathname);
  const userName = me?.user?.full_name ?? '';
  // A link chosen from the phone menu takes the place of the menu's own history step, so Back goes to the page before.
  const go = (to: string) => { setOpen(false); if (!openNow(to)) nav(to, { replace: backStepOnTop() }); };
  const switcher = (button: (o: () => void) => ReactNode) => (
    <Menu align="left" button={button}>
      {(close) => active.map((o) => (
        <MenuItem key={o.id} onClick={() => { close(); go(`/o/${o.id}`); }} icon={<Building2 size={15} />}>
          <span className={`min-w-0 break-words ${o.id === office.id ? 'font-semibold' : ''}`}>{o.name}</span>
          {o.id === office.id && <Check size={15} className="ml-auto shrink-0 text-brand-600" />}
        </MenuItem>
      ))}
    </Menu>
  );

  const dark = (profile.sidebar ?? 'brand') === 'brand';
  const sidebar = (where: 'side' | 'panel') => (
    <nav className={`relative flex h-full flex-col overflow-hidden ${dark ? 'sidebar-dark text-white' : 'bg-white'}`}>
      <div className="flex items-center gap-2.5 px-4 pb-3 pt-[max(1rem,var(--safe-t))]">
        {logo ? <img src={logo} alt="" className={`h-9 w-9 rounded-xl bg-white object-contain p-0.5 ${dark ? '' : 'ring-1 ring-slate-200'}`} /> : (
          <BrandMark size={36} ring={dark} className="rounded-xl shadow-sm" />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-1.5"><span className={`truncate text-sm font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>{APP_NAME}</span><MadeBy dark={dark} className="shrink-0" /></div>
          <div className={`truncate text-[11px] ${dark ? 'text-white/60' : 'text-slate-500'}`}>{TX.tagline[L]}</div>
        </div>
        <button className={`-mr-1.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg lg:hidden ${dark ? 'text-white/80 hover:bg-white/10' : 'text-slate-500 hover:bg-slate-100'}`} onClick={() => setOpen(false)} aria-label={TX.closeMenu[L]} title={TX.closeMenu[L]}><X size={20} /></button>
      </div>
      <div className="px-3 pb-2">
        {(() => {
          const card = (chev: boolean, onClick?: () => void) => (
            <button onClick={onClick} title={chev ? TX.switchOffice[L] : undefined} className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left ${dark ? 'bg-white/10 ring-1 ring-white/15 hover:bg-white/15' : 'border border-slate-200 bg-slate-50 hover:bg-slate-100'} ${onClick ? '' : 'cursor-default'}`}>
              <div className="min-w-0 flex-1">
                <div className={`truncate text-sm font-medium ${dark ? 'text-white' : 'text-slate-900'}`}>{office.name}</div>
                <div className={`flex items-center gap-1 text-[11px] ${dark ? 'text-white/60' : 'text-slate-500'}`}>{roleName}{verified ? <> · <BadgeCheck size={12} className={dark ? 'text-sky-200' : 'text-sky-600'} /> {TX.verified[L]}</> : ''}</div>
              </div>
              {chev && <ChevronDown size={15} className={`shrink-0 ${dark ? 'text-white/60' : 'text-slate-400'}`} />}
            </button>
          );
          // Only people who belong to more than one office get a switcher.
          return active.length < 2 ? card(false) : switcher((o) => card(true, o));
        })()}
      </div>
      <div className="no-scrollbar flex-1 space-y-1 overflow-y-auto overscroll-contain px-3 pb-[max(1rem,var(--safe-b))] pt-1">
        {NAV.map((g, n) => {
          const items = g.items.filter(visible);
          if (!items.length) return null;
          const isOpen = groups.open === g.group;
          const tone = toneOf(g.group);
          const id = `${where}-nav-${n}`;
          return (
            <div key={g.group}>
              <button type="button" aria-expanded={isOpen} aria-controls={id}
                onClick={(e) => { const sec = e.currentTarget.parentElement; groups.toggle(g.group); if (!isOpen) requestAnimationFrame(() => showSection(sec)); }}
                className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-[10.5px] font-semibold uppercase tracking-wider pointer-coarse:min-h-10 ${isOpen
                  ? (dark ? 'text-white/85 hover:bg-white/5' : 'text-slate-600 hover:bg-slate-50')
                  : (dark ? 'text-white/50 hover:bg-white/5 hover:text-white/80' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600')}`}>
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${tone.dot}`} />
                <span className="min-w-0 flex-1 break-words">{t(g.group)}</span>
                {!isOpen && <span className={`shrink-0 rounded-full px-1.5 text-[10px] font-medium normal-case tracking-normal ${dark ? 'bg-white/10 text-white/70' : 'bg-slate-100 text-slate-500'}`}>{items.length}</span>}
                <ChevronDown size={13} aria-hidden="true" className={`shrink-0 transition-transform ${isOpen ? '' : '-rotate-90'}`} />
              </button>
              <div id={id} hidden={!isOpen} className="space-y-0.5 pb-2">{items.map((i) => (
                <NavLink
                  key={i.to} end={i.to === ''} to={`${base}/${i.to}`}
                  onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; if (backStepOnTop()) { e.preventDefault(); go(`${base}/${i.to}`); } else setOpen(false); }}
                  className={({ isActive }) => `group flex items-center gap-2.5 rounded-xl px-1.5 py-1.5 text-[13.5px] transition pointer-coarse:py-2 ${isActive
                    ? (dark ? 'bg-white font-semibold text-brand-800 shadow-sm' : 'bg-gradient-to-r from-brand-600 to-brand-500 font-medium text-white shadow-sm')
                    : (dark ? 'text-white/80 hover:bg-white/10 hover:text-white' : 'text-slate-700 hover:bg-slate-100')}`}
                >
                  {({ isActive }) => (<>
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition ${isActive ? (dark ? 'bg-brand-600 text-white' : 'bg-white/20 text-white') : (dark ? tone.dark : tone.light)}`}><i.icon size={15} /></span>
                    <span className="min-w-0 break-words leading-snug">{t(i.label)}</span>
                    {office.locked?.includes(ROUTE_FEATURE[i.to]) && <Lock size={12} className="ml-auto shrink-0 opacity-60" aria-label={TX.lockedTag[L]} />}
                  </>)}
                </NavLink>
              ))}</div>
            </div>
          );
        })}
      </div>
      <div className="tri-line opacity-70" />
    </nav>
  );

  const officeName = (chev: boolean) => (
    <>
      {logo && <img src={logo} alt="" className="hidden h-8 w-8 shrink-0 rounded-lg bg-white object-contain p-0.5 ring-1 ring-slate-200 min-[400px]:block" />}
      <span className="min-w-0">
        <span className="block truncate text-[13.5px] font-semibold leading-tight text-slate-900">{office.name}</span>
        <span className="mt-0.5 flex items-center gap-1 text-[11px] leading-tight text-slate-500"><span className="truncate">{roleName}</span>{verified && <BadgeCheck size={12} className="shrink-0 text-sky-600" />}</span>
      </span>
      {chev && <ChevronDown size={14} className="shrink-0 text-slate-400" />}
    </>
  );
  const barTab = 'flex min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium leading-none';
  const barIcon = (on: boolean) => `flex h-7 w-12 items-center justify-center rounded-full transition ${on ? 'bg-brand-100 text-brand-700' : ''}`;
  const spare = BAR_SPARE.filter((to) => visible(navItem(to)));
  const bar = [...BAR_LEFT, ...BAR_RIGHT].map((to) => (visible(navItem(to)) ? to : spare.shift() ?? null));
  const barCell = (to: string | null, n: number) => (to === null ? <span key={`empty${n}`} aria-hidden="true" /> : barLink(to));
  const barLink = (to: string) => {
    const i = navItem(to);
    return (
      <NavLink key={to} end={to === ''} to={`${base}/${to}`} className={({ isActive }) => `${barTab} ${isActive ? 'text-brand-700' : 'text-slate-500'}`}>
        {({ isActive }) => (<><span className={barIcon(isActive)}><i.icon size={20} /></span><span className="max-w-full truncate pb-0.5">{navName(i)[L]}</span></>)}
      </NavLink>
    );
  };

  return (
    <OfficeContext.Provider value={ctx}>
      <div className="flex h-full">
        <aside className={`no-print hidden w-[calc(16rem*var(--ts-w))] shrink-0 lg:block ${dark ? '' : 'border-r border-slate-200'}`}>{sidebar('side')}</aside>
        {open && <SidePanel onClose={() => setOpen(false)}>{sidebar('panel')}</SidePanel>}
        <div className="bg-mesh flex min-w-0 flex-1 flex-col">
          {/* Top bar. Phones: office name, search, Scan, waiting uploads, language, account. Desktop: search box, Ask AI, New, language, account. */}
          <header className="no-print relative z-bar shrink-0 border-b border-slate-200/70 bg-white/85 pl-[max(0.75rem,var(--safe-l))] pr-[max(0.75rem,var(--safe-r))] pt-[var(--safe-t)] backdrop-blur sm:px-5">
            <div className="flex h-14 items-center gap-1.5 sm:gap-2">
              <div className="min-w-0 flex-1 sm:max-w-[13rem] sm:flex-none lg:hidden">
                {active.length < 2
                  ? <Link to={base} className="flex min-w-0 items-center gap-2 rounded-lg py-1 pr-1">{officeName(false)}</Link>
                  : switcher((o) => <button onClick={o} title={TX.switchOffice[L]} className="flex w-full min-w-0 items-center gap-2 rounded-lg py-1 pr-1 text-left">{officeName(true)}</button>)}
              </div>
              <button onClick={() => setSearch(true)} className="hidden h-9 min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-left text-sm text-slate-400 hover:border-slate-300 sm:flex sm:max-w-md">
                <Search size={16} className="shrink-0" />
                <span className="truncate">{TX.searchBox[L]}</span>
                <span className="kbd ml-auto hidden lg:inline">Ctrl K</span>
              </button>
              <div className="ml-auto flex min-w-0 items-center gap-1 sm:gap-1.5">
                <button className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 sm:hidden" onClick={() => setSearch(true)} aria-label={TX.search[L]} title={TX.search[L]}><Search size={20} /></button>
                <NavLink to={`${base}/scan`} aria-label={TX.scanTitle[L]} title={TX.scanTitle[L]}
                  className={({ isActive }) => `flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold transition lg:hidden ${isActive ? 'bg-brand-600 text-white shadow-sm' : 'bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200 hover:bg-brand-100'}`}>
                  <ScanLine size={19} /><span className="scan-word max-[349px]:hidden">{TX.scan[L]}</span>
                </NavLink>
                <span className="sync-slot flex min-w-0 shrink items-center empty:hidden"><SyncBadge /></span>
                <button className="btn-ai hidden shrink-0 px-3.5 sm:inline-flex" onClick={() => setAssistant({})} title={TX.askAiTitle[L]}><Sparkles size={17} />{TX.askAi[L]}</button>
                <button className="btn-primary hidden shrink-0 px-3.5 lg:inline-flex" onClick={() => setCreating(true)} title={TX.addTitle[L]} aria-haspopup="dialog"><Plus size={17} />{TX.add[L]}</button>
                <Menu button={(o) => (
                  <button onClick={o} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100" aria-label={TX.language[L]} title={TX.language[L]}><Languages size={20} /></button>
                )}>
                  {(close) => LANGS.map(([k, l]) => (
                    <MenuItem key={k} onClick={() => { close(); setLang(k); }} icon={<span className="flex w-4 justify-center">{L === k && <Check size={16} className="text-brand-600" />}</span>}>
                      <span className={L === k ? 'font-semibold text-slate-900' : ''}>{l}</span>
                    </MenuItem>
                  ))}
                </Menu>
                <Menu button={(o) => (
                  <button onClick={o} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:ring-2 hover:ring-brand-200" aria-label={TX.account[L]} title={TX.account[L]}>
                    <Avatar name={userName} photo={me?.user?.avatar} partyId={profile.party_id} size={36} />
                  </button>
                )}>
                  {(close) => (
                    <div className="w-[calc(16rem*var(--ts-w))] max-w-full">
                      <div className="flex items-center gap-3 border-b border-slate-100 px-3.5 pb-3 pt-2">
                        <Avatar name={userName} photo={me?.user?.avatar} partyId={profile.party_id} size={44} />
                        <div className="min-w-0">
                          <div className="break-words text-sm font-semibold leading-snug text-slate-900">{userName}</div>
                          <div className="mt-0.5 break-words text-xs leading-snug text-slate-600">{roleName} · {office.name}</div>
                          {me?.user?.email && <div className="truncate text-xs text-slate-400">{me.user.email}</div>}
                        </div>
                      </div>
                      <MenuItem icon={<UserRound size={16} />} onClick={() => { close(); go(`${base}/settings?tab=me`); }}>{TX.profile[L]}</MenuItem>
                      <MenuItem icon={<Settings size={16} />} onClick={() => { close(); go(`${base}/settings`); }}>{t('Settings')}</MenuItem>
                      {plansShown() && (office.role === 'leader' || office.role === 'pa') ? <MenuItem icon={<CreditCard size={16} />} onClick={() => { close(); go(`${base}/billing`); }}>{TX.billing[L]}</MenuItem> : null}
                      <InstallButton variant="menu" onDone={close} />
                      <div className="border-y border-slate-100 px-3.5 py-2.5">
                        <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-500"><Languages size={14} /> {TX.language[L]}</div>
                        <div className="flex gap-1.5">
                          {LANGS.map(([k, l]) => (
                            <button key={k} className={`flex min-h-10 min-w-0 flex-1 items-center justify-center rounded-lg px-1 text-[13px] font-medium ${L === k ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`} onClick={() => setLang(k)}>{l}</button>
                          ))}
                        </div>
                      </div>
                      <div className="border-b border-slate-100 px-3.5 py-2.5"><TextSizePicker lang={L} /></div>
                      {me?.user?.is_admin ? <MenuItem icon={<ShieldCheck size={16} />} onClick={() => { close(); go('/admin'); }}>{TX.admin[L]}</MenuItem> : null}
                      {me?.canClaimAdmin ? <MenuItem icon={<ShieldCheck size={16} />} onClick={() => { close(); go('/admin'); }}>{TX.adminSetup[L]}</MenuItem> : null}
                      <MenuItem icon={<LogOut size={16} />} onClick={async () => { close(); await api.post('/auth/logout'); await refresh(); nav('/'); }}>{t('Log out')}</MenuItem>
                    </div>
                  )}
                </Menu>
              </div>
            </div>
          </header>
          {!!office.suspended && (
            <div className="no-print flex items-start gap-2 bg-red-600 px-4 py-2 text-sm text-white"><Ban size={16} className="mt-0.5 shrink-0" /> {TX.paused[L]}</div>
          )}
          <PlanBar office={office} base={base} L={L} here={loc.pathname.endsWith('/billing')} />
          <FeatureBar office={office} base={base} L={L} path={loc.pathname.slice(base.length + 1)} />
          <main className="pb-bar flex-1 overflow-y-auto lg:pb-0">
            <div className={wide ? 'p-4 sm:p-6' : 'mx-auto max-w-7xl p-4 sm:p-6'}>
              {/* A screen hidden from this role in the menu shows a kind note when its address is typed (the server refuses it anyway). */}
              {canOpen(loc.pathname.slice(base.length), ctx.who, office.level) ? <Outlet key={fresh} /> : (
                <Empty icon={<Lock size={22} />} action={<Link to={base} replace className="btn-primary"><House size={16} /> {TX.home[L]}</Link>}>
                  <p className="text-base font-semibold text-slate-800">{TX.closed[L]}</p>
                  <p className="mt-1">{TX.closedAsk[L]}</p>
                </Empty>
              )}
            </div>
          </main>
          {/* Phone bottom bar: two places on each side, "+" raised in the middle. */}
          <nav className="hide-on-kb no-print fixed inset-x-0 bottom-0 z-bar border-t border-slate-200/80 bg-white/95 pb-[var(--safe-b)] shadow-[0_-4px_16px_-8px_rgb(15_23_42/0.12)] backdrop-blur lg:hidden" aria-label={TX.menu[L]}>
            <div className="mx-auto grid h-[var(--bar-b)] max-w-xl grid-cols-5 items-stretch pl-[var(--safe-l)] pr-[var(--safe-r)]">
              {bar.slice(0, BAR_LEFT.length).map(barCell)}
              <div className="relative flex flex-col items-center justify-end">
                <button onClick={() => setCreating(true)} aria-label={TX.addTitle[L]} aria-haspopup="dialog" title={TX.addTitle[L]}
                  className="icon-badge absolute -top-5 h-14 w-14 rounded-full shadow-lg shadow-brand-900/25 ring-4 ring-white transition active:scale-95"><Plus size={28} /></button>
                <span className="pb-[0.4rem] text-[11px] font-semibold leading-none text-brand-700" aria-hidden="true">{TX.add[L]}</span>
              </div>
              {bar.slice(BAR_LEFT.length).map((to, n) => barCell(to, BAR_LEFT.length + n))}
              <button onClick={() => setOpen(true)} className={`${barTab} ${open ? 'text-brand-700' : 'text-slate-500'}`} aria-label={TX.openMenu[L]} aria-haspopup="dialog">
                <span className={barIcon(open)}><MenuIcon size={20} /></span><span className="max-w-full truncate pb-0.5">{TX.more[L]}</span>
              </button>
            </div>
          </nav>
        </div>
      </div>
      {creating && <CreateSheet onClose={() => setCreating(false)} />}
      {assistant && <AssistantPanel key={assistant.task ?? "-"} task={assistant.task} onClose={() => setAssistant(false)} />}
      <VoiceAddHost />
      {search && <SearchPalette base={base} lang={L} onClose={() => setSearch(false)} nav={NAV.flatMap((g) => g.items.filter(visible))} quick={visibleCreate(ctx.who)} t={t} />}
    </OfficeContext.Provider>
  );
}

type Hit = { id: string; title: string; sub?: string };
const ROUTE: Record<string, (id: string) => string> = {
  issues: (id) => `issues/${id}`, citizens: (id) => `citizens?open=${id}`, letters: (id) => `letters/${id}`, documents: (id) => `documents?open=${id}`,
  visitors: (id) => `darbar?open=${id}`, works: (id) => `projects/${id}`, projects: (id) => `projects/${id}`, officers: (id) => `officers?open=${id}`, karyakartas: (id) => `karyakartas?open=${id}`,
  grs: (id) => `grs?open=${id}`, rti: (id) => `rti?open=${id}`, departments: (id) => `departments/view?name=${encodeURIComponent(id)}`,
};
// Result headings use the menu names, so they follow the person's language.
const GROUP_NAV: Record<string, string> = {
  issues: 'issues', citizens: 'citizens', letters: 'letters', documents: 'documents', visitors: 'darbar', works: 'projects', projects: 'projects',
  officers: 'officers', karyakartas: 'karyakartas', grs: 'grs', rti: 'rti', departments: 'departments',
};

function SearchPalette({ base, lang: L, onClose, nav: items, quick, t }: {
  base: string; lang: Lang; onClose: () => void; nav: NavItem[]; quick: { to: string; label: L3; icon: Icon }[]; t: (s: string) => string;
}) {
  const [q, setQ] = useState('');
  const [groups, setGroups] = useState<{ key: string; label: string; items: Hit[] }[]>([]);
  const [busy, setBusy] = useState(false);
  const [sel, setSel] = useState(0);
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  useBackClose(onClose);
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
  const groupName = (g: { key: string; label: string }) => { const i = items.find((x) => x.to === GROUP_NAV[g.key]); return i ? t(i.label) : g.label; };
  const pages = items.filter((i) => q && (t(i.label).toLowerCase().includes(q.toLowerCase()) || i.label.toLowerCase().includes(q.toLowerCase()))).slice(0, 5);
  const flat: { path: string; title: string; sub?: string; group: string; icon?: Icon }[] = [
    ...pages.map((p) => ({ path: `${base}/${p.to}`, title: t(p.label), group: TX.goTo[L], icon: p.icon })),
    ...groups.flatMap((g) => g.items.map((i) => ({ path: `${base}/${ROUTE[g.key]?.(i.id) ?? g.key}`, title: i.title, sub: i.sub, group: groupName(g) }))),
  ];
  // The search box added a history step (so Back closes it); the place we go to takes that step's place.
  const go = (p: string) => { if (!openNow(p)) navigate(p, { replace: backStepOnTop() }); onClose(); };
  return (
    <div className="no-print anim-fade pb-kb fixed inset-0 z-modal flex items-start justify-center bg-slate-900/50 px-3 pt-[max(0.75rem,var(--safe-t))] backdrop-blur-[2px] sm:pt-[10vh]" onMouseDown={onClose}>
      <div className="flex max-h-[calc(100dvh-var(--kb)-var(--safe-t)-1.5rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:max-h-[calc(80dvh-var(--kb))]" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={TX.search[L]}>
        <div className="flex shrink-0 items-center gap-2 border-b border-slate-100 pl-4 pr-2">
          <Search size={18} className="shrink-0 text-slate-400" />
          <input
            ref={input} value={q} onChange={(e) => setQ(e.target.value)} enterKeyHint="search"
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(flat.length - 1, s + 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
              if (e.key === 'Enter' && flat[sel]) go(flat[sel].path);
            }}
            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-slate-400"
            placeholder={TX.searchHint[L]}
          />
          <button className="btn-ghost h-10 w-10 shrink-0 p-0" onClick={onClose} aria-label={TX.close[L]} title={TX.close[L]}><X size={18} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
          {q.trim().length < 2 ? (
            <div className="grid grid-cols-2 gap-1 p-1 sm:grid-cols-3">
              {quick.map((x) => (
                <button key={x.to} type="button" onClick={() => go(`${base}/${x.to}`)} className="flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm leading-tight text-slate-700 hover:bg-slate-100"><x.icon size={16} className="shrink-0 text-brand-600" /><span className="min-w-0 break-words">{x.label[L]}</span></button>
              ))}
            </div>
          ) : flat.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">{busy ? TX.searching[L] : TX.nothing[L]}</p>
          ) : (
            flat.map((r, i) => (
              <div key={i}>
                {(i === 0 || flat[i - 1].group !== r.group) && <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{r.group}</div>}
                <button onMouseEnter={() => setSel(i)} onClick={() => go(r.path)} className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left ${sel === i ? 'bg-brand-50' : ''}`}>
                  {r.icon ? <r.icon size={16} className="shrink-0 text-slate-400" /> : null}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm text-slate-900">{r.title}</div>
                    {r.sub?.trim() && <div className="truncate text-xs text-slate-500">{r.sub}</div>}
                  </div>
                  {sel === i && <CornerDownLeft size={14} className="hidden shrink-0 text-slate-400 sm:block" />}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/** On a screen the plan keeps closed: what is saved can be read, nothing new added; leader and PA get the upgrade link. */
function FeatureBar({ office, base, L, path }: { office: { role: Role; locked?: string[] }; base: string; L: Lang; path: string }) {
  const id = ROUTE_FEATURE[path.replace(/\/+$/, '')];
  if (!id || !office.locked?.includes(id)) return null;
  const f = FEATURES.find((x) => x.id === id);
  const payer = plansShown() && (office.role === 'leader' || office.role === 'pa');
  return (
    <div className="no-print flex flex-wrap items-center gap-2 bg-amber-100 px-4 py-2 text-sm text-amber-900">
      <Lock size={16} className="shrink-0" /> <span className="flex-1">{TX.lockedBar[L].replace('{f}', f?.label[L] ?? '')} {payer || !plansShown() ? '' : TX.askLeader[L]}</span>
      {payer && <Link to={`${base}/billing`} className="rounded-lg bg-amber-600 px-3 py-1 font-semibold text-white">{TX.upgrade[L]}</Link>}
    </div>
  );
}

/** A line under the header when the trial or plan is ending (7 days or less), in the grace days, or ended. */
function PlanBar({ office, base, L, here }: { office: { role: Role; plan_state?: string; plan_days_left?: number | null }; base: string; L: Lang; here: boolean }) {
  const st = office.plan_state, n = office.plan_days_left ?? 0;
  let text: string | null = null, red = false;
  if (st === 'expired') { text = TX.expiredBar[L]; red = true; }
  else if (st === 'grace') { text = TX.graceLeft[L].replace('{n}', String(n)); red = true; }
  else if ((st === 'trial' || st === 'active') && n <= 7) text = (st === 'trial' ? TX.trialLeft[L] : TX.planLeft[L]).replace('{n}', String(n));
  if (!text) return null;
  const payer = plansShown() && (office.role === 'leader' || office.role === 'pa');
  return (
    <div className={`no-print flex flex-wrap items-center gap-2 px-4 py-2 text-sm ${red ? 'bg-red-600 text-white' : 'bg-amber-100 text-amber-900'}`}>
      <CreditCard size={16} className="shrink-0" /> <span className="flex-1">{text}</span>
      {payer && !here && <Link to={`${base}/billing`} className={`rounded-lg px-3 py-1 font-semibold ${red ? 'bg-white text-red-700' : 'bg-amber-600 text-white'}`}>{TX.renew[L]}</Link>}
    </div>
  );
}
