// Rights, powers and duties of MLAs, MLCs, MPs and ministers. One file per document in ./rights/.
import type { RightsDoc } from './types';
import { RIGHTS_MLA } from './rights/mla';
import { RIGHTS_MLC } from './rights/mlc';

export const RIGHTS_LEGISLATORS: RightsDoc[] = [RIGHTS_MLA, RIGHTS_MLC];
