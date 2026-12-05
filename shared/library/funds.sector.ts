// Schemes meant for particular localities, communities or sectors. Each entry was checked against the official source named in it.
// The entries live in small files under ./funds/ so each stays readable.
import type { FundScheme } from './types';
import { SECTOR_SC } from './funds/sector.sc';
import { SECTOR_TRIBAL_TANDA } from './funds/sector.tribal_tanda';
import { SECTOR_MINORITY } from './funds/sector.minority';
import { SECTOR_SOCIAL } from './funds/sector.social';
import { SECTOR_SPORTS } from './funds/sector.sports';
import { SECTOR_ENERGY_FARM } from './funds/sector.energy_farm';
import { SECTOR_TOURISM } from './funds/sector.tourism';
import { SECTOR_ENVIRONMENT } from './funds/sector.environment';
import { SECTOR_HEALTH } from './funds/sector.health';

export const FUNDS_SECTOR: FundScheme[] = [...SECTOR_SC, ...SECTOR_TRIBAL_TANDA, ...SECTOR_MINORITY, ...SECTOR_SOCIAL, ...SECTOR_SPORTS, ...SECTOR_ENERGY_FARM, ...SECTOR_TOURISM, ...SECTOR_ENVIRONMENT, ...SECTOR_HEALTH];
