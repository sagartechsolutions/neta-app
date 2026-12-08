// Researched, source-checked entries for works in municipal corporations, municipal councils and nagar panchayats.
// The entries live in shared/library/funds/ (one file per group) and are joined here.
import type { FundScheme } from './types';
import { URBAN_STATE } from './funds/urban_state';
import { URBAN_CENTRAL } from './funds/urban_central';
import { URBAN_SLUM } from './funds/urban_slum';

export const FUNDS_URBAN: FundScheme[] = [...URBAN_STATE, ...URBAN_CENTRAL, ...URBAN_SLUM];
