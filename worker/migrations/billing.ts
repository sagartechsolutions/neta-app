// Database changes for: plans and billing (subscriptions paid through Razorpay). Reserved migration id: 21.
// Never change an entry after it has gone live.
//   billing_plans     the plans offices buy; prices in whole rupees; seats = logins included (the leader counts); ai_daily = AI uses a day
//   billing_coupons   codes made in admin: percent or flat rupees off, optional plans, uses and last date
//   billing_payments  one row per purchase or admin grant (amounts in rupees); status created | paid | failed
//   billing_settings  key/value: trial and grace days, extra login price, GST, Razorpay keys typed in admin, receipt counter
//   offices.extra_seats  logins bought on top of the plan
// Every office that exists today (the pilot) starts a 30-day free trial from the day this ships, so nobody is charged or
// locked out without notice. The demo office is always free (worker/billing.ts).
export const MIGRATIONS_BILLING: { id: number; sql: string }[] = [
  {
    id: 21,
    sql: `
CREATE TABLE billing_plans (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, who TEXT, price_month INTEGER NOT NULL, price_year INTEGER NOT NULL,
  seats INTEGER NOT NULL, ai_daily INTEGER NOT NULL, sort INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT
);
INSERT INTO billing_plans (id, name, who, price_month, price_year, seats, ai_daily, sort) VALUES
  ('gram', 'Gram', 'Sarpanch, Gram Panchayat member', 299, 2990, 2, 20, 1),
  ('taluka', 'Taluka / Zilla', 'Panchayat Samiti, Zilla Parishad member, Corporator, Council member, Party leader', 799, 7990, 5, 50, 2),
  ('city', 'City', 'Mayor, Council president, ZP president', 1999, 19990, 10, 100, 3),
  ('mla', 'MLA / MLC', 'MLA, MLC', 4999, 49990, 15, 200, 4),
  ('mp', 'MP / Minister', 'MP, Minister', 9999, 99990, 25, 300, 5);
CREATE TABLE billing_coupons (
  code TEXT PRIMARY KEY, kind TEXT NOT NULL, value INTEGER NOT NULL, plan_ids TEXT, max_uses INTEGER, used INTEGER NOT NULL DEFAULT 0,
  valid_until TEXT, active INTEGER NOT NULL DEFAULT 1, note TEXT, created_by TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE billing_payments (
  id TEXT PRIMARY KEY, office_id TEXT NOT NULL, user_id TEXT, plan_id TEXT NOT NULL, period TEXT NOT NULL, extra_seats INTEGER NOT NULL DEFAULT 0,
  base INTEGER NOT NULL DEFAULT 0, credit INTEGER NOT NULL DEFAULT 0, discount INTEGER NOT NULL DEFAULT 0, gst INTEGER NOT NULL DEFAULT 0,
  amount INTEGER NOT NULL DEFAULT 0, coupon TEXT, status TEXT NOT NULL, method TEXT NOT NULL, rz_order_id TEXT, rz_payment_id TEXT,
  note TEXT, receipt_no TEXT, starts TEXT, ends TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), paid_at TEXT
);
CREATE INDEX billing_payments_office ON billing_payments(office_id, created_at);
CREATE INDEX billing_payments_status ON billing_payments(status, created_at);
CREATE UNIQUE INDEX billing_payments_order ON billing_payments(rz_order_id);
CREATE TABLE billing_settings (k TEXT PRIMARY KEY, v TEXT);
ALTER TABLE offices ADD COLUMN extra_seats INTEGER NOT NULL DEFAULT 0;
UPDATE offices SET plan = 'trial', plan_until = date('now', '+30 days')
`,
  },
];
