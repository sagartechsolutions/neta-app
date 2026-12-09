// Places of a post's area (Round 5, positions part): loading them from the office (worker/areas.ts), adding up their
// public figures, reading a pasted list, and the ready list of Maharashtra places (public/geo/mh, shared/geoTypes.ts).
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './api';
import { T, type L3, type Lang } from '../../shared/library/types';
import type { GeoArea, GeoFigKey, GeoIndex, GeoKind, GeoPlacesFile } from '../../shared/geoTypes';
import { ROOT_CODE, type PlaceFigures, type PlaceKind, type PlaceRow, type RootFigure } from '../../shared/positions';

export type Place = {
  id: string; code: string; parent: string | null; kind: PlaceKind; name: string; name_en: string | null;
  figures: PlaceFigures | RootFigure[] | null; fig_year: string | null; fig_source: string | null; part: number; sort: number;
};
/** Places of one taluka (or segment), or the places that sit directly in the area (head null). */
export type PlaceGroup = { head: Place | null; segment: Place | null; items: Place[] };
export type Totals = {
  /** Census counts added up (rates are worked out from them). */
  figures: PlaceFigures;
  /** Whole talukas and single villages / towns the sum was made from. */
  fromTalukas: number; fromPlaces: number;
  counts: { talukas: number; villages: number; towns: number; wards: number; localities: number };
  year: string | null; source: string | null;
};

const COUNT_KEYS: GeoFigKey[] = ['population', 'households', 'male', 'female', 'age_0_6', 'sc', 'st', 'literates'];
const LEAF = new Set<PlaceKind>(['village', 'town', 'ward', 'locality']);
const figs = (p: Place): PlaceFigures | null => (p.figures && !Array.isArray(p.figures) ? p.figures : null);

/**
 * Adds up the area's Census figures: a whole taluka counts with its own figures; villages and towns count one by one
 * when their taluka is only partly in the area (or typed, or not in a taluka at all). Nothing is counted twice.
 */
export function areaTotals(places: Place[]): Totals {
  const byCode = new Map(places.map((p) => [p.code, p]));
  const whole = new Set(places.filter((p) => p.kind === 'taluka' && !p.part && figs(p)?.population).map((p) => p.code));
  const sum: PlaceFigures = {};
  const add = (f: PlaceFigures) => { for (const k of COUNT_KEYS) if (typeof f[k] === 'number') sum[k] = (sum[k] ?? 0) + f[k]!; };
  let fromTalukas = 0, fromPlaces = 0;
  let year: string | null = null, source: string | null = null;
  const note = (p: Place) => { year ??= p.fig_year; source ??= p.fig_source; };
  for (const code of whole) { const t = byCode.get(code)!; add(figs(t)!); fromTalukas++; note(t); }
  const counts = { talukas: 0, villages: 0, towns: 0, wards: 0, localities: 0 };
  for (const p of places) {
    if (p.kind === 'taluka') counts.talukas++;
    else if (p.kind === 'village') counts.villages++;
    else if (p.kind === 'town') counts.towns++;
    else if (p.kind === 'ward') counts.wards++;
    else if (p.kind === 'locality') counts.localities++;
    if (!LEAF.has(p.kind) || (p.parent && whole.has(p.parent))) continue;
    const f = figs(p);
    if (f?.population) { add(f); fromPlaces++; note(p); }
  }
  return { figures: sum, fromTalukas, fromPlaces, counts, year, source };
}

/** Rates worked out from counts: literacy (literates of people aged 7 and above) and women per 1000 men. */
export function rates(f: PlaceFigures): { literacy_rate?: number; sex_ratio?: number } {
  const out: { literacy_rate?: number; sex_ratio?: number } = {};
  if (f.literates && f.population && f.population > (f.age_0_6 ?? 0)) out.literacy_rate = Math.round((f.literates / (f.population - (f.age_0_6 ?? 0))) * 10000) / 100;
  if (f.male && f.female) out.sex_ratio = Math.round((f.female * 1000) / f.male);
  return out;
}

