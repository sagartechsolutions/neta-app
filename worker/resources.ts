import type { Role } from './lib';
import { HttpError } from './http';
import { MODULES, columnsOf } from '../shared/modules';
import { RTI_STATUS } from '../shared/rti';
import { EVENT_TYPES } from '../shared/voiceParse';
import { RES_ROLES } from '../shared/access';

// Office-scoped record types exposed through the generic CRUD API.
// `fields` is the whitelist of columns a client may write.
export type ResourceDef = {
  table: string;
  fields: string[];
  required: string[];
  read: Role[] | 'all';
  write: Role[] | 'all';
  remove: Role[];
  order: string;
  search?: string[];
  filters?: string[];
  // Column used for from/to date filtering.
  dateCol?: string;
  // Column shown in the activity log.
  titleCol?: string;
  /** Column holding an Indian mobile number (10 digits, starting 6 to 9). Required when a record is added; checked whenever it is sent. */
  mobile?: string;
};

/**
 * Checks and tidies the mobile number of a resource that declares one (see `mobile`). Throws a 400 HttpError when it is
 * missing on create, or sent empty or wrong on an edit. An old record without a number can still be read and partly
 * edited; a full save from the form sends the number and so asks for it.
 */
export function checkMobile(d: ResourceDef, data: Record<string, unknown>, creating: boolean) {
  const k = d.mobile;
  if (!k || (!creating && !(k in data))) return;
  const raw = data[k];
  if (raw === undefined || raw === null || String(raw).trim() === '') throw new HttpError(400, 'Mobile number is required (10 digits).', 'mobile_required');
  const digits = String(raw).replace(/\D/g, '');
  const ten = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits.length === 11 && digits.startsWith('0') ? digits.slice(1) : digits;
  if (!/^[6-9]\d{9}$/.test(ten)) throw new HttpError(400, 'Enter a valid 10-digit mobile number (starting with 6, 7, 8 or 9).', 'mobile_invalid');
  data[k] = ten;
}

