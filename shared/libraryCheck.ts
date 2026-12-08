// Rules for an entry of the ready library that the platform admin adds or corrects (library_items).
// The same rules run on the server (worker/library.ts, before saving) and on the admin's "Check" button, so the admin
// sees every problem before saving. Plain code with no app imports: the server and the browser both use it.
import type { FundScheme, LibGr, RightsDoc } from './library/types';
import type { Scheme } from './library/citizenSchemes';
import { DOCS, SCHEME_CATS } from './library/citizenSchemes';
import { WORK_TYPE } from './library/workTypes';

export type LibKind = 'gr' | 'fund' | 'scheme' | 'rights';
export const LIB_KINDS: LibKind[] = ['gr', 'fund', 'scheme', 'rights'];
export type LibEntry = LibGr | FundScheme | Scheme | RightsDoc;
/** Largest entry, as JSON. */
export const MAX_ENTRY_BYTES = 30 * 1024;
export const ID_RE = /^[a-z0-9_]+$/;

export const LEVEL_KEYS = ['sarpanch', 'gram_panchayat_member', 'panchayat_samiti', 'zilla_parishad', 'corporator', 'mayor', 'mla', 'mlc', 'mp', 'minister', 'party_office_bearer', 'other'] as const;
export const GR_DOC_TYPES = ['gr', 'circular', 'notification', 'act_rule', 'scheme_guideline'] as const;
export const GR_TOPICS = [
  'mla_mp_funds', 'district_plan', 'rural_development', 'urban_development', 'social_justice', 'tribal', 'minority_obc', 'roads_works', 'water',
  'agriculture', 'women_child', 'health', 'education', 'housing', 'pension_support', 'protocol_legislators', 'office_procedure',
  'revenue_certificates', 'employment', 'other',
] as const;
const FUND_KINDS = ['own_fund', 'district_plan', 'state_scheme', 'central_scheme', 'local_body_fund'];
const SCOPES = ['central', 'maharashtra'];
const AREAS = ['rural', 'urban'];
const COMMUNITIES = ['general', 'sc', 'st', 'vjnt', 'minority', 'obc'];

type Rule =
  | 'id' | 'str' | 'l3' | 'url' | 'date' | 'l3list' | 'strlist'
  | { one: readonly string[] } | { many: readonly string[]; min?: number } | { known: (v: string) => boolean; what: string; list?: boolean; min?: number }
  | 'sections' | 'sources';
type Spec = Record<string, { rule: Rule; need?: boolean }>;

const SPECS: Record<LibKind, Spec> = {
  gr: {
    id: { rule: 'id', need: true }, doc_type: { rule: { one: GR_DOC_TYPES }, need: true }, topic: { rule: { one: GR_TOPICS }, need: true },
    department: { rule: 'l3', need: true }, title: { rule: 'l3', need: true }, gr_no: { rule: 'str' }, gr_date: { rule: 'date' }, unique_code: { rule: 'str' },
    summary: { rule: 'l3', need: true }, url: { rule: 'url', need: true }, verifiedFrom: { rule: 'str', need: true }, checkedOn: { rule: 'date', need: true },
    amendedNote: { rule: 'l3' },
  },
  fund: {
    id: { rule: 'id', need: true }, name: { rule: 'l3', need: true }, short: { rule: 'l3' }, kind: { rule: { one: FUND_KINDS }, need: true },
    scope: { rule: { one: SCOPES }, need: true }, department: { rule: 'l3', need: true }, area: { rule: { many: AREAS, min: 1 }, need: true },
    community: { rule: { many: COMMUNITIES } }, works: { rule: { known: (v) => !!WORK_TYPE[v], what: 'work type id (see shared/library/workTypes.ts)', list: true, min: 1 }, need: true },
    about: { rule: 'l3', need: true }, notFor: { rule: 'l3' }, ownFundOf: { rule: { many: LEVEL_KEYS }, need: true }, whoRecommends: { rule: 'l3', need: true },
    sanctionedBy: { rule: 'l3', need: true }, limit: { rule: 'l3' }, steps: { rule: 'l3list', need: true }, papers: { rule: 'l3list', need: true },
    sourceUrl: { rule: 'url', need: true }, sourceNote: { rule: 'str', need: true }, checkedOn: { rule: 'date', need: true }, grIds: { rule: 'strlist' },
  },
  scheme: {
    id: { rule: 'id', need: true }, cat: { rule: { known: (v) => SCHEME_CATS.some((c) => c.k === v), what: 'category (' + SCHEME_CATS.map((c) => c.k).join(', ') + ')' }, need: true },
    scope: { rule: { one: SCOPES }, need: true }, name: { rule: 'l3', need: true }, who: { rule: 'l3', need: true },
    docs: { rule: { known: (v) => !!DOCS[v], what: 'document key (' + Object.keys(DOCS).join(', ') + ')', list: true, min: 1 }, need: true },
    where: { rule: 'l3', need: true }, url: { rule: 'url' }, keywords: { rule: 'strlist' },
  },
  rights: {
    id: { rule: 'id', need: true }, levels: { rule: { many: LEVEL_KEYS, min: 1 }, need: true }, kind: { rule: { one: ['position', 'party'] } },
    title: { rule: 'l3', need: true }, law: { rule: 'l3', need: true }, sections: { rule: 'sections', need: true }, sources: { rule: 'sources', need: true },
    checkedOn: { rule: 'date', need: true },
  },
};

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const filled = (v: unknown) => typeof v === 'string' && v.trim() !== '';
const LONG_DASH = /[\u2013\u2014]/;

