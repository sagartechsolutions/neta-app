// Database changes for: files and photos. Reserved migration id: 7.
// If this feature needs a new table or column, add ONE entry here: { id: 7, sql: `...` } (statements separated by ";").
// Never change an entry after it has gone live; SQLite cannot "ADD COLUMN IF NOT EXISTS", so check migration 6 in ../schema.ts first.
export const MIGRATIONS_FILES: { id: number; sql: string }[] = [];
