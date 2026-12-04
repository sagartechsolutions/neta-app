// Shared types for the ready-made library: scheme finder, GR library, rights and duties, parties.
// The data files in this folder are plain data: no imports from the app, so the server can read them too.

export type Lang = 'en' | 'mr' | 'hi';
export type L3 = Record<Lang, string>;
export const T = (en: string, mr: string, hi: string): L3 => ({ en, mr, hi });

/** Office levels, the same keys the app stores on an office. */
export type Level =
  | 'sarpanch' | 'gram_panchayat_member' | 'panchayat_samiti' | 'zilla_parishad' | 'corporator' | 'mayor'
  | 'mla' | 'mlc' | 'mp' | 'minister' | 'party_office_bearer' | 'other';

export type AreaType = 'rural' | 'urban';
/** Localities some schemes are meant for. 'general' means no such condition. */
export type Community = 'general' | 'sc' | 'st' | 'vjnt' | 'minority' | 'obc';

export type WorkGroup =
  | 'roads' | 'water' | 'drainage' | 'power' | 'buildings' | 'education' | 'health' | 'sports' | 'religious_tourism'
  | 'agriculture' | 'social' | 'urban_amenities' | 'environment' | 'safety' | 'other';

/** A kind of public work people ask for, with the words they use for it. */
export type WorkType = {
  id: string;
  group: WorkGroup;
  name: L3;
  /** Words and phrases people type or say: English, Marathi, Hindi and Marathi/Hindi written in English letters. Lower case. */
  keywords: string[];
};

export type FundKind = 'own_fund' | 'district_plan' | 'state_scheme' | 'central_scheme' | 'local_body_fund';

/** A fund or scheme under which a public work can be taken up. */
export type FundScheme = {
  id: string;
  name: L3;
  /** Short everyday name, e.g. "आमदार निधी", "2515", "MPLADS". */
  short?: L3;
  kind: FundKind;
  scope: 'central' | 'maharashtra';
  department: L3;
  /** Where it applies. Both when it is not limited. */
  area: AreaType[];
  /** Set only when the scheme is meant for particular localities (e.g. SC vasti, tribal pada, tanda). */
  community?: Community[];
  /** Ids from WORK_TYPES that can be taken up. */
  works: string[];
  /** One or two lines on what it is for. */
  about: L3;
  /** Important things it cannot be used for. */
  notFor?: L3;
  /** Levels whose own recommendation starts the work (e.g. MLA for the MLA fund). Empty when anyone routes it through the office named in `steps`. */
  ownFundOf: Level[];
  /** Who proposes or recommends, in words. */
  whoRecommends: L3;
  /** Who gives administrative approval. */
  sanctionedBy: L3;
  /** Money limits or yearly entitlement, only when verified from the official source. */
  limit?: L3;
  /** How to get a work taken up, step by step (3 to 6 short steps). */
  steps: L3[];
  /** Papers usually asked for with the proposal. */
  papers: L3[];
  /** Official page or guideline document. Must open. */
  sourceUrl: string;
  /** Name of the source, e.g. "Planning Department GR dated 12 July 2016". */
  sourceNote: string;
  /** Date this entry was checked against the source, YYYY-MM-DD. */
  checkedOn: string;
  /** Ids of related entries in the GR library. */
  grIds?: string[];
};

export type GrTopic =
  | 'mla_mp_funds' | 'district_plan' | 'rural_development' | 'urban_development' | 'social_justice' | 'tribal' | 'minority_obc'
  | 'roads_works' | 'water' | 'agriculture' | 'women_child' | 'health' | 'education' | 'housing' | 'pension_support'
  | 'protocol_legislators' | 'office_procedure' | 'revenue_certificates' | 'employment' | 'other';

/** A government resolution, circular or act that offices refer to often. Every entry must be verified from the official source. */
export type LibGr = {
  id: string;
  doc_type: 'gr' | 'circular' | 'notification' | 'act_rule' | 'scheme_guideline';
  topic: GrTopic;
  department: L3;
  title: L3;
  /** GR number exactly as printed, when verified. */
  gr_no?: string;
  /** Date of the GR, YYYY-MM-DD. */
  gr_date?: string;
  /** Maharashtra GR unique code (सांकेतांक), when verified. */
  unique_code?: string;
  /** What it says, in 1 to 3 plain lines. */
  summary: L3;
  /** Where to open the official copy. */
  url: string;
  /** How it was verified, e.g. "PDF opened on gr.maharashtra.gov.in". */
  verifiedFrom: string;
  checkedOn: string;
  /** Later GRs that changed it, in words. */
  amendedNote?: L3;
};

export type RightsSection = { heading: L3; points: L3[] };
/** Rights, powers and duties of one position. */
export type RightsDoc = {
  /** Office level, or a party / general key such as 'anti_defection', 'party_office_bearer', 'municipal_council_president'. */
  id: string;
  /** Office levels this applies to. */
  levels: Level[];
  /** 'position' for a post's own rights and duties, 'party' for what the law and the party ask of every representative. */
  kind?: 'position' | 'party';
  title: L3;
  /** The main law or rules it comes from. */
  law: L3;
  sections: RightsSection[];
  sources: { label: string; url: string }[];
  checkedOn: string;
};

/** A political party people can pick for their office. Names and symbols are used only so an office can show its own party. */
export type Party = {
  id: string;
  abbr: L3;
  name: L3;
  /** Election symbol in words. */
  symbol: L3;
  /** Main colour and a second colour, hex. */
  color: string;
  color2: string;
  /** Key of the simple drawn symbol in the app's symbol set, if one exists. */
  glyph?: string;
  scope: 'national' | 'state' | 'other';
};