const NONE: Place[] = [];
/** The places of one post, grouped by taluka, with the area's own row and the added-up figures. */
export function useAreaPlaces(base: string, postId: string | null) {
  const [n, setN] = useState(0);
  const reload = useCallback(() => setN((x) => x + 1), []);
  // What was read, and for which office and post (a reload keeps showing the list until the new one comes).
  const [got, setGot] = useState<{ of: string; places: Place[]; error: unknown } | null>(null);
  const of = `${base}|${postId}`;
  useEffect(() => {
    if (!postId) return;
    let live = true;
    api.get<{ places: Place[] }>(`${base}/areas?post=${encodeURIComponent(postId)}`)
      .then((r) => { if (live) setGot({ of, places: r.places, error: null }); })
      .catch((e) => { if (live) setGot((g) => ({ of, places: g?.of === of ? g.places : [], error: e })); });
    return () => { live = false; };
  }, [base, postId, of, n]);
  const places = !postId ? NONE : got?.of === of ? got.places : null;
  const error = got?.of === of ? got.error : null;
  const derived = useMemo(() => {
    const list = places ?? [];
    const root = list.find((p) => p.code === ROOT_CODE) ?? null;
    const byCode = new Map(list.map((p) => [p.code, p]));
    const heads = list.filter((p) => p.kind === 'taluka' || p.kind === 'segment');
    const groups = new Map<string, PlaceGroup>();
    for (const h of heads) if (h.kind === 'taluka') groups.set(h.code, { head: h, segment: h.parent ? (byCode.get(h.parent)?.kind === 'segment' ? byCode.get(h.parent)! : null) : null, items: [] });
    const loose: PlaceGroup = { head: null, segment: null, items: [] };
    for (const p of list) {
      if (!LEAF.has(p.kind)) continue;
      const g = p.parent ? groups.get(p.parent) : undefined;
      (g ?? loose).items.push(p);
    }
    const all = [...groups.values()];
    if (loose.items.length) all.push(loose);
    return { root, groups: all, totals: areaTotals(list) };
  }, [places]);
  return { places, loading: places === null, error, reload, ...derived };
}

// ---------- A pasted list ----------
const DEV_DIGITS = '०१२३४५६७८९';
/** Devanagari digits written as 0 to 9. */
export const latinDigits = (s: string) => s.replace(/[०-९]/g, (d) => String(DEV_DIGITS.indexOf(d)));
/** A typed figure as a number ("1,23,456", "७२.५"); NaN when it is not a number of 0 or more. */
export const figureNum = (s: string) => { const t = latinDigits(s).replace(/[,\s]/g, ''); return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN; };

/**
 * Reads a pasted list: one place per line, the population may follow after a comma, a tab or a dash ("न्हावरे, ९८७६").
 * Numbering and bullets at the start are dropped; Devanagari digits are read; repeated names are kept once. At most 2000.
 */
