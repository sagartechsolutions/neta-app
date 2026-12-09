// Round 5 step 0: proves that the access shim (shared/access.ts, worker/http.ts needRes / needDo / mayResC / mayDoC,
// useOffice().mayRes / mayDo, the menu in src/lib/shortcuts.ts) gives exactly the answers the role lists gave on round4,
// for every role, for people without their own access (access = null).
//
// Run from the repo folder (bundles to memory and runs, like scripts/voice-cases.ts):
//   npx esbuild scripts/dev/access-equal.mjs --bundle --platform=node --format=esm --log-level=warning | node --input-type=module
// (package.json is not edited in this round, so there is no "check:access" npm script yet; it would run the line above.)
// Prints the number of comparisons and exits with 1 on any difference, each listed with the round4 file:line it came from.
//
// The fixtures below are copied from the round4 code (commit 09f4767). Never edit them to make a check pass: a difference
// means a person would see or be refused something they were not before.
import { ACCESS_PARTS, ACTIONS, RESOURCE_PART, mayDo, mayFile, mayRes, rolesOf } from '../../shared/access';
import { MODULES } from '../../shared/modules';
import { RESOURCES } from '../../worker/resources';
import { mayDoC, mayResC, needDo, needRes } from '../../worker/http';
import { CREATE, NAV, canOpen, visibleCreate, visibleNav } from '../../src/lib/shortcuts';

const ROLES = ['leader', 'pa', 'staff', 'associate', 'accountant'];
const LEVELS = ['sarpanch', 'gram_panchayat_member', 'panchayat_samiti', 'zilla_parishad', 'corporator', 'mayor', 'mla', 'mlc', 'mp', 'minister', 'party_office_bearer', 'other'];
const OPS = ['read', 'write', 'remove'];
const ALL = 'all';
const SENIOR = ['leader', 'pa'];
const OFFICE = ['leader', 'pa', 'staff'];
const PAPERS = ['leader', 'pa', 'staff', 'accountant']; // funds / documents read, pending, files guess
const MONEY = ['leader', 'accountant'];
const allows = (rule, role) => rule === ALL || rule.includes(role);

let count = 0;
const diffs = [];
function same(where, role, oldAns, newAns) {
  count++;
  if (oldAns !== newAns) diffs.push(`${where} [${role}]: round4 ${oldAns}, now ${newAns}`);
}

// ---------- Fixtures: record types (worker/resources.ts and shared/modules.ts on round4) ----------
// name: [where, read, write, remove]
const OLD_RES = {
  citizens: ['worker/resources.ts:51', ALL, ALL, SENIOR],
  issues: ['worker/resources.ts:61', ALL, ALL, SENIOR],
  issue_updates: ['worker/resources.ts:72', ALL, ALL, SENIOR],
  visitors: ['worker/resources.ts:80', ALL, ALL, SENIOR],
  works: ['worker/resources.ts:95', ALL, OFFICE, SENIOR],
  project_updates: ['worker/resources.ts:106', ALL, OFFICE, SENIOR],
  departments: ['worker/resources.ts:114', ALL, OFFICE, SENIOR],
  rti: ['worker/resources.ts:126', OFFICE, OFFICE, SENIOR],
  grs: ['worker/resources.ts:137', ALL, OFFICE, SENIOR],
  funds: ['worker/resources.ts:148', PAPERS, OFFICE, SENIOR],
  documents: ['worker/resources.ts:159', PAPERS, OFFICE, []],
  letters: ['worker/resources.ts:171', OFFICE, OFFICE, []],
  letter_templates: ['worker/resources.ts:182', OFFICE, OFFICE, SENIOR],
  tasks: ['worker/resources.ts:191', ALL, ALL, SENIOR],
  events: ['worker/resources.ts:202', ALL, OFFICE, SENIOR],
  karyakartas: ['worker/resources.ts:216', OFFICE, OFFICE, SENIOR],
  officers: ['worker/resources.ts:226', ALL, OFFICE, SENIOR],
  ledger: ['worker/resources.ts:237', MONEY, MONEY, ['leader']],
};
// id: [where, read, write, remove, group, levels]
const OLD_MOD = {
  donations: ['shared/modules.ts:52', MONEY, MONEY, ['leader'], 'Finance'],
  payroll: ['shared/modules.ts:83', MONEY, MONEY, ['leader'], 'Finance'],
  vehicles: ['shared/modules.ts:106', PAPERS, PAPERS, SENIOR, 'Finance'],
  'election-expenses': ['shared/modules.ts:133', MONEY, MONEY, ['leader'], 'Election'],
  booths: ['shared/modules.ts:159', OFFICE, OFFICE, SENIOR, 'Election'],
  surveys: ['shared/modules.ts:184', OFFICE, OFFICE, SENIOR, 'Election'],
  schemes: ['shared/modules.ts:208', ALL, ALL, SENIOR, 'Outreach'],
  camps: ['shared/modules.ts:234', ALL, OFFICE, SENIOR, 'Outreach'],
  media: ['shared/modules.ts:257', OFFICE, OFFICE, SENIOR, 'Outreach'],
  hoardings: ['shared/modules.ts:280', OFFICE, OFFICE, SENIOR, 'Outreach'],
  assembly: ['shared/modules.ts:306', OFFICE, OFFICE, SENIOR, 'Assembly & party', ['mla', 'mlc', 'mp', 'minister']],
  party: ['shared/modules.ts:329', OFFICE, OFFICE, SENIOR, 'Assembly & party'],
  legal: ['shared/modules.ts:347', SENIOR, SENIOR, ['leader'], 'Assembly & party'],
  relief: ['shared/modules.ts:371', ALL, ALL, SENIOR, 'Outreach'],
  archive: ['shared/modules.ts:398', ALL, OFFICE, SENIOR, 'Personal'],
  family: ['shared/modules.ts:418', ['leader'], ['leader'], ['leader'], 'Personal'],
};
const OLD_ALL = { ...OLD_RES, ...Object.fromEntries(Object.entries(OLD_MOD).map(([k, v]) => [k, v.slice(0, 4)])) };
const oldRule = (name) => ({ read: OLD_ALL[name][1], write: OLD_ALL[name][2], remove: OLD_ALL[name][3] });

