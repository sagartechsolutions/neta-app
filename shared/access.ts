// Who may do what in an office: one place for the worker and the app (no imports from worker/ or src/).
//
// Every permission check goes through four names:
//   mayRes(who, resource, op)  read / write / remove one kind of record (`/r/<resource>`, a menu screen, a button)
//   mayDo(who, action)         everything that is not a plain read / write / remove of one record type (ACTIONS below)
// The worker wraps them as needRes / needDo / mayResC / mayDoC (worker/http.ts); the app as useOffice().mayRes / mayDo.
//
// Today (Round 5 step 0) the answers come from the role only, with exactly the role lists the app had before.
// `who.access` is not read yet: the team part fills in per-person access later (inside these functions, not at the call sites).
import { MODULES, type Role } from './modules';

export type { Role };
export const ACCESS_PARTS = ['public', 'works', 'papers', 'calendar', 'party', 'money', 'personal'] as const;
export type AccessPart = (typeof ACCESS_PARTS)[number];
/** 0 none, 1 view, 2 add & edit. */
export type AccessLevel = 0 | 1 | 2;
export type StaffType = 'govt' | 'private';
export type Access = Partial<Record<AccessPart, AccessLevel>>;
/** The person asking: their role in the office and (later) their own access. */
export type Who = { role: Role; access?: Access | null };
export type Op = 'read' | 'write' | 'remove';
export type Roles = Role[] | 'all';
export type ResRoles = { read: Roles; write: Roles; remove: Role[] };

const ALL = 'all' as const;
const SENIOR: Role[] = ['leader', 'pa'];
const OFFICE: Role[] = ['leader', 'pa', 'staff'];

/**
 * Role rules of the core record types, exactly as they were in worker/resources.ts (which now reads them from here).
 * Module record types keep their rules in shared/modules.ts. `remove: []` means nobody deletes it (letters, register entries).
 */
export const RES_ROLES = {
  citizens: { read: ALL, write: ALL, remove: SENIOR },
  issues: { read: ALL, write: ALL, remove: SENIOR },
  issue_updates: { read: ALL, write: ALL, remove: SENIOR },
  visitors: { read: ALL, write: ALL, remove: SENIOR },
  works: { read: ALL, write: OFFICE, remove: SENIOR },
  project_updates: { read: ALL, write: OFFICE, remove: SENIOR },
  departments: { read: ALL, write: OFFICE, remove: SENIOR },
  rti: { read: OFFICE, write: OFFICE, remove: SENIOR },
  grs: { read: ALL, write: OFFICE, remove: SENIOR },
  funds: { read: ['leader', 'pa', 'staff', 'accountant'], write: OFFICE, remove: SENIOR },
  documents: { read: ['leader', 'pa', 'staff', 'accountant'], write: OFFICE, remove: [] },
  letters: { read: OFFICE, write: OFFICE, remove: [] },
  letter_templates: { read: OFFICE, write: OFFICE, remove: SENIOR },
  tasks: { read: ALL, write: ALL, remove: SENIOR },
  events: { read: ALL, write: OFFICE, remove: SENIOR },
  karyakartas: { read: OFFICE, write: OFFICE, remove: SENIOR },
  officers: { read: ALL, write: OFFICE, remove: SENIOR },
  ledger: { read: ['leader', 'accountant'], write: ['leader', 'accountant'], remove: ['leader'] },
  // Round 5 (work part): inquiries about a project. No route serves it yet on round4; rule as in the work design.
  inquiries: { read: OFFICE, write: OFFICE, remove: SENIOR },
} satisfies Record<string, ResRoles>;
export type CoreResource = keyof typeof RES_ROLES;

const MODULE_ROLES: Record<string, ResRoles> = Object.fromEntries(MODULES.map((m) => [m.id, { read: m.read, write: m.write, remove: m.remove }]));

/** The role rule of a record type (core or module), or undefined for an unknown name. */
export function rolesOf(resource: string): ResRoles | undefined {
  if (Object.hasOwn(RES_ROLES, resource)) return (RES_ROLES as Record<string, ResRoles>)[resource];
  if (Object.hasOwn(MODULE_ROLES, resource)) return MODULE_ROLES[resource];
  return undefined;
}

/** Which part of the office each record type belongs to (for per-person access). Modules by their id. */
export const RESOURCE_PART: Record<string, AccessPart> = {
  citizens: 'public', issues: 'public', issue_updates: 'public', visitors: 'public',
  works: 'works', project_updates: 'works', departments: 'works', officers: 'works', grs: 'works', rti: 'works', funds: 'works', inquiries: 'works',
  letters: 'papers', letter_templates: 'papers', documents: 'papers',
  tasks: 'calendar', events: 'calendar',
  karyakartas: 'party',
  ledger: 'money',
  // modules (shared/modules.ts)
  schemes: 'public', camps: 'public', relief: 'public',
  assembly: 'works', archive: 'works',
  vehicles: 'calendar',
  party: 'party', booths: 'party', surveys: 'party', hoardings: 'party', media: 'party',
  donations: 'money', payroll: 'money', 'election-expenses': 'money',
  family: 'personal', legal: 'personal',
};

