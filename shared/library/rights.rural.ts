// Rights, powers and duties in rural local bodies: Gram Panchayat (Sarpanch, member), Panchayat Samiti, Zilla Parishad.
// One file per document in ./rights/.
import type { RightsDoc } from './types';
import { SARPANCH } from './rights/sarpanch';
import { GRAM_PANCHAYAT_MEMBER } from './rights/gram_panchayat_member';
import { PANCHAYAT_SAMITI } from './rights/panchayat_samiti';
import { ZILLA_PARISHAD } from './rights/zilla_parishad';

export const RIGHTS_RURAL: RightsDoc[] = [SARPANCH, GRAM_PANCHAYAT_MEMBER, PANCHAYAT_SAMITI, ZILLA_PARISHAD];