// The worker's request context, as the office guard sets it (worker/app.ts: c.set('office', { id, role })).
const ctx = (role) => ({ get: (k) => (k === 'office' ? { id: 'office-1', role } : undefined) });
/** Does the server check let this role through (true), or refuse it with today's 403 (false)? */
function passes(fn) {
  try { fn(); return true; } catch (e) {
    if (e?.status === 403 && e.message === 'Your role cannot do this') return false;
    throw e;
  }
}

// ---------- (a) every role x every record type and module x read / write / remove ----------
{
  // Round 5 work part: `inquiries` (questions asked about a project) is new on purpose; it is left out of the round4 names
  // and its rule is checked on its own: read and write leader, pa, staff; remove leader, pa (as shared/access.ts says).
  const now = Object.keys(RESOURCES).filter((n) => n !== 'inquiries').sort().join(','), before = Object.keys(OLD_ALL).sort().join(',');
  count++;
  if (now !== before) diffs.push(`worker/resources.ts RESOURCES names differ: round4 ${before} / now ${now}`);
  const office = ['leader', 'pa', 'staff'], senior = ['leader', 'pa'];
  for (const role of ROLES) for (const [op, list] of [['read', office], ['write', office], ['remove', senior]]) {
    same(`worker/resources.ts inquiries.${op} (work part)`, role, list.includes(role), mayRes({ role, access: null }, 'inquiries', op));
    same(`worker/app.ts generic /r/inquiries ${op} (work part)`, role, list.includes(role), passes(() => needRes(ctx(role), 'inquiries', op)));
  }
}
for (const name of Object.keys(OLD_ALL)) {
  const where = OLD_ALL[name][0];
  for (const op of OPS) {
    const rule = oldRule(name)[op];
    // RESOURCES keeps working for older readers (same lists).
    count++;
    if (JSON.stringify(RESOURCES[name]?.[op]) !== JSON.stringify(rule)) diffs.push(`${where} RESOURCES.${name}.${op} changed: ${JSON.stringify(RESOURCES[name]?.[op])}`);
    count++;
    if (JSON.stringify(rolesOf(name)?.[op]) !== JSON.stringify(rule)) diffs.push(`${where} rolesOf(${name}).${op} differs: ${JSON.stringify(rolesOf(name)?.[op])}`);
    for (const role of ROLES) {
      const old = allows(rule, role);
      same(`${where} ${name}.${op} mayRes access=null`, role, old, mayRes({ role, access: null }, name, op));
      same(`${where} ${name}.${op} mayRes no access`, role, old, mayRes({ role }, name, op));
      // The generic routes (worker/app.ts:715, 750 read; 760, 812 write; 862 remove) and the client (RecordPage, ModulePage, menu).
      same(`worker/app.ts generic /r/${name} ${op} (needRes)`, role, old, passes(() => needRes(ctx(role), name, op)));
      same(`worker/app.ts generic /r/${name} ${op} (mayResC)`, role, old, mayResC(ctx(role), name, op));
    }
  }
}
// Unknown names are refused.
for (const role of ROLES) {
  for (const op of OPS) for (const name of ['nothing', 'constructor', '__proto__', 'toString', 'office']) same(`unknown record type ${name}.${op}`, role, false, mayRes({ role }, name, op));
  for (const a of ['nothing', 'constructor', 'toString']) same(`unknown action ${a}`, role, false, mayDo({ role }, a));
}

