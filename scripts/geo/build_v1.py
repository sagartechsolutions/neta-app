#!/usr/bin/env python3
"""Build the Maharashtra places file of Neta App from the official files (run by a person, never by the app).

Usage:  python3 -I scripts/geo/build_v1.py <raw dir> public/geo/mh

<raw dir> holds the official files exactly as downloaded (branch data/census-raw, folder data-raw/mh):
  PCA_TV_2701.xlsx ... PCA_TV_2735.xlsx  Census of India 2011, Primary Census Abstract, town and village level, one per district
  Delimitation_Order_2008.pdf             Delimitation of Parliamentary and Assembly Constituencies Order, 2008 (India Code)
  CEO_MH_ACs.pdf, CEO_MH_PCs.pdf          Chief Electoral Officer, Maharashtra: district-wise lists of ACs and PCs
  SOURCES.txt                             url, download time, size and sha256 of each file (checked before use)
The small tables a person read from the PDFs are in scripts/geo/hand/ (each row names its source).

Writes <out>/index.json (districts, talukas, PCs, ACs, figures) and <out>/t/<taluka id>.json (every village and town of the
taluka), then prints a report. Exit code 1 if any check fails (the size limits included); nothing is written in that case.

The input files are untrusted data: the xlsx files are only read as tables (openpyxl, values only) and the PDFs only as text
(`pdftotext -layout`, called without a shell). Run Python with -I and keep this script outside the data folder.
"""
import csv, hashlib, json, os, re, shutil, subprocess, sys, unicodedata
from collections import Counter, defaultdict, OrderedDict

HERE = os.path.dirname(os.path.abspath(__file__))
HAND = os.path.join(HERE, 'hand')
STATE_POP = 112374333  # Census 2011, Maharashtra (11,23,74,333)
COUNT_KEYS = ['population', 'households', 'male', 'female', 'age_0_6', 'sc', 'st', 'literates']
PCA_COLS = {'population': 'TOT_P', 'households': 'No_HH', 'male': 'TOT_M', 'female': 'TOT_F', 'age_0_6': 'P_06',
            'sc': 'P_SC', 'st': 'P_ST', 'literates': 'P_LIT'}
ID_COLS = ['State', 'District', 'Subdistt', 'Town/Village', 'Ward', 'EB', 'Level', 'Name', 'TRU']
INDEX_MAX, TALUKA_MAX = 250_000, 400_000  # index is about 40 KB gzipped; the lead chose plain rows over row defaults
DEFAULT_KEYS = ()  # no row defaults: every row carries its own keys, so readers need no fill-in step (lead's choice)
problems, notes = [], []


def fail(msg):
    problems.append(msg)


def note(msg):
    notes.append(msg)


