# Scheme finder: test-and-fix notes (temporary, deleted in the last commit)

## Requirements to check (from jobs/b-finder.md)
Engine: words cleaned, endings, Roman typing, typos, filler; work types; place / locality hints; ranking; always answer; citizen schemes; fast.
Screen: box + examples + mic; where / locality; pick by hand; results with chips and cards; citizen; general note + AI; Ask AI; caution; URL state.
Server: ask (quota, catalogue, JSON, log, unknown ids dropped), miss (200 chars, no user id, 30 a day), admin misses (admin only).

## Found so far
- [ ] Ask AI offline shows "AI not available" instead of "no internet" (api throws ApiError status 0 code 'offline').
- [ ] Understood work but no fund here (slum improvement, statue for a corporator...): screen says "could not recognise the work" under "We understood: ...".
- [ ] Umbrella locality drops a plain work word: "आदिवासी पाड्यात पाणी" loses drinking water.
- [ ] MLA / MP / minister: other bodies' local funds (via Sarpanch / corporator) rank above the district plan.
- Data (report only): rdd_2515_people_rep_works and gramin_mulbhut_suvidha_2515 overlap; slum_improvement has no fund at all.
