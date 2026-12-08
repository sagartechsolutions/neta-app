// What the law and the party ask of every elected representative and party office bearer:
// anti-defection, whip and party discipline, party office bearers, election conduct and accounts, honesty in public office.
// One document per file in ./rights/.
import type { RightsDoc } from './types';
import { ANTI_DEFECTION } from './rights/anti_defection';
import { LOCAL_BODY_DEFECTION } from './rights/local_body_defection';
import { ELECTION_CONDUCT } from './rights/election_conduct';
import { PARTY_OFFICE_BEARER } from './rights/party_office_bearer';
import { PUBLIC_CONDUCT } from './rights/public_conduct';

export const RIGHTS_PARTY: RightsDoc[] = [ANTI_DEFECTION, LOCAL_BODY_DEFECTION, PARTY_OFFICE_BEARER, ELECTION_CONDUCT, PUBLIC_CONDUCT];
