// The ready library the pages read from: what ships with the app, plus anything the platform admin added or corrected since.
// (Owned by the library feature. An admin entry with the same id replaces the shipped one; a switched-off entry hides it.)
// The shipped lists show at once. The admin's entries are fetched once per visit in the background and kept on this
// phone (localStorage), so the library also works without network.
import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { api } from './api';
import { FUND_SCHEMES } from '../../shared/library/fundSchemes';
import { LIB_GRS } from '../../shared/library/grs';
import { RIGHTS } from '../../shared/library/rights';
import { SCHEMES, type Scheme } from '../../shared/library/citizenSchemes';
import { T, type FundScheme, type GrTopic, type L3, type Lang, type LibGr, type RightsDoc } from '../../shared/library/types';
import { checkLibEntry } from '../../shared/libraryCheck';

export type Library = { funds: FundScheme[]; grs: LibGr[]; schemes: Scheme[]; rights: RightsDoc[]; loading: boolean };

/** One row of library_items as GET /library gives it. */
export type LibRow = { id: string; kind: string; data: unknown; active: number; updated_at?: string | null };

const KEY = 'neta:library';
const read = (): LibRow[] | null => {
  try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return Array.isArray(v) ? (v as LibRow[]) : null; } catch { return null; }
};
// What the screens see: the admin's rows (or null when none were ever fetched) and whether the first fetch has finished.
let state: { rows: LibRow[] | null; settled: boolean } = { rows: read(), settled: false };
let asked: Promise<void> | null = null;
let busy = false;
let fetchedAt = 0;
let seq = 0;
/** A phone that stays open asks again after this long, so the admin's changes also reach an app that is never closed. */
const STALE = 10 * 60e3;
const subs = new Set<() => void>();
const publish = (s: typeof state) => { state = s; subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

/** Fetches the admin's entries when a library screen opens (at most every few minutes; `force` after the admin changed something). */
export function refreshLibrary(force = false): Promise<void> {
  if (asked && !force && (busy || Date.now() - fetchedAt < STALE)) return asked;
  const n = ++seq;
  busy = true;
  asked = api.get<{ items: LibRow[] }>('/library').then((r) => {
    if (n !== seq) return;
    busy = false;
    fetchedAt = Date.now();
    const rows = Array.isArray(r?.items) ? r.items : [];
    // The copy on this phone is replaced as a whole: what the admin removed or corrected is gone from it too.
    try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch { /* phone storage full: the copy in memory still works */ }
    publish({ rows, settled: true });
  }, () => {
    if (n !== seq) return;
    // No network or not signed in: keep what this phone has, and try again on the next visit to a library screen.
    busy = false;
    asked = null;
    publish({ ...state, settled: true });
  });
  return asked;
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Long dashes are never shown: " – " becomes " - ". Returns the same object when there is none, so most entries are not copied. */
export function noLongDash<V>(v: V): V {
  if (typeof v === 'string') return (/[\u2013\u2014]/.test(v) ? v.replace(/ ?[\u2013\u2014] ?/g, (m) => (m.length > 1 ? ' - ' : '-')) : v) as V;
  if (Array.isArray(v)) {
    const out = v.map(noLongDash);
    return (out.some((x, i) => x !== v[i]) ? out : v) as V;
  }
  if (isObj(v)) {
    let changed = false;
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) { out[k] = noLongDash(x); if (out[k] !== x) changed = true; }
    return (changed ? out : v) as V;
  }
  return v;
}

/** The shipped lists, without long dashes (some shipped names have them until the data is rewritten). */
const SHIPPED = {
  fund: noLongDash(FUND_SCHEMES), gr: noLongDash(LIB_GRS), scheme: noLongDash(SCHEMES), rights: noLongDash(RIGHTS),
};

/**
 * The shipped list with the admin's entries of one kind merged in. An admin entry is used only when it passes the same
 * rules the server checks before saving (shared/libraryCheck.ts): a row that is broken in any way (an older version,
 * a hand edit, a rule changed since) is left out and the shipped entry stays, so it can never break a screen.
 */
export function mergeKind<T extends { id: string }>(shipped: T[], kind: string, extra: LibRow[] | null): T[] {
  if (!extra?.length) return shipped;
  const byId = new Map<string, T>(shipped.map((x) => [x.id, x]));
  for (const r of extra) {
    if (!r || r.kind !== kind) continue;
    const d = isObj(r.data) ? r.data : null;
    const id = String((typeof d?.id === 'string' && d.id) || String(r.id ?? '').split(':').slice(1).join(':') || '');
    if (!id) continue;
    if (!Number(r.active)) { byId.delete(id); continue; }
    try {
      if (d && d.id === id && checkLibEntry(kind, d).length === 0) byId.set(id, noLongDash(d) as unknown as T);
    } catch { /* left out */ }
  }
  return [...byId.values()];
}

type Lists = Omit<Library, 'loading'>;
const merged = new WeakMap<LibRow[], Lists>();
/** The merged lists, made once per answer from the server, so every screen shares the same lists. */
function lists(rows: LibRow[] | null): Lists {
  if (!rows) return { funds: SHIPPED.fund, grs: SHIPPED.gr, schemes: SHIPPED.scheme, rights: SHIPPED.rights };
  let m = merged.get(rows);
  if (!m) {
    m = { funds: mergeKind(SHIPPED.fund, 'fund', rows), grs: mergeKind(SHIPPED.gr, 'gr', rows), schemes: mergeKind(SHIPPED.scheme, 'scheme', rows), rights: mergeKind(SHIPPED.rights, 'rights', rows) };
    merged.set(rows, m);
  }
  return m;
}

export function useLibrary(): Library {
  const { rows, settled } = useSyncExternalStore(subscribe, () => state);
  useEffect(() => {
    refreshLibrary();
    // Back to the app after a while (a phone keeps it open for days): ask again when the copy is old.
    const back = () => { if (document.visibilityState === 'visible') refreshLibrary(); };
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, []);
  return useMemo(() => ({ ...lists(Array.isArray(rows) ? rows : null), loading: !rows && !settled }), [rows, settled]);
}

// ---------------------------------------------------------------------------------------------------------------------
// Searching the library: the same spelling in many forms (Marathi, Hindi, English, and Marathi typed in English letters).
// ---------------------------------------------------------------------------------------------------------------------

/** One spelling for the ways the same word is typed: long / short i and u, nukta, chandrabindu, ee / i, w / v, doubled letters. */
export function searchKey(raw: string): string {
  let s = String(raw ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  s = s.replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g, '').replace(/\u093c/g, '').normalize('NFC');
  s = s.replace(/[\u0966-\u096f]/g, (d) => String(d.charCodeAt(0) - 0x966));
  s = s.replace(/\u0901/g, '\u0902').replace(/\u0972|\u090d/g, '\u090f').replace(/\u0945/g, '\u0947').replace(/\u0949/g, '\u094b');
  s = s.replace(/\u0940/g, '\u093f').replace(/\u0942/g, '\u0941').replace(/\u0908/g, '\u0907').replace(/\u090a/g, '\u0909').replace(/\u0937/g, '\u0936').replace(/\u0931/g, '\u0930').replace(/\u0933/g, '\u0932');
  s = s.replace(/w/g, 'v').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/z/g, 'j');
  s = s.replace(/([a-z])\1+/g, '$1');
  s = s.replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ');
  return s.trim();
}

/** Every word of the query is somewhere in the text (both already passed through searchKey). */
export function hasAll(hay: string, q: string): boolean {
  if (!q) return true;
  return q.split(' ').every((w) => hay.includes(w));
}

// ---------------------------------------------------------------------------------------------------------------------
// Names shown for the GR library's codes
// ---------------------------------------------------------------------------------------------------------------------

export const GR_TOPIC_NAMES: Record<GrTopic, L3> = {
  mla_mp_funds: T('MLA and MP funds', 'आमदार व खासदार निधी', 'विधायक व सांसद निधि'),
  district_plan: T('District plan (DPDC)', 'जिल्हा वार्षिक योजना (DPDC)', 'जिला योजना (DPDC)'),
  rural_development: T('Rural development', 'ग्रामविकास', 'ग्रामीण विकास'),
  urban_development: T('Urban development', 'नगरविकास', 'नगर विकास'),
  social_justice: T('Social justice', 'सामाजिक न्याय', 'सामाजिक न्याय'),
  tribal: T('Tribal development', 'आदिवासी विकास', 'आदिवासी विकास'),
  minority_obc: T('Minorities and OBC', 'अल्पसंख्याक व इतर मागास वर्ग', 'अल्पसंख्यक व अन्य पिछड़ा वर्ग'),
  roads_works: T('Roads and public works', 'रस्ते व बांधकाम', 'सड़क व निर्माण कार्य'),
  water: T('Water supply', 'पाणीपुरवठा', 'जल आपूर्ति'),
  agriculture: T('Farming', 'शेती', 'खेती'),
  women_child: T('Women and children', 'महिला व बालविकास', 'महिला व बाल विकास'),
  health: T('Health', 'आरोग्य', 'स्वास्थ्य'),
  education: T('Education', 'शिक्षण', 'शिक्षा'),
  housing: T('Housing', 'घरकुल', 'आवास'),
  pension_support: T('Pensions and support', 'निवृत्तिवेतन व अर्थसहाय्य', 'पेंशन व सहायता'),
  protocol_legislators: T('Protocol for representatives', 'लोकप्रतिनिधींचा राजशिष्टाचार', 'जनप्रतिनिधियों का प्रोटोकॉल'),
  office_procedure: T('Office procedure', 'कार्यालयीन कार्यपद्धती', 'कार्यालय की कार्यप्रणाली'),
  revenue_certificates: T('Revenue and certificates', 'महसूल व दाखले', 'राजस्व व प्रमाणपत्र'),
  employment: T('Employment', 'रोजगार', 'रोज़गार'),
  other: T('Other', 'इतर', 'अन्य'),
};

/** Kinds of government papers, for the office's own GRs and the ready library. */
export const GR_TYPE_NAMES: Record<string, L3> = {
  gr: T('Government resolution (GR)', 'शासन निर्णय (GR)', 'शासन निर्णय (GR)'),
  circular: T('Circular', 'परिपत्रक', 'परिपत्र'),
  notification: T('Notification', 'अधिसूचना', 'अधिसूचना'),
  order: T('Government / sanction order', 'शासन / मंजुरी आदेश', 'शासन / मंज़ूरी आदेश'),
  act_rule: T('Act or rules', 'कायदा किंवा नियम', 'अधिनियम या नियम'),
  scheme_guideline: T('Scheme guidelines', 'योजनेच्या मार्गदर्शक सूचना', 'योजना के दिशानिर्देश'),
  court_order: T('Court order', 'न्यायालयाचा आदेश', 'अदालत का आदेश'),
  other: T('Other', 'इतर', 'अन्य'),
};

/** Topic name, also for a topic added later that this version does not know yet. */
export const topicName = (k: string, L: Lang) => GR_TOPIC_NAMES[k as GrTopic]?.[L] ?? k.replace(/_/g, ' ');
