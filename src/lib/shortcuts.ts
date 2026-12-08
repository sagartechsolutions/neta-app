// The app's screens and "add new" actions in one place, and each person's shortcuts to them.
// Layout (menu, bottom bar), the "+" sheet and the Dashboard all read from here.
//
// What is remembered per person and office is small and private: how many times a screen or an add action was used,
// and which shortcuts the person pinned. It is kept with setPref('shortcuts', ...), nothing else is recorded.
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight, BookOpenCheck, Briefcase, Building2, CalendarDays, Car, ChartColumn, ClipboardList, Contact, FileStack, Flag, Gavel, Gift,
  HandHeart, HardHat, House, IndianRupee, Landmark, LayoutDashboard, Lightbulb, ListChecks, Lock, Mail, MapPinned, MessageCircle, Newspaper, QrCode, Scale,
  ScanLine, ScrollText, Signpost, Sparkles, Tent, Trophy, UserCheck, UserPlus, Users, UsersRound, Vote, Wallet,
} from 'lucide-react';
import type { Role } from './api';
import { mayDo, mayRes, type ActionId, type Who } from '../../shared/access';
import { getPref, setPref } from './prefs';
import { useOffice } from './session';
import { openAssistant } from '../components/Assistant';
import { t as translate } from './i18n';
import { MODULES } from '../../shared/modules';
import { T, type L3 } from '../../shared/library/types';

export type Icon = ComponentType<{ size?: number; className?: string }>;
/**
 * A screen in the menu. `label` is the English name, translated with t(); `short` is a shorter name for small tiles and the bottom bar.
 * Who sees it: `res`, people who may read that record type; `act`, people who may do that action (shared/access.ts); neither, everyone.
 * `levels`: only offices of these leader levels see it in the menu. `hidden`: not offered anywhere yet (menu, shortcuts, "+" sheet,
 * search), although its address opens.
 */
export type NavItem = { to: string; label: string; icon: Icon; res?: string; act?: ActionId; levels?: string[]; short?: L3; hidden?: boolean };

const MODULE_ICONS: Record<string, Icon> = {
  donations: Gift, payroll: Wallet, vehicles: Car, 'election-expenses': Vote, booths: Flag, surveys: ClipboardList, schemes: FileStack,
  camps: Tent, media: Newspaper, hoardings: Signpost, assembly: Landmark, party: Flag, legal: Gavel, relief: HandHeart, archive: Trophy, family: House,
};

