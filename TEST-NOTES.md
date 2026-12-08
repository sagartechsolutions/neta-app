# Test notes: install and offline (tester pass, running)

Port 8814. Scripts and shots in /tmp/claude-0/r4/b-offline/ (t-*.cjs, tshots/).

## Found
1. Photo place full (409 photo_limit from the attachments route) blocks the whole upload list forever: every later entry waits. (major)
2. Big files on a slow network never upload: 90 s / 120 s time limit, then retried forever, and they block the rest. (major)
3. No kill switch for the service worker. (major)
4. A screen whose script was never saved, opened without network: blank white page (no error guard). (major)
5. 423 (office paused) and 428 (phone needed) marked as refused instead of "try later". (minor)
6. Saved screen data grows without limit (every search is a new entry). (minor)
7. Entries of person A could be sent with person B's sign-in from a second open window. (minor)
8. Start-up switch to a new version reloads even when the person already started typing. (minor)

## Fixed
(see commits)

## Second tester (continuing), port 8814, scripts t1x-*.cjs, shots in t2shots/
Re-ran: offline entries + photo + refused photo (ok), two people on one phone (ok), Tijori/admin/sign-in never saved (ok).
Found so far:
9. Right after a change, a list reload on a weak network (over 6 s) shows the old saved copy without the new entry,
   so people may add it again. (major)
10. Offline messages in English for a person whose language comes from the profile (not chosen on this phone). (minor)
11. A saved answer (phone connected but no internet) flips the app back to "online". (minor)
12. Warm-up requests never read their answer; files with no size are saved whatever their size. (nit)
Items 9 to 12 fixed in be68089 / 77b4c56 (checked again by the third tester).

## Third tester (continuing on the merged round4), port 8814, scripts t3*.cjs, shots in t3shots/
Re-ran on the merged app (Marathi phone): speak-to-add task (typed, no network) waits and uploads once; karyakarta with a
photo and no network uploads both (photo attached under its real key); library and Settings › This phone open offline;
account settings sent to the server hold only shortcut use counts and voice choices (nothing from Tijori).
Found:
13. Changing the app name, the manifest or an icon did not make a new worker version: phones kept the old manifest. (major)
14. Text-reading files (/ocr/) kept forever under one name: a newer reader would break on phones that used the old one. (major)
15. Discarding a refused photo also threw away the karyakarta / record it was put on. (major)
16. After log out and log in of another person in the same window, the assistant showed the earlier person's conversation. (major)
17. One entry that keeps getting a server error (5xx) held up every other waiting entry. (minor)
18. A file over 15 MB was kept on the phone and refused later; now refused at once with the usual message. (minor)
19. "Upload now" without network did nothing; now says there is no network. (nit)
20. Tijori without network: "Loading..." for ever (its load error was never shown). One-line fix in src/pages/Tijori.tsx
    (outside ownership). Reads never kept on the phone (Tijori, sign-in, admin) now say "This needs the network" instead of
    "not opened on this phone before". (minor)
21. A version could be installed with the page of a newer deploy (published during install): blank without network. (minor)
22. Refused entries showed the server's English words in Marathi and Hindi (mobile number, missing details). (minor)
23. Opened files kept on the phone were capped by count only (80 files of up to 15 MB each); now also 100 MB in all. (minor)
24. An entry was marked "sent" only when sending failed: if the app was closed while it was on its way (it may have
    arrived), a later change merged into it and was lost (the office answers "already have it"). Now marked before it goes,
    unmarked when the office refuses it (so a correction still goes into it). (major)
Fixed so far: 13 to 24 (commits 9abbe0c, 2dca8cb and the next). Checked: manifest-only deploy reaches the phone after one
reload (quiet switch); OFF switch removes the worker after one open and the app keeps working; switching back on works.
