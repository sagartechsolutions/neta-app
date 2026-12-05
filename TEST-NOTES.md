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