// Who may read, write and remove each record type is kept in shared/access.ts (RES_ROLES), so the app and the worker
// answer the same; check with mayRes / needRes, never with these lists.
export const RESOURCES: Record<string, ResourceDef> = {
  citizens: {
    table: 'citizens',
    fields: ['name', 'phone', 'email', 'village_ward', 'address', 'gender', 'occupation', 'dob', 'anniversary', 'tags', 'notes'],
    required: ['name'],
    ...RES_ROLES.citizens,
    order: 'name COLLATE NOCASE',
    search: ['name', 'phone', 'village_ward', 'tags', 'email'],
    filters: ['village_ward', 'gender'],
    titleCol: 'name',
  },
  issues: {
    table: 'issues',
    fields: ['title', 'description', 'category', 'source', 'priority', 'status', 'citizen_name', 'citizen_phone', 'area', 'department', 'assigned_to', 'due_date'],
    required: ['title'],
    ...RES_ROLES.issues,
    order: 'created_at DESC',
    search: ['title', 'citizen_name', 'citizen_phone', 'ref_no', 'area', 'description', 'department'],
    filters: ['status', 'priority', 'category', 'source', 'assigned_to', 'area'],
    dateCol: 'created_at',
    titleCol: 'title',
  },
  issue_updates: {
    table: 'issue_updates',
    fields: ['issue_id', 'note', 'status'],
    required: ['issue_id', 'note'],
    ...RES_ROLES.issue_updates,
    order: 'created_at ASC',
    filters: ['issue_id'],
  },
  visitors: {
    table: 'visitors',
    fields: ['visit_date', 'name', 'phone', 'village_ward', 'purpose', 'category', 'visit_status', 'outcome', 'issue_id'],
    required: ['name'],
    ...RES_ROLES.visitors,
    order: 'visit_date DESC, token_no ASC, created_at ASC',
    search: ['name', 'phone', 'purpose', 'village_ward'],
    filters: ['visit_date', 'visit_status'],
    dateCol: 'visit_date',
    titleCol: 'name',
  },
  // Projects: development works and follow-up subjects. Kept as `works` so earlier data stays.
  works: {
    table: 'works',
    fields: ['title', 'kind', 'description', 'location', 'village_ward', 'department', 'fund_source', 'fund_id', 'financial_year',
      'estimated_cost', 'sanctioned_amount', 'released_amount', 'spent_amount', 'status', 'progress', 'priority', 'contractor',
      'sanction_no', 'sanction_date', 'work_order_no', 'work_order_date', 'officer_name', 'officer_phone', 'officer_email',
      'start_date', 'end_date', 'completed_date', 'next_followup', 'assigned_to', 'notes',
      'whose', 'whose_name', 'escalated_to', 'escalated_on'], // round 5: whose work, escalation (rules: worker/projects.ts)
    required: ['title'],
    ...RES_ROLES.works,
    order: "CASE WHEN status IN ('completed','handed_over','done','cancelled') THEN 1 ELSE 0 END, COALESCE(updated_at, created_at) DESC",
    search: ['title', 'ref_no', 'location', 'village_ward', 'contractor', 'fund_source', 'department', 'sanction_no', 'work_order_no', 'officer_name'],
    filters: ['status', 'kind', 'department', 'fund_id', 'fund_source', 'financial_year', 'priority', 'assigned_to', 'whose'],
    dateCol: 'start_date',
    titleCol: 'title',
  },
  project_updates: {
    table: 'project_updates',
    fields: ['project_id', 'update_date', 'kind', 'note', 'stage'],
    required: ['project_id', 'note'],
    ...RES_ROLES.project_updates,
    order: 'COALESCE(update_date, created_at) DESC, created_at DESC',
    filters: ['project_id', 'kind'],
  },
  // Round 5: questions asked about a project (mostly others' works) and their answers. Checks: worker/projects.ts inquiry hooks.
  inquiries: {
    table: 'project_inquiries',
    fields: ['project_id', 'inquiry_date', 'mode', 'asked_to', 'officer_id', 'question', 'answer', 'answer_date', 'next_date', 'letter_id', 'rti_id'],
    required: ['project_id', 'question'],
    ...RES_ROLES.inquiries,
    order: 'COALESCE(inquiry_date, created_at) DESC, created_at DESC',
    search: ['question', 'answer', 'asked_to'],
    filters: ['project_id', 'mode'],
    dateCol: 'inquiry_date',
    titleCol: 'question',
  },
  departments: {
    table: 'departments',
    fields: ['name', 'short_name', 'level', 'head_designation', 'address', 'phone', 'email', 'website', 'notes'],
    required: ['name'],
    ...RES_ROLES.departments,
    order: 'name COLLATE NOCASE',
    search: ['name', 'short_name', 'head_designation', 'address'],
    filters: ['level'],
    titleCol: 'name',
  },
  rti: {
    table: 'rti_applications',
    fields: ['applicant_name', 'application_date', 'mode', 'department', 'public_authority', 'pio_address', 'subject', 'information_sought',
      'period', 'fee_amount', 'fee_mode', 'bpl', 'postal_no', 'life_liberty', 'via_apio', 'status', 'reply_date', 'reply_summary',
      'first_appeal_date', 'faa_address', 'first_appeal_order_date', 'first_appeal_result', 'second_appeal_date', 'second_appeal_status', 'project_id', 'notes'],
    required: ['subject'],
    ...RES_ROLES.rti,
    order: "CASE WHEN status = 'closed' THEN 1 ELSE 0 END, application_date DESC, created_at DESC",
    search: ['subject', 'ref_no', 'public_authority', 'department', 'information_sought', 'postal_no', 'applicant_name'],
    filters: ['status', 'department', 'project_id'],
    dateCol: 'application_date',
    titleCol: 'subject',
  },
  grs: {
    table: 'grs',
    fields: ['gr_no', 'gr_date', 'department', 'subject', 'summary', 'key_points', 'scheme', 'tags', 'doc_type', 'url', 'valid', 'file_key', 'file_name', 'ocr_text', 'notes'],
    required: ['subject'],
    ...RES_ROLES.grs,
    order: 'gr_date DESC, created_at DESC',
    search: ['subject', 'gr_no', 'department', 'summary', 'key_points', 'scheme', 'tags', 'ocr_text'],
    filters: ['department', 'doc_type', 'valid', 'scheme'],
    dateCol: 'gr_date',
    titleCol: 'subject',
  },
  funds: {
    table: 'funds',
    fields: ['name', 'source_type', 'financial_year', 'allocation', 'authority', 'notes'],
    required: ['name'],
    ...RES_ROLES.funds,
    order: 'financial_year DESC, name COLLATE NOCASE',
    search: ['name', 'authority', 'notes'],
    filters: ['financial_year', 'source_type'],
    titleCol: 'name',
  },
  documents: {
    table: 'documents',
    fields: ['direction', 'ref_no', 'doc_date', 'subject', 'from_to', 'category', 'status', 'due_date', 'notes', 'ocr_text', 'file_key', 'file_name', 'project_id', 'department', 'cancel_reason'],
    required: ['subject'],
    // Register entries are never deleted (they carry inward/outward numbers); a wrong entry is marked cancelled.
    ...RES_ROLES.documents,
    order: 'doc_date DESC, created_at DESC',
    search: ['subject', 'from_to', 'ref_no', 'reg_no', 'ocr_text', 'notes'],
    filters: ['direction', 'status', 'category', 'project_id', 'department'],
    dateCol: 'doc_date',
    titleCol: 'subject',
  },
  letters: {
    table: 'letters',
    fields: ['lang', 'addressed_to', 'subject', 'body', 'status', 'template_id', 'letter_date', 'data', 'issue_id', 'project_id', 'department', 'followup_date',
      'follow_of'], // round 5: the letter this one follows up (rules and chain_id: worker/extra.ts letterFollowHook)
    required: ['subject', 'body'],
    // Letters are never deleted by the office (only cancelled with a reason). The platform admin can delete one on request.
    ...RES_ROLES.letters,
    order: 'COALESCE(updated_at, created_at) DESC',
    search: ['subject', 'addressed_to', 'ref_no', 'body'],
    filters: ['status', 'lang', 'template_id', 'issue_id', 'project_id', 'department'],
    dateCol: 'letter_date',
    titleCol: 'subject',
  },
  letter_templates: {
    table: 'letter_templates',
    fields: ['name', 'category', 'lang', 'subject', 'body'],
    required: ['name', 'body'],
    ...RES_ROLES.letter_templates,
    order: 'name COLLATE NOCASE',
    search: ['name', 'subject'],
    titleCol: 'name',
  },
  tasks: {
    table: 'tasks',
    fields: ['title', 'notes', 'assigned_to', 'due_date', 'priority', 'done', 'link_resource', 'link_id', 'link_title'],
    required: ['title'],
    ...RES_ROLES.tasks,
    order: "done ASC, CASE priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 ELSE 2 END, due_date IS NULL, due_date ASC, created_at DESC",
    search: ['title', 'notes'],
    filters: ['done', 'assigned_to', 'priority', 'link_resource', 'link_id'],
    dateCol: 'due_date',
    titleCol: 'title',
  },
  events: {
    table: 'events',
    fields: ['title', 'kind', 'starts_at', 'place', 'host_name', 'gift_note', 'notes', 'attended'],
    required: ['title', 'starts_at'],
    ...RES_ROLES.events,
    order: 'starts_at ASC',
    search: ['title', 'place', 'host_name', 'notes'],
    filters: ['kind', 'attended'],
    dateCol: 'starts_at',
    titleCol: 'title',
  },
  // Worker network, each with a profile. A mobile number is required for every new karyakarta.
  karyakartas: {
    table: 'karyakartas',
    fields: ['name', 'phone', 'village_ward', 'booth_no', 'position', 'wing', 'dob', 'gender', 'blood_group', 'occupation', 'email', 'address',
      'joined_on', 'active', 'photo_key', 'photo_name', 'notes'],
    required: ['name'],
    mobile: 'phone',
    ...RES_ROLES.karyakartas,
    order: 'name COLLATE NOCASE',
    search: ['name', 'phone', 'village_ward', 'booth_no', 'position', 'wing', 'occupation'],
    filters: ['village_ward', 'booth_no', 'wing', 'active', 'gender', 'phone'],
    titleCol: 'name',
  },
  officers: {
    table: 'officers',
    fields: ['name', 'designation', 'department', 'phone', 'email', 'notes'],
    required: ['name'],
    ...RES_ROLES.officers,
    order: 'department, name COLLATE NOCASE',
    search: ['name', 'designation', 'department', 'phone'],
    filters: ['department'],
    titleCol: 'name',
  },
  // Finance tracker: numbers only, no real money. Leader and accountant only.
  ledger: {
    table: 'ledger_entries',
    fields: ['entry_date', 'direction', 'mode', 'amount', 'book', 'category', 'party', 'note', 'voucher_no'],
    required: ['direction', 'mode', 'amount'],
    ...RES_ROLES.ledger,
    order: 'entry_date DESC, created_at DESC',
    search: ['party', 'note', 'voucher_no', 'category'],
    filters: ['book', 'mode', 'direction', 'category'],
    dateCol: 'entry_date',
    titleCol: 'party',
  },
};

