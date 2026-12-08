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

## Status
- (nothing fixed yet)
