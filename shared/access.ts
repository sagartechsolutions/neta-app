// Who may do what in an office: one place for the worker and the app (no imports from worker/ or src/).
//
// Every permission check goes through four names:
//   mayRes(who, resource, op)  read / write / remove one kind of record (`/r/<resource>`, a menu screen, a button)
//   mayDo(who, action)         everything that is not a plain read / write / remove of one record type (ACTIONS below)
// The worker wraps them as needRes / needDo / mayResC / mayDoC (worker/http.ts); the app as useOffice().mayRes / mayDo.
//
// Per-person access (Round 5, team part). A member may have their own level for some of the seven parts of the office
// (`who.access`, e.g. { money: 1 }: 0 none, 1 view, 2 add & edit). A part the office set for the person decides for every
// record type of that part; a part not set follows the role's rule exactly as before. So people without their own access
// (access = null, every member from before Round 5) get exactly the old answers (scripts/dev/access-equal.mjs proves it).
// Deleting stays with the roles that could delete before (and needs add & edit when the part is set); the leader is never
// limited. Access that cannot be read (`who.readOnly`) fails closed: reading by role only, no changes.
import { MODULES, type Role } from './modules';

export type { Role };
export const ACCESS_PARTS = ['public', 'works', 'papers', 'calendar', 'party', 'money', 'personal'] as const;
export type AccessPart = (typeof ACCESS_PARTS)[number];
/** 0 none, 1 view, 2 add & edit. */
export type AccessLevel = 0 | 1 | 2;
export type StaffType = 'govt' | 'private';
export type Access = Partial<Record<AccessPart, AccessLevel>>;
export const ACCESS_LEVELS = [0, 1, 2] as const;
export const STAFF_TYPES = ['govt', 'private'] as const;
/**
 * The person asking: their role in the office, their own access (null: the role's rules), their staff type, and
 * `readOnly` when their stored access could not be read (then they may only read what their role reads).
 */
export type Who = { role: Role; access?: Access | null; staff_type?: StaffType | null; readOnly?: boolean };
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
export type ActionDef = { roles: Roles; part?: AccessPart; level?: AccessLevel; also?: AccessPart };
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
  // `also`: the role decides, and when the office set the person's own level for that part it must be add & edit.
  'papers.cancel': { roles: SENIOR, also: 'papers' },
  // Set the next inward / outward number, and the Numbers settings tab. worker/extra.ts POST /numbering/next; Settings › Numbers.
  'papers.numbering': { roles: SENIOR, also: 'papers' },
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
const OP_LEVEL: Record<Op, AccessLevel> = { read: 1, write: 2, remove: 2 };
/** The person's own level for a part, when the office set one (a number 0 to 2), else undefined. */
const ownLevel = (who: Who, part: AccessPart | undefined): AccessLevel | undefined => {
  const v = part && who.access ? who.access[part] : undefined;
  return v === 0 || v === 1 || v === 2 ? v : undefined;
};

/** May this person read / write / remove this record type? Unknown record type: false. */
export function mayRes(who: Who, resource: string, op: Op): boolean {
  const r = rolesOf(resource);
  if (!r) return false;
  const byRole = allows(r[op], who.role);
  if (who.role === 'leader') return byRole;
  if (who.readOnly) return op === 'read' && byRole;
  const own = ownLevel(who, Object.hasOwn(RESOURCE_PART, resource) ? RESOURCE_PART[resource] : undefined);
  if (own === undefined) return byRole;
  // Deleting: only roles that could always delete, and only with add & edit for the part.
  if (op === 'remove') return byRole && own >= 2;
  return own >= OP_LEVEL[op];
}

/** May this person do this action? Unknown action: false. */
export function mayDo(who: Who, action: ActionId): boolean {
  const a: ActionDef | undefined = Object.hasOwn(ACTIONS, action) ? ACTIONS[action] : undefined;
  if (!a) return false;
  const byRole = allows(a.roles, who.role);
  if (who.role === 'leader') return byRole;
  if (who.readOnly) return byRole && a.level === 1;
  if (a.also) { const own = ownLevel(who, a.also); return byRole && (own === undefined || own >= 2); }
  const own = ownLevel(who, a.part);
  if (own === undefined || a.level === undefined) return byRole;
  return own >= a.level;
}

// ---------- Levels of a role, for showing and for "no more than you have" ----------
const PART_RESOURCES: Record<AccessPart, string[]> = Object.fromEntries(ACCESS_PARTS.map((p) => [p, Object.keys(RESOURCE_PART).filter((r) => RESOURCE_PART[r] === p && rolesOf(r))])) as Record<AccessPart, string[]>;
const levelOn = (role: Role, resource: string): AccessLevel => {
  const r = rolesOf(resource)!;
  return allows(r.write, role) ? 2 : allows(r.read, role) ? 1 : 0;
};
/**
 * The level a role has in a part by its rules: 'most' = on the record types it can do most with (what the editor shows as
 * "usual"), 'all' = on every record type of the part (what a person can hand on to someone else).
 */