// ---------- Attachments: worker/extra.ts:8-17 attachRule / guard on round4, now mayFile ----------
// Old rule: 'office' read all, write and remove leader + pa; other types read and write as the record, remove = remove
// roles plus write roles (unless write is 'all'), and nobody when the record cannot be deleted.
function oldAttach(resource, op) {
  if (resource === 'office') return { read: ALL, write: SENIOR, remove: SENIOR }[op];
  const d = oldRule(resource);
  return { read: d.read, write: d.write, remove: d.remove.length ? [...d.remove, ...(d.write === ALL ? [] : d.write)] : d.remove }[op];
}
for (const resource of ['office', ...Object.keys(OLD_ALL).filter((r) => r !== 'issue_updates' && r !== 'letter_templates')]) {
  for (const op of OPS) for (const role of ROLES) {
    same(`worker/extra.ts:8 attachRule(${resource}).${op} (also :67 :75 :82 :127 :153 :163)`, role, allows(oldAttach(resource, op), role), mayFile({ role }, resource, op));
  }
}

// ---------- (b) every former server role check ----------
// [where, round4 roles ('all' = no check), now: { res, op } | { act } | a list of them that must all pass]
const SERVER = [
  ['worker/app.ts:350 GET /info shows join_code', SENIOR, { act: 'team.manage' }],
  ['worker/app.ts:358 PATCH /info', SENIOR, { act: 'office.settings' }],
  ['worker/app.ts:362 PATCH /info office details (leader)', ['leader'], { act: 'office.details' }],
  ['worker/app.ts:394 PATCH /info office columns (leader)', ['leader'], { act: 'office.details' }],
  ['worker/app.ts:403 POST /join-code', ['leader'], { act: 'team.full' }],
  ['worker/app.ts:410 POST /public', SENIOR, { act: 'office.settings' }],
  ['worker/app.ts:429 PATCH /members', SENIOR, { act: 'team.manage' }],
  ['worker/app.ts:437 PATCH /members accountant (PA refused)', ['leader'], [{ act: 'team.manage' }, { act: 'team.accountant' }]],
  ['worker/app.ts:445 DELETE /members', ['leader'], { act: 'team.full' }],
  ['worker/app.ts:475 /summary legal hearings', SENIOR, { res: 'legal', op: 'read' }],
  ['worker/app.ts:476 /summary hoardings', OFFICE, { res: 'hoardings', op: 'read' }],
  ['worker/app.ts:477 /summary family renewals', ['leader'], { res: 'family', op: 'read' }],
  ['worker/app.ts:478 /summary work deadlines', ALL, { res: 'works', op: 'read' }],
  ['worker/app.ts:479 /summary issue follow-ups', ALL, { res: 'issues', op: 'read' }],
  ['worker/app.ts:480 /summary replies due', PAPERS, { res: 'documents', op: 'read' }],
  ['worker/app.ts:481 /summary tasks', ALL, { res: 'tasks', op: 'read' }],
  ['worker/app.ts:496 /summary karyakarta birthdays', OFFICE, { res: 'karyakartas', op: 'read' }],
  ['worker/app.ts:514 GET /report', OFFICE, { act: 'report' }],
  ['worker/app.ts:544 GET /ledger-summary', MONEY, { res: 'ledger', op: 'read' }],
  ['worker/app.ts:840 PATCH /r/documents cancel', SENIOR, { act: 'papers.cancel' }],
  ['worker/extra.ts:189 search: issues', ALL, { res: 'issues', op: 'read' }],
  ['worker/extra.ts:189 search: citizens', ALL, { res: 'citizens', op: 'read' }],
  ['worker/extra.ts:189 search: letters', OFFICE, { res: 'letters', op: 'read' }],
  ['worker/extra.ts:189 search: documents', PAPERS, { res: 'documents', op: 'read' }],
  ['worker/extra.ts:189 search: visitors', ALL, { res: 'visitors', op: 'read' }],
  ['worker/extra.ts:189 search: works', ALL, { res: 'works', op: 'read' }],
  ['worker/extra.ts:189 search: grs', ALL, { res: 'grs', op: 'read' }],
  ['worker/extra.ts:189 search: rti', OFFICE, { res: 'rti', op: 'read' }],
  ['worker/extra.ts:189 search: departments', ALL, { res: 'departments', op: 'read' }],
  ['worker/extra.ts:189 search: officers', ALL, { res: 'officers', op: 'read' }],
  ['worker/extra.ts:189 search: karyakartas', OFFICE, { res: 'karyakartas', op: 'read' }],
  ['worker/extra.ts:195 GET /citizen-history (no check on round4)', ALL, { res: 'issues', op: 'read' }],
  ['worker/extra.ts:195 GET /citizen-history visits (no check on round4)', ALL, { res: 'visitors', op: 'read' }],
  ['worker/extra.ts:209 POST /letters/:id/finalize', OFFICE, { res: 'letters', op: 'write' }],
  ['worker/extra.ts:246 POST /letters/:id/cancel', SENIOR, { act: 'papers.cancel' }],
  ['worker/extra.ts:266 GET /letters/:id/history', OFFICE, { res: 'letters', op: 'read' }],
  ['worker/extra.ts:287 GET /numbering', OFFICE, { res: 'letters', op: 'read' }],
  ['worker/extra.ts:301 POST /numbering/next', SENIOR, { act: 'papers.numbering' }],
  ['worker/extra.ts:318 POST /letters/:id/duplicate', OFFICE, { res: 'letters', op: 'write' }],
  ['worker/extra.ts:331 GET /activity', SENIOR, { act: 'office.activity' }],
  ['worker/extra.ts:354 POST /darbar/:id/status (no check on round4)', ALL, { res: 'visitors', op: 'write' }],
  ['worker/projects.ts:26 GET /projects/:id/full', ALL, { res: 'works', op: 'read' }],
  ['worker/projects.ts:44 /projects/:id/full documents', PAPERS, { res: 'documents', op: 'read' }],
  ['worker/projects.ts:45 /projects/:id/full letters', OFFICE, { res: 'letters', op: 'read' }],
  ['worker/projects.ts:47 /projects/:id/full rti', OFFICE, { res: 'rti', op: 'read' }],
  ['worker/projects.ts:55 GET /projects/stats', ALL, { res: 'works', op: 'read' }],
  ['worker/projects.ts:74 POST /projects/:id/stage', OFFICE, { res: 'works', op: 'write' }],
  ['worker/projects.ts:97 departments write', OFFICE, { res: 'departments', op: 'write' }],
  ['worker/projects.ts:117 departments write', OFFICE, { res: 'departments', op: 'write' }],
  ['worker/projects.ts:135 departments read', ALL, { res: 'departments', op: 'read' }],
  ['worker/projects.ts:171 GET /departments/view', ALL, { res: 'departments', op: 'read' }],
  ['worker/projects.ts:191 /departments/view documents', PAPERS, { res: 'documents', op: 'read' }],
  ['worker/projects.ts:192 /departments/view letters', OFFICE, { res: 'letters', op: 'read' }],
  ['worker/projects.ts:193 /departments/view rti', OFFICE, { res: 'rti', op: 'read' }],
  ['worker/projects.ts:207 /pending papers', PAPERS, { res: 'documents', op: 'read' }],
  ['worker/projects.ts:208 /pending letters', OFFICE, { res: 'letters', op: 'read' }],
  ['worker/projects.ts:209 /pending issues', ALL, { res: 'issues', op: 'read' }],
  ['worker/projects.ts:210 /pending projects', ALL, { res: 'works', op: 'read' }],
  ['worker/projects.ts:211 /pending rti', OFFICE, { res: 'rti', op: 'read' }],
  ['worker/projects.ts:212 /pending reminders (no check on round4)', ALL, { res: 'tasks', op: 'read' }],
  ['worker/projects.ts:261 /followups rti', OFFICE, { res: 'rti', op: 'read' }],
  ['worker/projects.ts:263 /followups reminders (no check on round4)', ALL, { res: 'tasks', op: 'read' }],
  ['worker/projects.ts:264 /followups projects (no check on round4)', ALL, { res: 'works', op: 'read' }],
  ['worker/projects.ts:265 /followups letters', OFFICE, { res: 'letters', op: 'read' }],
  ['worker/projects.ts:273 GET /funds/summary', PAPERS, { res: 'funds', op: 'read' }],
  ['worker/projects.ts:292 GET /gr-links', ALL, { res: 'grs', op: 'read' }],
  ['worker/projects.ts:306 POST /gr-links', OFFICE, { res: 'grs', op: 'write' }],
  ['worker/projects.ts:316 DELETE /gr-links/:id', OFFICE, { res: 'grs', op: 'write' }],
];
const list = (now) => (Array.isArray(now) ? now : [now]);
for (const [where, old, now] of SERVER) {
  for (const role of ROLES) {
    const c = ctx(role);
    same(`${where} (needRes / needDo)`, role, allows(old, role), list(now).every((n) => passes(() => (n.act ? needDo(c, n.act) : needRes(c, n.res, n.op)))));
    same(`${where} (mayResC / mayDoC)`, role, allows(old, role), list(now).every((n) => (n.act ? mayDoC(c, n.act) : mayResC(c, n.res, n.op))));
  }
}

