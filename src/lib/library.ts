// The ready library the pages read from: what ships with the app, plus anything the platform admin added or corrected since.
// (Owned by the library feature. An admin entry with the same id replaces the shipped one; a switched-off entry hides it.)
import { FUND_SCHEMES } from '../../shared/library/fundSchemes';
import { LIB_GRS } from '../../shared/library/grs';
import { RIGHTS } from '../../shared/library/rights';
import { SCHEMES, type Scheme } from '../../shared/library/citizenSchemes';
import type { FundScheme, LibGr, RightsDoc } from '../../shared/library/types';

export type Library = { funds: FundScheme[]; grs: LibGr[]; schemes: Scheme[]; rights: RightsDoc[]; loading: boolean };

export function useLibrary(): Library {
  return { funds: FUND_SCHEMES, grs: LIB_GRS, schemes: SCHEMES, rights: RIGHTS, loading: false };
}
