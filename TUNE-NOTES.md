# Tune notes: scheme finder, citizen side (branch r4/b-finder)

Temporary notes so a colleague can pick up if I am cut off. Deleted in the last commit.

## Job
/tmp/claude-0/r4/jobs/t-citizen-finder.md. Own: `shared/library/finder.ts` (citizen side), `scripts/finder-cases.ts`,
`keywords` arrays only in `shared/library/schemes/*.ts`. Fund side must not change (1768 checks green at start).

## Tools
- `npm run check:finder` (all checks). Scratch: /tmp/claude-0/r4/b-finder/w/q.sh "question" ... prints citizen hits with scores.
- Port 8823 for the screen check.

## Status
- [x] 150+ citizen cases in scripts/finder-cases.ts (table CITIZEN, section 9b): 230
- [x] all green (2707 checks, 310 person questions) after third pass
- [ ] review all top-4 answers by eye, add harder cases
- [ ] screen check (390 px, Marathi, sarpanch + corporator)
- [ ] final checks, delete this file

## Findings so far
- "मुलीच्या शिक्षणासाठी मदत" gave rbsk only: rbsk keyword "lahan mul" becomes "मुल" (लहान is a stop word), and "मुली" is a form of "मुल".
  The students word "शिक्षण" lost 15% for "साठी" and fell under the 55% cut.

## Changes made (first pass)
- finder.ts citizen side: (1) Lexicon flag keepEnds for citizens: a word typed exactly as a keyword ("छतावर") is not a place mark;
  (2) a citizen match inside a longer public-work phrase counts 0.25 (not for work types housing / medical_help);
  (3) schemes tagged with a locality (from hint words in their own keywords / name, weight 2 only) get x1.5 when that locality is
  chosen or read from the words (Ramai for "दलित ... घरकुल"); cut-off uses the score before this boost;
  (4) tally(..., fair=true) for citizens: a match is not "inside" another scheme's phrase when its own scheme has that phrase too;
  (5) WHO_STOP: generic child words, खर्च; NAME_STOP: family, लाभ; CAT_WORDS for disability, seniors, youth, documents.
- Keywords: rbsk and pmndp_dialysis lost the generic hospital list (they tied with PM-JAY on "free treatment"); rbsk lost
  "लहान मूल" (became "मूल", and "मुली" is a form of it) and "अंगणवाडी"; divyang_vivah lost the generic disability words and bare
  "लग्न"/"विवाह" (it came up for any disabled person or any marriage); udid / pmndp lost "जिल्हा रुग्णालय"; jsy lost "phc".
  Many additions (see git diff).
- Second pass: (6) WEAK words ("घर") count 0.6 on the citizen side; (7) for-whom rule: a citizen match whose last word has
  "साठी"/"for" is dropped when the remaining words (without it) name a public work ("शेतकऱ्यांसाठी शेत रस्ता").
  pmgkay no longer spreads RATION_WORDS (ration card questions go to ration_card first). gopinath lost bare "अपघात विमा".
- Third pass: the drop rule now covers any citizen match that only says who (PEOPLE words: kinds of people, leaders' names,
  locality words), a lone WEAK word, a for-whom word, or the work itself, when the OTHER words (without people words) name a
  public work. Fixes "संजय गांधी नगरात रस्ता", "महात्मा फुले उद्यान", "घर घर नल से जल", "सोलर पॅनल on GP building".
  Name pairs skip numbers / one letter ("to 12" gave "12", "g ram" gave "gram"). NAME_STOP: honorifics, निधी, गरीब, भारत, विकास.
- Work requests in CASES that still show a person scheme (all judged fine): solar words (Surya Ghar), aids for disabled (ADIP),
  housing and medical help (person works), "अस्पताल भवन" (work lexicon has no "अस्पताल भवन" phrase), "महिला बचत गट भवन" (UMED).
- Fourth pass: 338 person questions, 2820 checks. Fixed a crash that was there before (understandTokens threw on "near water",
  "in house": keep[] empty). Community demotion x0.6 for schemes made only for another locality.
- Next: screen check on port 8823 (sarpanch + corporator, Marathi, 390 px), then tsc / oxlint / build, delete this file.
