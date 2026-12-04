// Rural development schemes under which village works are taken up. Each group lives in its own file in ./funds/.
import type { FundScheme } from './types';
import { RURAL_EMPLOYMENT } from './funds/rural.employment';
import { RURAL_ROADS } from './funds/rural.roads';
import { RURAL_WATER } from './funds/rural.water';
import { RURAL_HOUSING } from './funds/rural.housing';
import { RURAL_VILLAGE } from './funds/rural.village';
import { RURAL_CONSERVATION } from './funds/rural.conservation';
import { RURAL_OTHER } from './funds/rural.other';

export const FUNDS_RURAL: FundScheme[] = [
  ...RURAL_EMPLOYMENT, ...RURAL_ROADS, ...RURAL_WATER, ...RURAL_HOUSING, ...RURAL_VILLAGE, ...RURAL_CONSERVATION, ...RURAL_OTHER,
];
