# Tune notes: scheme finder, citizen side (branch r4/b-finder)

Temporary notes so a colleague can pick up if I am cut off. Deleted in the last commit.

## Job
/tmp/claude-0/r4/jobs/t-citizen-finder.md. Own: `shared/library/finder.ts` (citizen side), `scripts/finder-cases.ts`,
`keywords` arrays only in `shared/library/schemes/*.ts`. Fund side must not change (1768 checks green at start).

## Tools
- `npm run check:finder` (all checks). Scratch: /tmp/claude-0/r4/b-finder/w/q.sh "question" ... prints citizen hits with scores.
- Port 8823 for the screen check.

## Status
- [ ] 150+ citizen cases in scripts/finder-cases.ts (table CITIZEN, section 9b)
- [ ] all green
- [ ] screen check (390 px, Marathi, sarpanch + corporator)
- [ ] final checks, delete this file

## Findings so far
- "मुलीच्या शिक्षणासाठी मदत" gave rbsk only: rbsk keyword "lahan mul" becomes "मुल" (लहान is a stop word), and "मुली" is a form of "मुल".
  The students word "शिक्षण" lost 15% for "साठी" and fell under the 55% cut.