// ---------- (b) every former client role list (useOffice().mayRes / mayDo = shared/access.ts with who = { role }) ----------
const CLIENT = [
  ['src/components/Assistant.tsx:182 save as letter', OFFICE, { res: 'letters', op: 'write' }],
  ['src/components/Attachments.tsx:36 remove (until the server answers)', PAPERS, { act: 'files.remove' }],
  ['src/components/PhotoStrip.tsx:53 remove (until the server answers)', PAPERS, { act: 'files.remove' }],
  ['src/components/Reminders.tsx:95 delete reminder', SENIOR, { res: 'tasks', op: 'remove' }],
  ['src/components/Voice.tsx:269 speak to add an event', OFFICE, { res: 'events', op: 'write' }],
  ['src/components/Voice.tsx:296 speak to add an event', OFFICE, { res: 'events', op: 'write' }],
  ['src/letters/Composer.tsx:494 cancel letter', SENIOR, { act: 'papers.cancel' }],
  ['src/pages/Ai.tsx:140 save as letter', OFFICE, { res: 'letters', op: 'write' }],
  ['src/pages/Dashboard.tsx:209 waiting for verification note', ['leader'], { act: 'office.details' }],
  ['src/pages/Departments.tsx:140 edit department', OFFICE, { res: 'departments', op: 'write' }],
  ['src/pages/Departments.tsx:263 edit department', OFFICE, { res: 'departments', op: 'write' }],
  ['src/pages/Departments.tsx:390 delete department', SENIOR, { res: 'departments', op: 'remove' }],
  ['src/pages/Funds.tsx:72 edit fund', OFFICE, { res: 'funds', op: 'write' }],
  ['src/pages/Funds.tsx:179 delete fund', SENIOR, { res: 'funds', op: 'remove' }],
  ['src/pages/Grs.tsx:153 link a project', OFFICE, { res: 'grs', op: 'write' }],
  ['src/pages/Grs.tsx:161 unlink a project', OFFICE, { res: 'grs', op: 'write' }],
  ['src/pages/Grs.tsx:217 edit GR', OFFICE, { res: 'grs', op: 'write' }],
  ['src/pages/Issues.tsx:131 load letters of the issue', OFFICE, { res: 'letters', op: 'read' }],
  ['src/pages/Issues.tsx:214 write letter', OFFICE, { res: 'letters', op: 'write' }],
  ['src/pages/Issues.tsx:222 make a project', OFFICE, { res: 'works', op: 'write' }],
  ['src/pages/Issues.tsx:323 delete issue', SENIOR, { res: 'issues', op: 'remove' }],
  ['src/pages/Karyakartas.tsx:98 may read karyakartas', OFFICE, { res: 'karyakartas', op: 'read' }],
  ['src/pages/Outreach.tsx:75 karyakartas as message group', OFFICE, { res: 'karyakartas', op: 'read' }],
  ['src/pages/Pending.tsx:151 follow-up menu', OFFICE, { res: 'works', op: 'write' }],
  ['src/pages/Records.tsx:372 cancel register entry', SENIOR, { act: 'papers.cancel' }],
  ['src/pages/Records.tsx:517 add event', OFFICE, { res: 'events', op: 'write' }],
  ['src/pages/SchemeFinder.tsx:254 write fund letter', OFFICE, { res: 'letters', op: 'write' }],
  ['src/pages/Settings.tsx:58 first tab is Theme', SENIOR, { act: 'office.settings' }],
  ['src/pages/Settings.tsx:61 Theme tab', SENIOR, { act: 'office.settings' }],
  ['src/pages/Settings.tsx:61 Letterhead tab', SENIOR, { act: 'office.settings' }],
  ['src/pages/Settings.tsx:61 Numbers tab', SENIOR, { act: 'papers.numbering' }],
  ['src/pages/Settings.tsx:69 Activity tab', SENIOR, { act: 'office.activity' }],
  ['src/pages/Settings.tsx:75 Theme settings', SENIOR, { act: 'office.settings' }],
  ['src/pages/Settings.tsx:76 Letterhead settings', SENIOR, { act: 'office.settings' }],
  ['src/pages/Settings.tsx:77 Number settings', SENIOR, { act: 'papers.numbering' }],
  ['src/pages/Settings.tsx:81 Activity log', SENIOR, { act: 'office.activity' }],
  ['src/pages/Settings.tsx:323 change office details', ['leader'], { act: 'office.details' }],
  ['src/pages/Team.tsx:35 manage team', SENIOR, { act: 'team.manage' }],
  ['src/pages/Team.tsx:37 accountant in the role list', ['leader'], { act: 'team.accountant' }],
  ['src/pages/Team.tsx:84 new join code', ['leader'], { act: 'team.full' }],
  ['src/pages/Team.tsx:142 remove member', ['leader'], { act: 'team.full' }],
  ['src/projects/ProjectDetail.tsx:78 edit project', OFFICE, { res: 'works', op: 'write' }],
  ['src/projects/ProjectDetail.tsx:79 write letter (lines 213, 271, 435)', OFFICE, { res: 'letters', op: 'write' }],
  ['src/projects/ProjectDetail.tsx:79 Letters tab (line 392)', OFFICE, { res: 'letters', op: 'read' }],
  ['src/projects/ProjectDetail.tsx:79 RTI tab (line 392)', OFFICE, { res: 'rti', op: 'read' }],
  ['src/projects/common.tsx:16 FUND_READERS', PAPERS, { res: 'funds', op: 'read' }],
  ['src/scan/ScanPage.tsx:369 save to inward / outward or the project', OFFICE, { res: 'documents', op: 'write' }],
  ['src/scan/ScanPage.tsx:369 save to GR library', OFFICE, { res: 'grs', op: 'write' }],
  // RecordPage.tsx:258-259: writable = !canWrite || can(canWrite); deletable = can(canDelete ?? ['leader', 'pa']); now from the resource.
  ['src/projects/ProjectsPage.tsx:119 RecordPage works canWrite', OFFICE, { res: 'works', op: 'write' }],
  ['src/projects/ProjectsPage.tsx:115 RecordPage works canDelete (default)', SENIOR, { res: 'works', op: 'remove' }],
  ['src/pages/Karyakartas.tsx:143 RecordPage karyakartas canWrite', OFFICE, { res: 'karyakartas', op: 'write' }],
  ['src/pages/Karyakartas.tsx:139 RecordPage karyakartas canDelete (default)', SENIOR, { res: 'karyakartas', op: 'remove' }],
  ['src/pages/Records.tsx:54 RecordPage visitors canWrite (none)', ALL, { res: 'visitors', op: 'write' }],
  ['src/pages/Records.tsx:54 RecordPage visitors canDelete (default)', SENIOR, { res: 'visitors', op: 'remove' }],
  ['src/pages/Records.tsx:220 RecordPage citizens canWrite (none)', ALL, { res: 'citizens', op: 'write' }],
  ['src/pages/Records.tsx:220 RecordPage citizens canDelete (default)', SENIOR, { res: 'citizens', op: 'remove' }],
  ['src/pages/Records.tsx:280 RecordPage works canWrite', OFFICE, { res: 'works', op: 'write' }],
  ['src/pages/Records.tsx:277 RecordPage works canDelete (default)', SENIOR, { res: 'works', op: 'remove' }],
  ['src/pages/Records.tsx:352 RecordPage documents canWrite', OFFICE, { res: 'documents', op: 'write' }],
  ['src/pages/Records.tsx:353 RecordPage documents canDelete', [], { res: 'documents', op: 'remove' }],
  ['src/pages/Records.tsx:394 RecordPage tasks canWrite (none)', ALL, { res: 'tasks', op: 'write' }],
  ['src/pages/Records.tsx:394 RecordPage tasks canDelete (default)', SENIOR, { res: 'tasks', op: 'remove' }],
  ['src/pages/Records.tsx:457 RecordPage events canWrite', OFFICE, { res: 'events', op: 'write' }],
  ['src/pages/Records.tsx:452 RecordPage events canDelete (default)', SENIOR, { res: 'events', op: 'remove' }],
  ['src/pages/Records.tsx:578 RecordPage officers canWrite', OFFICE, { res: 'officers', op: 'write' }],
  ['src/pages/Records.tsx:575 RecordPage officers canDelete (default)', SENIOR, { res: 'officers', op: 'remove' }],
  ['src/pages/Records.tsx:639 RecordPage ledger canWrite', MONEY, { res: 'ledger', op: 'write' }],
  ['src/pages/Records.tsx:640 RecordPage ledger canDelete', ['leader'], { res: 'ledger', op: 'remove' }],
  ['src/pages/Issues.tsx:82 RecordPage issues canWrite (none)', ALL, { res: 'issues', op: 'write' }],
  ['src/pages/Issues.tsx:82 RecordPage issues canDelete (default)', SENIOR, { res: 'issues', op: 'remove' }],
  ['src/pages/Rti.tsx:170 RecordPage rti canWrite', OFFICE, { res: 'rti', op: 'write' }],
  ['src/pages/Rti.tsx:162 RecordPage rti canDelete (default)', SENIOR, { res: 'rti', op: 'remove' }],
  ['src/pages/Grs.tsx:279 RecordPage grs canWrite', OFFICE, { res: 'grs', op: 'write' }],
  ['src/pages/Grs.tsx:277 RecordPage grs canDelete (default)', SENIOR, { res: 'grs', op: 'remove' }],
  // ModulePage.tsx:27 can(m.read) (read 'all' skipped the check), :76 canWrite (write 'all' = everyone), :77 canDelete = m.remove.
  ...Object.entries(OLD_MOD).flatMap(([id, [where, read, write, remove]]) => [
    [`src/pages/ModulePage.tsx:27 ${id} read (${where})`, read, { res: id, op: 'read' }],
    [`src/pages/ModulePage.tsx:76 ${id} write (${where})`, write, { res: id, op: 'write' }],
    [`src/pages/ModulePage.tsx:77 ${id} delete (${where})`, remove, { res: id, op: 'remove' }],
  ]),
];
for (const [where, old, now] of CLIENT) {
  for (const role of ROLES) {
    const who = { role, access: null };
    same(where, role, allows(old, role), list(now).every((n) => (n.act ? mayDo(who, n.act) : mayRes(who, n.res, n.op))));
  }
}