export function roleLevel(role: Role, part: AccessPart, on: 'most' | 'all' = 'most'): AccessLevel {
  const levels = PART_RESOURCES[part].map((r) => levelOn(role, r));
  return (on === 'most' ? Math.max(0, ...levels) : Math.min(2, ...levels)) as AccessLevel;
}
/** What the person has in a part: their own level when set, else the role's usual level (for showing and pickers). */
export function levelOf(who: Who, part: AccessPart): AccessLevel {
  if (who.role === 'leader') return 2;
  if (who.readOnly) return Math.min(1, roleLevel(who.role, part)) as AccessLevel;
  return ownLevel(who, part) ?? roleLevel(who.role, part);
}
/** Government staff start with party work, accounts and the leader's personal papers off (service conduct rules). */
export const STAFF_TYPE_START: Record<StaffType, Access> = { govt: { party: 0, money: 0, personal: 0 }, private: {} };
/** The access a new member starts with: the parts the staff type turns off (where the role had them), or null. */
export function startAccess(role: Role, staffType: StaffType | null | undefined): Access | null {
  if (role === 'leader' || !staffType) return null;
  const a: Access = {};
  for (const [p, v] of Object.entries(STAFF_TYPE_START[staffType]) as [AccessPart, AccessLevel][]) if (roleLevel(role, p) > v) a[p] = v;
  return Object.keys(a).length ? a : null;
}
/**
 * Access as sent by a person (team screens): an object whose keys are parts and values 0, 1 or 2. Anything else is
 * refused (returns 'bad'), never quietly dropped. Empty or null: null (the role's rules).
 */
export function readAccess(v: unknown): Access | null | 'bad' {
  if (v === null || v === undefined) return null;
  if (typeof v !== 'object' || Array.isArray(v)) return 'bad';
  const out: Access = {};
  for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
    if (!(ACCESS_PARTS as readonly string[]).includes(k) || !(x === 0 || x === 1 || x === 2)) return 'bad';
    out[k as AccessPart] = x;
  }
  return Object.keys(out).length ? out : null;
}
/** Access as stored (`office_members.access`, JSON text). Text that cannot be read gives readOnly (fails closed). */
export function storedAccess(raw: unknown): { access: Access | null; readOnly?: true } {
  if (raw === null || raw === undefined || raw === '') return { access: null };
  let v: unknown;
  try { v = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { return { access: null, readOnly: true }; }
  const a = readAccess(v);
  return a === 'bad' ? { access: null, readOnly: true } : { access: a };
}
/** Roles a leader gives; a PA (or anyone else who may manage the team) gives only these. */
export const ROLES_BY_LEADER: Role[] = ['pa', 'staff', 'associate', 'accountant'];
export const ROLES_BY_OTHERS: Role[] = ['staff', 'associate'];
/**
 * May `editor` give `target` everything it has (a new invitation, a new link for one)? Never the leader; the leader may
 * give anything else; others only staff and field associates, and only when the target has in no part more than the
 * editor has on everything of that part (so nobody hands on more than they have). Changes to a member: mayChange.
 */
export function canManage(editor: Who, target: Who): boolean {
  return mayChange(editor, null, target);
}
/**
 * May `editor` change a member from `from` to `to`? `from` null: someone new, or a waiting request being approved (the
 * editor then gives everything `to` has). Never the leader; the leader may change anyone else; others only staff and field
 * associates (before and after). Nobody hands on more than they have: in each part the level after is at most the editor's
 * own, unless that part stays exactly as it was (same role, same own level). So a Government PA without party work may
 * still set the area of ordinary staff, lower a part, decline a request or approve one with party work off, but never
 * give party work. `mayChange(editor, m, m)` (nothing changes) says whether the editor may act on member m at all.
 */
export function mayChange(editor: Who, from: Who | null, to: Who): boolean {
  if (to.role === 'leader' || from?.role === 'leader') return false;
  if (editor.role === 'leader') return true;
  if (editor.readOnly || !mayDo(editor, 'team.manage') || !ROLES_BY_OTHERS.includes(to.role) || (from && !ROLES_BY_OTHERS.includes(from.role))) return false;
  return ACCESS_PARTS.every((p) => {
    if (from && !from.readOnly && !to.readOnly && from.role === to.role && ownLevel(from, p) === ownLevel(to, p)) return true;
    const most = ownLevel(to, p) ?? roleLevel(to.role, p);
    const can = ownLevel(editor, p) ?? roleLevel(editor.role, p, 'all');
    return most <= can;
  });
}
/** A short mark of a person's role and access in an office; it changes when either changes (the app then wipes saved screens). */
export function accessStamp(role: Role, raw: unknown, staffType: unknown): string {
  const s = `${role}|${typeof raw === 'string' ? raw : JSON.stringify(raw ?? null)}|${staffType ?? ''}`;
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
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
