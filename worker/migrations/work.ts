// Database changes for: work, follow-ups and letters (Round 5). Reserved migration id: 16.
// If this feature needs a new table or column, add ONE entry here: { id: 16, sql: `...` } (statements separated by ";").
// Never change an entry after it has gone live; SQLite cannot "ADD COLUMN IF NOT EXISTS", so check migration 6 in ../schema.ts first.
export const MIGRATIONS_WORK: { id: number; sql: string }[] = [
  {
    // Additive only: new columns (empty, or 'ours' for whose), a new table and indexes. No saved row is changed; old subjects
    // saved as "with_department" stay as they are (the app shows them as Raised).
    //   works.whose          ours | others (opponent's or others' works watched by the office; numbers count only ours)
    //   works.whose_name     "Done or announced by": a public name and post, typed by the office
    //   works.escalated_to   the officer or authority it was (or is to be) escalated to; escalated_on: date of the latest escalation
    //   project_inquiries    questions asked about a project (visit, call, letter, RTI, meeting) and the answers; open while answer is empty
    //   letters.follow_of    the earlier letter this one follows up; chain_id: the first letter of the chain (set by the server)
    id: 16,
    sql: `
ALTER TABLE works ADD COLUMN whose TEXT DEFAULT 'ours';
ALTER TABLE works ADD COLUMN whose_name TEXT;
ALTER TABLE works ADD COLUMN escalated_to TEXT;
ALTER TABLE works ADD COLUMN escalated_on TEXT;
CREATE INDEX works_whose ON works(office_id, whose, status);
CREATE TABLE project_inquiries (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  project_id TEXT NOT NULL, inquiry_date TEXT, mode TEXT DEFAULT 'call', asked_to TEXT, officer_id TEXT,
  question TEXT NOT NULL, answer TEXT, answer_date TEXT, next_date TEXT, letter_id TEXT, rti_id TEXT,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE INDEX project_inquiries_p ON project_inquiries(office_id, project_id);
ALTER TABLE letters ADD COLUMN follow_of TEXT;
ALTER TABLE letters ADD COLUMN chain_id TEXT;
CREATE INDEX letters_chain ON letters(office_id, chain_id);
CREATE INDEX letters_project ON letters(office_id, project_id, status)
`,
  },
];