// ---------- Menu, shortcuts, "+" sheet and the route guard (src/lib/shortcuts.ts on round4) ----------
// group: [to, roles (undefined = everyone)] in menu order, lines 31-75; modules added by lines 77-81.
const OLD_NAV = [
  ['Today', [['', undefined], ['pending', PAPERS], ['issues'], ['darbar'], ['tasks'], ['events']]],
  ['Projects & departments', [['scheme-finder'], ['projects'], ['departments'], ['funds', PAPERS], ['grs'], ['rti', OFFICE]]],
  ['Papers & letters', [['letters', OFFICE], ['documents', PAPERS], ['scan']]],
  ['People', [['citizens'], ['karyakartas', OFFICE], ['officers'], ['team']]],
  ['Outreach', [['scheme-guide'], ['messages', OFFICE], ['citizen-link', SENIOR]]],
  ['Finance', [['ledger', MONEY], ['tijori']]],
  ['Election', []],
  ['Assembly & party', [['rights']]],
  ['Personal', []],
  ['Tools', [['reports', OFFICE], ['ai']]],
].map(([group, items]) => ({ group, items: items.map(([to, roles]) => ({ to, roles })) }));
for (const [id, [, read, , , group, levels]] of Object.entries(OLD_MOD)) {
  const g = OLD_NAV.find((x) => x.group === group);
  const item = { to: `m/${id}`, roles: read === ALL ? undefined : read, levels };
  if (group === 'Finance') g.items.splice(g.items.length - 1, 0, item); else g.items.push(item);
}
const oldVisible = (i, role, level) => (!i.roles || i.roles.includes(role)) && (!i.levels || i.levels.includes(level));
const OPEN_BY_LINK = new Set(['pending', 'messages', 'citizen-link']);
function oldCanOpen(rest, role) {
  const p = rest.split('?')[0].replace(/^\/+|\/+$/g, '').split('/');
  const to = p[0] === 'm' && p[1] ? `m/${p[1]}` : p[0];
  const item = OLD_NAV.flatMap((g) => g.items).find((i) => i.to === to);
  return !p[0] || !item || OPEN_BY_LINK.has(item.to) || !item.roles || item.roles.includes(role);
}
// id: roles, lines 100-112 (OFFICE = ['leader', 'pa', 'staff'] at line 98).
const OLD_CREATE = [['issue'], ['darbar'], ['citizen'], ['karyakarta', OFFICE], ['task'], ['event', OFFICE], ['project', OFFICE], ['rti', OFFICE],
  ['scheme'], ['letter', OFFICE], ['inward', OFFICE], ['scan'], ['cash', MONEY]];

