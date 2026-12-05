# Build notes: offline and install (r4/b-offline)

Running note while the work is in progress. Deleted in the last commit.

## Finished and tested (Playwright, port 8804, scripts t1..t7 in /tmp/claude-0/r4/b-offline)
- Manifest + icons, index.html links, viewport-fit=cover, _headers. Install banner/menu/card with faked beforeinstallprompt;
  iPhone steps with an iPhone user agent (t1, t3b, t4).
- sw.js: shell precache, offline reload opens the app with saved lists, "Showing saved data" strip (t1, t3b, t5 desktop).
- Offline task + issue + photo + note on the offline issue: "Waiting to upload"; online: uploaded once, real rows, photo
  attached, note on the real issue (t2, t4). Edit of an offline row updates the waiting entry; delete discards it (t5).
- Idempotency-Key replay by hand: same id, Idempotent-Replay header, one row; refused write not remembered (t3a).
- Refused write (edit of a task deleted on the server): shown "Not accepted: Not found", Discard works (t3a).
- Wipe on a different user and on log out (t3d). New build: picked up on reload, update strip, switch (t3c); silent switch
  at next start (t6). Speed with and without the worker about the same (t4speed). Marathi phone, Hindi desktop, Hindi 360 px.

## Next
- Final checks, delete this file.

## Decisions
- Writes that wait offline: POST/PATCH /o/:id/r/:resource (not letters, letter_templates, documents, ledger, visitors:
  those hand out numbers people write on paper), POST /files (blob kept), POST /attachments. Everything else: clear message.
- Every write that may wait carries an Idempotency-Key even online, so a lost answer is never applied twice.
- A change is merged into a waiting entry only if that entry was never sent; otherwise it becomes its own entry.
- Outbox entries belong to the person who made them (uid); another person on the phone neither sees nor uploads them.
- Logout / login / a different user in /auth/me: saved screens and files are wiped (message to the SW + direct cache delete).