/**
 * Checks that are not a plain read / write / remove of one record type. `roles` are copied from the code before Round 5
 * (where each was used is noted). `part` and `level`: what per-person access may later open it to; no part means the role
 * alone decides, always (office settings, team, cancelling stay with the roles shown).
 */
export type ActionDef = { roles: Roles; part?: AccessPart; level?: AccessLevel };
const ACTION_DEFS = {
  // Office look, letterhead, the citizen complaint link, office files (logo, signature, stamp).
  // worker/app.ts PATCH /info and POST /public, worker/extra.ts attachments on 'office'; Settings tabs Theme and Letterhead; menu "Citizen complaint link".
  'office.settings': { roles: SENIOR },
  // The office's own details: name, leader's name, post, state, district, constituency, party, phone; the "waiting for verification" note.
  // worker/app.ts PATCH /info (leader-only part); Settings › Office details; Dashboard verification note.
  'office.details': { roles: ['leader'] },
  // Office activity log. worker/extra.ts GET /activity; Settings › Activity log.
  'office.activity': { roles: SENIOR },
  // Approve join requests, change a member's role or area, see the join code. worker/app.ts PATCH /members, GET /info join_code; Team page.
  'team.manage': { roles: SENIOR },
  // Remove a member (or decline a request), make a new join code. worker/app.ts DELETE /members, POST /join-code; Team page.
  'team.full': { roles: ['leader'] },
  // Give, change or take away the accountant role. worker/app.ts PATCH /members (PA refused); Team page role list.
  'team.accountant': { roles: ['leader'] },
  // Cancel a letter or a register entry (they are never deleted). worker/extra.ts POST /letters/:id/cancel, worker/app.ts PATCH /r/documents status cancelled;
  // Composer menu, Inward / outward list.
  'papers.cancel': { roles: SENIOR },
  // Set the next inward / outward number, and the Numbers settings tab. worker/extra.ts POST /numbering/next; Settings › Numbers.
  'papers.numbering': { roles: SENIOR },
  // Work report. worker/app.ts GET /report; menu "Reports".
  report: { roles: OFFICE, part: 'works', level: 1 },
  // Menu item "Pending subjects" (the server answers every role with what it may read). src/lib/shortcuts.ts NAV.
  'menu.pending': { roles: ['leader', 'pa', 'staff', 'accountant'], part: 'works', level: 1 },
  // Menu item "Messages" (bulk WhatsApp / SMS to citizens). src/lib/shortcuts.ts NAV.
  'menu.messages': { roles: OFFICE, part: 'public', level: 2 },
  // The guess photo and file lists use until the server answers `can_remove` (the server decides with mayFile below).
  // src/components/PhotoStrip.tsx, Attachments.tsx.
  'files.remove': { roles: ['leader', 'pa', 'staff', 'accountant'] },
  // Round 5 (positions part): change the places of the constituency and area page.
  'area.edit': { roles: SENIOR, part: 'works', level: 2 },
} satisfies Record<string, ActionDef>;
export type ActionId = keyof typeof ACTION_DEFS;
export const ACTIONS: Record<ActionId, ActionDef> = ACTION_DEFS;

const allows = (roles: Roles, role: Role) => roles === 'all' || roles.includes(role);

// The two functions below use only the role for now. The team part adds per-person access here (who.access), keeping
// these exact answers for people without their own access (access = null).

/** May this person read / write / remove this record type? Unknown record type: false. */
export function mayRes(who: Who, resource: string, op: Op): boolean {
  const r = rolesOf(resource);
  return !!r && allows(r[op], who.role);
}

/** May this person do this action? Unknown action: false. */
export function mayDo(who: Who, action: ActionId): boolean {
  const a = Object.hasOwn(ACTIONS, action) ? ACTIONS[action] : undefined;
  return !!a && allows(a.roles, who.role);
}

/** Record types that never carry photos or files. */
const NO_FILES = new Set(['issue_updates', 'letter_templates']);
/**
 * Photos and files kept with a record (attachments), as the server has always decided: reading and adding follow the
 * record; removing follows deleting the record, and is also open to whoever may edit it when the record type is not open
 * to every role; letters and register entries (never deleted) keep their files. Office files (`office`: logo, signature,
 * stamp) may be read by everyone and changed with `office.settings`.
 */
export function mayFile(who: Who, resource: string, op: Op): boolean {
  if (resource === 'office') return op === 'read' || mayDo(who, 'office.settings');
  const r = rolesOf(resource);
  if (!r || NO_FILES.has(resource)) return false;
  if (op !== 'remove') return mayRes(who, resource, op);
  if (!r.remove.length) return false;
  return mayRes(who, resource, 'remove') || (r.write !== 'all' && mayRes(who, resource, 'write'));
}
