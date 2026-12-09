// Checks the Maharashtra places files (public/geo/mh) against the file contract. Node, no packages.
// Usage: node scripts/geo/check-geo.mjs [folder]   (default public/geo/mh). Exit code 1 when any check fails.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const DIR = process.argv[2] || join(ROOT, 'public', 'geo', 'mh')
const INDEX_MAX = 250_000 // bytes (about 40 KB gzipped); REVIEW section 6 said 200 KB, raised by the lead so rows need no defaults
const TALUKA_MAX = 400_000 // bytes per taluka file
const STATE_POP = 112374333 // Census 2011 Maharashtra, 11,23,74,333
const COUNT = ['population', 'households', 'male', 'female', 'age_0_6', 'sc', 'st', 'literates']
const FIG = [...COUNT, 'literacy_rate', 'sex_ratio']
const KEYS = {
  index: ['v', 'state', 'updated', 'level', 'sources', 'defaults', 'areas'],
  source: ['en', 'mr', 'hi', 'url', 'urls', 'read_on'],
  defaults: ['mr_src', 'fy', 'fs', 'src'], // a row without one of these keys takes the value of its kind here
  district: ['id', 'k', 'n', 'alt', 'mr_src', 'f', 'fy', 'fs', 'src'],
  taluka: ['id', 'k', 'd', 'n', 'alt', 'mr_src', 'f', 'fy', 'fs', 'src', 'file'],
  pc: ['id', 'k', 'no', 'n', 'mr_src', 'res', 'd', 'src'],
  ac: ['id', 'k', 'no', 'n', 'mr_src', 'res', 'd', 'pc', 't', 'src'],
  tfile: ['v', 'state', 'id', 'fy', 'fs', 'src', 'places'],
  place: ['c', 'k', 'p', 'n', 'f'],
}
// Anything that could hold a person: names of people, phone numbers, voter ids, relatives, booths (REVIEW 3.8).
const PERSON_KEY = /^(name|person|phone|mobile|email|epic|voter|voters|father|husband|mother|booth|part_no|aadhaar|dob|age|gender|address|house)$/i
const PHONE_LIKE = /(^|\D)[6-9]\d{9}(\D|$)/
const SLUG = '[a-z0-9]+(?:-[a-z0-9]+)*'
// A Marathi name: Devanagari letters, no Latin letters, no space at either end or twice (digits and . , ( ) - / may appear).
const marathi = (s) => typeof s === 'string' && /[ऀ-ॿ]/.test(s) && !/[A-Za-z]/.test(s) && s === s.trim() && !/\s{2}/.test(s)
// Ids of the files as first shipped: none may go, a taluka stays in its district, a village or town in its taluka.
const IDS_FILE = join(ROOT, 'scripts', 'geo', 'ids_v1.json')

let failures = 0
const lines = []
const fail = (msg) => { failures++; if (failures <= 60) lines.push('FAIL ' + msg) }
const ok = (cond, msg) => { if (!cond) fail(msg); return cond }
const pass = (what) => lines.push('ok   ' + what)
const count = (before) => failures === before