for (const role of ROLES) {
  const who = { role, access: null };
  for (const level of [...LEVELS, '']) {
    // Layout.tsx:164 visible(), :211 menu, :375 search; shortcuts.ts:119 visibleNav (shortcut editor, Dashboard tiles).
    const before = OLD_NAV.map((g) => `${g.group}: ${g.items.filter((i) => oldVisible(i, role, level)).map((i) => i.to).join(',')}`).join(' | ');
    // Round 5 positions part: the "Constituency & area" item is new on purpose; it is left out here and checked on its own:
    // shown exactly to the people who read the works part.
    const after = NAV.map((g) => `${g.group}: ${(visibleNav(who, level).find((x) => x.group === g.group)?.items ?? []).filter((i) => i.to !== 'area').map((i) => i.to).join(',')}`).join(' | ');
    same(`src/lib/shortcuts.ts menu item area at ${level || '(no level)'} (reads works)`, role, mayRes(who, 'works', 'read'), visibleNav(who, level).some((g) => g.items.some((i) => i.to === 'area')));
    count++;
    if (before !== after) diffs.push(`src/lib/shortcuts.ts:31-81 menu for ${role} at ${level || '(no level)'}:\n    round4 ${before}\n    now    ${after}`);
  }
  // shortcuts.ts:120 visibleCreate ("+" sheet, Dashboard "add event", search quick actions).
  const before = OLD_CREATE.filter(([, roles]) => !roles || roles.includes(role)).map(([id]) => id).join(',');
  const after = visibleCreate(who).map((a) => a.id).join(',');
  same(`src/lib/shortcuts.ts:100-120 "+" actions`, role, before, after);
  count++;
  if (CREATE.map((a) => a.id).join(',') !== OLD_CREATE.map(([id]) => id).join(',')) diffs.push('src/lib/shortcuts.ts CREATE list changed');
  // shortcuts.ts:231 canOpen (Layout.tsx:347 route guard, Dashboard links), for every menu place and a few others.
  const places = [...new Set([...OLD_NAV.flatMap((g) => g.items.map((i) => i.to)), ...NAV.flatMap((g) => g.items.map((i) => i.to)),
    'letters/new', 'letters/abc123', 'projects/abc123', 'documents?open=1', 'issues/x', 'm/unknown', 'settings', 'area', 'join', 'nothing-here'])];
  for (const rest of places) same(`src/lib/shortcuts.ts:231 canOpen(${rest || '(home)'})`, role, oldCanOpen(rest, role), canOpen(rest, who));
}

