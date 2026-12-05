# b-library build notes (delete in the last commit)

## Done and seen working in the browser (phone 390px Marathi and Hindi; desktop English/Hindi)
- shared/libraryCheck.ts (NEW, shared by server and admin "Check"): rules per kind (gr, fund, scheme, rights).
- worker/library.ts: GET /library, GET /o/:id/library/saved-grs, admin GET/POST/PATCH/DELETE /admin/library (hide-only rows { id } with active 0), body size guard (413).
- src/lib/library.ts: useLibrary() merges admin rows over shipped lists, localStorage copy (tested offline), searchKey()/hasAll(), GR topic/type names.
- Grs.tsx, Funds.tsx SchemeGuidePage, Rights.tsx, AdminLibrary.tsx + Library tab in AdminPage: all tested (t-grs, t-schemes, t-rights, t-admin, t-admin-phone, t-extra, t-print).
- Guards tested: anon 401 on /library, non-admin 403 on all /admin/library routes, non-member 403 on saved-grs.

## Next
- Revert temporary fixtures (git checkout HEAD -- shared/library), final checks, delete this file.

## Notes
- Fixture generator: /tmp/claude-0/r4/b-library/fixtures.py. Tests in /tmp/claude-0/r4/b-library (node t-*.js) after
  npm run build; scripts/dev/serve.sh 8802; node scripts/dev/seed.mjs 8802 /tmp/claude-0/r4/b-library/state.json > seed.json
- Shipped citizenSchemes pmay_g, pmay_u, pmjay names contain long dashes (content, not ours): the admin Check flags them when corrected.
