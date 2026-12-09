# Maharashtra places and Census figures (`public/geo/mh`)

The ready list of places that the positions screens read: today's 36 districts, the Census 2011 talukas under them, the 48 Lok Sabha
(PC) and 288 Vidhan Sabha (AC) constituencies, and every Census 2011 village and town, with today's names and Marathi names from the
Local Government Directory (LGD). Built by hand from official files only; the app never runs these scripts. File contract: design
REVIEW section 6.3 and `shared/geoTypes.ts`.

## Files

| File | What it is |
| --- | --- |
| `public/geo/mh/index.json` | One file with every district, taluka, PC and AC (729 rows), Census 2011 figures on districts and talukas, and the `sources` block. |
| `public/geo/mh/t/<taluka id>.json` | One file per taluka (357): every village and town of the taluka with its Census 2011 figures. The taluka row of the index points to it with `file`. |
| `scripts/geo/build_v1.py` | The build. Reads the official files, checks them, writes the two kinds of file above and prints a report (the LGD join with examples included). |
| `scripts/geo/check-geo.mjs` | The check (Node, no packages). Every invariant of REVIEW 6.2, the size limits, Devanagari names, and that no id of `ids_v1.json` is lost. Exit code 1 on any failure. |
| `scripts/geo/ids_v1.json` | The ids of the files as first shipped (built 2026-12-08): 36 districts, 357 talukas with their district, 48 PCs, 288 ACs, and the 44,200 village and town codes of each taluka (as ranges). Never regenerated; see "Ids". |
| `scripts/geo/hand/districts.csv` | Today's 36 districts: id, English name as the CEO list prints it, other names (`alt`), Census 2011 district code, the CEO spelling, source. |
| `scripts/geo/hand/ac.csv`, `pc.csv` | Number, English name (the Order's spelling) and reservation of the 288 ACs and 48 PCs, read from the Delimitation Order 2008. The build checks them against the Order and the CEO lists. |
| `scripts/geo/hand/ac_taluka_fix.csv` | Two AC-to-taluka links that the Order's Pune city wards of 2001 get wrong in Census 2011 terms (AC 203 has no part of Pune City, AC 213 also has part of Haveli), each with its reason and sources. The build fails if a row no longer fits what it reads from the Order. |
| `scripts/geo/hand/tehsil_alias.csv` | Where the Order spells a tehsil differently from Census 2011 (Taloda / Talode, Beed / Bid, ...): Order spelling to Census sub-district code, with the ACs where the spelling appears. |
| `scripts/geo/hand/names_mr.csv` | The names of every row of the index (`id, c11, en, mr, src, alt`). `src` `lgd`: `en` and `mr` are LGD's, as the build reads them (342 rows: renames such as अहिल्यानगर included); `typed` with an LGD row (49 rows: 2 districts, 47 talukas): `en` is LGD's, `mr` the natural Marathi spelling typed before, because LGD's Marathi misspells the same name (शेगाव for Shevgaon, वनी for Wani), and LGD's spelling must be in `alt`; `typed` without an LGD row: the name was typed (the two Mumbai talukas, PCs, ACs). `alt`: the other Marathi spelling (typed before LGD, or LGD's), kept for search. `c11` is the Census code of districts and talukas (district, or district-subdistrict). |

Rows of `index.json`: districts first, then talukas (Census order), then PCs, then ACs. Village rows: `{c: "C11-<6-digit code>",
k: "village" | "town", p: <taluka id>, n: {en, mr?}, f}`; the sources of every village row are the file's own `src` (`census2011`
for the places and figures, `lgd` for the Marathi names where a place has `n.mr`). `n.en` of a village or town is the Census 2011
spelling; `n.mr` is LGD's.

Every row of `index.json` carries all its own keys (`mr_src`, `fy`, `fs`, `src`); there is no defaults block, so a reader uses rows as they
are. The per-taluka files keep `fy`, `fs` and `src` once per file.

Ids (never change; a rename changes `n` only):
- districts `MH-D-<slug of today's English name>`, for example `MH-D-chhatrapati-sambhajinagar`;
- talukas `MH-T-<district slug>-<slug of the Census 2011 sub-district name>`, for example `MH-T-nashik-niphad`;
- `MH-PC-<no>`, `MH-AC-<no>`; villages and towns `C11-<Census 2011 code>`, `@2` on the second part of a town split between talukas.

`ids_v1.json` holds these ids as first shipped, and `check-geo.mjs` fails when one of them is gone, when a taluka is in another
district or when a village or town is in another taluka file (`p`). New ids may be added. A place moved on purpose (a later LGD
step, see "Talukas made after 2011") is listed in its `moved` block as `"C11-<code>": "<new taluka id>"`, with the reason in the commit.
Places an office already saved keep working because they are stored with these codes (`area_places.code`, `parent` = taluka id).

## Rebuild

The official files are on branch `data/census-raw` (folder `data-raw/mh`, with `SOURCES.txt`). Never copy them into this branch.

```sh
git worktree add /tmp/census-raw data/census-raw          # or any folder holding data-raw/mh
python3 -I scripts/geo/build_v1.py /tmp/census-raw/data-raw/mh public/geo/mh
node scripts/geo/check-geo.mjs                              # or: node scripts/geo/check-geo.mjs <other folder>
git worktree remove /tmp/census-raw
```

Needs Python 3 with `openpyxl` and `pdftotext` (poppler). The build checks the size and sha256 of every file against `SOURCES.txt`,
reads the xlsx files as tables, the PDFs as text only and the LGD lists as plain XML cells, and writes nothing if any check fails
(the size limits of the index and of each taluka file included, the same as `check-geo.mjs`). Its output does not depend on the day
it runs (`updated` is the latest download date of the sources in `SOURCES.txt`, today the LGD lists of 2026-12-09), so a rebuild
from the same files gives the same bytes (checked: two runs, same sha256 of every file). It takes about 30 seconds.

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

## Names from the Local Government Directory (LGD)

The owner downloaded LGD's lists on 2026-12-09 ("Download All Entities of State", Maharashtra): `LGD_districts_MH.xls`,
`LGD_subdistricts_MH.xls` and `LGD_villages_MH.xls` (members of `LGD_MH_all_entities.zip`, unchanged). They are Excel 2003 XML
(SpreadsheetML), not binary xls: the build reads them with Python's own XML reader, streaming, row by row, and refuses a file that
declares a DOCTYPE (entities). Columns are found by their header ("Census 2011 Code", "Village Name (In Local)", ...), not by place.
Names are tidied: spaces, and the invisible joiner of typed Devanagari (123 village names; it forces a half letter and stops a typed
search from finding the name; the eyelash ra `र्` + joiner becomes `ऱ्`, its own letter, in 3 names).

How the join works:
1. **Districts** join on their Census 2011 code, and the LGD district must hold exactly the same talukas as ours. Palghar (made in
   2014) has no Census code in LGD: it is the one LGD district whose eight sub-districts are the eight Census Thane talukas our
   build puts in Palghar (so the Palghar split read from the Order and the CEO lists agrees with LGD). Mumbai City is "Mumbai" in LGD.
2. **Talukas** join on the Census 2011 sub-district code; LGD must put each in the same district as ours (it does, all 355).
   The two Mumbai talukas (one Census area per district, no sub-district) have no LGD row and keep their typed names.
3. `n.en` of the 36 districts and 355 talukas is LGD's (`lgd` among the row's `src`), and so is `n.mr` (`mr_src: "lgd"`) except
   on 49 rows where LGD's Marathi misspells the name: there `n.mr` is the Marathi typed before (`mr_src: "typed"`) and LGD's spelling
   is in `alt`. Most drop ण or ळ, change a vowel or read as another place: talukas शेगाव for शेवगाव (Shevgaon; शेगाव is Shegaon taluka
   of Buldhana), वनी for वणी, धारवा for दारव्हा, किनवत for किनवट, गुहाघर for गुहागर, अकर्नी for अक्राणी, जरी जामनी for झरी जामणी, सुरगना
   for सुरगाणा, कालवण for कळवण, बागलण for बागलाण, तलोदा for तळोदा, इगतपूरी for इगतपुरी, मानगाव for माणगाव, पूसद for पुसद, अर्नी for आर्णी,
   केलापूर for केळापूर, बाबूलगाव for बाभुळगाव, देवनी for देवणी, परंडा for परांडा, रहाता for राहाता, त्र्यंबक for त्र्यंबकेश्वर, बुलडाणा for
   बुलढाणा (LGD's own district name); districts गोंदीया for गोंदिया and नंदूरबार for नंदुरबार. Renames (अहिल्यानगर, धाराशिव, छत्रपती
   संभाजीनगर, राजगड, मुंबई) and LGD's longer मुक्ताईनगर(एदलाबाद) and खानापूर stay LGD's. `names_mr.csv` holds the same names and the
   build fails when they no longer fit LGD (an `lgd` row whose names differ, a `typed` row whose English differs or whose `alt` lacks
   LGD's Marathi), so a new LGD download shows its changes there; `check-geo.mjs` fails when two talukas with unlike English names share
   one Marathi name (Shevgaon and Shegaon), while Malegaon and Malegaon, or Seloo and Selu, may.
   The old English name, the Census 2011 spelling and the Marathi typed before go into `alt` (search finds them, and a post saved
   with the old district name still finds its district). 24 English names changed: Aurangabad > Chhatrapati Sambhajinagar,
   Ahmednagar > Ahilyanagar, Osmanabad > Dharashiv, Gondiya > Gondia, Mumbai City > Mumbai; talukas such as Akola > Akole,
   Bavda > Gaganbawada, Bid > Beed, Manjlegaon > Majalgaon, Velhe > Rajgad, Peint > Peth, Basmath > Vasmath, Sailu > Selu.
   AC and PC names stay typed (LGD has no constituencies).
4. **Villages** join on their Census 2011 code: 42,697 of the 43,665 Census villages have an LGD row and 42,658 of them get `n.mr`
   (LGD gives 39 no Marathi name). Where LGD gives one Census code to two villages (6 codes: a village split after 2011), the one
   that kept the code as its own LGD code is used. `p` stays the Census 2011 taluka.
5. **Towns**: a census town (CT) that is still a revenue village is in LGD's village list under the town's Census code: 265 of the
   278 census towns get `n.mr` that way. The 257 rows of statutory towns (M Corp., M Cl, NP, CB) and 13 census towns stay English.
   LGD's list of urban local bodies (in the zip) does not join cleanly: its "Census 2001 Code" column holds Census 2011 town codes and
   its "Census 2011 Code" column holds the type of body; two codes are given to two different bodies (802680 Karanja and Karanja
   Wardha, 802751 Sailu and Seloo); some codes lead to another place (CT Warthi to Mohadi NP); and many Marathi names there are
   letter-by-letter spellings (पूर्ण for Purna, पेन for Pen, वासी-विरार for Vasai-Virar, मोठे मुंबई for Greater Mumbai). A town's
   Marathi name needs a typed list checked by a person (`towns_mr.csv`, design section 4.1); until then Marathi screens show the
   town's English name, as before.
6. `sources.lgd` (en, mr, hi, the download address and date from `SOURCES.txt`) is in the index; `updated` follows it.

The build prints the join both ways: counts, the 6 shared codes, the villages LGD puts in another taluka, 20 Census villages
without an LGD row and 20 LGD villages without a Census code (with the reason where the lists tell it), and 30 villages drawn at
random (fixed seed) with English and Marathi names for a person to read.

### Talukas made after 2011

LGD lists 358 sub-districts. 355 are the Census 2011 sub-districts (same codes); the other three, Andheri, Borivali and Kurla, are
the talukas of Mumbai Suburban, which Census 2011 counts as one area with one town row (part of Greater Mumbai) and no villages. No
taluka of LGD was made from villages of other Census talukas. They are **not added**: they would have no Census figures (the one
town row cannot be split), and the Order of 2008 names Mumbai Suburban's ACs by Census wards, so no AC could be linked to them.
LGD also puts 23 villages in another (older) taluka than Census 2011 (10 Hadgaon villages in Ardhapur, 3 Chikhaldara villages in
Akot and Telhara, and 10 single villages; the build lists them). They are **not moved**: the Order of 2008 placed them in the AC
of their 2011 taluka, so a move would put them in the wrong AC, and the taluka figures are the Census 2011 sums. Follow-up, when
wanted: Mumbai Suburban's three talukas from the LGD ward or village coverage lists, and the 23 villages with an AC check.

## Known gaps

- `index.json` is 241,399 bytes raw (40,426 bytes with `gzip -9`), under its 250 KB limit; the LGD names, `alt` and `lgd` sources
  added 4.6 KB. The largest taluka file is 87,665 bytes (limit 400,000); Marathi names added 1.35 MB to the 357 files (11.5 MB in all).
  Codes as attributes on every row (a later step) may need the limit raised or a second file.
- Mumbai Suburban's three LGD talukas (Andheri, Borivali, Kurla) are not in the file, and 23 villages sit in their 2011 taluka where
  LGD has moved them (see "Talukas made after 2011").
- District and taluka Marathi names: 58 of LGD's 391 differ from the Marathi typed before. 49 are LGD misspellings and keep the
  typed spelling (see the join, point 3); 9 are renames or LGD's longer name and follow LGD. Village Marathi names are LGD's as
  printed (only tidied); a village LGD misspells needs a typed list checked by a person, like the towns.
- Statutory towns (M Corp., M Cl, NP, CB) have no Marathi name (see the join, point 5).
- Pune: the Order lists Pune city by its wards of 2001; the wards of 130 and up are fringe villages, many of which are villages of
  Haveli or Mulshi again in Census 2011 (the '(N.V.)' villages). `ac_taluka_fix.csv` removes Pune City from AC 203 (wards 157, 159,
  160 match Mulshi's three such villages; Mulshi is whole in AC 203) and adds Haveli (part) to AC 213 (Hadapsar and Manjari Bk). Both
  are read from the Order and the Census file, not from a ward list; still to confirm: AC 212 (ward 150) and AC 210 (wards 161, 162)
  may also touch Haveli, and AC 202's Undri and Ambegaon villages are '(Part)' villages in 2011 (the rest of each is in Pune city).
  The 2001 ward list or the LGD constituency list settles this. Figures do not change (Pune City and Haveli are part talukas in every AC).
- The CEO list addresses (`ceo_mh`) are `http://`: the files were fetched over http because the site's https would not connect from
  command-line tools (`SOURCES.txt`). The build copies the address from `SOURCES.txt`, so a download over https changes it there.
- The renames of Aurangabad, Ahmednagar and Osmanabad come from LGD (the CEO list still prints the old names): `n.en` is today's
  name and the old one is in `alt`; ids already used today's names.
- 968 Census villages have no LGD row (merged into towns, renamed or given no Census code in LGD; the build prints 20 with the reason
  where it can tell) and keep their English name on Marathi screens; 1,959 LGD villages have no Census 2011 code (1,957 have LGD codes
  from 900000, villages made after 2011; 86 are in Mumbai Suburban) and are not in the file, since they have no Census figures.
- AC talukas read from the Order of 2008: a taluka split or renamed since then is not reflected.
- Villages keep their Census 2011 English name in `n.en`; for 5,310 of the 42,658 villages with a Marathi name, LGD spells the
  English name otherwise (mostly Bk. / Budruk, Kh. / Khurd, (N.V) and one-letter changes; a few are new names, for example Thugaon
  (Purnanagar) > Purnanagar), and the Marathi name follows LGD. The LGD English spelling is not in the files (village rows have no
  `alt`), so search finds such a village by its Census English or its Marathi name.
- Places an office added keep the names they were saved with (`area_places.name`, in the language of whoever added them; villages
  added before these names have their English name there). The area page does not rewrite them: on Marathi and Hindi screens a
  ready-list place that the office did not rename (its saved name is its English name or one of the ready list's names) shows the
  ready list's name, looked up by its code (`useShownNames` in `src/lib/area.ts`: the area, talukas and segments from the index,
  villages and towns from their taluka's file), and the saved-list search finds it by that name too. So places saved on the old
  files, by someone working in English, or in the demo office read in Marathi like new ones. A place the office renamed, a typed
  one, and any place while its taluka file cannot be read (no network) show the saved name. New places are saved with `n.mr` (or
  `n.en` where LGD has none) whoever adds them; English screens show `n.en`, Hindi screens the Marathi spelling (as for talukas).

## Types (`shared/geoTypes.ts`)

The files use only what `shared/geoTypes.ts` already declares: `GeoSource.hi` (the `lgd` source has it), `GeoArea.alt` (districts
and talukas), `GeoArea.mr_src` (`"typed"` or `"lgd"`) and `GeoPlace.n.mr` (villages and census towns). Nothing to add.
