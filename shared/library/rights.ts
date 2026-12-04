import type { RightsDoc } from './types';
import { RIGHTS_LEGISLATORS } from './rights.legislators';
import { RIGHTS_PARTY } from './rights.party';
import { RIGHTS_RURAL } from './rights.rural';
import { RIGHTS_URBAN } from './rights.urban';

export const RIGHTS: RightsDoc[] = [...RIGHTS_LEGISLATORS, ...RIGHTS_RURAL, ...RIGHTS_URBAN, ...RIGHTS_PARTY];
