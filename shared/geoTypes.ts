// Types of the ready list of places (districts, talukas, Lok Sabha and Vidhan Sabha constituencies) that the
// app reads from public/geo/<state>/index.json. Round 5: shared by the positions part (AreaPicker, the area page)
// and the geo-data part (the files). File contract v1 (design REVIEW section 6.3). Types only, no data here.
//
// Rules of the file: ids never change (a rename changes `n` only); `n.en` and `n.mr` are always there, `hi` may be
// left out (Hindi then shows `mr`); counts are whole numbers, `literacy_rate` is 0 to 100 with up to two decimals,
// `sex_ratio` is whole; `f` may be left out on any row; AC rows carry no figures; `t` left out means the talukas of
// that constituency are not known yet. The loader treats an answer that is not JSON as "no ready list".

/** Kinds of place in the ready list. `village` and `town` come in a later step (per-area files). */
export type GeoKind = 'district' | 'taluka' | 'pc' | 'ac' | 'village' | 'town';

/** Names of a place: English and Marathi always, Hindi only when it differs from the Marathi. */
export type GeoNames = { en: string; mr: string; hi?: string };

/** Keys of the figures a place may carry (Census numbers), in the order the app shows them. */
export const GEO_FIG_KEYS = ['population', 'households', 'male', 'female', 'age_0_6', 'sc', 'st', 'literates', 'literacy_rate', 'sex_ratio'] as const;
export type GeoFigKey = (typeof GEO_FIG_KEYS)[number];
/** Figures of a place; any key may be missing. */
export type GeoFigures = Partial<Record<GeoFigKey, number>>;

/** Where numbers or names came from: an official page and the day it was read. `urls`: more official addresses of the
 *  same source (for example one per district file of the Census). */
export type GeoSource = { en: string; mr: string; hi?: string; url: string; urls?: string[]; read_on: string };

/** A taluka that is part of a constituency; `part: 1` when only part of the taluka is in it. */
export type GeoTalukaPart = { id: string; part?: 1 };

/** One row of index.json. Ids look like MH-D-nashik, MH-T-nashik-niphad, MH-PC-20, MH-AC-121. */
export type GeoArea = {
  id: string;
  k: GeoKind;
  n: GeoNames;
  /** Other names to find the place by, for example today's name of a renamed district while the official list prints the old one. */
  alt?: string[];
  /** Where `n.mr` came from: typed by a Marathi reader, or the Local Government Directory. */
  mr_src?: 'typed' | 'lgd';
  /** Constituency number (pc, ac). */
  no?: number;
  /** Reserved seat (pc, ac): '' none, 'SC' or 'ST'. */
  res?: '' | 'SC' | 'ST';
  /** District id: one for a taluka or an AC, a list for a PC. */
  d?: string | string[];
  /** The PC an AC belongs to (ac only). */
  pc?: string;
  /** Talukas of an AC (ac only). */
  t?: GeoTalukaPart[];
  /** Figures (not on AC rows). */
  f?: GeoFigures;
  /** Year of the figures, for example "2011". */
  fy?: string;
  /** Source id of the figures, for example "census2011". */
  fs?: string;
  /** Source ids of this row (keys of GeoIndex.sources). */
  src?: string[];
  /** Later step: path of the per-area file with villages and towns. */
  file?: string;
};

/** The whole index.json of a state. */
export type GeoIndex = {
  v: 1;
  /** State code, for example "MH". */
  state: string;
  /** Date the file was built, YYYY-MM-DD. */
  updated: string;
  /** Deepest kind the file holds today, for example "talukas". */
  level: string;
  sources: Record<string, GeoSource>;
  areas: GeoArea[];
};

/** One village or town of a per-taluka file. `c` is "C11-<Census 2011 code>", with "@2" on the second part of a town split
 *  between talukas; `p` is the taluka id. Marathi names come later (Local Government Directory). */
export type GeoPlace = { c: string; k: 'village' | 'town'; p: string; n: { en: string; mr?: string }; f?: GeoFigures };

/** A per-taluka file (`file` of a taluka row, for example t/MH-T-nashik-niphad.json): `fy`, `fs` and `src` hold for every place in it. */
export type GeoPlacesFile = { v: 1; state: string; id: string; fy: string; fs: string; src: string[]; places: GeoPlace[] };