const halfUp = (num, den) => Math.floor((2 * num + den) / (2 * den)) // same whole-number rounding as the build
function checkKeys(obj, allowed, where) {
  for (const k of Object.keys(obj)) ok(allowed.includes(k), `${where}: key "${k}" is not in the contract`)
}
function walk(v, where) { // no person-like key or phone-like value anywhere
  if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`))
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { ok(!PERSON_KEY.test(k), `${where}: person-like key "${k}"`); walk(x, `${where}.${k}`) }
  else if (typeof v === 'string') ok(!PHONE_LIKE.test(v), `${where}: phone-like value "${v}"`)
}
function checkFigures(f, where) {
  if (!ok(f && typeof f === 'object', `${where}: f missing`)) return
  checkKeys(f, FIG, `${where}.f`)
  for (const k of COUNT) ok(Number.isInteger(f[k]) && f[k] >= 0, `${where}: ${k} is not a whole number >= 0`)
  ok(f.male + f.female === f.population, `${where}: male + female != population`)
  ok(f.sc + f.st <= f.population && f.literates <= f.population && f.age_0_6 <= f.population, `${where}: a part is larger than the population`)
  const den = f.population - f.age_0_6
  if (den > 0) ok(Math.round(f.literacy_rate * 100) === halfUp(f.literates * 10000, den) && f.literacy_rate >= 0 && f.literacy_rate <= 100,
    `${where}: literacy_rate ${f.literacy_rate} is not literates / (population - age_0_6) x 100`)
  else ok(f.literacy_rate === undefined, `${where}: literacy_rate without people over 6`)
  if (f.male > 0) ok(f.sex_ratio === halfUp(f.female * 1000, f.male), `${where}: sex_ratio ${f.sex_ratio} is not female / male x 1000`)
  else ok(f.sex_ratio === undefined, `${where}: sex_ratio without men`)
}
const sum = (rows, key) => rows.reduce((a, r) => a + (r.f ? r.f[key] : 0), 0)

// ---------------------------------------------------------------- index.json
const indexPath = join(DIR, 'index.json')
const raw = readFileSync(indexPath)
const size = raw.length
const idx = JSON.parse(raw.toString('utf8'))
let b = failures
ok(size <= INDEX_MAX, `index.json is ${size} bytes, over ${INDEX_MAX}`)
count(b) && pass(`index.json ${size} bytes (limit ${INDEX_MAX})`)

b = failures
checkKeys(idx, KEYS.index, 'index')
ok(idx.v === 1 && idx.state === 'MH' && /^\d{4}-\d{2}-\d{2}$/.test(idx.updated) && idx.level === 'talukas', 'index: v, state, updated or level wrong')
const SRC = idx.sources || {}
for (const id of ['census2011', 'delim2008', 'ceo_mh', 'lgd']) ok(SRC[id], `sources: ${id} missing`)
for (const [id, s] of Object.entries(SRC)) {
  checkKeys(s, KEYS.source, `sources.${id}`)
  ok(s.en && /[ऀ-ॿ]/.test(s.mr || '') && /^\d{4}-\d{2}-\d{2}$/.test(s.read_on || ''), `sources.${id}: en, mr or read_on missing`)
  for (const u of [s.url, ...(s.urls || [])]) ok(/^https?:\/\/([a-z0-9-]+\.)*(gov\.in|nic\.in)(\/|$)/.test(u || ''), `sources.${id}: "${u}" is not an official (gov.in / nic.in) address`)
}
const DEF = idx.defaults || {}
for (const [k, d] of Object.entries(DEF)) {
  ok(['district', 'taluka', 'pc', 'ac'].includes(k) && d && typeof d === 'object' && !Array.isArray(d), `defaults.${k}: not a kind of row`)
  checkKeys(d || {}, KEYS.defaults, `defaults.${k}`)
}
count(b) && pass(`top level, ${Object.keys(SRC).length} sources (official addresses only), defaults of ${Object.keys(DEF).length} kinds`)

// Every row with the defaults of its kind filled in (what a reader sees); the checks below run on these.
const areas = idx.areas.map((r) => ({ ...(DEF[r.k] || {}), ...r }))
const byId = new Map()
b = failures
for (const r of areas) { ok(!byId.has(r.id), `id ${r.id} twice`); byId.set(r.id, r) }
const of = (k) => areas.filter((r) => r.k === k)
const D = of('district'), T = of('taluka'), P = of('pc'), A = of('ac')
ok(D.length + T.length + P.length + A.length === areas.length, 'a row of an unknown kind')
count(b) && pass(`${areas.length} rows, ids unique`)

// shapes, names, sources, figures of every row
b = failures
for (const r of areas) {
  const where = r.id || '(row without id)'
  checkKeys(r, KEYS[r.k] || [], where)
  ok(r.n && typeof r.n.en === 'string' && r.n.en.trim() && typeof r.n.mr === 'string' && /[ऀ-ॿ]/.test(r.n.mr), `${where}: n.en and n.mr (Devanagari) required`)
  ok(r.mr_src === undefined || r.mr_src === 'typed' || r.mr_src === 'lgd', `${where}: mr_src must be typed or lgd`)
  if (r.mr_src === 'lgd') ok(marathi(r.n?.mr) && (r.src || []).includes('lgd'), `${where}: a name from LGD must be Devanagari only ("${r.n?.mr}") and lgd one of its sources`)
  else if ((r.src || []).includes('lgd')) ok(marathi(r.n?.mr), `${where}: a typed Marathi name next to LGD's English must be Devanagari only ("${r.n?.mr}")`)
  ok(Array.isArray(r.src) && r.src.length > 0 && r.src.every((s) => SRC[s]), `${where}: src must name sources of the index`)
  if (r.k === 'district' || r.k === 'taluka') {
    checkFigures(r.f, where)
    ok(r.fy === '2011' && r.fs === 'census2011' && (r.src || []).includes('census2011'), `${where}: fy / fs must be 2011 / census2011`)
  } else ok(r.f === undefined && r.fy === undefined && r.fs === undefined, `${where}: AC and PC rows carry no figures`)
  if (r.alt !== undefined) ok(Array.isArray(r.alt) && r.alt.every((x) => typeof x === 'string' && x), `${where}: alt must be a list of names`)
}
count(b) && pass(`every row: contract keys, n.en + n.mr, mr_src, a source; ${areas.filter((r) => r.mr_src === 'lgd').length} Marathi names from LGD all Devanagari; figures whole, male + female = population, rates derived right; no figures on ACs and PCs`)