# ----------------------------------------------------------------------------------------------------------- helpers
def slug(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


def key(s):
    return re.sub(r'[^a-z0-9]', '', s.lower())


def clean_name(s):
    return re.sub(r'\s+', ' ', str(s or '')).strip()


def half_up(num, den):
    """round(num / den) with halves going up, in whole numbers only (the check script uses the same formula)."""
    return (2 * num + den) // (2 * den)


def figures(c):
    """Census counts -> the `f` object of the contract (counts, then literacy_rate and sex_ratio when defined)."""
    f = {k: int(c[k]) for k in COUNT_KEYS}
    den = f['population'] - f['age_0_6']
    if den > 0:
        f['literacy_rate'] = half_up(f['literates'] * 10000, den) / 100
    if f['male'] > 0:
        f['sex_ratio'] = half_up(f['female'] * 1000, f['male'])
    return f


def add(a, b):
    for k in COUNT_KEYS:
        a[k] = a.get(k, 0) + b[k]
    return a


def read_csv(name):
    with open(os.path.join(HAND, name), newline='', encoding='utf-8') as f:
        return [{k: (v or '').strip() for k, v in r.items()} for r in csv.DictReader(f)]


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for block in iter(lambda: f.read(1 << 20), b''):
            h.update(block)
    return h.hexdigest()


def pdf_text(path):
    out = subprocess.run(['pdftotext', '-layout', path, '-'], capture_output=True, text=True, check=True).stdout
    return out.replace('\f', '\n')


# ----------------------------------------------------------------------------------------------------------- sources
def read_sources(raw):
    """SOURCES.txt: name, url, downloaded at, size, sha256 (tab separated). Every file used must match its size and sha256."""
    src = {}
    with open(os.path.join(raw, 'SOURCES.txt'), encoding='utf-8') as f:
        for line in f:
            if not line.strip() or line.startswith('#'):
                continue
            name, url, at, size, digest = line.rstrip('\n').split('\t')
            page = re.search(r'\(item page (\S+)\)', url)
            src[name] = {'url': url.split()[0], 'page': page.group(1) if page else '', 'at': at, 'size': int(size), 'sha256': digest}
    for name, s in src.items():
        p = os.path.join(raw, name)
        if not os.path.isfile(p):
            fail(f'{name}: listed in SOURCES.txt but missing')
        elif os.path.getsize(p) != s['size'] or sha256(p) != s['sha256']:
            fail(f'{name}: size or sha256 differs from SOURCES.txt')
    return src


# ----------------------------------------------------------------------------------------------------------- census
def read_census(raw):
    """All 35 PCA TV files -> {district code: {'name', 'total', 'subs': {sd: {...}}}} (WARD rows left out)."""
    from openpyxl import load_workbook
    dists = OrderedDict()
    for dd in range(1, 36):
        fn = f'PCA_TV_27{dd:02d}.xlsx'
        wb = load_workbook(os.path.join(raw, fn), read_only=True, data_only=True)
        ws = wb[wb.sheetnames[0]]
        rows = ws.iter_rows(values_only=True)
        head = [clean_name(x) for x in next(rows)]
        miss = [c for c in ID_COLS + list(PCA_COLS.values()) if c not in head]
        if miss:
            fail(f'{fn}: columns missing {miss}')
            wb.close()
            continue
        ix = {c: head.index(c) for c in ID_COLS + list(PCA_COLS.values())}
        d = None
        for r in rows:
            if not r or r[ix['Level']] in (None, ''):
                continue
            g = lambda c: r[ix[c]]
            lvl, tru = clean_name(g('Level')).upper(), clean_name(g('TRU')).capitalize()
            if lvl == 'WARD':
                continue
            if clean_name(g('State')) != '27':
                fail(f'{fn}: a row for state {g("State")}')
                continue
            c = {}
            for k, col in PCA_COLS.items():
                v = g(col)
                if not isinstance(v, int) or v < 0:
                    fail(f'{fn}: {lvl} {g("Town/Village")} {k} is not a whole number ({v!r})')
                    v = 0
                c[k] = v
            if c['male'] + c['female'] != c['population']:
                fail(f'{fn}: {lvl} {g("Town/Village")} male + female != population')
            dc, sd, tv = clean_name(g('District')), clean_name(g('Subdistt')), clean_name(g('Town/Village'))
            name = clean_name(g('Name'))
            if lvl == 'DISTRICT':
                d = dists.setdefault(dc, {'code': dc, 'file': fn, 'name': name, 'rows': {}, 'subs': OrderedDict()})
                d['rows'][tru] = c
                continue
            if d is None or dc != d['code']:
                fail(f'{fn}: row before its district row or of another district ({dc})')
                continue
            if lvl == 'SUB-DISTRICT':
                s = d['subs'].setdefault(sd, {'code': sd, 'name': name, 'rows': {}, 'places': []})
                s['rows'][tru] = c
            elif lvl in ('VILLAGE', 'TOWN'):
                if sd not in d['subs']:
                    fail(f'{fn}: {lvl} {tv} before its sub-district row')
                    continue
                want = 'Rural' if lvl == 'VILLAGE' else 'Urban'
                if tru != want:
                    fail(f'{fn}: {lvl} {tv} has TRU {tru}')
                d['subs'][sd]['places'].append({'code': tv, 'k': lvl.lower(), 'name': name, 'c': c})
            else:
                fail(f'{fn}: unknown level {lvl}')
        wb.close()
        if d is None:
            fail(f'{fn}: no DISTRICT row')
    return dists


def dedupe_towns(dists):
    """A town with an outgrowth is printed twice under one code: 'X (M Cl + OG)' (town and outgrowth) and 'X (M Cl)' (town
    alone, a part of the first). Keep the '+ OG' row, which is the one that adds up to the Urban total."""
    for d in dists.values():
        for s in d['subs'].values():
            seen = {}
            for p in s['places']:
                seen.setdefault(p['code'], []).append(p)
            for code, ps in seen.items():
                if len(ps) == 1:
                    continue
                keep = [p for p in ps if '+ OG' in p['name'] or '+OG' in p['name']]
                if len(keep) != 1 or len(ps) != 2:
                    fail(f'{d["file"]}: town code {code} printed {len(ps)} times and no single "+ OG" row')
                    continue
                drop = [p for p in ps if p is not keep[0]][0]
                s['places'].remove(drop)
                note(f'town {code}: kept "{keep[0]["name"]}" ({keep[0]["c"]["population"]}), left out "{drop["name"]}" ({drop["c"]["population"]}), a part of it')


def check_census(dists):
    """Census arithmetic: places add up to their sub-district (Rural = villages, Urban = towns), sub-districts to the district."""
    total = 0
    for d in dists.values():
        t = d['rows'].get('Total')
        if not t:
            fail(f'{d["file"]}: no district Total row')
            continue
        total += t['population']
        sums = {}
        for s in d['subs'].values():
            for tru in ('Total', 'Rural', 'Urban'):
                if tru not in s['rows']:
                    fail(f'{d["file"]}: sub-district {s["code"]} has no {tru} row')
            rural = add({}, {k: 0 for k in COUNT_KEYS})
            urban = add({}, {k: 0 for k in COUNT_KEYS})
            for p in s['places']:
                add(rural if p['k'] == 'village' else urban, p['c'])
            for k in COUNT_KEYS:
                r, u, tt = s['rows']['Rural'][k], s['rows']['Urban'][k], s['rows']['Total'][k]
                if rural[k] != r or urban[k] != u or r + u != tt:
                    fail(f'{d["file"]}: sub-district {s["code"]} {k}: villages {rural[k]} / Rural {r}, towns {urban[k]} / Urban {u}, Total {tt}')
            add(sums, s['rows']['Total'])
        for k in COUNT_KEYS:
            if sums.get(k) != t[k]:
                fail(f'{d["file"]}: sub-districts add up to {sums.get(k)} {k}, the district row says {t[k]}')
    if total != STATE_POP:
        fail(f'Census districts add up to {total}, not {STATE_POP}')
    return total


# ----------------------------------------------------------------------------------------------------------- CEO lists
def split_res(s):
    s = clean_name(s)
    m = re.match(r'^(.*?)\s*\((SC|ST)\)$', s)
    return (m.group(1), m.group(2)) if m else (s, '')


def parse_ceo_pcs(text):
    """CEO 'District wise List of Parliamentary Constituencies' -> {pc: {'name', 'res', 'acs': [(ac, name, res, district)]}}."""
    pcs, cur_pc, cur_d, last = OrderedDict(), None, None, None
    for line in text.split('\n'):
        s = line.strip()
        if not s or 'District wise List' in s or s.startswith('Parliamentary Constituency'):
            continue
        m = re.match(r'^(\d{1,2})\s+-\s+(.+?)\s{2,}(\S.*?)\s{2,}(\d{1,3})\s+-\s+(.+)$', line)
        if m:
            cur_pc, cur_d = int(m.group(1)), m.group(3).strip()
            pcs.setdefault(cur_pc, {'name': m.group(2), 'acs': []})
            last = [int(m.group(4)), m.group(5).strip(), cur_d]
            pcs[cur_pc]['acs'].append(last)
            continue
        m = re.match(r'^\s+(\S.*?)\s{2,}(\d{1,3})\s+-\s+(.+)$', line)
        if m and cur_pc:
            cur_d = m.group(1).strip()
            last = [int(m.group(2)), m.group(3).strip(), cur_d]
            pcs[cur_pc]['acs'].append(last)
            continue
        m = re.match(r'^\s+(\d{1,3})\s+-\s+(.+)$', line)
        if m and cur_pc:
            last = [int(m.group(1)), m.group(2).strip(), cur_d]
            pcs[cur_pc]['acs'].append(last)
            continue
        indent = len(line) - len(line.lstrip())
        if indent < 5 and re.fullmatch(r'\((SC|ST)\)', s) and cur_pc:
            pcs[cur_pc]['name'] += ' ' + s
        elif indent > 20 and last:
            last[1] += ' ' + s
        else:
            fail(f'CEO_MH_PCs.pdf: line not understood: {s[:60]}')
    out = OrderedDict()
    for no, p in pcs.items():
        n, r = split_res(p['name'])
        out[no] = {'name': n, 'res': r, 'acs': [(a, *split_res(nm), d) for a, nm, d in p['acs']]}
    return out


def parse_ceo_acs(text):
    """CEO 'District wise List of Assembly Constituencies' -> ({ac: (name, res)}, [(district label, ac on the same line or None)])."""
    acs, labels, last = {}, [], None
    for line in text.split('\n'):
        s = line.strip()
        if not s or 'District wise List' in s or s.startswith('District Name'):
            continue
        m = re.match(r'^(.*?)\s*(\d{1,3})\s+-\s+(.+)$', line)
        if m:
            last = int(m.group(2))
            acs[last] = split_res(m.group(3))
            if m.group(1).strip():
                labels.append((m.group(1).strip(), last))
        elif len(line) - len(line.lstrip()) > 12 and last:
            acs[last] = split_res(acs[last][0] + ' ' + s + (f' ({acs[last][1]})' if acs[last][1] else ''))
        else:
            labels.append((s, None))
    return acs, labels


# ----------------------------------------------------------------------------------------------------------- Order 2008
WATERMARK = re.compile(r'\s{3,}(e|od|aC|di|In)\s*$')  # India Code stamp letters scattered over the pages


def parse_order(text):
    """Maharashtra schedule -> ({ac: {'district': (no, NAME), 'extent': text}}, {pc: [ac numbers]})."""
    lines = text.split('\n')
    start = next((i for i, l in enumerate(lines) if re.fullmatch(r'\s*SCHEDULE\s*-\s*XVII\s*', l)
                  and 'MAHARASHTRA' in ' '.join(lines[i + 1:i + 4])), None)
    if start is None:
        fail('Delimitation_Order_2008.pdf: Maharashtra schedule (SCHEDULE - XVII) not found')
        return {}, {}
    end = next(i for i in range(start + 1, len(lines)) if re.fullmatch(r'\s*SCHEDULE\s*-\s*XVIII\s*', lines[i]))
    clean = [WATERMARK.sub('', l.rstrip()) for l in lines[start:end]
             if not re.fullmatch(r'\s*(e|od|aC|di|In|\d{3})?\s*', l)]
    pb = next(i for i, l in enumerate(clean) if 'PART B' in l)
    acs, dist = OrderedDict(), None
    for l in clean[:pb]:
        m = re.match(r'\s*(\d+)\s*[–-]\s*DISTRICT\s*:?\s*(.+?)\s*$', l) or re.match(r'\s*(\d+)\s*[–-]\s*DISTRICT\s+(\S.*?)\s*$', l)
        if m:
            dist = (int(m.group(1)), m.group(2).strip())
            continue
        # Two columns: "No. & Name" on the left (it may wrap: "Nagpur South" / "West"), "Extent" on the right.
        m = re.match(r'^(\d{1,3})\s*[–\-.]\s*(.*)$', l)
        if m and dist and int(m.group(1)) == len(acs) + 1:
            acs[int(m.group(1))] = a = {'district': dist, 'left': [], 'right': []}
            l = ' ' * 6 + m.group(2)
        elif not acs:
            continue
        a = acs[len(acs)]
        indent = len(l) - len(l.lstrip())
        parts = re.split(r'\s{2,}', l.strip(), maxsplit=1)
        if indent < 12 and len(parts) == 2:
            a['left'].append(parts[0])
            a['right'].append(parts[1])
        elif indent < 12 and not re.search(r'Tehsil|Tahsil|Corp|Ward|Circle', l):
            a['left'].append(l.strip())
        else:
            a['right'].append(l.strip())
    for a in acs.values():
        a['name'] = re.sub(r'\s+', ' ', ' '.join(a.pop('left')))
        a['extent'] = re.sub(r'\s+', ' ', ' '.join(a.pop('right'))).replace('–', '-')
    pcs, cur = OrderedDict(), None
    body = []
    for l in clean[pb + 2:]:
        if l.strip().startswith('NOTE'):
            break
        m = re.match(r'^\s{0,3}(\d{1,2})\s*[.\-–]\s+(\S.*)$', l)
        if m and int(m.group(1)) == len(pcs) + 1:
            cur = int(m.group(1))
            pcs[cur] = []
            body = pcs[cur]
            l = m.group(2)
        if cur:
            body.append(l)
    for no in pcs:
        t = re.sub(r'\s+', ' ', ' '.join(pcs[no]))
        pcs[no] = [int(x) for x in re.findall(r'(?<![\d(])(\d{1,3})\s*[.\-]?\s*(?=[A-Z])', t)]
    return acs, pcs


def order_talukas(ac_no, extent, subs, alias, towns):
    """Talukas named in one AC's extent: whole tehsils, 'Tehsil (Part)' / 'Tehsil (excluding ...)', and the taluka of every
    municipal corporation or cantonment whose wards are listed (a city part makes its taluka a part).
    subs: {sub-district code: census name} of the AC's 2008 district; alias: {order spelling: code}; towns: Census towns of
    the district [(code, name, sub-district)]. Returns [(sub-district code, part)] in the Order's sequence."""
    names = {n: c for c, n in subs.items()}
    names.update(alias)
    found, taken = [], []
    for n in sorted(names, key=len, reverse=True):
        pat = r'(?<![A-Za-z\-])' + re.escape(n).replace(r'\ ', r'\s*') + r'\s*(?:Tehsil|Tahsil)(\s*\(?\s*(?:Part|excluding))?'
        for m in re.finditer(pat, extent, flags=re.I):
            if any(a <= m.start() < b for a, b in taken):
                continue
            taken.append((m.start(), m.end()))
            found.append((m.start(), names[n], 1 if m.group(1) else 0))
    for m in re.finditer(r'Tehsil|Tahsil', extent):
        if not any(a <= m.start() < b for a, b in taken):
            fail(f'AC {ac_no}: tehsil not matched near "{extent[max(0, m.start() - 30):m.end()]}"')
    # Cities: "<city> (M. Corp.)", "<city> M.Corp.", "Pune Municipal Corp.", cantonments. "Ward No. x of PMC" after a
    # village name is not a city part: those villages are villages of their tehsil in Census 2011.
    city_alias = {'ahmednagar': 'ahmadnagar', 'khadki': 'kirkee'}
    for m in re.finditer(r'\(?\s*M\.?\s*Corp|Municipal\s+Corp|Cantonment|\(C\.?\s*B\.?\)', extent):
        before = re.findall(r'[A-Za-z]+', extent[max(0, m.start() - 40):m.start()])
        if not before:
            fail(f'AC {ac_no}: city before "{extent[m.start():m.start() + 20]}" not read')
            continue
        hit = None
        kind = 'CB' if re.search(r'Cantonment|C\.?\s*B', m.group(0)) else 'MCorp'
        for word in reversed(before[-4:]):
            w = city_alias.get(word.lower(), word.lower())
            cand = [t for t in towns if key(t[1]).startswith(w) and kind in t[1].replace(' ', '')]
            if cand:
                hit = cand[0]
                break
        if not hit:
            fail(f'AC {ac_no}: no Census town for "{" ".join(before[-4:])} {m.group(0)}"')
            continue
        found.append((m.start(), hit[2], 1))
    out = OrderedDict()
    for _, code, part in sorted(found):
        out[code] = max(out.get(code, 0), part)
    return list(out.items())


# ----------------------------------------------------------------------------------------------------------- build
def main(raw, out):
    srcs = read_sources(raw)
    dists = read_census(raw)
    dedupe_towns(dists)
    check_census(dists)
    if len(dists) != 35:
        fail(f'{len(dists)} Census districts read, 35 expected')

    ceo_pcs = parse_ceo_pcs(pdf_text(os.path.join(raw, 'CEO_MH_PCs.pdf')))
    ceo_acs, ceo_labels = parse_ceo_acs(pdf_text(os.path.join(raw, 'CEO_MH_ACs.pdf')))
    order_acs, order_pcs = parse_order(pdf_text(os.path.join(raw, 'Delimitation_Order_2008.pdf')))

    hand_d = read_csv('districts.csv')
    hand_ac = {int(r['no']): r for r in read_csv('ac.csv')}
    hand_pc = {int(r['no']): r for r in read_csv('pc.csv')}
    alias = defaultdict(dict)
    for r in read_csv('tehsil_alias.csv'):
        alias[r['c11_district']][r['order_name']] = r['c11_subdistrict']
    names_mr = {r['id']: r for r in read_csv('names_mr.csv')}

    # Districts of today: CEO name -> hand row; Census code -> rows (517 is Thane and Palghar).
    by_ceo = {r['ceo']: r for r in hand_d}
    by_c11 = defaultdict(list)
    for r in hand_d:
        by_c11[r['c11']].append(r)
    if len(hand_d) != 36 or len({r['id'] for r in hand_d}) != 36:
        fail('districts.csv must have 36 rows with different ids')
    for r in hand_d:
        if r['c11'] not in dists:
            fail(f'districts.csv: {r["id"]} Census code {r["c11"]} not in the Census files')
        if r['id'] != 'MH-D-' + slug(r['id'][5:]):
            fail(f'districts.csv: id {r["id"]} is not a slug')

    # ACs and PCs: CEO lists (today's districts, PC of each AC) checked against the Order and the hand tables.
    ac_rows = {}
    for pc_no, p in ceo_pcs.items():
        for ac_no, nm, res, dname in p['acs']:
            if ac_no in ac_rows:
                fail(f'CEO PC list: AC {ac_no} printed twice')
            if dname not in by_ceo:
                fail(f'CEO PC list: district "{dname}" not in districts.csv')
                continue
            ac_rows[ac_no] = {'no': ac_no, 'pc': pc_no, 'd': by_ceo[dname]['id'], 'ceo_name': nm, 'ceo_res': res}
    if sorted(ac_rows) != list(range(1, 289)):
        fail(f'CEO PC list: ACs read {len(ac_rows)}, not 1 to 288 once each')
    if sorted(ceo_pcs) != list(range(1, 49)):
        fail('CEO PC list: PCs are not 1 to 48')
    if sorted(ceo_acs) != list(range(1, 289)):
        fail('CEO AC list: ACs are not 1 to 288')
    if sorted(hand_ac) != list(range(1, 289)) or sorted(hand_pc) != list(range(1, 49)):
        fail('ac.csv / pc.csv must list ACs 1 to 288 and PCs 1 to 48')
    if sorted(order_acs) != list(range(1, 289)):
        fail(f'Order Part A: {len(order_acs)} ACs read')
    differ = []
    for no, a in sorted(ac_rows.items()):
        h = hand_ac.get(no, {})
        if ceo_acs.get(no, ('', ''))[1] != a['ceo_res'] or h.get('res') != a['ceo_res']:
            fail(f'AC {no}: reservation differs (AC list {ceo_acs.get(no)}, PC list {a["ceo_res"]}, Order {h.get("res")})')
        if key(ceo_acs.get(no, ('', ''))[0]) != key(a['ceo_name']):
            note(f'AC {no}: the two CEO lists spell it "{ceo_acs.get(no, ("", ""))[0]}" and "{a["ceo_name"]}"')
        if key(h.get('en', '')) != key(a['ceo_name']):
            differ.append(f'{no} {h.get("en")} (CEO: {a["ceo_name"]})')
        printed = (order_acs[no]['name'] + ' ' + order_acs[no]['extent'][:50]) if no in order_acs else ''
        if no in order_acs and not all(key(w) in key(printed) for w in re.findall(r'[A-Za-z]+', h.get('en', ''))):
            fail(f'AC {no}: ac.csv name "{h.get("en")}" not found in the Order ("{order_acs[no]["name"]}")')
        if no in order_acs and ('(' + h.get('res', '') + ')' in printed) != bool(h.get('res')):
            fail(f'AC {no}: ac.csv reservation "{h.get("res")}" not as in the Order ("{order_acs[no]["name"]}")')
    note('AC names: the Order\'s spelling is used; the CEO list differs for ' + '; '.join(differ))
    for no, p in ceo_pcs.items():
        h = hand_pc.get(no, {})
        if h.get('res') != p['res'] or key(h.get('en', '')) != key(p['name']):
            fail(f'PC {no}: pc.csv "{h.get("en")}" {h.get("res")} differs from CEO "{p["name"]}" {p["res"]}')
        mine = sorted(a[0] for a in p['acs'])
        theirs = sorted(order_pcs.get(no, []))
        if mine != theirs:
            note(f'PC {no}: Order Part B prints segments {theirs}, CEO list {mine} (CEO list used)')
        if len(mine) != 6:
            fail(f'PC {no}: {len(mine)} segments')
    for label, ac in ceo_labels:  # the CEO AC list prints each district once beside its group
        if label not in by_ceo:
            fail(f'CEO AC list: district label "{label}" not in districts.csv')
        elif ac and ac_rows.get(ac, {}).get('d') != by_ceo[label]['id']:
            fail(f'CEO AC list: AC {ac} printed beside {label}, PC list says {ac_rows.get(ac, {}).get("d")}')

    # Talukas named by the Order for each AC (Census 2011 sub-district codes of the AC's 2008 district).
    order_dist = {}  # Order district number -> Census code (the Order numbers the 35 districts in Census order)
    for no, a in order_acs.items():
        dno, dname = a['district']
        c11 = str(496 + dno)
        order_dist[dno] = c11
        if c11 not in dists or (key(dname) != key(dists[c11]['name']) and not any(key(r['ceo']) == key(dname) for r in by_c11[c11])):
            fail(f'Order district {dno} {dname} does not match Census {c11}')
        subs = {sd: s['name'] for sd, s in dists[c11]['subs'].items() if sd != '99999'}
        towns = [(p['code'], p['name'], sd) for sd, s in dists[c11]['subs'].items() for p in s['places'] if p['k'] == 'town']
        a['c11'] = c11
        a['subs'] = order_talukas(no, a['extent'], subs, alias.get(c11, {}), towns)
        if not a['subs']:
            fail(f'AC {no}: no taluka read from the Order')

    # Where the Order's city wards of 2001 are, in Census 2011, villages of another taluka (Pune): ac_taluka_fix.csv.
    for r in read_csv('ac_taluka_fix.csv'):
        a, sd = order_acs.get(int(r['ac'])), r['c11_subdistrict']
        sub = dists.get(a['c11'], {}).get('subs', {}).get(sd) if a else None
        if not sub or key(sub['name']) != key(r['census_name']) or r['action'] not in ('add', 'remove') or not r['src'] or not r['why']:
            fail(f'ac_taluka_fix.csv: row for AC {r["ac"]} {r["census_name"]} does not match the Census or misses action, src, why')
            continue
        have = dict(a['subs'])
        if r['action'] == 'remove' and sd in have:
            a['subs'] = [(x, p) for x, p in a['subs'] if x != sd]
        elif r['action'] == 'add' and sd not in have:
            a['subs'].append((sd, 1 if r['part'] == '1' else 0))
        else:
            fail(f'ac_taluka_fix.csv: AC {r["ac"]} {r["action"]} {r["census_name"]} no longer fits the Order ({a["subs"]})')
            continue
        note(f'AC {r["ac"]}: {r["action"]} {r["census_name"]}{" (part)" if r["part"] == "1" else ""} by ac_taluka_fix.csv')

    # Thane 2011 talukas go to Palghar when a Palghar AC (CEO list) covers them, wholly or in part.
    palghar_sd = set()
    for no, a in order_acs.items():
        if ac_rows.get(no, {}).get('d') == 'MH-D-palghar':
            palghar_sd |= {sd for sd, _ in a['subs']}
    note('Palghar talukas (Census 2011 Thane talukas named by ACs 128 to 133): ' +
         ', '.join(dists['517']['subs'][sd]['name'] for sd in sorted(palghar_sd)))

    def district_of(c11, sd):
        rows = by_c11[c11]
        if c11 == '517':
            return next(r for r in rows if r['id'] == ('MH-D-palghar' if sd in palghar_sd else 'MH-D-thane'))
        return rows[0]

    # Taluka ids and rows.
    taluka_id, talukas = {}, OrderedDict()
    for c11, d in dists.items():
        for sd, s in d['subs'].items():
            dr = district_of(c11, sd)
            en = dr['en'] if sd == '99999' else s['name']  # Mumbai and Mumbai Suburban: one Census area, named after the district
            tid = f'{dr["id"].replace("MH-D-", "MH-T-")}-{slug(dr["id"][5:] if sd == "99999" else s["name"])}'
            if tid in talukas:
                fail(f'taluka id {tid} twice')
            taluka_id[(c11, sd)] = tid
            talukas[tid] = {'id': tid, 'd': dr['id'], 'en': en, 'c11': (c11, sd), 'census': s}

    # Every taluka in some AC; a whole taluka in exactly one AC; a part taluka in two or more.
    uses = defaultdict(list)
    for no, a in order_acs.items():
        for sd, part in a['subs']:
            uses[taluka_id[(a['c11'], sd)]].append((no, part))
    for tid in talukas:
        u = uses.get(tid, [])
        if not u:
            fail(f'{tid}: in no AC of the Order')
        elif any(p == 0 for _, p in u) and len(u) > 1:
            fail(f'{tid}: whole in one AC but also in others {u}')
        elif all(p == 1 for _, p in u) and len(u) < 2:
            fail(f'{tid}: part in AC {u[0][0]} but in no other AC')

    def names(rid, en, c11=''):
        m = names_mr.get(rid)
        if not m or not m['mr']:
            fail(f'{rid}: no Marathi name in names_mr.csv')
            return {'en': en, 'mr': en}, 'typed'
        if key(m['en']) != key(en) or m['c11'] != c11:
            fail(f'{rid}: names_mr.csv says "{m["en"]}" ({m["c11"]}), the build says "{en}" ({c11})')
        if m['src'] not in ('typed', 'lgd') or not re.search(r'[\u0900-\u097F]', m['mr']):
            fail(f'{rid}: names_mr.csv src must be typed or lgd and mr in Devanagari')
        return {'en': en, 'mr': m['mr']}, m['src']

    # ---------------------------------------------------------------- rows of index.json
    areas, tfiles = [], {}
    dfig = {}
    for tid, t in talukas.items():
        dfig.setdefault(t['d'], {})
        add(dfig[t['d']], t['census']['rows']['Total'])
    for r in hand_d:
        c = dfig.get(r['id'], {})
        census_total = dists[r['c11']]['rows']['Total']
        if r['c11'] != '517' and any(c.get(k) != census_total[k] for k in COUNT_KEYS):
            fail(f'{r["id"]}: talukas do not add up to the Census district row')
        n, mr_src = names(r['id'], r['en'], r['c11'])
        row = {'id': r['id'], 'k': 'district', 'n': n}
        if r['alt']:
            row['alt'] = r['alt'].split('|')
        row.update({'mr_src': mr_src, 'f': figures(c), 'fy': '2011', 'fs': 'census2011',
                    'src': ['census2011', 'ceo_mh'] + (['delim2008'] if r['c11'] == '517' else [])})
        areas.append(row)
    for tid, t in talukas.items():
        n, mr_src = names(tid, t['en'], '-'.join(t['c11']))
        row = {'id': tid, 'k': 'taluka', 'd': t['d'], 'n': n, 'mr_src': mr_src, 'f': figures(t['census']['rows']['Total']),
               'fy': '2011', 'fs': 'census2011', 'src': ['census2011'] + (['delim2008', 'ceo_mh'] if t['c11'][0] == '517' else []),
               'file': f't/{tid}.json'}
        areas.append(row)
    pc_d = defaultdict(list)
    for no in sorted(ac_rows):
        a = ac_rows[no]
        if a['d'] not in pc_d[a['pc']]:
            pc_d[a['pc']].append(a['d'])
    for no in sorted(hand_pc):
        h = hand_pc[no]
        n, mr_src = names(f'MH-PC-{no}', h['en'])
        areas.append({'id': f'MH-PC-{no}', 'k': 'pc', 'no': no, 'n': n, 'mr_src': mr_src, 'res': h['res'], 'd': pc_d[no],
                      'src': ['delim2008', 'ceo_mh']})
    for no in sorted(hand_ac):
        h, a, o = hand_ac[no], ac_rows.get(no, {}), order_acs.get(no, {})
        n, mr_src = names(f'MH-AC-{no}', h['en'])
        t = [{'id': taluka_id[(o['c11'], sd)], **({'part': 1} if part else {})} for sd, part in o.get('subs', [])]  # part?: 1 (geoTypes)
        areas.append({'id': f'MH-AC-{no}', 'k': 'ac', 'no': no, 'n': n, 'mr_src': mr_src, 'res': h['res'], 'd': a.get('d'),
                      'pc': f'MH-PC-{a.get("pc")}', 't': t, 'src': ['delim2008', 'ceo_mh']})

    # ---------------------------------------------------------------- village and town files (one per taluka)
    seen_codes = defaultdict(int)
    for tid, t in talukas.items():
        places = []
        for p in t['census']['places']:
            seen_codes[p['code']] += 1
            c = f'C11-{p["code"]}' + (f'@{seen_codes[p["code"]]}' if seen_codes[p['code']] > 1 else '')
            if seen_codes[p['code']] > 1:
                note(f'town {p["code"]} {p["name"]} is split: part {seen_codes[p["code"]]} under {tid} as {c}')
            places.append({'c': c, 'k': p['k'], 'p': tid, 'n': {'en': p['name']}, 'f': figures(p['c'])})
        tfiles[tid] = {'v': 1, 'state': 'MH', 'id': tid, 'fy': '2011', 'fs': 'census2011', 'src': ['census2011'], 'places': places}

    # ---------------------------------------------------------------- row defaults
    # mr_src, fy, fs and src repeat on almost every row. Each kind's most common value goes once into `defaults`; a row keeps
    # the key only when its value differs. A reader fills a row in as {...defaults[row.k], ...row} (REVIEW 6.3 size limit).
    defaults = OrderedDict()
    for kind in ('district', 'taluka', 'pc', 'ac'):
        rows, dk = [r for r in areas if r['k'] == kind], OrderedDict()
        for f in DEFAULT_KEYS:
            vals = [json.dumps(r[f]) for r in rows if f in r]
            if not vals:
                continue
            if len(vals) != len(rows):
                fail(f'{kind} rows: {f} on some rows only, so it cannot have a default')
            dk[f] = json.loads(Counter(vals).most_common(1)[0][0])
        for r in rows:
            for f, v in dk.items():
                if r.get(f) == v:
                    del r[f]
        defaults[kind] = dk

    # ---------------------------------------------------------------- sources block and index
    read_on = lambda names_: max(srcs[x]['at'][:10] for x in names_ if x in srcs)
    pca_files = [f'PCA_TV_27{dd:02d}.xlsx' for dd in range(1, 36)]
    sources = OrderedDict([
        ('census2011', {'en': 'Census of India 2011, Primary Census Abstract, town and village level, Maharashtra (35 district files)',
                        'mr': 'भारताची जनगणना 2011, प्राथमिक जनगणना गोषवारा, गाव व शहर स्तर, महाराष्ट्र (35 जिल्ह्यांच्या फाइल)',
                        'url': 'https://censusindia.gov.in/nada/index.php/catalog',
                        'urls': [srcs[f]['url'] for f in pca_files if f in srcs], 'read_on': read_on(pca_files)}),
        ('delim2008', {'en': 'Delimitation of Parliamentary and Assembly Constituencies Order, 2008 (Schedule XVII, Maharashtra)',
                       'mr': 'संसदीय व विधानसभा मतदारसंघ परिसीमन आदेश, 2008 (अनुसूची XVII, महाराष्ट्र)',
                       'url': srcs.get('Delimitation_Order_2008.pdf', {}).get('url', ''),
                       'urls': [u for u in [srcs.get('Delimitation_Order_2008.pdf', {}).get('page', '')] if u],
                       'read_on': read_on(['Delimitation_Order_2008.pdf'])}),
        ('ceo_mh', {'en': 'Chief Electoral Officer, Maharashtra: district-wise lists of Assembly and Parliamentary constituencies',
                    'mr': 'मुख्य निवडणूक अधिकारी, महाराष्ट्र: जिल्हानिहाय विधानसभा व लोकसभा मतदारसंघांची यादी',
                    'url': srcs.get('CEO_MH_ACs.pdf', {}).get('url', ''),
                    'urls': [srcs[f]['url'] for f in ('CEO_MH_PCs.pdf',) if f in srcs],
                    'read_on': read_on(['CEO_MH_ACs.pdf', 'CEO_MH_PCs.pdf'])}),
    ])
    index = OrderedDict([('v', 1), ('state', 'MH'), ('updated', max(s['read_on'] for s in sources.values())), ('level', 'talukas'),
                         ('sources', sources)] + ([('defaults', defaults)] if any(defaults.values()) else []) + [('areas', areas)])

    # ---------------------------------------------------------------- totals and sizes
    dpop = sum(r['f']['population'] for r in areas if r['k'] == 'district')
    if dpop != STATE_POP:
        fail(f'districts add up to {dpop}, not {STATE_POP}')
    dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')) + '\n'
    idx = dump(index).encode()
    if len(idx) > INDEX_MAX:
        fail(f'index.json is {len(idx)} bytes, over the {INDEX_MAX} of the contract')
    tdata = {tid: dump(o).encode() for tid, o in tfiles.items()}
    for tid, b in tdata.items():
        if len(b) > TALUKA_MAX:
            fail(f't/{tid}.json is {len(b)} bytes, over {TALUKA_MAX}')

    # ---------------------------------------------------------------- report and write
    kinds = defaultdict(int)
    for r in areas:
        kinds[r['k']] += 1
    places = [p for o in tfiles.values() for p in o['places']]
    print(f'districts {kinds["district"]}, talukas {kinds["taluka"]}, ACs {kinds["ac"]}, PCs {kinds["pc"]}, '
          f'villages {sum(p["k"] == "village" for p in places)}, towns {sum(p["k"] == "town" for p in places)} '
          f'(rows; {len({p["c"].split("@")[0] for p in places if p["k"] == "town"})} town codes)')
    print(f'state population {dpop}; index.json {len(idx)} bytes; taluka files {len(tdata)}, '
          f'largest {max(len(b) for b in tdata.values())} bytes, all {sum(len(b) for b in tdata.values())} bytes')
    print(f'ACs SC {sum(r.get("res") == "SC" for r in areas if r["k"] == "ac")}, ST {sum(r.get("res") == "ST" for r in areas if r["k"] == "ac")}; '
          f'PCs SC {sum(r.get("res") == "SC" for r in areas if r["k"] == "pc")}, ST {sum(r.get("res") == "ST" for r in areas if r["k"] == "pc")}; '
          f'AC taluka links {sum(len(r["t"]) for r in areas if r["k"] == "ac")} ({sum(t.get("part", 0) for r in areas if r["k"] == "ac" for t in r["t"])} part)')
    for n in notes:
        print('note:', n)
    for p in problems:
        print('PROBLEM:', p)
    if problems:
        print(f'{len(problems)} problems; nothing written')
        return 1
    os.makedirs(out, exist_ok=True)
    tdir = os.path.join(out, 't')
    if os.path.isdir(tdir):
        shutil.rmtree(tdir)
    os.makedirs(tdir)
    with open(os.path.join(out, 'index.json'), 'wb') as f:
        f.write(idx)
    for tid, b in tdata.items():
        with open(os.path.join(tdir, f'{tid}.json'), 'wb') as f:
            f.write(b)
    print(f'written to {out}')
    return 0


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1], sys.argv[2]))