export const NAV: { group: string; items: NavItem[] }[] = [
  { group: 'Today', items: [
    { to: '', label: 'Dashboard', icon: LayoutDashboard, short: T('Home', 'मुख्यपान', 'होम') },
    { to: 'pending', label: 'Pending subjects', icon: ClipboardList, act: 'menu.pending', short: T('Pending', 'प्रलंबित', 'लंबित') },
    { to: 'issues', label: 'Issues & grievances', icon: Flag, res: 'issues', short: T('Issues', 'तक्रारी', 'शिकायतें') },
    { to: 'darbar', label: 'Janata Darbar', icon: UsersRound, res: 'visitors', short: T('Darbar', 'दरबार', 'दरबार') },
    { to: 'tasks', label: 'Tasks & reminders', icon: ListChecks, res: 'tasks', short: T('Tasks', 'कामे', 'कार्य') },
    { to: 'events', label: 'Calendar & events', icon: CalendarDays, res: 'events', short: T('Calendar', 'दिनदर्शिका', 'कैलेंडर') },
  ] },
  { group: 'Projects & departments', items: [
    { to: 'scheme-finder', label: 'Scheme finder', icon: Lightbulb, short: T('Which scheme?', 'कोणती योजना?', 'कौन सी योजना?') },
    { to: 'projects', label: 'Projects', icon: HardHat, res: 'works', short: T('Projects', 'प्रकल्प', 'परियोजनाएँ') },
    // Round 5 (positions part): hidden until the page is built; the positions part removes `hidden`.
    { to: 'area', label: 'Constituency & area', icon: MapPinned, res: 'works', hidden: true },
    { to: 'departments', label: 'Departments', icon: Building2, res: 'departments' },
    { to: 'funds', label: 'Funds', icon: Wallet, res: 'funds' },
    { to: 'grs', label: 'GR library', icon: Landmark, res: 'grs', short: T('GR library', 'GR संग्रह', 'GR संग्रह') },
    { to: 'rti', label: 'RTI', icon: ScrollText, res: 'rti', short: T('RTI', 'माहिती अधिकार', 'RTI') },
  ] },
  { group: 'Papers & letters', items: [
    { to: 'letters', label: 'Letters', icon: Mail, res: 'letters' },
    { to: 'documents', label: 'Inward / outward', icon: ArrowLeftRight, res: 'documents' },
    { to: 'scan', label: 'Scan papers', icon: ScanLine, short: T('Scan', 'स्कॅन', 'स्कैन') },
  ] },
  { group: 'People', items: [
    { to: 'citizens', label: 'Citizens', icon: Contact, res: 'citizens' },
    { to: 'karyakartas', label: 'Karyakartas', icon: UserCheck, res: 'karyakartas' },
    { to: 'officers', label: 'Officer contacts', icon: Briefcase, res: 'officers', short: T('Officers', 'अधिकारी', 'अधिकारी') },
    { to: 'team', label: 'Team', icon: Users },
  ] },
  { group: 'Outreach', items: [
    { to: 'scheme-guide', label: 'Scheme guide', icon: BookOpenCheck },
    { to: 'messages', label: 'Messages', icon: MessageCircle, act: 'menu.messages' },
    { to: 'citizen-link', label: 'Citizen complaint link', icon: QrCode, act: 'office.settings', short: T('Complaint link', 'तक्रार लिंक', 'शिकायत लिंक') },
  ] },
  { group: 'Finance', items: [
    { to: 'ledger', label: 'Cash book', icon: IndianRupee, res: 'ledger' },
    { to: 'tijori', label: 'Tijori', icon: Lock },
  ] },
  { group: 'Election', items: [] },
  { group: 'Assembly & party', items: [
    { to: 'rights', label: 'Rights & duties', icon: Scale },
  ] },
  { group: 'Personal', items: [] },
  { group: 'Tools', items: [
    { to: 'reports', label: 'Reports', icon: ChartColumn, act: 'report' },
    { to: 'ai', label: 'AI assistant', icon: Sparkles },
  ] },
];
for (const m of MODULES) {
  const g = NAV.find((x) => x.group === m.group) ?? NAV.find((x) => x.group === 'Tools')!;
  const item: NavItem = { to: `m/${m.id}`, label: m.title, icon: MODULE_ICONS[m.id] ?? Building2, res: m.id, levels: m.levels };
  if (m.group === 'Finance') g.items.splice(g.items.length - 1, 0, item); else g.items.push(item);
}

// Colour of the icon tile, by menu section.
const GROUP_TONE: Record<string, string> = {
  'Today': 'from-sky-400 to-blue-600', 'Projects & departments': 'from-amber-400 to-orange-500', 'Papers & letters': 'from-violet-400 to-purple-600',
  'People': 'from-emerald-400 to-teal-600', 'Outreach': 'from-pink-400 to-rose-500', 'Finance': 'from-lime-500 to-green-600',
  'Election': 'from-orange-400 to-red-500', 'Assembly & party': 'from-indigo-400 to-indigo-600', 'Personal': 'from-rose-400 to-pink-600', 'Tools': 'from-fuchsia-500 to-purple-600',
};

/**
 * An "add new" action. `to` is the link under the office; `fresh` marks screens that only look at `?new=1` when they first open.
 * Who sees it: `res`, people who may write that record type; `act`, people who may do that action; neither, everyone.
 */
