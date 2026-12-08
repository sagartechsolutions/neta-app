# Test notes: parties, profile photo, karyakarta profiles (test-and-fix pass)
Port 8815. Scratch: /tmp/claude-0/r4/b-profiles/t-* (t-setup.mjs makes leader, staff, associate, PA, old typed-party offices).

## Found
- Old offices with a typed party (BJP, भारतीय जनता पक्ष, shivsena...) show no badge: only party_id is used.
- Security.tsx ("Confirm it is you", mobile number with code) English only.
- WhatsApp.tsx share box English only.
- Greetings sign off with a long dash.
- Prefs: any key goes to the account (a 'tijori' key was accepted by the server).
- Team list order: associate before leader (sorted by role name).

## Fixed
(none yet)
