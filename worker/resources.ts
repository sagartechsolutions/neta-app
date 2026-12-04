import type { Role } from './lib';
import { MODULES, columnsOf } from '../shared/modules';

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
};

const ALL = 'all' as const;
const SENIOR: Role[] = ['leader', 'pa'];

export const RESOURCES: Record<string, ResourceDef> = {
  citizens: {
    table: 'citizens',
    fields: ['name', 'phone', 'email', 'village_ward', 'address', 'gender', 'occupation', 'dob', 'anniversary', 'tags', 'notes'],
    required: ['name'],
    read: ALL, write: ALL, remove: SENIOR,
    order: 'name COLLATE NOCASE',
    search: ['name', 'phone', 'village_ward', 'tags', 'email'],
    filters: ['village_ward', 'gender'],
    titleCol: 'name',
  },
  issues: {
    table: 'issues',
    fields: ['title', 'description', 'category', 'source', 'priority', 'status', 'citizen_name', 'citizen_phone', 'area', 'department', 'assigned_to', 'due_date'],
    required: ['title'],
    read: ALL, write: ALL, remove: SENIOR,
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
    read: ALL, write: ALL, remove: SENIOR,
    order: 'created_at ASC',
    filters: ['issue_id'],
  },
  visitors: {
    table: 'visitors',
    fields: ['visit_date', 'name', 'phone', 'village_ward', 'purpose', 'category', 'visit_status', 'outcome', 'issue_id'],
    required: ['name'],
    read: ALL, write: ALL, remove: SENIOR,
    order: 'visit_date DESC, token_no ASC, created_at ASC',
    search: ['name', 'phone', 'purpose', 'village_ward'],
    filters: ['visit_date', 'visit_status'],
    dateCol: 'visit_date',
    titleCol: 'name',
  },
  works: {
    table: 'works',
    fields: ['title', 'location', 'fund_source', 'sanctioned_amount', 'spent_amount', 'status', 'progress', 'contractor', 'department', 'start_date', 'end_date', 'notes'],
    required: ['title'],
    read: ALL, write: ['leader', 'pa', 'staff'], remove: SENIOR,
    order: 'created_at DESC',
    search: ['title', 'location', 'contractor', 'fund_source', 'department'],
    filters: ['status', 'fund_source'],
    dateCol: 'start_date',
    titleCol: 'title',
  },
  documents: {
    table: 'documents',
    fields: ['direction', 'ref_no', 'doc_date', 'subject', 'from_to', 'category', 'status', 'due_date', 'notes', 'ocr_text', 'file_key', 'file_name'],
    required: ['subject'],
    read: ['leader', 'pa', 'staff', 'accountant'], write: ['leader', 'pa', 'staff'], remove: SENIOR,
    order: 'doc_date DESC, created_at DESC',
    search: ['subject', 'from_to', 'ref_no', 'ocr_text', 'notes'],
    filters: ['direction', 'status', 'category'],
    dateCol: 'doc_date',
    titleCol: 'subject',
  },
  letters: {
    table: 'letters',
    fields: ['lang', 'addressed_to', 'subject', 'body', 'status', 'template_id', 'letter_date', 'data', 'issue_id'],
    required: ['subject', 'body'],
    read: ['leader', 'pa', 'staff'], write: ['leader', 'pa', 'staff'], remove: SENIOR,
    order: 'COALESCE(updated_at, created_at) DESC',
    search: ['subject', 'addressed_to', 'ref_no', 'body'],
    filters: ['status', 'lang', 'template_id', 'issue_id'],
    dateCol: 'letter_date',
    titleCol: 'subject',
  },
  letter_templates: {
    table: 'letter_templates',
    fields: ['name', 'category', 'lang', 'subject', 'body'],
    required: ['name', 'body'],
    read: ['leader', 'pa', 'staff'], write: ['leader', 'pa', 'staff'], remove: SENIOR,
    order: 'name COLLATE NOCASE',
    search: ['name', 'subject'],
    titleCol: 'name',
  },
  tasks: {
    table: 'tasks',
    fields: ['title', 'notes', 'assigned_to', 'due_date', 'priority', 'done'],
    required: ['title'],
    read: ALL, write: ALL, remove: SENIOR,
    order: "done ASC, CASE priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 ELSE 2 END, due_date IS NULL, due_date ASC, created_at DESC",
    search: ['title', 'notes'],
    filters: ['done', 'assigned_to', 'priority'],
    dateCol: 'due_date',
    titleCol: 'title',
  },
  events: {
    table: 'events',
    fields: ['title', 'kind', 'starts_at', 'place', 'host_name', 'gift_note', 'notes', 'attended'],
    required: ['title', 'starts_at'],
    read: ALL, write: ['leader', 'pa', 'staff'], remove: SENIOR,
    order: 'starts_at ASC',
    search: ['title', 'place', 'host_name', 'notes'],
    filters: ['kind', 'attended'],
    dateCol: 'starts_at',
    titleCol: 'title',
  },
  karyakartas: {
    table: 'karyakartas',
    fields: ['name', 'phone', 'village_ward', 'booth_no', 'position', 'dob', 'notes'],
    required: ['name'],
    read: ['leader', 'pa', 'staff'], write: ['leader', 'pa', 'staff'], remove: SENIOR,
    order: 'name COLLATE NOCASE',
    search: ['name', 'phone', 'village_ward', 'booth_no', 'position'],
    filters: ['village_ward', 'booth_no'],
    titleCol: 'name',
  },
  officers: {
    table: 'officers',
    fields: ['name', 'designation', 'department', 'phone', 'email', 'notes'],
    required: ['name'],
    read: ALL, write: ['leader', 'pa', 'staff'], remove: SENIOR,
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
    read: ['leader', 'accountant'], write: ['leader', 'accountant'], remove: ['leader'],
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

export function allowed(rule: Role[] | 'all', role: Role): boolean {
  return rule === 'all' || rule.includes(role);
}
