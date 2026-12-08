// Rights, powers and duties in city bodies: municipal corporation (corporator, mayor) and municipal council / nagar panchayat (member, president).
// One file per document in ./rights/.
import type { RightsDoc } from './types';
import { CORPORATOR } from './rights/corporator';
import { MAYOR } from './rights/mayor';
import { MUNICIPAL_COUNCIL_MEMBER } from './rights/municipal_council_member';
import { MUNICIPAL_COUNCIL_PRESIDENT } from './rights/municipal_council_president';

export const RIGHTS_URBAN: RightsDoc[] = [CORPORATOR, MAYOR, MUNICIPAL_COUNCIL_MEMBER, MUNICIPAL_COUNCIL_PRESIDENT];