export function parsePasted(text: string): { name: string; population?: number }[] {
  const out: { name: string; population?: number }[] = [];
  const seen = new Set<string>();
  for (const raw of text.split(/\r?\n/)) {
    let line = latinDigits(raw).replace(/^\s*(?:[-*•·]|\(?\d{1,4}[.)]|\d{1,4}\s*[-:])\s*/, '').trim();
    if (!line) continue;
    let population: number | undefined;
    const m = line.match(/^(.*?)[,\t;:|]\s*([\d,\s]+)\s*$/) ?? line.match(/^(.*?)\s+-\s+([\d,\s]+)\s*$/);
    if (m && /\d/.test(m[2])) {
      const n = Number(m[2].replace(/[,\s]/g, ''));
      if (Number.isFinite(n) && n >= 0 && n <= 1e8) { population = n; line = m[1].trim(); }
    }
    line = line.replace(/[,;:|]+$/, '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (!line || /^\d+$/.test(line)) continue;
    const key = line.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(population !== undefined ? { name: line, population } : { name: line });
    if (out.length >= 2000) break;
  }
  return out;
}

// ---------- The ready list of places (public/geo/mh) ----------
let indexLoad: Promise<GeoIndex | null> | null = null;
/** Fetches a ready-list file; null on any failure (no network, missing file, or the site's page instead of the file). */
export async function loadGeoFile<T = GeoPlacesFile>(path: string): Promise<T | null> {
  try {
    const r = await fetch(`/geo/mh/${path}`);
    if (!r.ok || (r.headers.get('content-type') || '').includes('text/html')) return null;
    const j: unknown = await r.json();
    return j && typeof j === 'object' && (j as { v?: number }).v === 1 ? (j as T) : null;
  } catch { return null; }
}
/** The ready list of districts, talukas and constituencies (fetched once), or null when it cannot be had. */
export function loadGeoIndex(): Promise<GeoIndex | null> {
  indexLoad ??= loadGeoFile<GeoIndex>('index.json').then((x) => { if (!x || !Array.isArray(x.areas)) { indexLoad = null; return null; } return x; });
  return indexLoad;
}

/** A ready-list name in a language (Hindi uses Marathi when it has none). */
export const geoName = (n: { en: string; mr?: string; hi?: string }, L: Lang) => (L === 'en' ? n.en : L === 'hi' ? n.hi || n.mr || n.en : n.mr || n.en);

// ---------- Searching the ready list (the area picker and the area page) ----------
const GW = {
  district: T('district', 'जिल्हा', 'जिला'),
  taluka: T('taluka', 'तालुका', 'तहसील'),
  lokSabha: T('Lok Sabha', 'लोकसभा', 'लोकसभा'),
};

/** How a ready-list row reads in the picker: "198 शिरूर (पुणे जिल्हा)". */
export function geoLabel(a: GeoArea, byId: Map<string, GeoArea>, L: Lang): string {
  const dist = typeof a.d === 'string' ? byId.get(a.d) : undefined;
  const dn = dist ? `${geoName(dist.n, L)} ${GW.district[L]}` : '';
  if (a.k === 'ac') return `${a.no} ${geoName(a.n, L)}${dn ? ` (${dn})` : ''}`;
  if (a.k === 'pc') return `${a.no} ${geoName(a.n, L)} (${GW.lokSabha[L]})`;
  if (a.k === 'district') return `${geoName(a.n, L)} ${GW.district[L]}`;
  if (a.k === 'taluka') return `${geoName(a.n, L)} ${GW.taluka[L]}${dist ? ` (${geoName(dist.n, L)})` : ''}`;
  return geoName(a.n, L);
}

const normGeo = (s: string) => s.toLowerCase().normalize('NFC').replace(/[\s.()-]+/g, '');

/** Ready-list rows of these kinds that match what was typed (name in any language, other names, or number). */
export function searchGeo(index: GeoIndex, kinds: GeoKind[], q: string, max = 8): GeoArea[] {
  const s = normGeo(q);
  if (!s) return [];
  const hits: [number, GeoArea][] = [];
  for (const a of index.areas) {
    if (!kinds.includes(a.k)) continue;
    const names = [a.n.en, a.n.mr, a.n.hi ?? '', ...(a.alt ?? [])].map(normGeo);
    let score = -1;
    if (a.no !== undefined && String(a.no) === s) score = 0;
    else if (names.some((n) => n === s)) score = 1;
    else if (names.some((n) => n.startsWith(s))) score = 2;
    else if (s.length >= 2 && names.some((n) => n.includes(s))) score = 3;
    if (score >= 0) hits.push([score, a]);
  }
  return hits.sort((x, y) => x[0] - y[0] || (x[1].no ?? 0) - (y[1].no ?? 0)).slice(0, max).map((h) => h[1]);
}

export type GeoPlan = { rows: PlaceRow[]; partTalukas: GeoArea[]; wholeTalukas: GeoArea[] };
/**
 * The places to add for a constituency or district from the ready list: the area itself, its talukas (MP: its assembly
 * segments with their talukas), and every village and town of the talukas that are wholly inside it. Talukas only partly
 * inside are added without villages: the office ticks its villages from that taluka's list.
 */
export async function planFromGeo(index: GeoIndex, areaId: string, L: Lang): Promise<GeoPlan | null> {
  const area = index.areas.find((a) => a.id === areaId);
  if (!area) return null;
  const byId = new Map(index.areas.map((a) => [a.id, a]));
  const fy = (a: GeoArea) => ({ fig_year: a.fy ?? '2011', fig_source: a.fs ?? 'census2011' });
  const rows: PlaceRow[] = [{ code: ROOT_CODE, kind: 'area', name: geoName(area.n, L), name_en: area.n.en }];
  const whole: GeoArea[] = [], part: GeoArea[] = [];
  const talukaRow = (t: GeoArea, code: string, parent: string, isPart: boolean): PlaceRow =>
    ({ code, parent, kind: 'taluka', name: geoName(t.n, L), name_en: t.n.en, figures: isPart ? null : t.f ?? null, ...fy(t), part: isPart });
  if (area.k === 'ac') {
    for (const tp of area.t ?? []) {
      const t = byId.get(tp.id);
      if (!t) continue;
      rows.push(talukaRow(t, t.id, ROOT_CODE, !!tp.part));
      (tp.part ? part : whole).push(t);
    }
  } else if (area.k === 'pc') {
    const acs = index.areas.filter((a) => a.k === 'ac' && a.pc === area.id).sort((a, b) => (a.no ?? 0) - (b.no ?? 0));
    const seen = new Map<string, number>();
    for (const ac of acs) for (const tp of ac.t ?? []) seen.set(tp.id, (seen.get(tp.id) ?? 0) + 1);
    for (const ac of acs) {
      rows.push({ code: ac.id, parent: ROOT_CODE, kind: 'segment', name: `${ac.no} ${geoName(ac.n, L)}`, name_en: `${ac.no} ${ac.n.en}` });
      for (const tp of ac.t ?? []) {
        const t = byId.get(tp.id);
        if (!t) continue;
        const shared = (seen.get(tp.id) ?? 0) > 1;
        rows.push(talukaRow(t, shared ? `${t.id}@${ac.no}` : t.id, ac.id, !!tp.part || shared));
        if (!tp.part && !shared) whole.push(t); else part.push(t);
      }
    }
  } else if (area.k === 'district') {
    for (const t of index.areas.filter((a) => a.k === 'taluka' && a.d === area.id)) { rows.push(talukaRow(t, t.id, ROOT_CODE, true)); part.push(t); }
    return { rows, partTalukas: part, wholeTalukas: whole };
  } else return null;
  // Villages and towns of the whole talukas.
  const files = await Promise.all(whole.map((t) => (t.file ? loadGeoFile(t.file) : Promise.resolve(null))));
  files.forEach((f, i) => {
    if (!f) return;
    for (const v of f.places) rows.push({ code: v.c, parent: whole[i].id, kind: v.k, name: v.n.mr || v.n.en, name_en: v.n.en, figures: v.f ?? null, fig_year: f.fy, fig_source: f.fs });
  });
  return { rows, partTalukas: part, wholeTalukas: whole };
}

/**
 * Adds a constituency's places and figures from the ready list to a post (onboarding, a new post). Returns the plan
 * (null when the ready list cannot be had); the area page offers the same again later if this fails.
 */
export async function addReadyPlaces(base: string, postId: string, areaCode: string, L: Lang, replace = false): Promise<GeoPlan | null> {
  const index = await loadGeoIndex();
  const plan = index && await planFromGeo(index, areaCode, L);
  if (!plan) return null;
  await sendPlaces(base, postId, plan.rows, replace);
  return plan;
}

/** Sends places in parts of at most 3000 (the server's limit for one call); `replace` only with the first part. */
export async function sendPlaces(base: string, post: string, rows: PlaceRow[], replace = false) {
  let added = 0, skipped = 0;
  for (let i = 0; i < rows.length || (i === 0 && replace); i += 3000) {
    const r = await api.post<{ added: number; skipped: number }>(`${base}/areas/bulk`, { post, rows: rows.slice(i, i + 3000), replace: replace && i === 0 });
    added += r.added; skipped += r.skipped;
    if (!rows.length) break;
  }
  return { added, skipped };
}

// ---------- Words ----------
export const FIG_W: Record<GeoFigKey | 'electors' | 'villages' | 'towns', L3> = {
  population: T('Population', 'लोकसंख्या', 'जनसंख्या'),
  households: T('Households', 'कुटुंबे', 'परिवार'),
  male: T('Men', 'पुरुष', 'पुरुष'),
  female: T('Women', 'स्त्रिया', 'महिलाएँ'),
  age_0_6: T('Children up to 6 years', '6 वर्षांपर्यंतची मुले', '6 वर्ष तक के बच्चे'),
  sc: T('Scheduled Castes (SC)', 'अनुसूचित जाती', 'अनुसूचित जाति'),
  st: T('Scheduled Tribes (ST)', 'अनुसूचित जमाती', 'अनुसूचित जनजाति'),
  literates: T('People who can read and write', 'साक्षर लोक', 'साक्षर लोग'),
  literacy_rate: T('Literacy rate', 'साक्षरता', 'साक्षरता'),
  sex_ratio: T('Women per 1000 men', 'दर हजार पुरुषांमागे स्त्रिया', 'प्रति हज़ार पुरुषों पर महिलाएँ'),
  electors: T('Total voters (number only)', 'एकूण मतदार (फक्त संख्या)', 'कुल मतदाता (केवल संख्या)'),
  villages: T('Villages', 'गावे', 'गाँव'),
  towns: T('Towns', 'शहरे', 'शहर'),
};
export const SOURCE_W: Record<string, L3> = {
  census2011: T('Census of India 2011', 'भारताची जनगणना 2011', 'भारत की जनगणना 2011'),
  eci: T('Election Commission', 'निवडणूक आयोग', 'चुनाव आयोग'),
  office: T("Office's own count", 'कार्यालयाची स्वतःची मोजणी', 'कार्यालय की अपनी गिनती'),
};
export const KIND_W: Record<PlaceKind, L3> = {
  area: T('Area', 'क्षेत्र', 'क्षेत्र'),
  segment: T('Assembly segment', 'विधानसभा क्षेत्र', 'विधानसभा क्षेत्र'),
  taluka: T('Taluka', 'तालुका', 'तहसील'),
  village: T('Village', 'गाव', 'गाँव'),
  town: T('Town', 'शहर', 'शहर'),
  ward: T('Ward', 'प्रभाग', 'वार्ड'),
  locality: T('Locality', 'भाग / वस्ती', 'मोहल्ला / बस्ती'),
};
/** Indian grouping, 3,12,345. */
export const num = (n: number | null | undefined) => (typeof n === 'number' && Number.isFinite(n) ? n.toLocaleString('en-IN') : '');
/** A place's name in the screen's language (English screens use the English name when there is one). */
export const placeName = (p: Pick<Place, 'name' | 'name_en'>, L: Lang) => (L === 'en' && p.name_en ? p.name_en : p.name);

/** A ready-list row a saved place comes from, and what stands before its name ("76 " on an assembly segment). */
type ReadyRow = { n: { en: string; mr?: string; hi?: string }; alt?: string[]; pre: string };

/**
 * The name to show for each saved place. A place keeps the name it was saved with (the language of whoever added it,
 * from the ready list of that day), so places saved before the Marathi names, or by someone working in English, would
 * read in English among Marathi ones. On Marathi and Hindi screens a ready-list place that the office did not rename (its
 * name is its English name or one of the ready list's names) shows the ready list's name, looked up by its code: the
 * area, talukas and segments in the index, villages and towns in their taluka's file. English screens show the English
 * name as before; a renamed or typed place, or one whose file cannot be read (no network), shows the name it was saved with.
 */
export function useShownNames(places: Place[] | null, index: GeoIndex | null, areaCode: string | null | undefined, L: Lang): (p: Place) => string {
  const byId = useMemo(() => new Map((index?.areas ?? []).map((a) => [a.id, a])), [index]);
  // The taluka files of the saved villages and towns (read only for Marathi and Hindi screens).
  const paths = useMemo(() => {
    if (L === 'en' || !places) return '';
    const s = new Set<string>();
    for (const p of places) if (p.code.startsWith('C11-') && p.parent) { const f = byId.get(p.parent.split('@')[0])?.file; if (f) s.add(f); }
    return [...s].sort().join('|');
  }, [places, byId, L]);
  const [files, setFiles] = useState<{ paths: string; list: (GeoPlacesFile | null)[] }>({ paths: '', list: [] });
  useEffect(() => {
    if (!paths) return;
    let live = true;
    Promise.all(paths.split('|').map((x) => loadGeoFile(x))).then((list) => { if (live) setFiles({ paths, list }); });
    return () => { live = false; };
  }, [paths]);
  return useMemo(() => {
    if (L === 'en') return (p: Place) => placeName(p, L);
    const villages = new Map<string, ReadyRow>();
    if (files.paths === paths) for (const f of files.list) for (const v of f?.places ?? []) villages.set(v.c, { n: v.n, pre: '' });
    const readyOf = (p: Place): ReadyRow | undefined => {
      if (p.code === ROOT_CODE) { const a = areaCode ? byId.get(areaCode) : undefined; return a && { n: a.n, alt: a.alt, pre: '' }; }
      if (p.kind === 'taluka') { const a = byId.get(p.code.split('@')[0]); return a?.k === 'taluka' ? { n: a.n, alt: a.alt, pre: '' } : undefined; }
      if (p.kind === 'segment') { const a = byId.get(p.code); return a?.k === 'ac' ? { n: a.n, alt: a.alt, pre: `${a.no} ` } : undefined; }
      return LEAF.has(p.kind) ? villages.get(p.code) : undefined;
    };
    return (p: Place) => {
      const r = readyOf(p);
      if (!r) return p.name;
      const known = [r.n.en, r.n.mr, r.n.hi, ...(r.alt ?? [])].filter(Boolean).map((x) => r.pre + x);
      return p.name === p.name_en || known.includes(p.name) ? r.pre + geoName(r.n, L) : p.name;
    };
  }, [L, files, paths, byId, areaCode]);
}

/** Server refusals of the area and post routes, in the person's language (others as they came). */
const SERVER: [RegExp, L3][] = [
  [/^Choose a post of this office/, T('Choose one of the office\'s posts.', 'कार्यालयाचे एक पद निवडा.', 'कार्यालय का एक पद चुनें.')],
  [/^This post was removed/, T('This post was removed.', 'हे पद काढले आहे.', 'यह पद हटाया गया है.')],
  [/^Too many places at once/, T('Too many places at once. Please add them in smaller parts.', 'एकाच वेळी खूप ठिकाणे. कृपया थोडी थोडी जोडा.', 'एक साथ बहुत सी जगहें. कृपया थोड़ी-थोड़ी जोड़ें.')],
  [/^This place has too much text/, T('This place has too much text. Please shorten it.', 'या ठिकाणाचा मजकूर खूप मोठा आहे. कृपया कमी करा.', 'इस जगह का पाठ बहुत लंबा है. कृपया छोटा करें.')],
  [/^At most \d+ places can be added/, T('Too many places at once. Please add them in smaller parts.', 'एकाच वेळी खूप ठिकाणे. कृपया थोडी थोडी जोडा.', 'एक साथ बहुत सी जगहें. कृपया थोड़ी-थोड़ी जोड़ें.')],
  [/^A post can have at most/, T('This post already has the most places it can keep (6000).', 'या पदाची ठिकाणे कमाल मर्यादेपर्यंत (6000) पोहोचली आहेत.', 'इस पद की जगहें अधिकतम सीमा (6000) तक पहुँच गई हैं.')],
  [/^A place is under a taluka that is not in the list/, T('That taluka is not in the list any more. Please open the page again.', 'तो तालुका आता यादीत नाही. कृपया पान पुन्हा उघडा.', 'वह तहसील अब सूची में नहीं है. कृपया पेज फिर से खोलें.')],
  [/^Every place needs a name/, T('Every place needs a name.', 'प्रत्येक ठिकाणाला नाव हवे.', 'हर जगह का नाम चाहिए.')],
  [/^This place is not in the list any more/, T('This place is not in the list any more.', 'हे ठिकाण आता यादीत नाही.', 'यह जगह अब सूची में नहीं है.')],
  [/^Please write your post in words/, T('Please write your post in words.', 'पद शब्दांत लिहा.', 'पद शब्दों में लिखें.')],
  [/^Only the leader can add or change posts/, T('Only the leader can add or change posts.', 'पदे फक्त नेतेच जोडू किंवा बदलू शकतात.', 'पद केवल नेता ही जोड़ या बदल सकते हैं.')],
  [/^Make another post the main post first/, T('Make another post the main post first.', 'आधी दुसरे पद मुख्य पद करा.', 'पहले किसी दूसरे पद को मुख्य पद बनाएँ.')],
  [/^An office can keep at most/, T('This office keeps too many removed posts that letters still use.', 'काढलेली पण पत्रांमध्ये वापरलेली पदे खूप झाली आहेत.', 'हटाए गए पर पत्रों में इस्तेमाल हुए पद बहुत हो गए हैं.')],
  [/^An area code is up to 64/, T('This area could not be read. Please choose it again from the list.', 'हे क्षेत्र वाचता आले नाही. यादीतून पुन्हा निवडा.', 'यह क्षेत्र पढ़ा नहीं जा सका. सूची से फिर से चुनें.')],
  [/^An office can have at most/, T('An office can have at most 5 posts.', 'एका कार्यालयाला जास्तीत जास्त 5 पदे असू शकतात.', 'एक कार्यालय के अधिकतम 5 पद हो सकते हैं.')],
  [/^Letterhead lines can be at most/, T('Letterhead lines can be at most 150 letters long.', 'लेटरहेडची ओळ जास्तीत जास्त 150 अक्षरांची असू शकते.', 'लेटरहेड की पंक्ति अधिकतम 150 अक्षरों की हो सकती है.')],
  [/^Profile is too large/, T('The letterhead details are too long. Please shorten some lines.', 'लेटरहेडची माहिती खूप मोठी झाली. काही ओळी लहान करा.', 'लेटरहेड की जानकारी बहुत लंबी हो गई. कुछ पंक्तियाँ छोटी करें.')],
  [/^Figures must be numbers/, T('Figures must be numbers of 0 or more (literacy from 0 to 100).', 'आकडे 0 किंवा जास्त संख्या असावेत (साक्षरता 0 ते 100).', 'आँकड़े 0 या उससे ज़्यादा संख्या हों (साक्षरता 0 से 100).')],
  [/^A place cannot be inside itself/, T('A place cannot be inside itself.', 'एखादे ठिकाण स्वतःच्याच आत असू शकत नाही.', 'कोई जगह अपने ही अंदर नहीं हो सकती.')],
  [/^A place could not be read/, T('This place could not be saved. Please check its name and numbers.', 'हे ठिकाण जतन करता आले नाही. नाव व आकडे तपासा.', 'यह जगह सहेजी नहीं जा सकी. नाम और आँकड़े जाँचें.')],
  [/^Your role cannot do this/, T('Your role cannot do this.', 'तुमच्या भूमिकेला हे करता येत नाही.', 'आपकी भूमिका यह नहीं कर सकती.')],
];
export function placeError(e: unknown, L: Lang): string {
  const msg = (e as Error)?.message ?? '';
  for (const [re, w] of SERVER) if (re.test(msg)) return w[L];
  return msg;
}
