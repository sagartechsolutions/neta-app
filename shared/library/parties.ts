// Political parties an office can pick. Names and election symbols are shown only so an office can display its own party.
// SAMPLE entry only (id starts with "sample_"): replaced by the checked list before release.
import { T, type Party } from './types';

export const PARTIES: Party[] = [
  { id: 'sample_party', abbr: T('ABC', 'अबक', 'अबक'), name: T('Sample Party', 'नमुना पक्ष', 'नमूना पार्टी'), symbol: T('Sample', 'नमुना', 'नमूना'), color: '#17736b', color2: '#ffffff', scope: 'other' },
];
export const PARTY = Object.fromEntries(PARTIES.map((p) => [p.id, p]));