export type CreateAction = { id: string; to: string; label: L3; icon: Icon; res?: string; act?: ActionId; group: CreateGroup; tone: string; fresh?: boolean };
export type CreateGroup = 'people' | 'work' | 'papers';
export const CREATE_GROUPS: { id: CreateGroup; label: L3 }[] = [
  { id: 'people', label: T('People and complaints', 'लोक व तक्रारी', 'लोग व शिकायतें') },
  { id: 'work', label: T('Works and follow-up', 'कामे व पाठपुरावा', 'काम व फॉलो-अप') },
  { id: 'papers', label: T('Letters, papers and accounts', 'पत्रे, कागदपत्रे व हिशोब', 'पत्र, कागज़ात व हिसाब') },
];
export const CREATE: CreateAction[] = [
  { id: 'issue', to: 'issues?new=1', label: T('New issue', 'नवीन तक्रार', 'नई शिकायत'), icon: Flag, res: 'issues', group: 'people', tone: 'from-rose-400 to-red-500' },
  { id: 'darbar', to: 'darbar?new=1', label: T('Darbar visitor', 'दरबार अभ्यागत', 'दरबार आगंतुक'), icon: UsersRound, res: 'visitors', group: 'people', tone: 'from-sky-400 to-blue-600' },
  { id: 'citizen', to: 'citizens?new=1', label: T('Add citizen', 'नागरिक जोडा', 'नागरिक जोड़ें'), icon: Contact, res: 'citizens', group: 'people', tone: 'from-emerald-400 to-teal-600' },
  { id: 'karyakarta', to: 'karyakartas?new=1', label: T('Add karyakarta', 'कार्यकर्ता जोडा', 'कार्यकर्ता जोड़ें'), icon: UserPlus, res: 'karyakartas', group: 'people', tone: 'from-teal-400 to-cyan-600' },
  { id: 'task', to: 'tasks?new=1', label: T('Task / reminder', 'काम / स्मरण', 'कार्य / रिमाइंडर'), icon: ListChecks, res: 'tasks', group: 'work', tone: 'from-indigo-400 to-indigo-600' },
  { id: 'event', to: 'events?new=1', label: T('Event / meeting', 'कार्यक्रम / बैठक', 'कार्यक्रम / बैठक'), icon: CalendarDays, res: 'events', group: 'work', tone: 'from-cyan-400 to-sky-600', fresh: true },
  { id: 'project', to: 'projects?new=1', label: T('Project / work', 'प्रकल्प / काम', 'परियोजना / काम'), icon: HardHat, res: 'works', group: 'work', tone: 'from-amber-400 to-orange-500' },
  { id: 'rti', to: 'rti?new=1', label: T('RTI application', 'माहिती अधिकार अर्ज', 'RTI आवेदन'), icon: ScrollText, res: 'rti', group: 'work', tone: 'from-orange-400 to-amber-600' },
  { id: 'scheme', to: 'scheme-finder', label: T('Which scheme?', 'कोणत्या योजनेतून काम?', 'किस योजना से काम?'), icon: Lightbulb, group: 'work', tone: 'from-yellow-400 to-amber-500' },
  { id: 'letter', to: 'letters/new', label: T('Write a letter', 'पत्र लिहा', 'पत्र लिखें'), icon: Mail, res: 'letters', group: 'papers', tone: 'from-violet-400 to-purple-600' },
  { id: 'inward', to: 'documents?new=1', label: T('Inward / outward entry', 'आवक / जावक नोंद', 'आवक / जावक दर्ज करें'), icon: ArrowLeftRight, res: 'documents', group: 'papers', tone: 'from-purple-400 to-fuchsia-600' },
  { id: 'scan', to: 'scan', label: T('Scan a paper', 'कागद स्कॅन करा', 'कागज़ स्कैन करें'), icon: ScanLine, group: 'papers', tone: 'from-emerald-400 to-teal-600' },
  { id: 'cash', to: 'ledger?new=1', label: T('Cash book entry', 'रोख वही नोंद', 'कैश बुक एंट्री'), icon: IndianRupee, res: 'ledger', group: 'papers', tone: 'from-lime-500 to-green-600' },
];

/** One shortcut tile: a screen, an add action, or the assistant. Ids: `s:<screen>`, `c:<add action>`, `a:<assistant task>`. */
export type Shortcut = { id: string; kind: 'screen' | 'create' | 'ai'; to?: string; ai?: string; label: L3; icon: Icon; tone: string; fresh?: boolean; group: string };

/** May this person open this screen (`res`: read that record type; `act`: do that action; neither: everyone)? Levels and `hidden` aside. */
export const navAllowed = (i: Pick<NavItem, 'res' | 'act'>, who: Who) => (!i.res || mayRes(who, i.res, 'read')) && (!i.act || mayDo(who, i.act));
/** Is this screen offered to this person in an office of this level (menu, shortcuts, search)? */
export const navVisible = (i: NavItem, who: Who, level: string) => !i.hidden && navAllowed(i, who) && (!i.levels || i.levels.includes(level));
export const visibleNav = (who: Who, level: string) => NAV.map((g) => ({ group: g.group, items: g.items.filter((i) => navVisible(i, who, level)) })).filter((g) => g.items.length);
export const visibleCreate = (who: Who) => CREATE.filter((a) => (!a.res || mayRes(who, a.res, 'write')) && (!a.act || mayDo(who, a.act)));

