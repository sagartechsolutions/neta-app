// Database changes for: team and access (Round 5). Reserved migration id: 15.
// Never change an entry after it has gone live; SQLite cannot "ADD COLUMN IF NOT EXISTS", so check migration 6 in ../schema.ts first.
//
// Additive only: new nullable columns, new tables, new indexes. No live row is rewritten. Every member from before keeps
// access NULL (the role's rules, exactly as before), designation and staff type NULL.
//   office_members.designation  post in words ("Personal Assistant"), at most 60 characters
//   office_members.staff_type   'govt' | 'private' | NULL (not chosen)
//   office_members.access       JSON of the parts the office set for this person ({"money":1}); NULL = the role's rules
//   office_members.added_by     who added them: a user id, 'admin:<user id>', or NULL (asked with the office code)
//   users.added_by              set when the account was made from an office invitation (mobile number log-in allowed)
//   member_invites              invitation links (the link's token is kept only as a hash; single use; 7 days)
//   member_history              former members: removed or handed over, with dates (rows of office_members are still deleted)
//   auth_fails                  failed log-ins per account and per device, for the hourly limits
// The runner splits on ";", so no statement holds one.
export const MIGRATIONS_TEAM: { id: number; sql: string }[] = [
  {
    id: 15,
    sql: `
ALTER TABLE office_members ADD COLUMN designation TEXT;
ALTER TABLE office_members ADD COLUMN staff_type TEXT;
ALTER TABLE office_members ADD COLUMN access TEXT;
ALTER TABLE office_members ADD COLUMN added_by TEXT;
ALTER TABLE users ADD COLUMN added_by TEXT;
CREATE TABLE IF NOT EXISTS member_invites (
  id TEXT PRIMARY KEY,
  office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  token_hash TEXT,
  phone TEXT NOT NULL,
  full_name TEXT NOT NULL,
  designation TEXT,
  staff_type TEXT,
  role TEXT NOT NULL,
  access TEXT,
  area TEXT,
  from_user TEXT,
  from_name TEXT,
  handover_date TEXT,
  order_note TEXT,
  by_admin INTEGER NOT NULL DEFAULT 0,
  approved_at TEXT,
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL,
  used_at TEXT,
  cancelled_at TEXT,
  user_id TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS member_invites_token ON member_invites(token_hash);
CREATE INDEX IF NOT EXISTS member_invites_office ON member_invites(office_id, created_at);
CREATE TABLE IF NOT EXISTS member_history (
  id TEXT PRIMARY KEY,
  office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  designation TEXT,
  staff_type TEXT,
  role TEXT NOT NULL,
  from_at TEXT,
  to_at TEXT NOT NULL,
  reason TEXT NOT NULL,
  handed_to_name TEXT,
  order_note TEXT,
  by_user TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS member_history_office ON member_history(office_id, to_at);
CREATE TABLE IF NOT EXISTS auth_fails (
  key TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS auth_fails_key ON auth_fails(key, created_at);
CREATE INDEX IF NOT EXISTS users_phone ON users(phone)
`,
  },
];
