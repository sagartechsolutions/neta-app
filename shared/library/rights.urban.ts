// Rights, powers and duties in city bodies: municipal corporation (corporator, mayor) and municipal council / nagar panchayat (member, president).
// One file per document in ./rights/.
import type { RightsDoc } from './types';
import { CORPORATOR } from './rights/corporator';
import { MAYOR } from './rights/mayor';

export const RIGHTS_URBAN: RightsDoc[] = [CORPORATOR, MAYOR];
