# w-shell running notes (delete in the last commit)

Seen in Marathi at 390 px with sample data (port 8819). Status: [ ] to do, [x] done.

## Three languages
- [ ] LettersPage: subtitle, Scan a letter, New letter, tabs (All, Drafts, Final, Sent awaiting reply, Replied, Cancelled),
      search placeholder, status chip (draft/sent raw), dates, "No.", "Follow up", Show more, empty text, write first letter
- [ ] Composer: toolbar (Saving, Unsaved changes, Not saved yet, Saved, New letter, No., blanks to fill, Save, Finalize,
      Mark sent, Reply received, Project, WhatsApp title, Print / PDF, More menu items), aria Back/More, cancelled banner,
      tabs Fill details / Letter preview, sections and labels, placeholders, toggles and hints, Text size,
      Edit letterhead link, preview hint, Improve with AI, sent modal, gallery modal (title, search, My format, empty, footer),
      cancel modal, history drawer + action words, toasts, confirm and prompt texts, project update notes
- [ ] Sheet: "Change date" title, placeholders Heading / Name / Designation, Hindi placeholders showed Marathi
- [ ] Projects list: dates (fmtDate English), old codes proposed/sanctioned/tendered raw in stage chip
- [ ] ProjectDetail: priority chip "high", dates, print summary (English), RTI next note, stored notes written in English
- [ ] ProjectForm: old-code stage missing from select when editing an old row
- [ ] Reminders: everything English (heading, empty, Overdue/Today, placeholder, +N days, Anyone, Set, Show/Hide done, aria, toast, confirm), dates
- [ ] Layout aria-labels: Search, Scan, Language, Account, Add new, Menu, Close (x2)
- [ ] ui.tsx: Modal / Drawer close aria-label "Close"

## Leftovers
- [ ] 1 Route guard (canOpen) kind page
- [ ] 2 Projects for associates: no funds request
- [ ] 3 Back closes Menu
- [ ] 4 Shortcut editor duplicates (Scan / Scan a paper, Which scheme / Scheme finder)
- [ ] 5 Scheme finder -> scheme guide with ?q=
- [ ] 6 Server select option check

## Not mine, seen
- Rti.tsx passes English `suggest="Check if reply has come"` to Reminders.
