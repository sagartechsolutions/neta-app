# Scheme finder: test-and-fix notes (temporary, deleted in the last commit)

## Requirements to check (from jobs/b-finder.md)
Engine: words cleaned, endings, Roman typing, typos, filler; work types; place / locality hints; ranking; always answer; citizen schemes; fast.
Screen: box + examples + mic; where / locality; pick by hand; results with chips and cards; citizen; general note + AI; Ask AI; caution; URL state.
Server: ask (quota, catalogue, JSON, log, unknown ids dropped), miss (200 chars, no user id, 30 a day), admin misses (admin only).

## Found so far
- [x] Ask AI offline shows "AI not available" instead of "no internet" (api throws ApiError status 0 code 'offline').
- [x] Understood work but no fund here (slum improvement, statue for a corporator...): screen says "could not recognise the work" under "We understood: ...". Now `noMatch` + own note.
- [x] Umbrella locality drops a plain work word: "आदिवासी पाड्यात पाणी" loses drinking water.
- [x] MLA / MP / minister: other bodies' local funds (via Sarpanch / corporator) rank above the district plan.
- [x] General note says "pick the kind of work below": the picker is above.
- [x] Long English source note made the whole paragraph a link inside Marathi cards.
- [x] Own Gram Panchayat / corporator fund opened the MLA-style recommendation letter to the Collector; now request letter.
- [x] Long work chips overflowed the box at 360 px.
- [x] Server: `null` body gave 500; object text stored as "[object Object]".
- [x] Incomplete admin fund entry would crash the page (guards in engine and card).
- [x] Tests: added checks on the real list for every level.
Checked fine: associate sees no letter button; other office 403; admin route 403 for non-admin; 30 misses a day; double Find sends one miss; Back from letter keeps the search.
- Data (report only): rdd_2515_people_rep_works and gramin_mulbhut_suvidha_2515 overlap; slum_improvement has no fund at all.
