# Phone layout job: running notes (delete in the last commit)

## Plan
1. `src/index.css`: one stacking scale, safe areas, bigger tap targets on touch screens, sheet animation.
2. `src/components/ui.tsx`: Menu drawn above everything it opens from (portal, kept on screen), Modal / Drawer sized to the visible screen and above the keyboard, back button closes sheets.
3. `src/lib/shortcuts.ts`: list of screens and create actions, use counts, pins (prefs key `shortcuts`).
4. `src/components/CreateSheet.tsx`: the "+" sheet.
5. `src/components/Layout.tsx`: top bar (office name, Scan, SyncBadge, language, Avatar), bottom bar with "+" in the centre.
6. `src/pages/Dashboard.tsx`: "Your shortcuts" + edit, three languages.
7. Walk every route on 390 and 360 wide in Marathi, fix what is mine, list the rest.

## Decisions
- Stacking scale keeps the numbers already in use so other builders' overlays still fit:
  content 0 to 20 < bars 30 < menus 35 < drawers 40 < dialogs / sheets 50 < toasts 60.
- Inward and outward is one create action (`documents?new=1`); the form has the type field. A separate outward link would need a change in Records.tsx (not mine).
- Events screen reads `?new=1` only when it first opens, so the "+" sheet reloads that screen when the person is already on it.

## Status (second session picked this up at b3570d8)
- Built and committed: stacking scale (index.css), Menu / Modal / Drawer / Tabs / Segmented fixes (ui.tsx), Back closes sheets and
  keyboard room (src/lib/layers.ts, new file), shortcuts.ts, CreateSheet.tsx, Layout top bar + bottom bar, Dashboard shortcuts + editor.
- Now: rebuild, run t3.cjs (feature walk) and audit.cjs (every route at 390 and 360, Marathi), look at screenshots, fix, desktop 1280 check.
- Then: route-by-route audit list for the report, delete this file.

## How to test
- `npm run build && scripts/dev/serve.sh 8806 > /tmp/claude-0/r4/b-phone/serve.log 2>&1 &`
- `node scripts/dev/seed.mjs 8806 /tmp/claude-0/r4/b-phone/state.json > /tmp/claude-0/r4/b-phone/seed.json`
- scripts in `/tmp/claude-0/r4/b-phone/*.cjs` (use `lib.cjs`)
