# Build notes: parties, profile photos, karyakarta profiles (branch r4/b-profiles)

## Done (type checks pass)
- shared/library/parties.ts: 21 parties checked on the web (sources in the file header) + INDEPENDENT; resolveParty, partyLabel, partyByName.
- src/components/Avatar.tsx: PartyLogo (own SVG drawings per glyph, or letters), Avatar (photo > party badge > initial), PartyPicker (sheet with search, Independent, type own name).
- worker/app.ts: /auth/me returns avatar + prefs; PATCH /me {avatar} (data URL jpeg/png/webp <= 60 KB, magic bytes checked, no code);
  PATCH /me/prefs {key,value} (8 KB, key ^[a-z_]{1,24}$); POST /offices + PATCH /o/:id/info accept party_id (stored in profile JSON, same step-up rule as party text;
  other profile saves cannot change party_id); /members returns avatar.
- worker/resources.ts: ResourceDef.mobile + checkMobile(); karyakartas new fields, mobile: 'phone'. Two one-line calls added in generic POST/PATCH in app.ts (outside my region; report it).
- src/lib/prefs.ts + session.tsx: prefs follow the account (debounced, quiet, offline-safe).

## Next
- Settings (photo + crop, party picker, 3 languages), Onboarding, Team, RecordPage (3 languages, photo field, mobile, import), Karyakartas profile card.
- Browser tests on port 8807.

## How to test
npm run build; scripts/dev/serve.sh 8807 > /tmp/claude-0/r4/b-profiles/serve.log 2>&1 &; node scripts/dev/seed.mjs 8807 /tmp/claude-0/r4/b-profiles/state.json mla