// districts
b = failures
ok(D.length === 36, `${D.length} districts, 36 expected`)
for (const r of D) ok(new RegExp(`^MH-D-${SLUG}$`).test(r.id), `${r.id}: district id shape`)
const dpop = sum(D, 'population')
ok(dpop === STATE_POP, `districts add up to ${dpop}, not ${STATE_POP}`)
count(b) && pass(`36 districts, populations add up to ${dpop.toLocaleString('en-IN')}`)

// talukas
b = failures
for (const r of T) {
  ok(byId.get(r.d)?.k === 'district', `${r.id}: d ${r.d} is not a district`)
  ok(r.id.startsWith(r.d.replace('MH-D-', 'MH-T-') + '-') && new RegExp(`^MH-T-${SLUG}$`).test(r.id), `${r.id}: taluka id shape (MH-T-<district slug>-<taluka slug>)`)
  ok(r.file === `t/${r.id}.json`, `${r.id}: file must be t/<id>.json`)
}
for (const d of D) {
  const ts = T.filter((t) => t.d === d.id)
  ok(ts.length > 0, `${d.id}: no talukas`)
  for (const k of COUNT) ok(sum(ts, k) === d.f[k], `${d.id}: talukas add up to ${sum(ts, k)} ${k}, the district says ${d.f[k]}`)
}
// One Marathi name on two talukas only when their English names are alike (Malegaon and Malegaon, Seloo and Selu): LGD's
// Marathi for Shevgaon is शेगाव, the name of Shegaon taluka, so names_mr.csv keeps the typed शेवगाव (README, "Names").
const enKey = (s) => s.toLowerCase().replace(/[^a-z]/g, '').replace(/oo/g, 'u').replace(/ee/g, 'i')
const byMr = new Map()
for (const r of T) {
  const o = byMr.get(r.n.mr)
  if (o) ok(enKey(o.n.en) === enKey(r.n.en), `${r.id} (${r.n.en}): Marathi name "${r.n.mr}" is also the name of ${o.id} (${o.n.en}), another place`)
  else byMr.set(r.n.mr, r)
}
count(b) && pass(`${T.length} talukas, each under a district; talukas add up to their district (all 8 counts); a Marathi name used twice only for the same English name`)

