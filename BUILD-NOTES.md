# Scheme finder: running notes (deleted in the last commit)

## Plan
1. Engine `shared/library/finder.ts` (normalise, tokens, phrase match, score work types, hints, rank funds, citizen schemes).
2. Keywords in `shared/library/workTypes.ts`.
3. Tests `scripts/finder-cases.ts` (+ runner `scripts/run-finder-cases.mjs`, `npm run check:finder`), fixture of 33 funds inside the test script.
4. Server `worker/finder.ts` (ask / miss / admin list) + migration 11.
5. Screen `src/pages/SchemeFinder.tsx`.
6. Browser run on port 8801 (phone + desktop, mr/hi/en), screenshots in /tmp/claude-0/r4/b-finder/.

## Status
- DONE + tested: engine and keywords (all 1538 checks pass: `npm run check:finder`).
- DONE + run for real: server routes (ask -> 503 kindly without AI locally; miss: 30/day/office, duplicates skipped, bad level dropped; admin list 403 until admin), migration 11.
- DONE + seen in browser (fixture build): screen on phone mr/hi and desktop en; letter prefill; WhatsApp/copy; AI answer (mocked route); pick by hand; URL state.
- NEXT: real-data build check, offline check, final checks, delete this file.

## Decisions
- "for X" / "Xसाठी" / "X के लिए" marks X as the beneficiary (counts 0.85), so "ambulance for the PHC" is an ambulance.
- Locality kinds of work (SC vasti, tribal, tanda, minority) step behind the actual work when both are named.
- A word that can mean village or city ("वस्ती") does not beat the office level; a clear one ("गावात", "ward") does.
- A fund the person names comes first, even before their own fund.
- Locality-only funds, when no locality is chosen, go after all general funds (score -100) with "Only for: ...".
- Choosing "General" locality drops locality-only funds (it is a choice of another locality).
- Browser tests use a build with the test fixture swapped in (/tmp/claude-0/r4/b-finder/build-fixture.sh, never committed); restart the server after it.
- Runner needs `tsc --ignoreConfig` (TypeScript 7 refuses files on the command line when tsconfig.json exists).

## How to run
- `npm run check:finder` (or `node scripts/run-finder-cases.mjs -v`, `--forms`)
- Debug helpers (not in repo): /tmp/claude-0/r4/b-finder/try.mjs, dbg.mjs, ids-check.mjs
