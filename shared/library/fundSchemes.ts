// Every fund and scheme under which a public work can be taken up. Split into files by area so each stays readable.
import type { FundScheme } from './types';
import { FUNDS_CORE } from './funds.core';
import { FUNDS_RURAL } from './funds.rural';
import { FUNDS_URBAN } from './funds.urban';
import { FUNDS_SECTOR } from './funds.sector';

export const FUND_SCHEMES: FundScheme[] = [...FUNDS_CORE, ...FUNDS_RURAL, ...FUNDS_URBAN, ...FUNDS_SECTOR];
export const FUND_SCHEME = Object.fromEntries(FUND_SCHEMES.map((f) => [f.id, f]));
