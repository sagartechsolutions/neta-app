import { MIGRATIONS_FILES } from './migrations/files';
import { MIGRATIONS_OFFLINE } from './migrations/offline';
import { MIGRATIONS_VOICE } from './migrations/voice';
import { MIGRATIONS_PROFILES } from './migrations/profiles';
import { MIGRATIONS_FINDER } from './migrations/finder';
import { MIGRATIONS_LIBRARY } from './migrations/library';
import { MIGRATIONS_POSITIONS } from './migrations/positions';
import { MIGRATIONS_TEAM } from './migrations/team';
import { MIGRATIONS_WORK } from './migrations/work';
import { MIGRATIONS_AI } from './migrations/ai';
import { MIGRATIONS_BILLING } from './migrations/billing';
import { MIGRATIONS_FEATURES } from './migrations/features';
// Database migrations, applied automatically by the Worker on first request.
// Append new entries; never edit an entry that has shipped.
export const MIGRATIONS: { id: number; sql: string }[] = [
  {
    id: 1,
    sql: `
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT,
  lang TEXT NOT NULL DEFAULT 'en',
  pw_hash TEXT NOT NULL,
  pw_salt TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX sessions_user ON sessions(user_id);

CREATE TABLE offices (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  leader_name TEXT NOT NULL,
  level TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'Maharashtra',
  district TEXT,
  constituency TEXT,
  party TEXT,
  phone TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending',
  join_code TEXT NOT NULL UNIQUE,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE office_members (
  office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  area TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (office_id, user_id)
);
CREATE INDEX office_members_user ON office_members(user_id);

CREATE TABLE citizens (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  name TEXT NOT NULL, phone TEXT, village_ward TEXT, address TEXT, tags TEXT, notes TEXT,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE TABLE issues (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  ref_no TEXT, title TEXT NOT NULL, description TEXT, category TEXT DEFAULT 'other',
  source TEXT DEFAULT 'walk_in', priority TEXT DEFAULT 'normal', status TEXT DEFAULT 'new',
  citizen_name TEXT, citizen_phone TEXT, area TEXT, department TEXT, assigned_to TEXT, due_date TEXT,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE TABLE issue_updates (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  issue_id TEXT NOT NULL REFERENCES issues(id) ON DELETE CASCADE, note TEXT NOT NULL, status TEXT,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE TABLE visitors (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  visit_date TEXT, name TEXT NOT NULL, phone TEXT, village_ward TEXT, purpose TEXT, outcome TEXT, issue_id TEXT,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE TABLE works (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  title TEXT NOT NULL, location TEXT, fund_source TEXT, sanctioned_amount REAL DEFAULT 0, spent_amount REAL DEFAULT 0,
  status TEXT DEFAULT 'proposed', progress INTEGER DEFAULT 0, contractor TEXT, department TEXT,
  start_date TEXT, end_date TEXT, notes TEXT,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE TABLE documents (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  direction TEXT DEFAULT 'inward', ref_no TEXT, doc_date TEXT, subject TEXT NOT NULL, from_to TEXT, category TEXT,
  status TEXT DEFAULT 'open', file_key TEXT, file_name TEXT,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE TABLE letters (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  lang TEXT DEFAULT 'en', addressed_to TEXT, subject TEXT NOT NULL, body TEXT NOT NULL, status TEXT DEFAULT 'draft',
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE TABLE tasks (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  title TEXT NOT NULL, notes TEXT, assigned_to TEXT, due_date TEXT, done INTEGER DEFAULT 0,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE TABLE events (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  title TEXT NOT NULL, kind TEXT DEFAULT 'meeting', starts_at TEXT NOT NULL, place TEXT, host_name TEXT,
  gift_note TEXT, notes TEXT, attended INTEGER,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE TABLE karyakartas (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  name TEXT NOT NULL, phone TEXT, village_ward TEXT, booth_no TEXT, position TEXT, notes TEXT,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE TABLE officers (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  name TEXT NOT NULL, designation TEXT, department TEXT, phone TEXT, email TEXT, notes TEXT,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE TABLE ledger_entries (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  entry_date TEXT, direction TEXT NOT NULL, mode TEXT NOT NULL, amount REAL NOT NULL, book TEXT DEFAULT 'office',
  party TEXT, note TEXT,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE TABLE tijori_vaults (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  salt TEXT NOT NULL, check_iv TEXT NOT NULL, check_cipher TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE tijori_entries (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  iv TEXT NOT NULL, cipher TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX tijori_entries_user ON tijori_entries(user_id);
CREATE TABLE ai_requests (
  id TEXT PRIMARY KEY, office_id TEXT, user_id TEXT, kind TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX ai_requests_office_day ON ai_requests(office_id, created_at);
CREATE INDEX citizens_office ON citizens(office_id);
CREATE INDEX issues_office ON issues(office_id, status);
CREATE INDEX issue_updates_issue ON issue_updates(issue_id);
CREATE INDEX visitors_office ON visitors(office_id, visit_date);
CREATE INDEX works_office ON works(office_id);
CREATE INDEX documents_office ON documents(office_id);
CREATE INDEX letters_office ON letters(office_id);
CREATE INDEX tasks_office ON tasks(office_id);
CREATE INDEX events_office ON events(office_id, starts_at);
CREATE INDEX karyakartas_office ON karyakartas(office_id);
CREATE INDEX officers_office ON officers(office_id);
CREATE INDEX ledger_office ON ledger_entries(office_id, entry_date);
`,
  },
  {
    id: 2,
    sql: `
ALTER TABLE offices ADD COLUMN public_code TEXT;
ALTER TABLE offices ADD COLUMN public_enabled INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX offices_public_code ON offices(public_code);
CREATE TABLE public_submissions (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL, ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX public_submissions_ip ON public_submissions(ip_hash, created_at);
CREATE INDEX public_submissions_office ON public_submissions(office_id, created_at);
`,
  },
  {
    id: 3,
    sql: `
ALTER TABLE users ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN disabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN last_login_at TEXT;
ALTER TABLE offices ADD COLUMN profile TEXT;
ALTER TABLE offices ADD COLUMN plan TEXT NOT NULL DEFAULT 'pilot';
ALTER TABLE offices ADD COLUMN plan_until TEXT;
ALTER TABLE offices ADD COLUMN suspended INTEGER NOT NULL DEFAULT 0;
ALTER TABLE offices ADD COLUMN admin_notes TEXT;
ALTER TABLE letters ADD COLUMN template_id TEXT;
ALTER TABLE letters ADD COLUMN ref_no TEXT;
ALTER TABLE letters ADD COLUMN letter_date TEXT;
ALTER TABLE letters ADD COLUMN data TEXT;
ALTER TABLE letters ADD COLUMN issue_id TEXT;
ALTER TABLE letters ADD COLUMN document_id TEXT;
CREATE TABLE letter_templates (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  name TEXT NOT NULL, category TEXT, lang TEXT DEFAULT 'mr', subject TEXT, body TEXT NOT NULL,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE INDEX letter_templates_office ON letter_templates(office_id);
CREATE TABLE attachments (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  resource TEXT NOT NULL, record_id TEXT NOT NULL, file_key TEXT NOT NULL, file_name TEXT, mime TEXT, size INTEGER,
  kind TEXT DEFAULT 'file', caption TEXT, ocr_text TEXT,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE INDEX attachments_record ON attachments(office_id, resource, record_id);
CREATE TABLE counters (
  office_id TEXT NOT NULL, name TEXT NOT NULL, period TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (office_id, name, period)
);
ALTER TABLE citizens ADD COLUMN dob TEXT;
ALTER TABLE citizens ADD COLUMN anniversary TEXT;
ALTER TABLE citizens ADD COLUMN email TEXT;
ALTER TABLE citizens ADD COLUMN gender TEXT;
ALTER TABLE citizens ADD COLUMN occupation TEXT;
ALTER TABLE karyakartas ADD COLUMN dob TEXT;
ALTER TABLE visitors ADD COLUMN token_no INTEGER;
ALTER TABLE visitors ADD COLUMN visit_status TEXT DEFAULT 'waiting';
ALTER TABLE visitors ADD COLUMN category TEXT;
ALTER TABLE issues ADD COLUMN resolved_at TEXT;
ALTER TABLE documents ADD COLUMN ocr_text TEXT;
ALTER TABLE documents ADD COLUMN due_date TEXT;
ALTER TABLE documents ADD COLUMN notes TEXT;
ALTER TABLE ledger_entries ADD COLUMN voucher_no TEXT;
ALTER TABLE ledger_entries ADD COLUMN category TEXT;
ALTER TABLE tasks ADD COLUMN priority TEXT DEFAULT 'normal';
CREATE TABLE announcements (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, body TEXT, tone TEXT DEFAULT 'info', active INTEGER NOT NULL DEFAULT 1,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE activity_log (
  id TEXT PRIMARY KEY, office_id TEXT, user_id TEXT, action TEXT NOT NULL, resource TEXT, record_id TEXT, summary TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX activity_office ON activity_log(office_id, created_at);
CREATE TABLE admin_claims (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`,
  },
  {
    id: 4,
    // Projects (works grow into full project files), departments, RTI, GR library, funds, reminders on any record.
    // Note: no semicolons inside statements; the runner splits on them.
    sql: `
ALTER TABLE works ADD COLUMN ref_no TEXT;
ALTER TABLE works ADD COLUMN kind TEXT DEFAULT 'work';
ALTER TABLE works ADD COLUMN description TEXT;
ALTER TABLE works ADD COLUMN village_ward TEXT;
ALTER TABLE works ADD COLUMN fund_id TEXT;
ALTER TABLE works ADD COLUMN financial_year TEXT;
ALTER TABLE works ADD COLUMN estimated_cost REAL;
ALTER TABLE works ADD COLUMN released_amount REAL;
ALTER TABLE works ADD COLUMN sanction_no TEXT;
ALTER TABLE works ADD COLUMN sanction_date TEXT;
ALTER TABLE works ADD COLUMN work_order_no TEXT;
ALTER TABLE works ADD COLUMN work_order_date TEXT;
ALTER TABLE works ADD COLUMN officer_name TEXT;
ALTER TABLE works ADD COLUMN officer_phone TEXT;
ALTER TABLE works ADD COLUMN officer_email TEXT;
ALTER TABLE works ADD COLUMN completed_date TEXT;
ALTER TABLE works ADD COLUMN next_followup TEXT;
ALTER TABLE works ADD COLUMN priority TEXT DEFAULT 'normal';
ALTER TABLE works ADD COLUMN assigned_to TEXT;
ALTER TABLE works ADD COLUMN stage_changed_at TEXT;
UPDATE works SET status = 'proposal' WHERE status = 'proposed' OR status IS NULL;
UPDATE works SET status = 'admin_approval' WHERE status = 'sanctioned';
UPDATE works SET status = 'tender' WHERE status = 'tendered';
CREATE INDEX works_status ON works(office_id, status);
CREATE TABLE project_updates (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  project_id TEXT NOT NULL, update_date TEXT, kind TEXT DEFAULT 'update', note TEXT NOT NULL, stage TEXT,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE INDEX project_updates_p ON project_updates(office_id, project_id);
ALTER TABLE documents ADD COLUMN project_id TEXT;
ALTER TABLE documents ADD COLUMN department TEXT;
ALTER TABLE letters ADD COLUMN project_id TEXT;
ALTER TABLE letters ADD COLUMN department TEXT;
ALTER TABLE letters ADD COLUMN followup_date TEXT;
ALTER TABLE tasks ADD COLUMN link_resource TEXT;
ALTER TABLE tasks ADD COLUMN link_id TEXT;
ALTER TABLE tasks ADD COLUMN link_title TEXT;
CREATE TABLE departments (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  name TEXT NOT NULL, short_name TEXT, level TEXT, head_designation TEXT, address TEXT, phone TEXT, email TEXT, website TEXT, notes TEXT,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE INDEX departments_office ON departments(office_id, name);
CREATE TABLE rti_applications (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  ref_no TEXT, applicant_name TEXT, application_date TEXT, mode TEXT DEFAULT 'post', department TEXT, public_authority TEXT,
  pio_address TEXT, subject TEXT NOT NULL, information_sought TEXT, period TEXT, fee_amount REAL, fee_mode TEXT, bpl INTEGER DEFAULT 0,
  postal_no TEXT, life_liberty INTEGER DEFAULT 0, via_apio INTEGER DEFAULT 0, status TEXT DEFAULT 'filed',
  reply_date TEXT, reply_summary TEXT, first_appeal_date TEXT, faa_address TEXT, first_appeal_order_date TEXT, first_appeal_result TEXT,
  second_appeal_date TEXT, second_appeal_status TEXT, project_id TEXT, notes TEXT,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE INDEX rti_office ON rti_applications(office_id, status);
CREATE TABLE grs (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  gr_no TEXT, gr_date TEXT, department TEXT, subject TEXT NOT NULL, summary TEXT, key_points TEXT, scheme TEXT, tags TEXT,
  doc_type TEXT DEFAULT 'gr', url TEXT, valid TEXT DEFAULT 'in_force', file_key TEXT, file_name TEXT, ocr_text TEXT, notes TEXT,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE INDEX grs_office ON grs(office_id, gr_date);
CREATE TABLE gr_links (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  gr_id TEXT NOT NULL, resource TEXT NOT NULL, record_id TEXT NOT NULL,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE UNIQUE INDEX gr_links_u ON gr_links(office_id, gr_id, resource, record_id);
CREATE TABLE funds (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  name TEXT NOT NULL, source_type TEXT, financial_year TEXT, allocation REAL DEFAULT 0, authority TEXT, notes TEXT,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE INDEX funds_office ON funds(office_id, financial_year)
`,
  },
  {
    // Mobile verification, OTP step-up for profile changes, letter cancel and edit history, register numbers.
    id: 5,
    sql: `
ALTER TABLE users ADD COLUMN phone_verified INTEGER DEFAULT 0;
ALTER TABLE sessions ADD COLUMN stepup_until TEXT;
CREATE TABLE otp_codes (
  id TEXT PRIMARY KEY, user_id TEXT, phone TEXT NOT NULL, purpose TEXT NOT NULL, code_hash TEXT, provider_ref TEXT,
  attempts INTEGER DEFAULT 0, verified_at TEXT, used_at TEXT, ip_hash TEXT, expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX otp_phone ON otp_codes(phone, created_at);
ALTER TABLE letters ADD COLUMN cancelled_at TEXT;
ALTER TABLE letters ADD COLUMN cancelled_by TEXT;
ALTER TABLE letters ADD COLUMN cancel_reason TEXT;
CREATE TABLE letter_revisions (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL, letter_id TEXT NOT NULL, subject TEXT, body TEXT, addressed_to TEXT, data TEXT,
  ref_no TEXT, status TEXT, edited_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX letter_revisions_letter ON letter_revisions(office_id, letter_id, created_at);
ALTER TABLE documents ADD COLUMN reg_no TEXT;
ALTER TABLE documents ADD COLUMN cancel_reason TEXT;
CREATE INDEX documents_reg ON documents(office_id, reg_no)
`,
  },
  {
    // Round 4: photo slots on records, profile pictures, karyakarta profiles, the ready library, and safe re-sending of offline entries.
    id: 6,
    sql: `
ALTER TABLE attachments ADD COLUMN tag TEXT;
CREATE INDEX attachments_tag ON attachments(office_id, resource, record_id, tag);
ALTER TABLE users ADD COLUMN avatar TEXT;
ALTER TABLE users ADD COLUMN prefs TEXT;
ALTER TABLE karyakartas ADD COLUMN photo_key TEXT;
ALTER TABLE karyakartas ADD COLUMN photo_name TEXT;
ALTER TABLE karyakartas ADD COLUMN address TEXT;
ALTER TABLE karyakartas ADD COLUMN email TEXT;
ALTER TABLE karyakartas ADD COLUMN gender TEXT;
ALTER TABLE karyakartas ADD COLUMN blood_group TEXT;
ALTER TABLE karyakartas ADD COLUMN occupation TEXT;
ALTER TABLE karyakartas ADD COLUMN wing TEXT;
ALTER TABLE karyakartas ADD COLUMN joined_on TEXT;
ALTER TABLE karyakartas ADD COLUMN active INTEGER DEFAULT 1;
CREATE TABLE library_items (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, data TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1,
  created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
CREATE INDEX library_items_kind ON library_items(kind, active);
CREATE TABLE idempotency (
  key TEXT PRIMARY KEY, office_id TEXT, user_id TEXT NOT NULL, status INTEGER NOT NULL, response TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idempotency_created ON idempotency(created_at)
`,
  },
  // Later migrations live in ./migrations/<feature>.ts, one reserved id per feature, so two features never clash:
  // 7 files and photos, 8 offline and install, 9 voice, 10 parties and profiles, 11 scheme finder, 12 library,
  // 13 positions and area places, 15 team and access, 16 work and letters, 20 and 23 AI, 21 plans and billing, 22 features by plan (14 is not used; the runner applies ids by set, so gaps are safe).
  ...MIGRATIONS_FILES, ...MIGRATIONS_OFFLINE, ...MIGRATIONS_VOICE, ...MIGRATIONS_PROFILES, ...MIGRATIONS_FINDER, ...MIGRATIONS_LIBRARY,
  ...MIGRATIONS_POSITIONS, ...MIGRATIONS_TEAM, ...MIGRATIONS_WORK, ...MIGRATIONS_AI, ...MIGRATIONS_BILLING, ...MIGRATIONS_FEATURES,
];