/**
 * Screens that an add action already opens (Scan a paper, Which scheme?): shortcut lists show such a place once, as the
 * add action, and the screen's own id (from older pins and visit counts) counts for it.
 */
function sameAs(who: Who): Record<string, string> {
  const screens = new Set(NAV.flatMap((g) => g.items.map((i) => `s:${i.to}`)));
  return Object.fromEntries(visibleCreate(who).map((a) => [`s:${a.to}`, `c:${a.id}`]).filter(([sid]) => screens.has(sid)));
}

/** The name of a screen in three languages: the short one when there is one. */
export const navName = (i: NavItem, short = true): L3 => (short && i.short) || { en: i.label, mr: translate('mr', i.label), hi: translate('hi', i.label) };

/** Everything this person may put in their shortcuts. */
export function allShortcuts(who: Who, level: string): Shortcut[] {
  const name = (i: NavItem) => navName(i);
  const twin = sameAs(who);
  return [
    ...visibleCreate(who).map((a): Shortcut => ({ id: `c:${a.id}`, kind: 'create', to: a.to, label: a.label, icon: a.icon, tone: a.tone, fresh: a.fresh, group: 'Add new' })),
    { id: 'a:whatsapp', kind: 'ai', ai: 'whatsapp', label: T('WhatsApp message', 'WhatsApp संदेश', 'WhatsApp संदेश'), icon: MessageCircle, tone: 'from-green-400 to-emerald-600', group: 'Add new' },
    { id: 'a:ai', kind: 'ai', ai: '', label: T('Ask AI', 'AI ला विचारा', 'AI से पूछें'), icon: Sparkles, tone: 'from-fuchsia-500 via-pink-500 to-orange-400', group: 'Add new' },
    ...visibleNav(who, level).flatMap((g) => g.items.filter((i) => i.to !== '' && !twin[`s:${i.to}`]).map((i): Shortcut => ({ id: `s:${i.to}`, kind: 'screen', to: i.to, label: name(i), icon: i.icon, tone: GROUP_TONE[g.group] ?? GROUP_TONE.Tools, group: g.group }))),
  ];
}

// What a new person sees first, by role. Anything the role may not use is skipped and the common list fills the gap.
const DEFAULTS: Record<Role, string[]> = {
  leader: ['c:issue', 'c:darbar', 'c:letter', 's:pending', 's:projects', 's:events', 'a:whatsapp', 'a:ai'],
  pa: ['c:issue', 'c:darbar', 'c:letter', 'c:task', 's:documents', 's:pending', 'a:whatsapp', 'a:ai'],
  staff: ['c:issue', 'c:darbar', 'c:letter', 'c:inward', 'c:task', 's:citizens', 'a:whatsapp', 'a:ai'],
  associate: ['c:issue', 'c:darbar', 'c:task', 's:issues', 's:events', 's:citizens', 's:scheme-guide', 'a:ai'],
  accountant: ['c:cash', 's:ledger', 's:m/donations', 's:m/payroll', 's:funds', 's:documents', 'c:task', 'a:ai'],
};
const COMMON = ['c:issue', 'c:darbar', 'c:task', 's:issues', 's:tasks', 's:events', 's:citizens', 'a:ai'];
export const MAX_SHORTCUTS = 8;
/** An item is "used a lot" once it was used this many times; before that the defaults stay where they are. */
const USED_FROM = 3;

// ---------- What is remembered ----------
type OfficeUse = { pins?: string[]; n?: Record<string, number> };
type Store = Record<string, OfficeUse>;
const KEY = 'shortcuts';
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
function read(): Store {
  let v: unknown = null;
  try { v = getPref<unknown>(KEY, null); } catch { /* unreadable settings: start with the defaults */ }
  if (!isObj(v)) return {};
  const out: Store = {};
  for (const [office, raw] of Object.entries(v)) {
    if (!isObj(raw)) continue;
    const pins = Array.isArray(raw.pins) ? raw.pins.filter((x): x is string => typeof x === 'string').slice(0, MAX_SHORTCUTS) : undefined;
    const n: Record<string, number> = {};
    if (isObj(raw.n)) for (const [id, c] of Object.entries(raw.n)) if (typeof c === 'number' && c > 0 && id.length < 60) n[id] = Math.floor(c);
    out[office] = { ...(pins ? { pins } : {}), n };
  }
  return out;
}
/** Keep it small: the 40 most used items of an office, at most 6 offices, and old habits fade (counts are halved when one gets big). */
function tidy(s: Store): Store {
  const offices = Object.entries(s).map(([id, u]) => {
    let list = Object.entries(u.n ?? {}).sort((a, b) => b[1] - a[1]).slice(0, 40);
    if (list.length && list[0][1] > 400) list = list.map(([k, c]): [string, number] => [k, Math.floor(c / 2)]).filter(([, c]) => c > 0);
    return { id, pins: u.pins, n: Object.fromEntries(list), total: list.reduce((a, [, c]) => a + c, 0) + (u.pins?.length ? 1e6 : 0) };
  }).sort((a, b) => b.total - a.total).slice(0, 6);
  return Object.fromEntries(offices.map((o) => [o.id, { ...(o.pins ? { pins: o.pins } : {}), n: o.n }]));
}

