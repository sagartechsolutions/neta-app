# b-files running notes (delete in the last commit)

## Finished and tested
- worker/app.ts files block: stored=gzip + mime accepted (gzip signature checked), kept packed with contentEncoding metadata,
  served with Content-Encoding: gzip + encodeBody 'manual' (survives the Hono middleware). nosniff, inline only for jpeg/png/webp/gif/pdf/txt.
  Tested by /tmp/claude-0/r4/b-files/api-test.mjs: csv and .doc downloads byte-identical. (Identity clients: Cloudflare edge unpacks; miniflare does not.)
- worker/extra.ts attachments: tag filter (no tag = general list only), photo places with server cap (TAG_MAX) in one INSERT..SELECT, replace.

## Written, not yet checked in the browser
- src/lib/compress.ts (photos, PDFs, gzip), Viewer.tsx, Attachments.tsx, PhotoStrip.tsx, UploadSettings.tsx.
- public/pdfjs/*.wasm copied from pdfjs-dist/wasm (JBIG2 / JPEG 2000 decoders for scanned PDFs).

## Next
- Photo places in ProjectDetail, Events, Issues, camps/relief/hoardings (ModulePage).
- Projects: remove floating +, 40 px tap targets.
- Three languages: ProjectForm, Issues, Records pages, ModulePage, ScanPage, ProjectDetail, ProjectsPage.
- Playwright phone tests.

## How to test
npm run build; scripts/dev/serve.sh 8803 > /tmp/claude-0/r4/b-files/serve.log 2>&1 &
node scripts/dev/seed.mjs 8803 /tmp/claude-0/r4/b-files/state.json mla > /tmp/claude-0/r4/b-files/seed.json
node /tmp/claude-0/r4/b-files/api-test.mjs
