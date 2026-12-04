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
};

const ALL = 'all' as const;
const SENIOR: Role[] = ['leader', 'pa'];

export const RESOURCES: Record<string, ResourceDef> = {
  citizens: {
    table: 'citizens',
    fields: ['name', 'phone', 'village_ward', 'address', 'tags', 'notes'],
    required: ['name'],
    read: ALL, write: ALL, remove: SENIOR,
    order: 'name COLLATE NOCASE',
    search: ['name', 'phone', 'village_ward'],
  },
  issues: {
    table: 'issues',
    fields: ['title', 'description', 'category', 'source', 'priority', 'status', 'citizen_name', 'citizen_phone', 'area', 'department', 'assigned_to', 'due_date'],
    required: ['title'],
    read: ALL, write: ALL, remove: SENIOR,
    order: 'created_at DESC',
    search: ['title', 'citizen_name', 'citizen_phone', 'ref_no', 'area'],
    filters: ['status', 'priority', 'category'],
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
    fields: ['visit_date', 'name', 'phone', 'village_ward', 'purpose', 'outcome', 'issue_id'],
    required: ['name'],
    read: ALL, write: ALL, remove: SENIOR,
    order: 'visit_date DESC, created_at DESC',
    search: ['name', 'phone', 'purpose'],
    filters: ['visit_date'],
  },
  works: {
    table: 'works',
    fields: ['title', 'location', 'fund_source', 'sanctioned_amount', 'spent_amount', 'status', 'progress', 'contractor', 'department', 'start_date', 'end_date', 'notes'],
    required: ['title'],
    read: ALL, write: ['leader', 'pa', 'staff'], remove: SENIOR,
    order: 'created_at DESC',
    search: ['title', 'location', 'contractor'],
    filters: ['status'],
  },
  documents: {
    table: 'documents',
    fields: ['direction', 'ref_no', 'doc_date', 'subject', 'from_to', 'category', 'status', 'file_key', 'file_name'],
    required: ['subject'],
    read: ['leader', 'pa', 'staff', 'accountant'], write: ['leader', 'pa', 'staff'], remove: SENIOR,
    order: 'doc_date DESC, created_at DESC',
    search: ['subject', 'from_to', 'ref_no'],
    filters: ['direction', 'status'],
  },
  letters: {
    table: 'letters',
    fields: ['lang', 'addressed_to', 'subject', 'body', 'status'],
    required: ['subject', 'body'],
    read: ['leader', 'pa', 'staff'], write: ['leader', 'pa', 'staff'], remove: SENIOR,
    order: 'created_at DESC',
    search: ['subject', 'addressed_to'],
  },
  tasks: {
    table: 'tasks',
    fields: ['title', 'notes', 'assigned_to', 'due_date', 'done'],
    required: ['title'],
    read: ALL, write: ALL, remove: SENIOR,
    order: 'done ASC, due_date IS NULL, due_date ASC, created_at DESC',
    filters: ['done', 'assigned_to'],
  },
  events: {
    table: 'events',
    fields: ['title', 'kind', 'starts_at', 'place', 'host_name', 'gift_note', 'notes', 'attended'],
    required: ['title', 'starts_at'],
    read: ALL, write: ['leader', 'pa', 'staff'], remove: SENIOR,
    order: 'starts_at ASC',
    search: ['title', 'place', 'host_name'],
    filters: ['kind'],
  },
  karyakartas: {
    table: 'karyakartas',
    fields: ['name', 'phone', 'village_ward', 'booth_no', 'position', 'notes'],
    required: ['name'],
    read: ['leader', 'pa', 'staff'], write: ['leader', 'pa', 'staff'], remove: SENIOR,
    order: 'name COLLATE NOCASE',
    search: ['name', 'phone', 'village_ward', 'booth_no'],
  },
  officers: {
    table: 'officers',
    fields: ['name', 'designation', 'department', 'phone', 'email', 'notes'],
    required: ['name'],
    read: ALL, write: ['leader', 'pa', 'staff'], remove: SENIOR,
    order: 'department, name COLLATE NOCASE',
    search: ['name', 'designation', 'department'],
  },
  // Finance tracker: numbers only, no real money. Leader and accountant only.
  ledger: {
    table: 'ledger_entries',
    fields: ['entry_date', 'direction', 'mode', 'amount', 'book', 'party', 'note'],
    required: ['direction', 'mode', 'amount'],
    read: ['leader', 'accountant'], write: ['leader', 'accountant'], remove: ['leader'],
    order: 'entry_date DESC, created_at DESC',
    search: ['party', 'note'],
    filters: ['book', 'mode', 'direction'],
  },
};

for (const m of MODULES) {
  RESOURCES[m.id] = {
    table: m.table,
    fields: columnsOf(m).map((c) => c.name),
    required: m.fields.filter((f) => f.required).map((f) => f.key),
    read: m.read, write: m.write, remove: m.remove,
    order: m.order, search: m.search, filters: m.filters,
  };
}

export function allowed(rule: Role[] | 'all', role: Role): boolean {
  return rule === 'all' || rule.includes(role);
}
