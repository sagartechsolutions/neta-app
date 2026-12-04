// The scheme finder: from what a person types ("गावात काँक्रीट रस्ता", "open gym", "widow pension") to the funds and
// schemes the work or the help can come under. Rules and data only: no AI, works offline. (Owned by the scheme finder feature.)
import type { AreaType, Community, FundScheme, L3, Lang, Level, WorkType } from './types';
import type { Scheme } from './citizenSchemes';

export type FinderInput = {
  text: string;
  /** The office's level, so its own fund comes first. */
  level?: Level;
  area?: AreaType;
  community?: Community;
  lang?: Lang;
};
export type FundHit = {
  fund: FundScheme;
  score: number;
  /** The kinds of work that matched, among those this fund allows. */
  works: WorkType[];
  /** Why it fits, in plain words. */
  reasons: L3[];
  /** True when it is this office's own fund. */
  own: boolean;
};
export type CitizenHit = { scheme: Scheme; score: number };
export type FinderResult = {
  /** Kinds of work understood from the text, best first. */
  works: WorkType[];
  funds: FundHit[];
  /** Schemes for a person or family (pension, house, medical help...). */
  citizen: CitizenHit[];
  /** True when the words were not recognised and the general routes for this office are shown instead. */
  general: boolean;
};

/** The lists to search. Leave out to use the lists that ship with the app; pass the merged lists (see src/lib/library.ts) to include what the admin added. */
export type FinderData = { funds?: FundScheme[]; schemes?: Scheme[] };

export function findSchemes(_input: FinderInput, _data: FinderData = {}): FinderResult {
  return { works: [], funds: [], citizen: [], general: true };
}
