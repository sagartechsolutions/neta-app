# Library test pass (running notes, removed in the last commit)

Port 8817. Scratch: /tmp/claude-0/r4/b-library/t-* (t-setup.mjs makes admin, office head, staff, associate).

## Checked so far
- Admin routes: head, staff, associate get 403, signed-out 401 on GET/POST/PATCH/DELETE (t-api.mjs, all ok). Validation ok.
- Phone screens in mr/hi/en with 35 GRs, 77 schemes, rights fixtures: look fine.

## Fixed
- 1, 2, 3, 4, 6 (commit f159d7a). 5: Roman words per category in the guide search. GR number hint was English-only.

## Found
1. BLOCKER: one broken admin row (only English, wrong types) blanks GR library, scheme guide, rights and scheme finder
   for every office; the copy kept on the phone keeps it broken. Fix: client checks admin rows with the server rules.
2. Long dashes of pmay_g, pmay_u, pmjay show in the scheme guide and share text; admin "Correct" prefill fails Check.
3. Phone copy refreshed only once per app start; an app left open never gets the admin's change.
4. Admin list does not say a row is broken and not shown.
5. Scheme guide: Roman typing ("gharkul") finds nothing while schemes have no keywords.
6. Server: a JSON body of `null` gives a 500 on admin routes.
