// Checks the bundled library data (funding schemes, GRs, rights, parties, citizen schemes) for mistakes.
// Run: npm run check:library            (add --allow-samples while the data is still being filled)
// It fails when: ids repeat, an id starts with "sample_", a work id does not exist, a text is missing in English, Marathi or Hindi,
// a link is not https, a date is not YYYY-MM-DD, or a GR id used by a scheme is not in the GR list.
import { WORK_TYPES, WORK_TYPE } from '../shared/library/workTypes';
import { FUND_SCHEMES } from '../shared/library/fundSchemes';
import { LIB_GRS } from '../shared/library/grs';
import { RIGHTS } from '../shared/library/rights';
import { PARTIES } from '../shared/library/parties';
import { SCHEMES } from '../shared/library/citizenSchemes';

const allowSamples = process.argv.includes('--allow-samples');
const errors: string[] = [];
const warns: string[] = [];
const err = (where: string, msg: string) => errors.push(`${where}: ${msg}`);

const isL3 = (v: unknown): v is { en: string; mr: string; hi: string } => !!v && typeof v === 'object' && 'en' in (v as object) && 'mr' in (v as object) && 'hi' in (v as object);
const DEV = /[ऀ-ॿ]/;
function l3(where: string, v: unknown, optional = false) {
  if (v == null) { if (!optional) err(where, 'text is missing'); return; }
  if (!isL3(v)) { err(where, 'must have en, mr and hi'); return; }
  for (const k of ['en', 'mr', 'hi'] as const) if (!String(v[k] ?? '').trim()) err(where, `${k} text is empty`);
  if (v.mr && !DEV.test(v.mr)) warns.push(`${where}: Marathi text has no Devanagari letters`);
  if (v.hi && !DEV.test(v.hi)) warns.push(`${where}: Hindi text has no Devanagari letters`);
  if (/[—]/.test(v.en + v.mr + v.hi)) warns.push(`${where}: has a long dash, use a comma or full stop`);
}
const url = (where: string, v: unknown, optional = false) => {
  if (!v) { if (!optional) err(where, 'link is missing'); return; }
  if (!/^https:\/\/[^\s]+$/.test(String(v))) err(where, `link must start with https:// (${v})`);
};
const date = (where: string, v: unknown, optional = false) => {
  if (!v) { if (!optional) err(where, 'date is missing'); return; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v)) || Number.isNaN(Date.parse(String(v)))) err(where, `date must be YYYY-MM-DD (${v})`);
};
function ids(kind: string, list: { id: string }[]) {
  const seen = new Set<string>();
  for (const x of list) {
    if (!/^[a-z0-9_]+$/.test(x.id)) err(`${kind} ${x.id}`, 'id must be small letters, numbers and _ only');
    if (seen.has(x.id)) err(`${kind} ${x.id}`, 'id is used twice');
    seen.add(x.id);
    if (x.id.startsWith('sample_') && !allowSamples) err(`${kind} ${x.id}`, 'sample entry must be removed before release');
  }
  return seen;
}

// Work types
ids('work', WORK_TYPES);
for (const w of WORK_TYPES) { l3(`work ${w.id} name`, w.name); if (!w.keywords.length) err(`work ${w.id}`, 'needs keywords'); }

// Funding schemes
const grIds = ids('gr', LIB_GRS);
ids('fund', FUND_SCHEMES);
const usedWorks = new Set<string>();
for (const f of FUND_SCHEMES) {
  const w = `fund ${f.id}`;
  l3(`${w} name`, f.name); l3(`${w} short`, f.short, true); l3(`${w} department`, f.department); l3(`${w} about`, f.about); l3(`${w} notFor`, f.notFor, true);
  l3(`${w} whoRecommends`, f.whoRecommends); l3(`${w} sanctionedBy`, f.sanctionedBy); l3(`${w} limit`, f.limit, true);
  if (!String(f.sourceNote ?? '').trim()) err(w, 'must name the source (sourceNote)');
  if (!f.area.length) err(w, 'area must have rural, urban or both');
  if (!f.works.length) err(w, 'must list at least one work type');
  for (const id of f.works) { if (!WORK_TYPE[id]) err(w, `unknown work type "${id}"`); usedWorks.add(id); }
  if (f.steps.length < 3 && !f.id.startsWith('sample_')) err(w, 'needs at least 3 steps');
  f.steps.forEach((s, i) => l3(`${w} step ${i + 1}`, s));
  if (!f.papers.length) err(w, 'needs the list of papers');
  f.papers.forEach((s, i) => l3(`${w} paper ${i + 1}`, s));
  url(`${w} sourceUrl`, f.sourceUrl); date(`${w} checkedOn`, f.checkedOn);
  for (const g of f.grIds ?? []) if (!grIds.has(g)) err(w, `GR "${g}" is not in the GR list`);
  if (f.kind === 'own_fund' && !f.ownFundOf.length) err(w, 'own fund must say whose fund it is (ownFundOf)');
}
if (!allowSamples) for (const wt of WORK_TYPES) if (!usedWorks.has(wt.id)) err(`work ${wt.id}`, 'no funding scheme covers this work type');

// GRs
for (const g of LIB_GRS) {
  const w = `gr ${g.id}`;
  l3(`${w} title`, g.title); l3(`${w} summary`, g.summary); l3(`${w} department`, g.department); l3(`${w} amendedNote`, g.amendedNote, true);
  url(`${w} url`, g.url); date(`${w} gr_date`, g.gr_date, true); date(`${w} checkedOn`, g.checkedOn);
  if (!String(g.verifiedFrom ?? '').trim()) err(w, 'must say where it was verified from');
}

// Rights and duties
ids('rights', RIGHTS);
for (const r of RIGHTS) {
  const w = `rights ${r.id}`;
  l3(`${w} title`, r.title); l3(`${w} law`, r.law);
  if (!r.levels.length) err(w, 'must list positions');
  if (!r.sections.length) err(w, 'needs sections');
  if (!r.sources.length) err(w, 'needs sources');
  r.sources.forEach((s, i) => url(`${w} source ${i + 1}`, s.url));
  date(`${w} checkedOn`, r.checkedOn);
  const walk = (v: unknown, path: string) => {
    if (isL3(v)) { l3(path, v); return; }
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`);
  };
  walk(r.sections, `${w} sections`);
}

// Parties
ids('party', PARTIES);
for (const p of PARTIES) { l3(`party ${p.id} name`, p.name); l3(`party ${p.id} abbr`, p.abbr); l3(`party ${p.id} symbol`, p.symbol); if (!/^#[0-9a-fA-F]{6}$/.test(p.color)) err(`party ${p.id}`, 'color must be like #RRGGBB'); }

// Citizen schemes
ids('scheme', SCHEMES);

console.log(`Library: ${WORK_TYPES.length} work types, ${FUND_SCHEMES.length} funding schemes, ${LIB_GRS.length} GRs, ${RIGHTS.length} rights documents, ${PARTIES.length} parties, ${SCHEMES.length} citizen schemes.`);
if (warns.length) console.log(`\n${warns.length} warning(s):\n` + warns.slice(0, 60).map((w) => '  - ' + w).join('\n'));
if (errors.length) { console.error(`\n${errors.length} problem(s):\n` + errors.map((e) => '  ✗ ' + e).join('\n')); process.exit(1); }
console.log('\nAll checks passed.');
