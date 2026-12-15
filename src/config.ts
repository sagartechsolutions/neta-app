// Product name is temporary. Change it here (and APP_NAME in wrangler.toml) to rename the app everywhere.
export const APP_NAME = 'Neta App';
export const APP_TAGLINE = 'Your complete digital office: people, work, papers and accounts in one place.';

export const LEVELS = [
  'sarpanch', 'gram_panchayat_member', 'panchayat_samiti', 'zilla_parishad', 'corporator', 'mayor',
  'mla', 'mlc', 'mp', 'minister', 'party_office_bearer', 'other',
];

export const STATES = [
  'Maharashtra', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland',
  'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir',
  'Ladakh', 'Lakshadweep', 'Puducherry',
];

export const ROLE_INFO: Record<string, string> = {
  leader: 'Leader: full access, including the cash book',
  pa: 'PA / office head: everything except the cash book',
  staff: 'Office staff: issues, darbar, works, documents, letters, events',
  associate: 'Field associate: issues, darbar, citizens and tasks',
  accountant: 'Accountant: cash book plus office records',
};

// Logo symbol: one of the files in src/brand (neta-ji, namaste, topi), drawn on a 512 grid.
// After changing it, run `node scripts/brand/make-icons.mjs` to redraw the app icons.
export const BRAND_SYMBOL: 'neta-ji' | 'namaste' | 'topi' = 'neta-ji';
// Small "by STS" credit shown next to the app name.
export const MAKER_SHORT = 'STS';
export const MAKER_NAME = 'Sagar Tech Solutions';