// ---------- Contract of the agreed names (not a role comparison; counted) ----------
function expect(what, ok) { count++; if (!ok) diffs.push(`contract: ${what}`); }
expect('ACCESS_PARTS has the 7 parts without office', JSON.stringify(ACCESS_PARTS) === JSON.stringify(['public', 'works', 'papers', 'calendar', 'party', 'money', 'personal']));
for (const name of [...Object.keys(RESOURCES), ...MODULES.map((m) => m.id), 'inquiries']) expect(`RESOURCE_PART has ${name}`, ACCESS_PARTS.includes(RESOURCE_PART[name]));
expect('inquiries is in the works part', RESOURCE_PART.inquiries === 'works');
expect('area.edit: part works, leader and pa', ACTIONS['area.edit']?.part === 'works' && JSON.stringify(ACTIONS['area.edit'].roles) === JSON.stringify(SENIOR));
const areaItem = NAV.flatMap((g) => g.items.map((i) => ({ ...i, group: g.group }))).find((i) => i.to === 'area');
expect('NAV area: shown (positions part), Projects & departments, read part works', !!areaItem && !areaItem.hidden && areaItem.group === 'Projects & departments' && RESOURCE_PART[areaItem.res] === 'works');

if (diffs.length) {
  console.error(`access-equal: ${diffs.length} difference(s) in ${count} comparisons:`);
  for (const d of diffs) console.error('  ' + d);
  process.exit(1);
}
console.log(`access-equal: ${count} comparisons, all the same as round4 (5 roles, access = null).`);
