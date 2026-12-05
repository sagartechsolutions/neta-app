# b-library build notes (delete in the last commit)

## Done
- shared/libraryCheck.ts (NEW, shared by server and admin "Check"): rules per kind (gr, fund, scheme, rights).
- worker/library.ts: GET /library, GET /o/:id/library/saved-grs, admin GET/POST/PATCH/DELETE /admin/library.
- src/lib/library.ts: useLibrary() merges admin rows over shipped lists, localStorage copy, searchKey()/hasAll().

## Next
- Grs.tsx tabs + ready library; Funds.tsx SchemeGuidePage; Rights.tsx; AdminLibrary.tsx + tab in AdminPage.
- Temporary fixtures in shared/library (REVERT before final commit: git checkout round4 -- shared/library).

## Notes
- Tool input decodes backslash-u escapes: write regex escapes through python with chr(92).
- Test: npm run build; scripts/dev/serve.sh 8802; node scripts/dev/seed.mjs 8802 /tmp/claude-0/r4/b-library/state.json