// PCs and ACs
b = failures
const nos = (rows) => rows.map((r) => r.no).sort((x, y) => x - y).join(',')
ok(nos(A) === Array.from({ length: 288 }, (_, i) => i + 1).join(','), 'ACs are not 1 to 288 once each')
ok(nos(P) === Array.from({ length: 48 }, (_, i) => i + 1).join(','), 'PCs are not 1 to 48 once each')
for (const r of [...A, ...P]) {
  ok(r.id === `MH-${r.k.toUpperCase()}-${r.no}`, `${r.id}: id must be MH-${r.k.toUpperCase()}-<no>`)
  ok(['SC', 'ST', ''].includes(r.res), `${r.id}: res must be SC, ST or ""`)
}
const resCount = (rows, res) => rows.filter((r) => r.res === res).length
ok(resCount(A, 'SC') === 29 && resCount(A, 'ST') === 25, `ACs: ${resCount(A, 'SC')} SC and ${resCount(A, 'ST')} ST, 29 and 25 expected`)
ok(resCount(P, 'SC') === 5 && resCount(P, 'ST') === 4, `PCs: ${resCount(P, 'SC')} SC and ${resCount(P, 'ST')} ST, 5 and 4 expected`)
for (const a of A) {
  ok(typeof a.d === 'string' && byId.get(a.d)?.k === 'district', `${a.id}: d must be one district`)
  ok(typeof a.pc === 'string' && byId.get(a.pc)?.k === 'pc', `${a.id}: pc must be one PC`)
  ok(Array.isArray(a.t) && a.t.length > 0, `${a.id}: no talukas`)
  for (const t of a.t || []) {
    checkKeys(t, ['id', 'part'], `${a.id}.t`)
    ok(byId.get(t.id)?.k === 'taluka', `${a.id}: t ${t.id} is not a taluka`)
    ok(t.part === undefined || t.part === 1, `${a.id}: part must be 1 or left out (whole taluka)`)
  }
  ok(new Set((a.t || []).map((t) => t.id)).size === (a.t || []).length, `${a.id}: a taluka listed twice`)
}
for (const p of P) {
  const segs = A.filter((a) => a.pc === p.id)
  ok(segs.length === 6, `${p.id}: ${segs.length} assembly segments, 6 expected`)
  ok(Array.isArray(p.d) && p.d.every((d) => byId.get(d)?.k === 'district'), `${p.id}: d must list districts`)
  ok([...new Set(segs.map((a) => a.d))].sort().join() === [...(p.d || [])].sort().join(), `${p.id}: d is not the districts of its segments`)
}
count(b) && pass('ACs 1 to 288 and PCs 1 to 48 once each; 29 SC + 25 ST ACs, 5 SC + 4 ST PCs; 6 ACs per PC; each AC in one district and one PC')

// AC to taluka links: every taluka in some AC; a whole taluka in one AC only; a part taluka in two or more
b = failures
const uses = new Map(T.map((t) => [t.id, []]))
for (const a of A) for (const t of a.t || []) uses.get(t.id)?.push(t.part === 1 ? 1 : 0)
for (const [id, u] of uses) {
  ok(u.length > 0, `${id}: in no AC`)
  if (u.includes(0)) ok(u.length === 1, `${id}: whole in one AC but listed in ${u.length}`)
  else if (u.length) ok(u.length >= 2, `${id}: part of one AC but in no other`)
}
count(b) && pass(`AC to taluka links: ${A.reduce((n, a) => n + a.t.length, 0)} links, every taluka covered, whole talukas once, part talukas in 2 or more ACs`)

