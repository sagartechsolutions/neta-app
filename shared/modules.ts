// Config-driven record modules (Phase 2 and 3). The API, the database tables and the screens
// are all generated from these definitions: to add a module, add an entry here.
// Database columns are created automatically; removing a field never drops its column.

export type Role = 'leader' | 'pa' | 'staff' | 'associate' | 'accountant';
export type FieldType = 'text' | 'textarea' | 'number' | 'date' | 'datetime' | 'select' | 'checkbox' | 'tel' | 'email' | 'file' | 'url';

export type ModField = {
  key: string;
  label: string;
  type?: FieldType;
  options?: string[];
  required?: boolean;
  placeholder?: string;
  full?: boolean;
  defaultValue?: string | number;
  defaultToday?: boolean;
};

export type ModColumn = { key: string; label: string; kind?: 'chip' | 'date' | 'money' | 'phone' | 'file' | 'link' | 'datetime'; sub?: string[] };

export type ModuleDef = {
  id: string; // API resource name and URL path
  table: string;
  title: string;
  singular: string;
  subtitle: string;
  group: 'Office' | 'Work' | 'People' | 'Finance' | 'Election' | 'Outreach' | 'Assembly & party' | 'Personal';
  icon: string;
  read: Role[] | 'all';
  write: Role[] | 'all';
  remove: Role[];
  levels?: string[]; // show only for these leader levels (others can still open by URL)
  order: string;
  search: string[];
  filters?: string[];
  fields: ModField[];
  columns: ModColumn[];
  totals?: { label: string; field: string; signedBy?: { field: string; plus: string } ; filter?: Record<string, string> }[];
};

const SENIOR: Role[] = ['leader', 'pa'];
const OFFICE: Role[] = ['leader', 'pa', 'staff'];
const MONEY: Role[] = ['leader', 'accountant'];
const MODE = { key: 'mode', label: 'Cash or bank', type: 'select' as const, options: ['cash', 'bank'], required: true, defaultValue: 'cash' };

