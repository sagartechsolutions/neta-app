// Database changes for: scheme finder. Reserved migration id: 11.
// If this feature needs a new table or column, add ONE entry here: { id: 11, sql: `...` } (statements separated by ";").
// Never change an entry after it has gone live; SQLite cannot "ADD COLUMN IF NOT EXISTS", so check migration 6 in ../schema.ts first.
export const MIGRATIONS_FINDER: { id: number; sql: string }[] = [
  {
    // Requests the scheme finder did not understand, kept to improve its word lists. No user id on purpose.
    id: 11,
    sql: `
CREATE TABLE finder_misses (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL, text TEXT NOT NULL, level TEXT, area TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX finder_misses_office ON finder_misses(office_id, created_at);
CREATE INDEX finder_misses_created ON finder_misses(created_at)
`,
  },
];