// Uses are collected for a few seconds and then saved together, so moving around the app does not save on every tap.
let waiting: Record<string, Record<string, number>> = {};
let saveTimer = 0;
function saveWaiting() {
  window.clearTimeout(saveTimer);
  saveTimer = 0;
  if (!Object.keys(waiting).length) return;
  const s = read();
  for (const [office, add] of Object.entries(waiting)) {
    const u = (s[office] ??= {});
    const n = (u.n ??= {});
    for (const [id, c] of Object.entries(add)) n[id] = (n[id] ?? 0) + c;
  }
  waiting = {};
  try { setPref(KEY, tidy(s)); } catch { /* storage full or switched off: shortcuts fall back to the defaults */ }
}
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', saveWaiting);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveWaiting(); });
}
/** Remember that this person used a screen or an add action in this office. */
export function countUse(officeId: string, id: string) {
  const w = (waiting[officeId] ??= {});
  w[id] = (w[id] ?? 0) + 1;
  if (!saveTimer) saveTimer = window.setTimeout(saveWaiting, 4000);
}
/** The shortcut id of the screen at this address (the part after `/o/<office>/`), or null for the Dashboard and unknown places. */
export function screenIdOf(rest: string): string | null {
  const parts = rest.replace(/^\/+|\/+$/g, '').split('/');
  if (!parts[0]) return null;
  const to = parts[0] === 'm' && parts[1] ? `m/${parts[1]}` : parts[0];
  return NAV.some((g) => g.items.some((i) => i.to === to)) ? `s:${to}` : null;
}
/** The menu section of the screen at this address (the part after `/o/<office>/`), or null for places not in the menu. */
export function navGroupOf(rest: string): string | null {
  const id = rest.replace(/^\/+|\/+$/g, '') === '' ? 's:' : screenIdOf(rest);
  return (id && NAV.find((g) => g.items.some((i) => `s:${i.to}` === id))?.group) || null;
}
/**
 * Screens the menu shows to fewer roles than the server serves them to (worker: /pending answers every role with what
 * it may read; Messages reads citizens; the complaint link reads /info). They still open from a link or a typed address.
 */
const OPEN_BY_LINK = new Set(['pending', 'messages', 'citizen-link']);
/**
 * May this role open the screen at this address (the part after `/o/<office>/`)? It follows what the server lets the role
 * read, so a screen is never closed to someone who can use it. Places that are not in the menu are open to everyone.
 * The office level only trims the menu (a level-based screen still opens by link, the server does not check levels).
 */
export function canOpen(rest: string, who: Who, _level?: string) {
  const id = screenIdOf(rest.split('?')[0]);
  const item = id ? NAV.flatMap((g) => g.items).find((i) => `s:${i.to}` === id) : null;
  return !item || OPEN_BY_LINK.has(item.to) || navAllowed(item, who);
}
function readUse(officeId: string): { pins: string[] | null; n: Record<string, number> } {
  const u = read()[officeId] ?? {};
  const n = { ...(u.n ?? {}) };
  for (const [id, c] of Object.entries(waiting[officeId] ?? {})) n[id] = (n[id] ?? 0) + c;
  return { pins: u.pins ?? null, n };
}
const PINS_EVENT = 'neta:shortcuts';
/** Save the person's own list (in their order), or null to go back to "most used". */
export function savePins(officeId: string, pins: string[] | null) {
  saveWaiting();
  const s = read();
  const u = (s[officeId] ??= {});
  if (pins) u.pins = [...new Set(pins)].slice(0, MAX_SHORTCUTS); else delete u.pins;
  try { setPref(KEY, tidy(s)); } catch { /* storage full or switched off: the list stays as it was */ }
  window.dispatchEvent(new Event(PINS_EVENT));
}

