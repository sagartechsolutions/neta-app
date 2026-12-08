# w-screens: three languages in the older office screens (working notes, delete in the last commit)

Server: port 8818, scratch /tmp/claude-0/r4/w-screens (data.mjs adds sample records, shot.cjs takes screenshots).
Helper (new file, mine): src/pages/screenWords.ts: dateL, dateTimeL, timeL, daysL, rtiNoteL (RTI next-step notes), stageL (project stages + old work statuses) in the same style as RecordPage (formatDate long, Western digits).

## List (status: [ ] to do, [x] done)
- [x] Pending.tsx: title, subtitle, stats, kind names (KIND l), age filters, By department / One list, days, Due/By, menu items,
      toasts, empty text, tip, "No department", "past date", print agenda heads (Hindi), WhatsApp text (Hindi days), old work status (sanctioned...), RTI next code words.
- [x] Departments.tsx: list page (title, subtitle, buttons, search, sort, empty, card counts, pending chip, tip, add form labels DEPT_FIELDS, level words),
      seed modal, department view (tabs, buttons, empty texts, row subs, chips via words, rename prompt, toasts, officer form).
- [x] Rti.tsx: status words (STATUS_L), modes, fee modes, fields, timeline, notes (rtiNext note is English from shared/rti: map by code), stats, tabs, columns, menu, buttons, tip.
- [x] Outreach.tsx: Messages (labels, options, export, counts, CSV heads, leave out karyakartas not active), Reports page, Citizen link page, public portal (citizen page, bilingual today).
- [ ] Tijori.tsx: all texts (not the crypto code).
- [ ] Records.tsx: dates (fmtDate/fmtDateTime), month calendar times, CHANGED_EVENT reload in MonthCalendar, designation suggest, ledger categories suggest, voucher print, WorksPage (not routed).
- [ ] Funds.tsx (FundsPage only): all texts, print report.
- [ ] ModulePage.tsx / moduleWords.ts: dates, check every module text has Marathi and Hindi.
- [ ] Issues.tsx: dates (fmtDate/fmtDateTime), department suggestions (data).
- [ ] admin/* (last, if time).

## Done so far
- Pending, Departments, RTI, Outreach committed (type check passes). Not yet looked at in the browser after the change.
- Public complaint page: added a language switch (मराठी default, हिंदी, English) since it was English / Marathi only; server messages mapped to three languages on that page.
- Messages: karyakartas with active = 0 left out; list download uses toCsv (Excel reads Marathi).
