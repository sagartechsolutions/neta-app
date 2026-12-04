// Funds every elected representative works with: their own development fund, the district plan and local-body grants.
// Every entry was checked against the official source named in its sourceNote on the checkedOn date.
import { type FundScheme } from './types';
import { CORE_LEGISLATORS } from './funds/coreLegislators';

export const FUNDS_CORE: FundScheme[] = [
  ...CORE_LEGISLATORS,
];
