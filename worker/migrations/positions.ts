// Database changes for: positions and area places (Round 5). Reserved migration id: 13.
// If this feature needs a new table or column, add ONE entry here: { id: 13, sql: `...` } (statements separated by ";").
// Never change an entry after it has gone live; SQLite cannot "ADD COLUMN IF NOT EXISTS", so check migration 6 in ../schema.ts first.
//
// 13: places of each post's area (constituency, its talukas, villages and towns) with public Census figures only.
//   One root row per post (kind 'area', code 'root', figures = a list of figures with their own year and source);
//   other rows: figures = one JSON object of whole numbers (shared/positions.ts cleanFigures). `code` is the ready-list id
//   (public/geo) or 'x' + 8 random letters for typed places; `parent` is the code of the row it sits in; `part` marks a
//   taluka that is only partly in the constituency. No people and no voter lists are ever kept here.
export const MIGRATIONS_POSITIONS: { id: number; sql: string }[] = [
  {
    id: 13,
    sql: `
CREATE TABLE IF NOT EXISTS area_places (
  id TEXT PRIMARY KEY,
  office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  position_id TEXT NOT NULL,
  code TEXT NOT NULL,
  parent TEXT,
  kind TEXT NOT NULL DEFAULT 'village',
  name TEXT NOT NULL,
  name_en TEXT,
  figures TEXT,
  fig_year TEXT,
  fig_source TEXT,
  part INTEGER NOT NULL DEFAULT 0,
  sort INTEGER NOT NULL DEFAULT 0,
  created_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS area_places_code ON area_places(office_id, position_id, code);
CREATE INDEX IF NOT EXISTS area_places_list ON area_places(office_id, position_id, sort)
`,
  },
];
