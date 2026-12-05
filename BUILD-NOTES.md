# b-library build notes (delete in the last commit)

## Done and seen working in the browser (phone 390px, Marathi; desktop English/Hindi)
- shared/libraryCheck.ts (NEW, shared by server and admin "Check"): rules per kind (gr, fund, scheme, rights).
- worker/library.ts: GET /library, GET /o/:id/library/saved-grs, admin GET/POST/PATCH/DELETE /admin/library (hide-only rows { id } with active 0).
- src/lib/library.ts: useLibrary() (useSyncExternalStore) merges admin rows over shipped lists, localStorage copy, searchKey()/hasAll(), GR topic/type names.
- Grs.tsx: tabs Our GRs / Ready library (library first when office saved none, chosen once), search, topic chips, type filter, New mark, save, share, three languages.
- Funds.tsx SchemeGuidePage: search (Roman typing), category chips from data, scope filter, collapsible cards, ?q= and ?cat= in URL.
- Rights.tsx: own post, picker, My post / Party tabs, multiple docs, sections, search with highlight, WhatsApp, print, empty state.
- AdminLibrary.tsx + Library tab in AdminPage.

## Half done / next
- Test admin screens in the browser (claim admin with key "Local Key 123").
- Temporary fixtures are in shared/library (REVERT before final commit: git checkout round4 -- shared/library). Generator: /tmp/claude-0/r4/b-library/fixtures.py

## Notes
- Tool input decodes backslash-u escapes: write regex escapes through python with chr(92).
- Test: npm run build; scripts/dev/serve.sh 8802; node scripts/dev/seed.mjs 8802 /tmp/claude-0/r4/b-library/state.json > seed.json; node t-grs.js / t-schemes.js / t-rights.js / t-admin.js in /tmp/claude-0/r4/b-library
