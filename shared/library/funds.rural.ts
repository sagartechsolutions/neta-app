// Rural development schemes under which village works are taken up. Each group lives in its own file in ./funds/.
import type { FundScheme } from './types';
import { RURAL_EMPLOYMENT } from './funds/rural.employment';
import { RURAL_ROADS } from './funds/rural.roads';
import { RURAL_WATER } from './funds/rural.water';
import { RURAL_HOUSING } from './funds/rural.housing';

export const FUNDS_RURAL: FundScheme[] = [...RURAL_EMPLOYMENT, ...RURAL_ROADS, ...RURAL_WATER, ...RURAL_HOUSING];
