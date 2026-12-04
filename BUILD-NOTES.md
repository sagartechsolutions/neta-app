# Scheme finder: running notes (deleted in the last commit)

## Plan
1. Engine `shared/library/finder.ts` (normalise, tokens, phrase match, score work types, hints, rank funds, citizen schemes).
2. Keywords in `shared/library/workTypes.ts`.
3. Tests `scripts/finder-cases.ts` (+ runner `scripts/run-finder-cases.mjs`, `npm run check:finder`), fixture of ~30 funds inside the test script.
4. Server `worker/finder.ts` (ask / miss / admin list) + migration 11.
5. Screen `src/pages/SchemeFinder.tsx`.
6. Browser run on port 8801 (phone + desktop, mr/hi/en), screenshots in /tmp/claude-0/r4/b-finder/.

## Status
- Nothing built yet.

## Decisions
- (none yet)

## How to run
- `npm run check:finder`
