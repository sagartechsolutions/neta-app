import type { RightsDoc } from './types';
import { RIGHTS_LEGISLATORS } from './rights.legislators';
import { RIGHTS_LOCAL } from './rights.local';

export const RIGHTS: RightsDoc[] = [...RIGHTS_LEGISLATORS, ...RIGHTS_LOCAL];