for (const m of MODULES) {
  RESOURCES[m.id] = {
    table: m.table,
    fields: columnsOf(m).map((c) => c.name),
    required: m.fields.filter((f) => f.required).map((f) => f.key),
    read: m.read, write: m.write, remove: m.remove,
    order: m.order, search: m.search, filters: m.filters,
    dateCol: m.fields.find((f) => f.type === 'date')?.key,
    titleCol: m.columns[0]?.key,
  };
}

// Allowed values of select fields, the same lists the app's forms, voice entry and scan offer (src/pages/Records.tsx,
// Issues.tsx, Rti.tsx, Grs.tsx, Funds.tsx, Karyakartas.tsx, src/lib/departments.ts, src/projects/stages.ts, src/letters).
// Add a value here when a form gains one, and keep every value an older app version sent (phones may still send it).
// Free-text fields with suggestions are not listed.
const PRIORITY = ['low', 'normal', 'high', 'urgent'];
const GENDER = ['female', 'male', 'other'];
const ISSUE_STATUS = ['new', 'in_progress', 'with_department', 'resolved', 'closed', 'rejected'];
const PROJECT_STAGES = ['proposal', 'recommended', 'estimate', 'technical_sanction', 'admin_approval', 'tender', 'work_order', 'in_progress',
  'completed', 'handed_over', 'raised', 'with_department', 'under_process', 'reply_received', 'done', 'stalled', 'cancelled',
  'no_reply', 'to_escalate', 'escalated', // follow-up subjects "if stuck"; which stages fit which kind: worker/projects.ts checkStage
  'proposed', 'sanctioned', 'tendered']; // the last three: the works page before projects had stages