// ---------------------------------------------------------------- village and town files
b = failures
const tdir = join(DIR, 't')
const files = existsSync(tdir) ? readdirSync(tdir).filter((f) => f.endsWith('.json')) : []
ok(files.length === T.length, `${files.length} taluka files, ${T.length} expected`)
for (const f of files) ok(byId.get(f.replace(/\.json$/, ''))?.k === 'taluka', `t/${f}: no taluka row for it`)
const codes = new Set()
const placeOf = new Map() // code -> taluka id, for the id check below
let villages = 0, towns = 0, largest = 0, all = 0, withMr = 0
for (const t of T) {
  const p = join(DIR, t.file)
  if (!ok(existsSync(p), `${t.file} missing`)) continue
  const bytes = statSync(p).size
  largest = Math.max(largest, bytes); all += bytes
  ok(bytes <= TALUKA_MAX, `${t.file} is ${bytes} bytes, over ${TALUKA_MAX}`)
  const o = JSON.parse(readFileSync(p, 'utf8'))
  checkKeys(o, KEYS.tfile, t.file)
  ok(o.v === 1 && o.state === 'MH' && o.id === t.id && o.fy === '2011' && o.fs === 'census2011' && Array.isArray(o.src) && o.src.every((s) => SRC[s]),
    `${t.file}: v, id, fy, fs or src wrong (the file's source covers every row in it)`)
  ok(Array.isArray(o.places) && o.places.length > 0, `${t.file}: no places`)
  for (const r of o.places || []) {
    const where = `${t.file} ${r.c}`
    checkKeys(r, KEYS.place, where)
    ok(/^C11-\d{6}(@\d+)?$/.test(r.c), `${where}: c must be C11-<6 digits>, @n for a later part`)
    ok(!codes.has(r.c), `${where}: code used twice`); codes.add(r.c)
    ok(r.k === 'village' || r.k === 'town', `${where}: k must be village or town`)
    ok(r.p === t.id, `${where}: p must be ${t.id}`)
    ok(r.n && typeof r.n.en === 'string' && r.n.en.trim() !== '', `${where}: n.en required`)
    if (r.n) checkKeys(r.n, ['en', 'mr'], `${where}.n`)
    if (r.n && r.n.mr !== undefined) { withMr++; ok(marathi(r.n.mr) && o.src.includes('lgd'), `${where}: n.mr "${r.n.mr}" must be a Devanagari name (not empty, not Latin) and lgd a source of the file`) }
    placeOf.set(r.c, r.p)
    checkFigures(r.f, where)
    r.k === 'village' ? villages++ : towns++
  }
  for (const k of ['population', 'households', 'sc', 'st']) ok(sum(o.places || [], k) === t.f[k], `${t.file}: villages + towns add up to ${sum(o.places || [], k)} ${k}, the taluka says ${t.f[k]}`)
  walk(o, t.file)
}
for (const c of codes) { const m = c.match(/^(C11-\d{6})@(\d+)$/); if (m) ok(codes.has(m[1]) && (m[2] === '2' || codes.has(`${m[1]}@${m[2] - 1}`)), `${c}: part without the earlier part`) }
count(b) && pass(`${files.length} taluka files (largest ${largest} bytes, limit ${TALUKA_MAX}; all ${all} bytes): ${villages} villages + ${towns} towns, codes unique, villages + towns add up to their taluka (population, households, sc, st); ${withMr} Marathi names, all Devanagari`)

// ---------------------------------------------------------------- ids of the first shipped files
b = failures
const IDS = JSON.parse(readFileSync(IDS_FILE, 'utf8'))
const moved = IDS.moved || {}
let listed = 0
for (const id of IDS.districts) ok(byId.get(id)?.k === 'district', `${id}: a district of the first files is missing`)
ok(P.length >= IDS.pc && A.length >= IDS.ac, `fewer PCs or ACs than the first files (${IDS.pc}, ${IDS.ac})`)
for (const [tid, [d, list]] of Object.entries(IDS.talukas)) {
  const t = byId.get(tid)
  if (!ok(t?.k === 'taluka', `${tid}: a taluka of the first files is missing`)) continue
  ok(t.d === d, `${tid}: was in ${d}, now in ${t.d}`)
  for (const tok of list.split(' ')) {
    const [from, to] = tok.includes('@') ? [tok, tok] : tok.split('-')
    const all = tok.includes('@') ? [tok] : Array.from({ length: Number(to ?? from) - Number(from) + 1 }, (_, i) => String(Number(from) + i).padStart(6, '0'))
    for (const code of all) {
      listed++
      const c = `C11-${code}`, want = moved[c] ?? tid
      ok(placeOf.get(c) === want, `${c}: was in ${tid}${moved[c] ? `, moved to ${moved[c]}` : ''}, now ${placeOf.get(c) ?? 'missing'}`)
    }
  }
}
if (count(b)) pass(`ids of the first files (scripts/geo/ids_v1.json): ${IDS.districts.length} districts, ${Object.keys(IDS.talukas).length} talukas (each in its district), ${IDS.pc} PCs, ${IDS.ac} ACs and ${listed} villages and towns all still there, each in its taluka (${Object.keys(moved).length} moved on purpose)`)

b = failures
walk(idx, 'index')
count(b) && pass('no person-like field or phone-like value in any file')

console.log(lines.join('\n'))
if (failures > 60) console.log(`... and ${failures - 60} more`)
console.log(failures ? `check-geo: ${failures} problem(s)` : 'check-geo: all checks pass')
process.exit(failures ? 1 : 0)