/** Pinned first (in the person's order), then the most used, then the defaults for the person's role. */
export function pickShortcuts(all: Shortcut[], who: Who, use: { pins: string[] | null; n: Record<string, number> }, max = MAX_SHORTCUTS): Shortcut[] {
  const byId = new Map(all.map((s) => [s.id, s]));
  const defaults = [...(DEFAULTS[who.role] ?? []), ...COMMON];
  // A screen that is the same place as an add action counts as that add action.
  const twin = sameAs(who);
  const n: Record<string, number> = {};
  for (const [id, c] of Object.entries(use.n)) n[twin[id] ?? id] = (n[twin[id] ?? id] ?? 0) + c;
  use = { pins: use.pins ? [...new Set(use.pins.map((id) => twin[id] ?? id))] : null, n };
  const used = Object.entries(use.n).filter(([id, c]) => c >= USED_FROM && byId.has(id)).sort((a, b) => b[1] - a[1] || defaults.indexOf(a[0]) - defaults.indexOf(b[0])).map(([id]) => id);
  const out: Shortcut[] = [];
  for (const id of [...(use.pins ?? []), ...used, ...defaults]) {
    const s = byId.get(id);
    if (s && !out.includes(s)) out.push(s);
    if (out.length >= max) break;
  }
  return out;
}

/**
 * The person's shortcuts for this office. The list is worked out when the screen opens and stays put while it is open
 * (tiles must not jump under a finger); it changes at once only when the person edits their pins.
 */
export function useShortcuts(officeId: string, who: Who, level: string) {
  const all = useMemo(() => allShortcuts(who, level), [who, level]);
  const [version, setVersion] = useState(0);
  const use = useMemo(() => readUse(officeId), [officeId, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const pinsNow = useRef('');
  useEffect(() => { pinsNow.current = JSON.stringify(use.pins); }, [use]);
  useEffect(() => {
    const again = () => setVersion((v) => v + 1);
    // Pins can also arrive from the person's other phone; counts alone do not move anything on an open screen.
    const prefs = () => { if (JSON.stringify(readUse(officeId).pins) !== pinsNow.current) again(); };
    window.addEventListener('neta:prefs', prefs);
    window.addEventListener(PINS_EVENT, again);
    return () => { window.removeEventListener('neta:prefs', prefs); window.removeEventListener(PINS_EVENT, again); };
  }, [officeId]);
  const items = useMemo(() => pickShortcuts(all, who, use), [all, who, use]);
  const pinned = !!use.pins;
  const setPins = useCallback((pins: string[] | null) => savePins(officeId, pins), [officeId]);
  return { items, all, pinned, setPins };
}

// ---------- Opening things ----------
/** Layout listens for this to open the sheet; any screen may call it. */
const OPEN_EVENT = 'neta:create';
export function openCreateSheet() { window.dispatchEvent(new Event(OPEN_EVENT)); }
export function onOpenCreateSheet(fn: () => void) {
  window.addEventListener(OPEN_EVENT, fn);
  return () => window.removeEventListener(OPEN_EVENT, fn);
}
/** Layout listens for this to load the open screen again (for screens that look at `?new=1` only when they first open). */
export const FRESH_EVENT = 'neta:fresh-page';

export type Runnable = Pick<Shortcut, 'id' | 'kind' | 'to' | 'ai' | 'fresh'>;
/** Open a shortcut or an add action, and remember that it was used. */
export function useRunShortcut() {
  const { base, office } = useOffice();
  const nav = useNavigate();
  const loc = useLocation();
  return useCallback((s: Runnable, opts: { replace?: boolean } = {}) => {
    countUse(office.id, s.id);
    if (s.kind === 'ai') { openAssistant(s.ai || undefined); return; }
    const target = `${base}/${s.to ?? ''}`;
    const here = loc.pathname.replace(/\/+$/, '') === target.split('?')[0].replace(/\/+$/, '');
    nav(target, { replace: opts.replace });
    if (s.fresh && here) window.dispatchEvent(new Event(FRESH_EVENT));
  }, [base, office.id, nav, loc.pathname]);
}
