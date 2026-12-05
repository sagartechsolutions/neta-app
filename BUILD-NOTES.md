# Scheme finder: running notes (deleted in the last commit)

## Plan
1. Engine `shared/library/finder.ts` (normalise, tokens, phrase match, score work types, hints, rank funds, citizen schemes).
2. Keywords in `shared/library/workTypes.ts`.
3. Tests `scripts/finder-cases.ts` (+ runner `scripts/run-finder-cases.mjs`, `npm run check:finder`), fixture of 33 funds inside the test script.
4. Server `worker/finder.ts` (ask / miss / admin list) + migration 11.
5. Screen `src/pages/SchemeFinder.tsx`.
6. Browser run on port 8801 (phone + desktop, mr/hi/en), screenshots in /tmp/claude-0/r4/b-finder/.

## Status
- DONE + tested: engine and keywords (all 1538 checks pass: `node scripts/run-finder-cases.mjs`).
- DONE (type checked, not yet run): `check:finder` line, server routes in worker/finder.ts, migration 11 (finder_misses).
- Screen written (type checks pass), NOT yet seen in the browser.
- NEXT: build, run on port 8801, Playwright phone + desktop in mr/hi/en.

## Decisions
- "for X" / "Xसाठी" / "X के लिए" marks X as the beneficiary (counts 0.85), so "ambulance for the PHC" is an ambulance.
- Locality kinds of work (SC vasti, tribal, tanda, minority) step behind the actual work when both are named.
- A word that can mean village or city ("वस्ती") does not beat the office level; a clear one ("गावात", "ward") does.
- A fund the person names comes first, even before their own fund.
- Runner needs `tsc --ignoreConfig` (TypeScript 7 refuses files on the command line when tsconfig.json exists).

## How to run
- `npm run check:finder` (or `node scripts/run-finder-cases.mjs -v`, `--forms`)
- Debug helpers (not in repo): /tmp/claude-0/r4/b-finder/try.mjs, dbg.mjs, ids-check.mjs
