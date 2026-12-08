// GRs on funds, development works, how works are executed, and protocol for works.
// Entries live in shared/library/grs/ (one file per group). Every entry was opened on an official site on the date in checkedOn.
import type { LibGr } from './types';
import { GRS_MLA_MP } from './grs/mlaMp';
import { GRS_PLAN_RURAL } from './grs/planRural';
import { GRS_EXECUTION } from './grs/execution';
import { GRS_SCHEMES } from './grs/schemes';
import { GRS_DISTRICT_PLAN } from './grs/districtPlan';
import { GRS_WORKS_MORE } from './grs/worksMore';

export const GRS_WORKS: LibGr[] = [...GRS_MLA_MP, ...GRS_PLAN_RURAL, ...GRS_EXECUTION, ...GRS_SCHEMES, ...GRS_DISTRICT_PLAN, ...GRS_WORKS_MORE];
