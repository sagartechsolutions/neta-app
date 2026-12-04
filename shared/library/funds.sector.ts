// Schemes meant for particular localities, communities or sectors. Each entry was checked against the official source named in it.
// The entries live in small files under ./funds/ so each stays readable.
import type { FundScheme } from './types';
import { SECTOR_SC } from './funds/sector.sc';
import { SECTOR_TRIBAL_TANDA } from './funds/sector.tribal_tanda';
import { SECTOR_MINORITY } from './funds/sector.minority';

export const FUNDS_SECTOR: FundScheme[] = [...SECTOR_SC, ...SECTOR_TRIBAL_TANDA, ...SECTOR_MINORITY];
