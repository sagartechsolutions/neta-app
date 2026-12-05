# Test notes: phone layout (b-phone), round 4 merged

Running notes from the test-and-fix pass. Deleted in the last commit.

## Checked so far (port 8812, Marathi first)
- Top bar at 360 and 390 with "No network" badge: fits, no sideways scroll, all buttons 36 to 40 px.
- Account menu over Dashboard tiles: on top (z 35), install item shows when the phone offers install.
- + sheet: every action for leader, PA, staff, associate, accountant opens the right form; Back closes the form.
- Shortcut editor: add, remove, reorder, save, reload, reset to automatic, Back closes it.
- Desktop 1280: New popover, account menu, offline badge, search.

## Defects found
1. Double tap: a second tap after a sheet or dialog closes lands on what is under it
   (Save in the shortcut editor opened the side menu). Fix: short tap shield after a layer closes.
2. Dashboard "Follow up today": project status "sanctioned", RTI next step note and the "RTI" tag in English.
3. (fixed, 2nd tester) Menu icons shrank next to long Marathi text (MenuItem [&>svg]:shrink-0).
4. (fixed) Offline notice strip above the bottom bar hid the last lines of every page and overlapped the
   "saved on this phone" message. index.css: extra end room and messages above it while the strip shows.
5. (fixed) Associate: Dashboard "to reply" chip, "Letters to reply" card and "All pending" opened screens
   they may not use (403). Reminder links to RTI / register fall back to the reminder. "Add one" event link
   hidden for roles that cannot add events. New canOpen() in shortcuts.ts.
6. (fixed) Dashboard event times showed AM / PM in Marathi and Hindi.

## Not ours (for the lead)
- see final report
