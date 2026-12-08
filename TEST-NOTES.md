# Test notes: parties, profile photo, karyakarta profiles (test-and-fix pass)
Port 8815. Scratch: /tmp/claude-0/r4/b-profiles/t-* (t-setup.mjs makes leader, staff, associate, PA, old typed-party offices;
t-api.mjs server checks; t-p1/t-p2/t-k/t-k2/t-on/t-off/t-as/t-off2 browser runs).

## Fixed (committed)
- Old offices with a typed party (BJP, भारतीय जनता पक्ष, shivsena, Congress...) now show their badge (parseProfile + partyByName with spellings); typed text kept.
- Security.tsx (confirm it is you, mobile with code, add mobile) in three languages; code/password server messages said in the person's language (lib/codeWords.ts).
- WhatsApp share box three languages; record WhatsApp message starts in the person's language.
- Greetings: no long dashes; sender on its own line.
- Prefs: only 'shortcuts' and 'voice' go to the account; server refuses secret-looking keys.
- Team: leader first; no empty gaps on phone; PA not offered accountant role.
- Settings: activity tab only for leader/PA; state names in mr/hi (also Onboarding); join code error in three languages.
- RecordPage: failed reload keeps rows, no false "nothing yet"; 403 says the list is not open for the role.
- Karyakarta delete removes their photo file (one line in app.ts delete route, outside my region).

## Still to check
- English desktop karyakartas; final checks.
