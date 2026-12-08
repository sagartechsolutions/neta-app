# v-roles verify notes (working file, delete in last commit)

## Plan
1. Static compare: canOpen (NAV roles/levels) vs server read roles for every route. 
2. Build, serve 8822, seed offices (mla, sarpanch, corporator, mp, party_office_bearer), members pa/staff/associate/accountant.
3. Walk every route per role at 390 px: kind page vs 403s.
4. Back tests: account menu item, language menu Back, Menu in Modal, RecordPage row menu, "+" sheet, side menu.
5. Fix, commit, checks, stop server.

## Static findings (before running)
- canOpen checks NAV `levels`: m/assembly (levels mla/mlc/mp/minister) is locked for every other level, but the server
  has no level check and shared/modules.ts says "others can still open by URL". -> guard must ignore levels.
- pending: menu hides it from associate, server /pending serves all roles (filters by canRead). Guard locks associate out.
- messages: menu L/P/S; server citizens read is all roles. Guard locks associate/accountant out of a screen that works.
- citizen-link: menu L/P; server GET /info is all roles (only turning on/off needs L/P). Guard locks staff/associate/accountant.

## Walk results (390 px, guard as merged)
- No API 4xx and no console errors on any open screen, any role, any level.
- Wrongly closed (server serves them): m/assembly for every role at sarpanch/corporator/party_office_bearer;
  pending (associate); messages (associate, accountant); citizen-link (staff, associate, accountant).
- Every other closed screen matches a server 403.

## Back (leader, phone): all pass (account menu items, language menu, Menu in Drawer, Pending row menu, "+" sheet,
  side menu, switcher in side menu, project letter menu). Tap on bottom bar with a menu open only closes the menu.

## Status
- FIXED in shortcuts.ts canOpen: ignores levels; pending/messages/citizen-link open by link for every role.
- FIXED in Layout.tsx: choosing the page already open (side menu, account menu, search) only closes the menu;
  before, it left a copy of the page in the history and the next Back did nothing visible (pre-existing).
- Re-walked after rebuild: mismatches gone at mla/sarpanch/corporator/party_office_bearer; no API errors.
- Back as staff and associate: all pass. Kind page Go home + Back: back to the page before. Screens: mr/hi phone, en desktop OK.
- Left for others (not my files): Pending reminder linked to RTI/inward opens the kind page for roles without that screen
  (Dashboard falls back to the task; Pending.tsx / worker/projects.ts do not). Messages: karyakartas toggle shows
  "Your role cannot do this" for associate/accountant (Outreach.tsx).
- Next: final full walk, checks, stop server, delete this file.