export const MODULES: ModuleDef[] = [
  // ---------- Finance ----------
  {
    id: 'donations', table: 'm_donations', title: 'Donations & vargani', singular: 'Entry', group: 'Finance', icon: '🎁',
    subtitle: 'Vargani and donations you give or receive: festivals, mandals, temples, causes. Record-keeping only.',
    read: MONEY, write: MONEY, remove: ['leader'],
    order: 'entry_date DESC, created_at DESC', search: ['party_name', 'purpose_note', 'receipt_no'], filters: ['direction', 'purpose', 'mode'],
    fields: [
      { key: 'entry_date', label: 'Date', type: 'date', defaultToday: true },
      { key: 'direction', label: 'Given or received', type: 'select', options: ['given', 'received'], required: true, defaultValue: 'given' },
      { key: 'party_name', label: 'Mandal / person / organisation', required: true },
      { key: 'phone', label: 'Mobile', type: 'tel' },
      { key: 'purpose', label: 'Purpose', type: 'select', options: ['ganeshotsav', 'navratri', 'shivjayanti', 'ambedkar_jayanti', 'other_festival', 'temple_religious', 'sports', 'education', 'medical_help', 'social_cause', 'party_fund', 'other'], required: true, defaultValue: 'other' },
      { key: 'amount', label: 'Amount (₹)', type: 'number', required: true },
      MODE,
      { key: 'receipt_no', label: 'Receipt no.' },
      { key: 'purpose_note', label: 'Note', type: 'textarea' },
    ],
    columns: [
      { key: 'entry_date', label: 'Date', kind: 'date' },
      { key: 'party_name', label: 'Party', sub: ['purpose_note'] },
      { key: 'purpose', label: 'Purpose', kind: 'chip' },
      { key: 'direction', label: 'Type', kind: 'chip' },
      { key: 'mode', label: 'Mode', kind: 'chip' },
      { key: 'amount', label: 'Amount', kind: 'money' },
    ],
    totals: [
      { label: 'Given', field: 'amount', filter: { direction: 'given' } },
      { label: 'Received', field: 'amount', filter: { direction: 'received' } },
      { label: 'Cash', field: 'amount', filter: { mode: 'cash' } },
      { label: 'Bank', field: 'amount', filter: { mode: 'bank' } },
    ],
  },
  {
    id: 'payroll', table: 'm_payroll', title: 'Staff salaries', singular: 'Payment', group: 'Finance', icon: '👥',
    subtitle: 'Salaries and honorarium paid to office staff, drivers and workers. Tracker only.',
    read: MONEY, write: MONEY, remove: ['leader'],
    order: 'month DESC, staff_name', search: ['staff_name', 'work_role'], filters: ['month', 'mode'],
    fields: [
      { key: 'month', label: 'Month (YYYY-MM)', placeholder: '2026-12', required: true },
      { key: 'staff_name', label: 'Name', required: true },
      { key: 'work_role', label: 'Work', placeholder: 'e.g. PA, driver, computer operator' },
      { key: 'amount', label: 'Amount (₹)', type: 'number', required: true },
      { key: 'paid_on', label: 'Paid on', type: 'date', defaultToday: true },
      MODE,
      { key: 'notes', label: 'Notes', type: 'textarea' },
    ],
    columns: [
      { key: 'month', label: 'Month' },
      { key: 'staff_name', label: 'Name', sub: ['work_role'] },
      { key: 'paid_on', label: 'Paid on', kind: 'date' },
      { key: 'mode', label: 'Mode', kind: 'chip' },
      { key: 'amount', label: 'Amount', kind: 'money' },
    ],
    totals: [{ label: 'Total shown', field: 'amount' }, { label: 'Cash', field: 'amount', filter: { mode: 'cash' } }, { label: 'Bank', field: 'amount', filter: { mode: 'bank' } }],
  },
  {
    id: 'vehicles', table: 'm_vehicle_log', title: 'Vehicles & travel', singular: 'Trip', group: 'Finance', icon: '🚙',
    subtitle: 'Trip log with distance and fuel spend for every vehicle.',
    read: ['leader', 'pa', 'staff', 'accountant'], write: ['leader', 'pa', 'staff', 'accountant'], remove: SENIOR,
    order: 'trip_date DESC, created_at DESC', search: ['vehicle_no', 'driver', 'from_place', 'to_place', 'purpose'], filters: ['vehicle_no'],
    fields: [
      { key: 'trip_date', label: 'Date', type: 'date', defaultToday: true },
      { key: 'vehicle_no', label: 'Vehicle no.', required: true, placeholder: 'MH12 AB 1234' },
      { key: 'driver', label: 'Driver' },
      { key: 'from_place', label: 'From' },
      { key: 'to_place', label: 'To' },
      { key: 'purpose', label: 'Purpose' },
      { key: 'km', label: 'Distance (km)', type: 'number' },
      { key: 'fuel_amount', label: 'Fuel / toll spend (₹)', type: 'number' },
      MODE,
    ],
    columns: [
      { key: 'trip_date', label: 'Date', kind: 'date' },
      { key: 'vehicle_no', label: 'Vehicle', sub: ['driver'] },
      { key: 'to_place', label: 'Trip', sub: ['from_place', 'purpose'] },
      { key: 'km', label: 'Km' },
      { key: 'fuel_amount', label: 'Spend', kind: 'money' },
    ],
    totals: [{ label: 'Km', field: 'km' }, { label: 'Fuel & toll (₹)', field: 'fuel_amount' }],
  },

  // ---------- Election ----------
  {
    id: 'election-expenses', table: 'm_election_expenses', title: 'Election expense register', singular: 'Expense', group: 'Election', icon: '🗳',
    subtitle: 'Day-wise candidate expense register in the ECI categories, with bills. Keep vouchers for every entry.',
    read: MONEY, write: MONEY, remove: ['leader'],
    order: 'entry_date DESC, created_at DESC', search: ['description', 'paid_to', 'voucher_no', 'election_name'], filters: ['election_name', 'category', 'mode'],
    fields: [
      { key: 'election_name', label: 'Election', required: true, placeholder: 'e.g. Vidhan Sabha 2029' },
      { key: 'entry_date', label: 'Date', type: 'date', defaultToday: true },
      { key: 'category', label: 'Category', type: 'select', required: true, defaultValue: 'public_meeting_rally', options: ['public_meeting_rally', 'campaign_vehicles', 'printed_material_posters', 'banners_hoardings', 'newspaper_tv_ads', 'social_media_digital', 'campaign_workers_agents', 'campaign_office', 'star_campaigner', 'refreshments', 'other'] },
      { key: 'description', label: 'Description', required: true, full: true },
      { key: 'amount', label: 'Amount (₹)', type: 'number', required: true },
      MODE,
      { key: 'paid_to', label: 'Paid to' },
      { key: 'voucher_no', label: 'Bill / voucher no.' },
      { key: 'file', label: 'Bill copy', type: 'file', full: true },
    ],
    columns: [
      { key: 'entry_date', label: 'Date', kind: 'date' },
      { key: 'description', label: 'Description', sub: ['paid_to', 'voucher_no'] },
      { key: 'category', label: 'Category', kind: 'chip' },
      { key: 'mode', label: 'Mode', kind: 'chip' },
      { key: 'amount', label: 'Amount', kind: 'money' },
      { key: 'file_key', label: 'Bill', kind: 'file' },
    ],
    totals: [{ label: 'Total shown', field: 'amount' }, { label: 'Cash', field: 'amount', filter: { mode: 'cash' } }, { label: 'Bank', field: 'amount', filter: { mode: 'bank' } }],
  },
  {
    id: 'booths', table: 'm_booths', title: 'Booths', singular: 'Booth', group: 'Election', icon: '🏁',
    subtitle: 'Booth-wise plan: in-charge, polling agent and your strength in each booth.',
    read: OFFICE, write: OFFICE, remove: SENIOR,
    order: 'CAST(booth_no AS INTEGER), booth_no', search: ['booth_no', 'booth_name', 'village_ward', 'incharge'], filters: ['strength'],
    fields: [
      { key: 'booth_no', label: 'Booth no.', required: true },
      { key: 'booth_name', label: 'Booth / polling station' },
      { key: 'village_ward', label: 'Village / ward' },
      { key: 'total_voters', label: 'Total voters', type: 'number' },
      { key: 'incharge', label: 'Booth in-charge' },
      { key: 'incharge_phone', label: 'In-charge mobile', type: 'tel' },
      { key: 'polling_agent', label: 'Polling agent' },
      { key: 'strength', label: 'Our position', type: 'select', options: ['strong', 'swing', 'weak'] },
      { key: 'notes', label: 'Notes', type: 'textarea' },
    ],
    columns: [
      { key: 'booth_no', label: 'Booth' },
      { key: 'booth_name', label: 'Polling station', sub: ['village_ward'] },
      { key: 'total_voters', label: 'Voters' },
      { key: 'incharge', label: 'In-charge', sub: ['incharge_phone'] },
      { key: 'strength', label: 'Position', kind: 'chip' },
    ],
    totals: [{ label: 'Voters', field: 'total_voters' }],
  },
  {
    id: 'surveys', table: 'm_surveys', title: 'Surveys & feedback', singular: 'Survey', group: 'Election', icon: '📋',
    subtitle: 'Ground surveys and feedback rounds: what people said, area by area.',
    read: OFFICE, write: OFFICE, remove: SENIOR,
    order: 'survey_date DESC', search: ['title', 'area', 'findings'],
    fields: [
      { key: 'title', label: 'Survey', required: true, full: true },
      { key: 'survey_date', label: 'Date', type: 'date', defaultToday: true },
      { key: 'area', label: 'Area covered' },
      { key: 'sample_size', label: 'People spoken to', type: 'number' },
      { key: 'done_by', label: 'Done by' },
      { key: 'questions', label: 'Questions asked', type: 'textarea' },
      { key: 'findings', label: 'Key findings', type: 'textarea' },
      { key: 'file', label: 'Survey sheet / data', type: 'file', full: true },
    ],
    columns: [
      { key: 'survey_date', label: 'Date', kind: 'date' },
      { key: 'title', label: 'Survey', sub: ['area'] },
      { key: 'sample_size', label: 'People' },
      { key: 'findings', label: 'Findings' },
    ],
  },

  // ---------- Outreach ----------
  {
    id: 'schemes', table: 'm_scheme_cases', title: 'Schemes & beneficiaries', singular: 'Application', group: 'Outreach', icon: '📑',
    subtitle: 'Government scheme applications you help people with, tracked until the benefit reaches them.',
    read: 'all', write: 'all', remove: SENIOR,
    order: 'created_at DESC', search: ['scheme_name', 'beneficiary_name', 'phone', 'application_no', 'village_ward'], filters: ['status', 'scheme_name'],
    fields: [
      { key: 'scheme_name', label: 'Scheme', required: true, placeholder: 'e.g. PM Awas, Ladki Bahin, Sanjay Gandhi Niradhar' },
      { key: 'beneficiary_name', label: 'Beneficiary', required: true },
      { key: 'phone', label: 'Mobile', type: 'tel' },
      { key: 'village_ward', label: 'Village / ward' },
      { key: 'department', label: 'Department / office' },
      { key: 'application_no', label: 'Application no.' },
      { key: 'applied_date', label: 'Applied on', type: 'date' },
      { key: 'status', label: 'Status', type: 'select', required: true, defaultValue: 'to_apply', options: ['to_apply', 'applied', 'documents_pending', 'approved', 'rejected', 'benefit_received'] },
      { key: 'benefit_amount', label: 'Benefit amount (₹)', type: 'number' },
      { key: 'notes', label: 'Notes', type: 'textarea' },
    ],
    columns: [
      { key: 'beneficiary_name', label: 'Beneficiary', sub: ['village_ward', 'phone'] },
      { key: 'scheme_name', label: 'Scheme', sub: ['application_no'] },
      { key: 'status', label: 'Status', kind: 'chip' },
      { key: 'applied_date', label: 'Applied', kind: 'date' },
      { key: 'benefit_amount', label: 'Benefit', kind: 'money' },
    ],
    totals: [{ label: 'Benefit reached (₹)', field: 'benefit_amount', filter: { status: 'benefit_received' } }],
  },
  {
    id: 'camps', table: 'm_camps', title: 'Camps & melas', singular: 'Camp', group: 'Outreach', icon: '⛺',
    subtitle: 'Health camps, document camps, job melas and other drives, with how many people benefited.',
    read: 'all', write: OFFICE, remove: SENIOR,
    order: 'camp_date DESC', search: ['title', 'place', 'partner'], filters: ['camp_type'],
    fields: [
      { key: 'title', label: 'Camp', required: true, full: true },
      { key: 'camp_type', label: 'Type', type: 'select', required: true, defaultValue: 'health', options: ['health', 'eye', 'blood_donation', 'documents_aadhaar', 'scheme_registration', 'job_mela', 'women', 'farmers', 'sports', 'other'] },
      { key: 'camp_date', label: 'Date', type: 'date', defaultToday: true },
      { key: 'place', label: 'Place' },
      { key: 'partner', label: 'Partner (hospital, NGO, office)' },
      { key: 'beneficiaries', label: 'People benefited', type: 'number' },
      { key: 'cost', label: 'Cost (₹)', type: 'number' },
      { key: 'notes', label: 'Notes', type: 'textarea' },
    ],
    columns: [
      { key: 'camp_date', label: 'Date', kind: 'date' },
      { key: 'title', label: 'Camp', sub: ['place', 'partner'] },
      { key: 'camp_type', label: 'Type', kind: 'chip' },
      { key: 'beneficiaries', label: 'People' },
    ],
    totals: [{ label: 'People benefited', field: 'beneficiaries' }, { label: 'Camps cost (₹)', field: 'cost' }],
  },
  {
    id: 'media', table: 'm_media', title: 'Media & press', singular: 'Item', group: 'Outreach', icon: '📰',
    subtitle: 'Press releases, news coverage, interviews and social posts.',
    read: OFFICE, write: OFFICE, remove: SENIOR,
    order: 'item_date DESC', search: ['title', 'outlet'], filters: ['item_type'],
    fields: [
      { key: 'item_date', label: 'Date', type: 'date', defaultToday: true },
      { key: 'item_type', label: 'Type', type: 'select', required: true, defaultValue: 'news_coverage', options: ['press_release', 'news_coverage', 'interview', 'tv_debate', 'social_post', 'advertisement'] },
      { key: 'title', label: 'Headline / title', required: true, full: true },
      { key: 'outlet', label: 'Newspaper / channel / page' },
      { key: 'link', label: 'Link', type: 'url' },
      { key: 'tone', label: 'Tone', type: 'select', options: ['positive', 'neutral', 'negative'] },
      { key: 'notes', label: 'Notes', type: 'textarea' },
      { key: 'file', label: 'Clipping / file', type: 'file', full: true },
    ],
    columns: [
      { key: 'item_date', label: 'Date', kind: 'date' },
      { key: 'title', label: 'Title', sub: ['outlet'] },
      { key: 'item_type', label: 'Type', kind: 'chip' },
      { key: 'tone', label: 'Tone', kind: 'chip' },
      { key: 'link', label: 'Link', kind: 'link' },
    ],
  },
  {
    id: 'hoardings', table: 'm_hoardings', title: 'Hoardings & banners', singular: 'Hoarding', group: 'Outreach', icon: '🪧',
    subtitle: 'Where your hoardings are, their permissions and when they expire.',
    read: OFFICE, write: OFFICE, remove: SENIOR,
    order: 'expiry_date IS NULL, expiry_date', search: ['location', 'purpose', 'permission_no', 'vendor'], filters: ['status'],
    fields: [
      { key: 'location', label: 'Location', required: true, full: true },
      { key: 'purpose', label: 'Occasion / message' },
      { key: 'size', label: 'Size', placeholder: 'e.g. 20 x 10 ft' },
      { key: 'permission_no', label: 'Permission no.' },
      { key: 'start_date', label: 'From', type: 'date' },
      { key: 'expiry_date', label: 'Permission expires', type: 'date' },
      { key: 'vendor', label: 'Vendor' },
      { key: 'cost', label: 'Cost (₹)', type: 'number' },
      { key: 'status', label: 'Status', type: 'select', required: true, defaultValue: 'planned', options: ['planned', 'up', 'removed'] },
    ],
    columns: [
      { key: 'location', label: 'Location', sub: ['purpose'] },
      { key: 'permission_no', label: 'Permission' },
      { key: 'expiry_date', label: 'Expires', kind: 'date' },
      { key: 'status', label: 'Status', kind: 'chip' },
      { key: 'cost', label: 'Cost', kind: 'money' },
    ],
  },

  // ---------- Assembly & party ----------
  {
    id: 'assembly', table: 'm_assembly', title: 'Assembly / Parliament work', singular: 'Item', group: 'Assembly & party', icon: '🏛',
    subtitle: 'Questions, calling attention notices, speeches, bills and committee work, session by session.',
    read: OFFICE, write: OFFICE, remove: SENIOR, levels: ['mla', 'mlc', 'mp', 'minister'],
    order: 'item_date DESC, created_at DESC', search: ['subject', 'department', 'session', 'ref_no'], filters: ['item_type', 'status', 'session'],
    fields: [
      { key: 'session', label: 'Session', placeholder: 'e.g. Winter Session 2026' },
      { key: 'item_type', label: 'Type', type: 'select', required: true, defaultValue: 'starred_question', options: ['starred_question', 'unstarred_question', 'calling_attention', 'zero_hour', 'adjournment_motion', 'private_members_bill', 'debate_speech', 'committee_meeting', 'other'] },
      { key: 'subject', label: 'Subject', required: true, full: true },
      { key: 'department', label: 'Department / ministry' },
      { key: 'ref_no', label: 'Question / notice no.' },
      { key: 'item_date', label: 'Date', type: 'date', defaultToday: true },
      { key: 'status', label: 'Status', type: 'select', required: true, defaultValue: 'drafted', options: ['drafted', 'submitted', 'admitted', 'answered', 'discussed', 'lapsed'] },
      { key: 'answer_summary', label: 'Reply / outcome', type: 'textarea' },
      { key: 'file', label: 'Copy', type: 'file', full: true },
    ],
    columns: [
      { key: 'item_date', label: 'Date', kind: 'date' },
      { key: 'subject', label: 'Subject', sub: ['department', 'session'] },
      { key: 'item_type', label: 'Type', kind: 'chip' },
      { key: 'status', label: 'Status', kind: 'chip' },
    ],
  },
  {
    id: 'party', table: 'm_party_work', title: 'Party work', singular: 'Entry', group: 'Assembly & party', icon: '🚩',
    subtitle: 'Party meetings, posts held, programmes and directives from the organisation.',
    read: OFFICE, write: OFFICE, remove: SENIOR,
    order: 'item_date DESC', search: ['title', 'place', 'notes'], filters: ['item_type'],
    fields: [
      { key: 'item_type', label: 'Type', type: 'select', required: true, defaultValue: 'party_meeting', options: ['party_meeting', 'post_held', 'programme', 'membership_drive', 'directive', 'training', 'other'] },
      { key: 'title', label: 'Title', required: true, full: true },
      { key: 'item_date', label: 'Date', type: 'date', defaultToday: true },
      { key: 'place', label: 'Place' },
      { key: 'notes', label: 'Details / action points', type: 'textarea' },
    ],
    columns: [
      { key: 'item_date', label: 'Date', kind: 'date' },
      { key: 'title', label: 'Title', sub: ['place'] },
      { key: 'item_type', label: 'Type', kind: 'chip' },
    ],
  },
  {
    id: 'legal', table: 'm_legal_cases', title: 'Legal cases', singular: 'Case', group: 'Assembly & party', icon: '⚖',
    subtitle: 'Court cases, FIRs and notices with hearing dates and your advocate.',
    read: SENIOR, write: SENIOR, remove: ['leader'],
    order: "status = 'disposed', next_hearing IS NULL, next_hearing", search: ['case_no', 'title', 'court', 'advocate'], filters: ['status'],
    fields: [
      { key: 'title', label: 'Case', required: true, full: true },
      { key: 'case_no', label: 'Case / FIR no.' },
      { key: 'court', label: 'Court / police station' },
      { key: 'our_role', label: 'Our role', type: 'select', options: ['petitioner', 'respondent', 'complainant', 'accused', 'witness', 'other'] },
      { key: 'advocate', label: 'Advocate' },
      { key: 'advocate_phone', label: 'Advocate mobile', type: 'tel' },
      { key: 'next_hearing', label: 'Next hearing', type: 'date' },
      { key: 'status', label: 'Status', type: 'select', required: true, defaultValue: 'open', options: ['open', 'stayed', 'disposed'] },
      { key: 'notes', label: 'Notes', type: 'textarea' },
      { key: 'file', label: 'Papers', type: 'file', full: true },
    ],
    columns: [
      { key: 'title', label: 'Case', sub: ['case_no', 'court'] },
      { key: 'next_hearing', label: 'Next hearing', kind: 'date' },
      { key: 'advocate', label: 'Advocate', sub: ['advocate_phone'] },
      { key: 'status', label: 'Status', kind: 'chip' },
    ],
  },
  {
    id: 'relief', table: 'm_relief', title: 'Relief work', singular: 'Distribution', group: 'Outreach', icon: '🤝',
    subtitle: 'Help given during floods, droughts, fires and other emergencies: who received what.',
    read: 'all', write: 'all', remove: SENIOR,
    order: 'given_date DESC, created_at DESC', search: ['event', 'beneficiary_name', 'village_ward', 'item'], filters: ['event'],
    fields: [
      { key: 'event', label: 'Emergency / event', required: true, placeholder: 'e.g. July 2026 floods' },
      { key: 'given_date', label: 'Date', type: 'date', defaultToday: true },
      { key: 'beneficiary_name', label: 'Beneficiary / family', required: true },
      { key: 'phone', label: 'Mobile', type: 'tel' },
      { key: 'village_ward', label: 'Village / ward' },
      { key: 'item', label: 'Help given', placeholder: 'e.g. food kit, tarpaulin, medicines' },
      { key: 'quantity', label: 'Quantity', type: 'number' },
      { key: 'value', label: 'Value (₹)', type: 'number' },
      { key: 'notes', label: 'Notes', type: 'textarea' },
    ],
    columns: [
      { key: 'given_date', label: 'Date', kind: 'date' },
      { key: 'beneficiary_name', label: 'Beneficiary', sub: ['village_ward'] },
      { key: 'item', label: 'Help', sub: ['event'] },
      { key: 'quantity', label: 'Qty' },
      { key: 'value', label: 'Value', kind: 'money' },
    ],
    totals: [{ label: 'Families helped', field: '__count' }, { label: 'Value (₹)', field: 'value' }],
  },

  // ---------- Personal ----------
  {
    id: 'archive', table: 'm_archive', title: 'Archive & achievements', singular: 'Item', group: 'Personal', icon: '🏆',
    subtitle: 'Your political journey: photos, awards, clippings, speeches and milestones.',
    read: 'all', write: OFFICE, remove: SENIOR,
    order: 'item_date DESC', search: ['title', 'notes'], filters: ['category'],
    fields: [
      { key: 'title', label: 'Title', required: true, full: true },
      { key: 'item_date', label: 'Date', type: 'date' },
      { key: 'category', label: 'Category', type: 'select', required: true, defaultValue: 'photo', options: ['photo', 'achievement', 'award', 'newspaper_clipping', 'speech', 'video', 'certificate', 'other'] },
      { key: 'link', label: 'Link', type: 'url' },
      { key: 'notes', label: 'Description', type: 'textarea' },
      { key: 'file', label: 'File', type: 'file', full: true },
    ],
    columns: [
      { key: 'item_date', label: 'Date', kind: 'date' },
      { key: 'title', label: 'Title', sub: ['notes'] },
      { key: 'category', label: 'Category', kind: 'chip' },
      { key: 'file_key', label: 'File', kind: 'file' },
    ],
  },
  {
    id: 'family', table: 'm_family', title: 'Personal & family', singular: 'Item', group: 'Personal', icon: '🏠',
    subtitle: 'Your own and family paperwork: insurance, property, tax, vehicle papers and renewals. Visible only to you.',
    read: ['leader'], write: ['leader'], remove: ['leader'],
    order: 'due_date IS NULL, due_date', search: ['title', 'person', 'notes'], filters: ['category'],
    fields: [
      { key: 'title', label: 'Item', required: true, full: true },
      { key: 'category', label: 'Category', type: 'select', required: true, defaultValue: 'other', options: ['insurance', 'property', 'vehicle_papers', 'tax', 'health', 'education', 'bills_utilities', 'bank_investments', 'other'] },
      { key: 'person', label: 'Family member' },
      { key: 'due_date', label: 'Due / renewal date', type: 'date' },
      { key: 'amount', label: 'Amount (₹)', type: 'number' },
      { key: 'notes', label: 'Notes', type: 'textarea' },
      { key: 'file', label: 'Document', type: 'file', full: true },
    ],
    columns: [
      { key: 'title', label: 'Item', sub: ['person'] },
      { key: 'category', label: 'Category', kind: 'chip' },
      { key: 'due_date', label: 'Due', kind: 'date' },
      { key: 'amount', label: 'Amount', kind: 'money' },
      { key: 'file_key', label: 'File', kind: 'file' },
    ],
  },
];

export function sqlType(f: ModField): string {
  if (f.type === 'number') return 'REAL';
  if (f.type === 'checkbox') return 'INTEGER';
  return 'TEXT';
}

export function columnsOf(m: ModuleDef): { name: string; type: string }[] {
  const cols: { name: string; type: string }[] = [];
  for (const f of m.fields) {
    if (f.type === 'file') {
      cols.push({ name: 'file_key', type: 'TEXT' }, { name: 'file_name', type: 'TEXT' });
    } else cols.push({ name: f.key, type: sqlType(f) });
  }
  return cols;
}