const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
export const OPTIONS: Record<string, Record<string, readonly string[]>> = {
  citizens: { gender: GENDER },
  issues: {
    category: ['water', 'roads', 'electricity', 'drainage_sanitation', 'health_medical_aid', 'education_admission', 'land_revenue', 'police',
      'certificates_documents', 'pension_schemes', 'housing', 'agriculture', 'employment', 'personal_help', 'other'],
    source: ['walk_in', 'citizen_portal', 'janata_darbar', 'phone', 'whatsapp', 'letter', 'field_visit', 'social_media', 'other'],
    priority: PRIORITY, status: ISSUE_STATUS,
  },
  issue_updates: { status: ISSUE_STATUS },
  visitors: {
    category: ['complaint', 'work_request', 'recommendation_letter', 'medical_help', 'invitation', 'meeting', 'greeting', 'party_work', 'other'],
    visit_status: ['waiting', 'meeting', 'done', 'left'],
  },
  works: { kind: ['work', 'subject'], status: PROJECT_STAGES, priority: PRIORITY, whose: ['ours', 'others'] },
  inquiries: { mode: ['visit', 'call', 'letter', 'rti', 'meeting'] },
  project_updates: { kind: ['update', 'call', 'meeting', 'site_visit', 'letter_sent', 'reply_received', 'stage'], stage: PROJECT_STAGES },
  departments: { level: ['village', 'block', 'city', 'district', 'division', 'state', 'central'] },
  rti: { status: RTI_STATUS, mode: ['by_post', 'by_hand', 'online_portal', 'email'] },
  grs: {
    doc_type: ['gr', 'circular', 'notification', 'order', 'act_rule', 'scheme_guideline', 'court_order', 'other'],
    valid: ['in_force', 'amended', 'superseded', 'withdrawn'],
  },
  funds: { source_type: ['mla_lad', 'mp_lads', 'dpdc', 'state_scheme', 'central_scheme', 'finance_commission', 'zp_fund', 'municipal_fund', 'gram_panchayat', 'csr', 'other'] },
  documents: { direction: ['inward', 'outward', 'internal'], status: ['open', 'pending_reply', 'replied', 'closed', 'cancelled'] },
  letters: { status: ['draft', 'final', 'sent', 'replied', 'cancelled'], lang: ['mr', 'hi', 'en'] },
  tasks: { priority: PRIORITY },
  events: { kind: EVENT_TYPES },
  karyakartas: { gender: GENDER, blood_group: BLOOD },
  ledger: { direction: ['in', 'out'], mode: ['cash', 'bank'], book: ['office', 'events', 'social', 'donations', 'karyakarta', 'vehicles', 'election', 'personal', 'other'] },
};
for (const m of MODULES) {
  const sel = m.fields.filter((f) => f.type === 'select' && f.options?.length);
  if (sel.length) OPTIONS[m.id] = Object.fromEntries(sel.map((f) => [f.key, f.options!]));
}

