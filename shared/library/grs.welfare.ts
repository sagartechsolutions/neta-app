// GRs, circulars and Acts on protocol, office procedure, certificates, welfare schemes for people and local-body rules.
// The entries live in group files under ./grs/ (one file per subject).
import type { LibGr } from './types';
import { GRS_WELFARE_OFFICE } from './grs/welfare_office';
import { GRS_WELFARE_CERTIFICATES } from './grs/welfare_certificates';
import { GRS_WELFARE_SCHEMES } from './grs/welfare_schemes';

export const GRS_WELFARE: LibGr[] = [...GRS_WELFARE_OFFICE, ...GRS_WELFARE_CERTIFICATES, ...GRS_WELFARE_SCHEMES];