export function validDate(v: unknown): boolean {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}
function validUrl(v: unknown): boolean {
  if (typeof v !== 'string' || !v.startsWith('https://') || /\s/.test(v) || v.length > 1000) return false;
  try { return new URL(v).hostname.includes('.'); } catch { return false; }
}

/** Problems with a three-language text: each of en, mr and hi must be filled. */
function checkL3(v: unknown, at: string, out: string[]) {
  if (!isObj(v)) { out.push(`${at}: must be { "en": "…", "mr": "…", "hi": "…" }`); return; }
  const miss = (['en', 'mr', 'hi'] as const).filter((k) => !filled(v[k]));
  if (miss.length) out.push(`${at}: the ${miss.join(', ')} text is missing`);
  const extra = Object.keys(v).filter((k) => !['en', 'mr', 'hi'].includes(k));
  if (extra.length) out.push(`${at}: unknown language key ${extra.map((k) => `"${k}"`).join(', ')} (use en, mr, hi)`);
  for (const k of ['en', 'mr', 'hi'] as const) if (typeof v[k] === 'string' && LONG_DASH.test(v[k] as string)) out.push(`${at}.${k}: use a comma or a short dash instead of a long dash`);
}

function checkRule(rule: Rule, v: unknown, at: string, out: string[]) {
  if (rule === 'id') {
    if (typeof v !== 'string' || !ID_RE.test(v)) out.push(`${at}: use only small letters a to z, digits and _ (for example "mla_fund_2024")`);
    else if (v.length > 80) out.push(`${at}: at most 80 characters`);
  } else if (rule === 'str') {
    if (!filled(v)) out.push(`${at}: must be a text`);
  } else if (rule === 'l3') {
    checkL3(v, at, out);
  } else if (rule === 'url') {
    if (!validUrl(v)) out.push(`${at}: must be a full link starting with https://`);
  } else if (rule === 'date') {
    if (!validDate(v)) out.push(`${at}: must be a date written YYYY-MM-DD (for example 2024-07-12)`);
  } else if (rule === 'l3list') {
    if (!Array.isArray(v) || v.length === 0) out.push(`${at}: must be a list with at least one item`);
    else v.forEach((x, i) => checkL3(x, `${at}[${i}]`, out));
  } else if (rule === 'strlist') {
    if (!Array.isArray(v)) out.push(`${at}: must be a list of texts`);
    else v.forEach((x, i) => { if (!filled(x)) out.push(`${at}[${i}]: must be a text`); });
  } else if (rule === 'sections') {
    if (!Array.isArray(v) || v.length === 0) { out.push(`${at}: must be a list with at least one section`); return; }
    v.forEach((s, i) => {
      if (!isObj(s)) { out.push(`${at}[${i}]: must be { "heading": {…}, "points": [ … ] }`); return; }
      checkL3(s.heading, `${at}[${i}].heading`, out);
      checkRule('l3list', s.points, `${at}[${i}].points`, out);
      const extra = Object.keys(s).filter((k) => k !== 'heading' && k !== 'points');
      if (extra.length) out.push(`${at}[${i}]: unknown field ${extra.map((k) => `"${k}"`).join(', ')}`);
    });
  } else if (rule === 'sources') {
    if (!Array.isArray(v) || v.length === 0) { out.push(`${at}: must be a list with at least one source`); return; }
    v.forEach((s, i) => {
      if (!isObj(s)) { out.push(`${at}[${i}]: must be { "label": "…", "url": "https://…" }`); return; }
      if (!filled(s.label)) out.push(`${at}[${i}].label: must be a text`);
      if (!validUrl(s.url)) out.push(`${at}[${i}].url: must be a full link starting with https://`);
    });
  } else if ('one' in rule) {
    if (typeof v !== 'string' || !rule.one.includes(v)) out.push(`${at}: must be one of ${rule.one.join(', ')}`);
  } else if ('many' in rule) {
    if (!Array.isArray(v)) { out.push(`${at}: must be a list, for example ["${rule.many[0]}"]`); return; }
    if (v.length < (rule.min ?? 0)) out.push(`${at}: pick at least ${rule.min}`);
    const bad = v.filter((x) => typeof x !== 'string' || !rule.many.includes(x));
    if (bad.length) out.push(`${at}: ${bad.map((x) => JSON.stringify(x)).join(', ')} not allowed (use ${rule.many.join(', ')})`);
  } else {
    if (!rule.list) {
      if (typeof v !== 'string' || !rule.known(v)) out.push(`${at}: ${JSON.stringify(v)} is not a known ${rule.what}`);
      return;
    }
    const list = Array.isArray(v) ? v : null;
    if (!list) { out.push(`${at}: must be a list of ${rule.what}`); return; }
    if (list.length < (rule.min ?? 0)) out.push(`${at}: give at least ${rule.min}`);
    const bad = list.filter((x) => typeof x !== 'string' || !rule.known(x));
    if (bad.length) out.push(`${at}: ${bad.map((x) => JSON.stringify(x)).join(', ')} is not a known ${rule.what}`);
  }
}