const norm = (v: string) => v.trim().toLowerCase().replace(/[\s-]+/g, '_');

// Choice fields people also fill from an Excel sheet (RecordPage import), where any text can come in a choice column.
// The words the app shows (English, Marathi, Hindi) and common short forms are stored as the listed value; any other
// text is kept as typed, as before this check, and never refused.
const GENDER_WORDS: Record<string, string> = {
  f: 'female', female: 'female', woman: 'female', women: 'female', 'स्त्री': 'female', 'महिला': 'female',
  m: 'male', male: 'male', man: 'male', men: 'male', 'पुरुष': 'male', 'पुरूष': 'male',
  other: 'other', 'इतर': 'other', 'अन्य': 'other',
};
const looseGender = (s: string) => GENDER_WORDS[s.trim().toLowerCase().replace(/\.$/, '')];
/** "B+ve", "b positive", "O -", "ओ+", "एबी पॉझिटिव्ह" become the listed blood group. */
function looseBlood(s: string) {
  const t = s.toLowerCase().replace(/\s+/g, '')
    .replace(/^एबी/, 'ab').replace(/^बी/, 'b').replace(/^ए/, 'a').replace(/^ओ/, 'o')
    .replace(/(\+ve|ve\+|positive|pos|पॉझिटिव्ह|पॉझिटिव|पॉजिटिव|पोजिटिव)$/, '+')
    .replace(/(-ve|ve-|negative|neg|निगेटिव्ह|निगेटिव|नेगेटिव)$/, '-')
    .replace(/[\u2212\u2013]$/, '-').replace(/^0/, 'o');
  return BLOOD.find((b) => b.toLowerCase() === t);
}
const LOOSE: Record<string, Partial<Record<string, (s: string) => string | undefined>>> = {
  citizens: { gender: looseGender },
  karyakartas: { gender: looseGender, blood_group: looseBlood },
};

/**
 * Refuses a select value that is not one of the field's options (400, code `bad_option`). Empty values pass (required
 * fields are checked on their own), and a value is stored in its listed spelling ("Program" becomes "program").
 * Fields in LOOSE (filled from Excel too) are never refused. On an edit, `current` gives the saved row: an old row keeps
 * an odd value it already has, so it can still be edited, and an edit of a row that is gone is left to answer 404.
 */
export async function checkOptions(resource: string, data: Record<string, unknown>, current?: () => Promise<Record<string, unknown> | null>) {
  const opts = OPTIONS[resource];
  if (!opts) return;
  let cur: Record<string, unknown> | null | undefined;
  for (const [k, list] of Object.entries(opts)) {
    const v = data[k];
    if (v === undefined || v === null || String(v).trim() === '') continue;
    const s = String(v);
    const loose = LOOSE[resource]?.[k];
    const hit = list.find((o) => o === s) ?? list.find((o) => norm(o) === norm(s)) ?? loose?.(s);
    if (hit !== undefined) { data[k] = hit; continue; }
    if (loose) continue;
    if (current && cur === undefined) cur = await current();
    if (current && (!cur || String(cur[k] ?? '').trim() === s.trim())) continue;
    throw new HttpError(400, `Choose one of the listed values for ${k.replace(/_/g, ' ')}.`, 'bad_option');
  }
}

/** @deprecated old, use mayRes / mayDo from shared/access.ts (worker: needRes / needDo / mayResC / mayDoC in ./http). */
export function allowed(rule: Role[] | 'all', role: Role): boolean {
  return rule === 'all' || rule.includes(role);
}
