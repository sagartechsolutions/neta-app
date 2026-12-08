# w-shell running notes (delete in the last commit)

Seen in Marathi at 390 px with sample data (port 8819). Status: [ ] to do, [x] done.

## Three languages
- [x] LettersPage: subtitle, Scan a letter, New letter, tabs (All, Drafts, Final, Sent awaiting reply, Replied, Cancelled),
      search placeholder, status chip (draft/sent raw), dates, "No.", "Follow up", Show more, empty text, write first letter
- [x] Composer: toolbar (Saving, Unsaved changes, Not saved yet, Saved, New letter, No., blanks to fill, Save, Finalize,
      Mark sent, Reply received, Project, WhatsApp title, Print / PDF, More menu items), aria Back/More, cancelled banner,
      tabs Fill details / Letter preview, sections and labels, placeholders, toggles and hints, Text size,
      Edit letterhead link, preview hint, Improve with AI, sent modal, gallery modal (title, search, My format, empty, footer),
      cancel modal, history drawer + action words, toasts, confirm and prompt texts, project update notes
- [x] Sheet: "Change date" title, placeholders Heading / Name / Designation, Hindi placeholders showed Marathi
- [x] Projects list: dates (fmtDate English), old codes proposed/sanctioned/tendered raw in stage chip
- [x] ProjectDetail: priority chip "high", dates, print summary (English), RTI next note, stored notes written in English
- [x] ProjectForm: old-code stage missing from select when editing an old row
- [x] Reminders: everything English (heading, empty, Overdue/Today, placeholder, +N days, Anyone, Set, Show/Hide done, aria, toast, confirm), dates
- [x] Layout aria-labels: Search, Scan, Language, Account, Add new, Menu, Close (x2)
- [x] ui.tsx: Modal / Drawer close aria-label "Close"

## Leftovers
- [x] 1 Route guard (canOpen) kind page
- [x] 2 Projects for associates: no funds request
- [x] 3 Back closes Menu
- [x] 4 Shortcut editor duplicates (Scan / Scan a paper, Which scheme / Scheme finder)
- [x] 5 Scheme finder -> scheme guide with ?q=
- [x] 6 Server select option check

## Not mine, seen
- Rti.tsx passes English `suggest="Check if reply has come"` to Reminders.

## Done so far (commits)
- adc8855 letters, 29de461 projects + reminders, 43ec918 shell (leftovers 1 to 5), then server select check (leftover 6).
- Leftover 6: OPTIONS map + checkOptions in worker/resources.ts; two calls in worker/app.ts generic POST/PATCH.
  Old odd value equal to the saved one passes on edit; empty passes; "Janata Darbar" is stored as janata_darbar.
- Next: final screenshots mr/hi/en, grep scan, tsc, oxlint compare, build; delete this file.