/** Every problem with an entry, in plain words. An empty list means it can be saved. */
export function checkLibEntry(kind: string, data: unknown): string[] {
  if (!LIB_KINDS.includes(kind as LibKind)) return [`Unknown kind "${kind}" (use ${LIB_KINDS.join(', ')})`];
  if (!isObj(data)) return ['The entry must be one JSON object { … }'];
  const out: string[] = [];
  const spec = SPECS[kind as LibKind];
  for (const [key, s] of Object.entries(spec)) {
    const v = data[key];
    if (v === undefined || v === null || v === '') { if (s.need) out.push(`${key}: required`); continue; }
    checkRule(s.rule, v, key, out);
  }
  const extra = Object.keys(data).filter((k) => !(k in spec));
  if (extra.length) out.push(`Unknown field ${extra.map((k) => `"${k}"`).join(', ')}. Allowed: ${Object.keys(spec).join(', ')}`);
  if (kind === 'gr' && validDate(data.gr_date) && validDate(data.checkedOn) && String(data.gr_date) > String(data.checkedOn)) out.push('gr_date: is after checkedOn');
  const bytes = new TextEncoder().encode(JSON.stringify(data)).length;
  if (bytes > MAX_ENTRY_BYTES) out.push(`The entry is ${Math.ceil(bytes / 1024)} KB; at most ${MAX_ENTRY_BYTES / 1024} KB is allowed`);
  return out;
}

/** The row id of an entry in library_items. */
export const libRowId = (kind: LibKind, id: string) => `${kind}:${id}`;
