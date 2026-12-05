# Build notes: offline and install (r4/b-offline)

Running note while the work is in progress. Deleted in the last commit.

## Finished and tested (Playwright, phone size, port 8804)
- Manifest + icons (192, 512, maskable 512, apple-touch), index.html links, viewport-fit=cover, _headers (sw.js no-cache).
- public/sw.js: shell precache (list injected by the Vite plugin in vite.config.ts), network-first pages and API reads with
  saved-copy fallback (X-Neta-Saved header), files cache (cap 80), waiting photos served from IndexedDB.
- Install banner with faked beforeinstallprompt (t1). Offline reload opens the app with saved lists (t1).
- Offline task + issue + photo: shown with "Waiting to upload"; online: uploaded once, real rows, photo attached (t2).

## Half done / next
- t3: idempotency replay by hand, refused write + discard, logout wipe, Marathi + desktop screenshots, new build pickup.

## Decisions
- Writes that wait offline: POST/PATCH /o/:id/r/:resource (not letters, letter_templates, documents, ledger, visitors:
  those hand out numbers people write on paper), POST /files (blob kept), POST /attachments. Everything else: clear message.
- Every write that may wait carries an Idempotency-Key even online, so a lost answer is never applied twice.
- Outbox entries belong to the person who made them (uid); another person on the phone neither sees nor uploads them.
- Logout / login / a different user in /auth/me: saved screens and files are wiped (message to the SW + direct cache delete).

## How to test
- npm run build; scripts/dev/serve.sh 8804; node scripts/dev/seed.mjs 8804 /tmp/claude-0/r4/b-offline/state.json > seed.json
- node /tmp/claude-0/r4/b-offline/t1.cjs, t2.cjs, t3.cjs (screenshots in /tmp/claude-0/r4/b-offline/shots)
