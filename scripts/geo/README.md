# Maharashtra places and Census figures (`public/geo/mh`)

The ready list of places that the positions screens read: today's 36 districts, the Census 2011 talukas under them, the 48 Lok Sabha
(PC) and 288 Vidhan Sabha (AC) constituencies, and every Census 2011 village and town. Built by hand from official files only; the app
never runs these scripts. File contract: design REVIEW section 6.3 and `shared/geoTypes.ts`.

## Files

| File | What it is |
| --- | --- |
| `public/geo/mh/index.json` | One file with every district, taluka, PC and AC (729 rows), Census 2011 figures on districts and talukas, and the `sources` block. |
| `public/geo/mh/t/<taluka id>.json` | One file per taluka (357): every village and town of the taluka with its Census 2011 figures. The taluka row of the index points to it with `file`. |
| `scripts/geo/build_v1.py` | The build. Reads the official files, checks them, writes the two kinds of file above and prints a report. |
| `scripts/geo/check-geo.mjs` | The check (Node, no packages). Every invariant of REVIEW 6.2 and the size limits. Exit code 1 on any failure. |
| `scripts/geo/hand/districts.csv` | Today's 36 districts: id, English name as the CEO list prints it, other names (`alt`), Census 2011 district code, the CEO spelling, source. |
| `scripts/geo/hand/ac.csv`, `pc.csv` | Number, English name (the Order's spelling) and reservation of the 288 ACs and 48 PCs, read from the Delimitation Order 2008. The build checks them against the Order and the CEO lists. |
| `scripts/geo/hand/ac_taluka_fix.csv` | Two AC-to-taluka links that the Order's Pune city wards of 2001 get wrong in Census 2011 terms (AC 203 has no part of Pune City, AC 213 also has part of Haveli), each with its reason and sources. The build fails if a row no longer fits what it reads from the Order. |
| `scripts/geo/hand/tehsil_alias.csv` | Where the Order spells a tehsil differently from Census 2011 (Taloda / Talode, Beed / Bid, ...): Order spelling to Census sub-district code, with the ACs where the spelling appears. |
| `scripts/geo/hand/names_mr.csv` | The Marathi name of every row of the index (`id, c11, en, mr, src`). `src` is `typed` today; the LGD join will make it `lgd`. `c11` is the Census code of districts and talukas (district, or district-subdistrict). |

Rows of `index.json`: districts first, then talukas (Census order), then PCs, then ACs. Village rows: `{c: "C11-<6-digit code>",
k: "village" | "town", p: <taluka id>, n: {en}, f}`; the source of every village row is the file's own `src` (`census2011`).

`defaults` (top of `index.json`): `mr_src`, `fy`, `fs` and `src` are the same on almost every row of a kind, so each kind's value is
written once there and a row carries the key only when its value differs (today only Thane, Palghar and their 15 talukas, whose `src`
adds `delim2008` and `ceo_mh`). Read a row as `{ ...index.defaults[row.k], ...row }` (`geoRow()` once the types below are in). This keeps
the index under the contract's 200 KB; the per-taluka files already work this way (`fy`, `fs`, `src` once per file).

Ids (never change; a rename changes `n` only):
- districts `MH-D-<slug of today's English name>`, for example `MH-D-chhatrapati-sambhajinagar`;
- talukas `MH-T-<district slug>-<slug of the Census 2011 sub-district name>`, for example `MH-T-nashik-niphad`;
- `MH-PC-<no>`, `MH-AC-<no>`; villages and towns `C11-<Census 2011 code>`, `@2` on the second part of a town split between talukas.

## Rebuild

The official files are on branch `data/census-raw` (folder `data-raw/mh`, with `SOURCES.txt`). Never copy them into this branch.

```sh
git worktree add /tmp/census-raw data/census-raw          # or any folder holding data-raw/mh
python3 -I scripts/geo/build_v1.py /tmp/census-raw/data-raw/mh public/geo/mh
node scripts/geo/check-geo.mjs                              # or: node scripts/geo/check-geo.mjs <other folder>
```

Needs Python 3 with `openpyxl` and `pdftotext` (poppler). The build checks the size and sha256 of every file against `SOURCES.txt`,
reads the xlsx files as tables and the PDFs as text only, and writes nothing if any check fails (the size limits of the index and
of each taluka file included, the same as `check-geo.mjs`). Its output does not depend on the day
it runs (`updated` is the latest download date in `SOURCES.txt`), so a rebuild from the same files gives the same bytes.

How the build works:
1. Census 2011 PCA town and village files: district, sub-district, village and town rows (WARD rows left out). Where a town has both
   a plain row and a "+ OG" row (with its outgrowths) under the same code, the "+ OG" row is kept (it includes the other). Every village and
   town total is checked against its sub-district's Rural and Urban rows, and every sub-district against its district.
2. CEO lists: the district and the PC of each AC (today's 36 districts). Delimitation Order 2008: each AC's extent (tehsils, "Tehsil
   (Part)", city wards) and each PC's segments. The two are checked against each other and against `ac.csv` / `pc.csv`.
3. Talukas of each AC from the Order's extent: a named tehsil is a whole taluka, or `part: 1` with "(Part)" / "(excluding ...)";
   wards of a municipal corporation or cantonment make the taluka of that Census town a part. Every taluka is in some AC, a whole
   taluka in one AC only, a part taluka in two or more. `ac_taluka_fix.csv` then corrects the two Pune links (see Known gaps).
4. Palghar (made from Thane in 2014): the Census 2011 Thane talukas that the CEO list's Palghar ACs (128 to 133) name in the Order
   go to Palghar, the rest stay in Thane. Thane and Palghar figures are added up from their talukas.
5. Mumbai City and Mumbai Suburban are one Census area each, without sub-districts: each has one taluka row named after the district,
   holding its single town row (Greater Mumbai is one Census town split over the two: `C11-802794` and `C11-802794@2`).

## How the LGD join will work

The Local Government Directory lists (districts, sub-districts, villages, with Marathi names and today's talukas) are not in the raw
set yet. When the owner adds them to `data/census-raw`, a reader in the build will:
1. Join on the Census 2011 codes that LGD carries for districts, sub-districts and villages: `c11` in `names_mr.csv` for districts and
   talukas, the `C11-` code of each village row.
2. Replace `n.mr` of districts and talukas with the LGD name, set `src` to `lgd` in `names_mr.csv` (the build then writes `mr_src: "lgd"`
   into `defaults` of districts and talukas, and `"typed"` only on a row LGD does not have), and add `n.mr` to village and town rows.
   AC and PC names stay typed (LGD has no constituencies).
3. Take today's English names of districts and talukas from LGD into `n.en`, moving the old name or the Census spelling to `alt`:
   Chhatrapati Sambhajinagar, Ahilyanagar, Dharashiv, and talukas such as Akole (Census "Akola"), Gaganbawada (Census "Bavda"), Beed,
   Majalgaon, Kamthi, Maval. Ids do not change.
4. Add the talukas made after 2011 as new rows with new ids, and move their villages to them (`p` changes, `c` stays). No existing
   id changes; the Census figures of a new taluka are the sum of its villages and towns.
5. Add `lgd` to `sources` with the URL and download date from `SOURCES.txt`.

## Known gaps

- `index.json` is 194,940 bytes, about 5 KB under the 200 KB limit (with every key on every row it was 236,784). The figures (ten keys
  on 393 rows, about 65 KB), names (37 KB), taluka links of ACs (22 KB) and `file` and `d` (14 KB each) take most of it. Room for a few
  new talukas and LGD names; codes as attributes on every row (a later step) will need the limit raised or a second file.
- Talukas made after 2011 are missing until the LGD lists come (see above). Mumbai Suburban's three talukas (Andheri, Borivali, Kurla)
  are not Census sub-districts; the file has one taluka row for each Mumbai district.
- Taluka names are the Census 2011 spellings (Bid, Talode, Nagar, Mawal, Manjlegaon, Kamptee, ...), some far from today's usage: Akola
  of Ahilyanagar district is Akole (अकोले; not Akola district), Bavda is Gaganbawada (गगनबावडा). `n.mr` already follows today's usage;
  the Order's spellings are in `tehsil_alias.csv`; LGD will give today's English names (see above).
- Pune: the Order lists Pune city by its wards of 2001; the wards of 130 and up are fringe villages, many of which are villages of
  Haveli or Mulshi again in Census 2011 (the '(N.V.)' villages). `ac_taluka_fix.csv` removes Pune City from AC 203 (wards 157, 159,
  160 match Mulshi's three such villages; Mulshi is whole in AC 203) and adds Haveli (part) to AC 213 (Hadapsar and Manjari Bk). Both
  are read from the Order and the Census file, not from a ward list; still to confirm: AC 212 (ward 150) and AC 210 (wards 161, 162)
  may also touch Haveli, and AC 202's Undri and Ambegaon villages are '(Part)' villages in 2011 (the rest of each is in Pune city).
  The 2001 ward list or the LGD constituency list settles this. Figures do not change (Pune City and Haveli are part talukas in every AC).
- The CEO list addresses (`ceo_mh`) are `http://`: the files were fetched over http because the site's https would not connect from
  command-line tools (`SOURCES.txt`). The build copies the address from `SOURCES.txt`, so a download over https changes it there.
- The renames of Aurangabad, Ahmednagar and Osmanabad are not printed in any file of the raw set: the CEO list prints the old names,
  so `n.en` is the old name and today's name is in `alt`; ids already use today's names.
- Marathi names are typed, not official (`mr_src: "typed"`). Villages and towns have no Marathi name yet.
- AC talukas read from the Order of 2008: a taluka split or renamed since then is not reflected.

## Types (`shared/geoTypes.ts`, to add at merge)

`shared/geoTypes.ts` comes from the interfaces commit (r5/step0) and is not on this branch. The files use a few keys it does not have
yet; these additions (nothing renamed or removed) describe them:

```ts
export type GeoSource = { en: string; mr: string; hi?: string; url: string; urls?: string[]; read_on: string }; // + urls
// GeoArea, after n:
  alt?: string[];            // other names, for example today's name of a renamed district
  mr_src?: 'typed' | 'lgd';  // where n.mr came from
// GeoIndex, after sources:
  defaults?: Partial<Record<GeoKind, Pick<GeoArea, 'mr_src' | 'fy' | 'fs' | 'src'>>>;
export const geoRow = (idx: GeoIndex, a: GeoArea): GeoArea => ({ ...idx.defaults?.[a.k], ...a });
export type GeoPlace = { c: string; k: 'village' | 'town'; p: string; n: { en: string; mr?: string }; f?: GeoFigures };
export type GeoPlacesFile = { v: 1; state: string; id: string; fy: string; fs: string; src: string[]; places: GeoPlace[] };
```
