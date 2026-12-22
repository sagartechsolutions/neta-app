# Demo office

A complete sample office for showing Neta App: **आमदार जनसंपर्क कार्यालय, जुन्नर** (MLA, Junnar, Pune), with a party post
and a committee post, Junnar taluka villages with Census 2011 figures, and a team of 8 with different access.
It loads by itself on the live app the first time a new `snapshot.json` ships, and every date moves forward to today.
Platform admin: **Admin › Overview › Demo office › Reset demo office** puts it back as shipped (wipes visitors' changes).

Password for every login: `Demo@1234`. Team members can also log in with their mobile number.

| Login | Mobile | Who | Access |
|---|---|---|---|
| mla@demo.neta | 6000000101 | विक्रमसिंह जाधव, MLA (leader) | everything |
| pa@demo.neta | 6000000102 | संदीप काळे, private PA | full office (role rules) |
| govpa@demo.neta | 6000000103 | सुनील पवार, Government PA | took charge by handover from अनिल गायकवाड; no party, money, personal |
| office@demo.neta | 6000000104 | प्रिया शिंदे, office staff | letters and papers, public; works view only |
| works@demo.neta | 6000000105 | राहुल डोके, works coordinator | projects add & edit; public and papers view |
| reception@demo.neta | 6000000106 | स्नेहा भोर, reception | public and darbar only; calendar view |
| accounts@demo.neta | 6000000107 | महेश कुलकर्णी, accountant | finance (role rules) |
| field@demo.neta | 6000000108 | गणेश वाघ, field associate (Otur) | public and party |

These logins are shared by everyone who tries the app (and by Google's reviewers), so their password and mobile number
cannot be changed in the app.

The 6000000xxx numbers are made up. Demo accounts' numbers are not verified, so no WhatsApp code is ever sent to them
(confirming changes asks for the password instead).

## Changing the demo

1. Edit `scripts/demo/build.ts` (it makes everything through the real API, as the app does).
2. `npm run build`, then `DEMO_OFF=1 scripts/dev/serve.sh 8788` (DEMO_OFF stops the old snapshot from loading locally).
3. `npx esbuild scripts/demo/build.ts --bundle --platform=node --format=esm --outfile=/tmp/demo-build.mjs && node /tmp/demo-build.mjs 8788`
4. `python3 scripts/demo/export.py /tmp/neta-run-8788/state/v3/d1/miniflare-D1DatabaseObject/<db>.sqlite /tmp/demo-ages.json`
5. Commit `worker/demo/snapshot.json`. The new snapshot replaces the demo office on the next request after deploy.
