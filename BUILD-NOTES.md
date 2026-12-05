# b-files running notes (delete in the last commit)

## Finished and tested in the browser (phone 390x844 and desktop 1280x800; en, mr, hi)
- Server: packed (gzip) storage with byte-identical downloads, nosniff, inline only for safe types, photo places with server caps and replace
  (replaced photo keeps its place). /tmp/claude-0/r4/b-files/api-test.mjs. Identity-only clients: Cloudflare edge unpacks; miniflare does not.
- Shrinking: 5 MB photo -> 303 KB (good) / 97 KB (small) / untouched (original); 11 MB scanned PDF -> 1.6 MB and readable;
  typed PDF, transparent PNG untouched; csv/doc packed; 16 MB zip refused with a kind message.
- Viewer: photos (swipe, double tap, pinch, rotate, arrows, Esc, Back), PDFs (40 pages, worst frame 83 ms, 7 canvases at once),
  file links anywhere open in the viewer (documents "Open"), other files download.
- Photo places: issues (problem / solved, 2 each), projects (status / completion / inauguration, prominent card by stage), events,
  camps, relief, hoardings.
- Projects: no floating +, all buttons 40 px or more. Three languages on all owned screens and the scan screen.

## Left for the lead
- RecordPage chrome (Add X, Showing n of m, Edit, Delete, Added, No X yet, Excel, Print) is still English: not owned.
- Letters list lives in src/letters (not owned), not translated here.
- Project print summary and the cash book voucher print stay English (formal print-outs).

## How to test
npm run build; scripts/dev/serve.sh 8803 > /tmp/claude-0/r4/b-files/serve.log 2>&1 &
node scripts/dev/seed.mjs 8803 /tmp/claude-0/r4/b-files/state.json mla > /tmp/claude-0/r4/b-files/seed.json
node /tmp/claude-0/r4/b-files/api-test.mjs; node /tmp/claude-0/r4/b-files/t-issue.cjs (and t-viewer, t-mr, t-desk, t-scan)
