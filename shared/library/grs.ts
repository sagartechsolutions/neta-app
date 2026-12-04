// The ready GR library that ships with the app. The platform admin can add more from the admin screen (library_items).
import type { LibGr } from './types';
import { GRS_WORKS } from './grs.works';
import { GRS_WELFARE } from './grs.welfare';

export const LIB_GRS: LibGr[] = [...GRS_WORKS, ...GRS_WELFARE];
