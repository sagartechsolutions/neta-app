# v-options verify notes (delete in last commit)
Job: server select check (OPTIONS/checkOptions in worker/resources.ts) must never refuse a real save.
Cross-check script: /tmp/claude-0/r4/v-options/t/lists.ts (esbuild bundle, node) - every code list the app sends vs server.

## Senders checked (read code)
- RecordPage forms: Issues, Records (darbar, citizens, documents, tasks, events, ledger), Karyakartas, Rti, Grs, Funds,
  Departments, ModulePage (MODULES), ProjectDetail docFields. All lists equal the server lists. Records WorksPage is dead code.
- Custom: ProjectForm/StageModal/UpdateForm, Composer, Assistant/Ai (letters draft, lang mr/hi/en), Darbar queue + toIssue,
  Scan (documents/grs/issues), Grs library save, Issues updates/toProject, Pending, Reminders, Voice (tasks/events).
- Server routes not checked (own SQL): public complaint, darbar status, project stage, letters finalize/duplicate, seeds.
- main (live) lists = HEAD lists; MODULES unchanged since creation.

## Gaps found
1. CSV import (citizens.gender, karyakartas.gender/blood_group): any text; Marathi words, F/M, B+ve refused -> row lost.
2. Old works stages proposed/sanctioned/tendered (old works page) refused for old app copies / queued entries.
3. PATCH of a removed record with an odd value: 400 bad_option instead of 404 (outbox says "gone").
4. RecordPage shows English server text for bad_option in mr/hi.

## Status
- [x] fix 1-3 in resources.ts (LOOSE map, legacy stages, row gone)  - [x] fix 4 RecordPage (one line)  - [x] run: API every listed value of every resource + module (all 200), spelling, empty, unknown -> 400 bad_option,
  old odd values (sqlite) kept on full save, removed entry -> 404. Scripts: api.mjs, api2.mjs, old.py.
- [x] Playwright 390 px mr/hi/en (ui.cjs): Excel import with Marathi/Hindi/English headings and words, forms, project,
  old issue edit, refused message in 3 languages. ui2.cjs: darbar token + make issue, update, letter draft, cash book.
  ui3.cjs: waiting entry refused -> Marathi reason in the waiting list (Offline.tsx already says it, no edit).
- [ ] final checks (tsc x2, oxlint, build), stop server, delete this file
