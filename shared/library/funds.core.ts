// Funds every elected representative works with: their own development fund, the district plan and local-body grants.
// Every entry was checked against the official source named in its sourceNote on the checkedOn date.
import { type FundScheme } from './types';
import { CORE_LEGISLATORS } from './funds/coreLegislators';
import { CORE_DISTRICT_PLAN } from './funds/coreDistrictPlan';
import { CORE_HILL_AREA } from './funds/coreHillArea';
import { CORE_RURAL_GRANTS } from './funds/coreRuralGrants';
import { CORE_RURAL_GRANTS_2 } from './funds/coreRuralGrants2';
import { CORE_OWN_FUNDS } from './funds/coreOwnFunds';
import { CORE_OTHER } from './funds/coreOther';

export const FUNDS_CORE: FundScheme[] = [
  ...CORE_LEGISLATORS,
  ...CORE_DISTRICT_PLAN,
  ...CORE_RURAL_GRANTS,
  ...CORE_RURAL_GRANTS_2,
  ...CORE_OWN_FUNDS,
  ...CORE_HILL_AREA,
  ...CORE_OTHER,
];
