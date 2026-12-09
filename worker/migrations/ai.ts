// Database changes for: AI key, budgets and usage cost (2026-12-09). Reserved migration id: 20.
// Never change an entry after it has gone live.
export const MIGRATIONS_AI: { id: number; sql: string }[] = [
  {
    id: 20,
    sql: `CREATE TABLE IF NOT EXISTS platform_settings (
  key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_by TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS ai_office_limits (
  office_id TEXT PRIMARY KEY, monthly_budget_inr REAL, daily_requests INTEGER, note TEXT, updated_by TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
ALTER TABLE ai_requests ADD COLUMN model TEXT;
ALTER TABLE ai_requests ADD COLUMN input_tokens INTEGER NOT NULL DEFAULT 0;
ALTER TABLE ai_requests ADD COLUMN output_tokens INTEGER NOT NULL DEFAULT 0;
ALTER TABLE ai_requests ADD COLUMN searches INTEGER NOT NULL DEFAULT 0;
ALTER TABLE ai_requests ADD COLUMN cost_usd REAL NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS ai_requests_created ON ai_requests(created_at)`,
  },
];
