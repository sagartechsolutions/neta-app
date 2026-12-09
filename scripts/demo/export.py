# Turns the demo office built on the local test server (scripts/demo/build.ts) into worker/demo/snapshot.json.
# Usage: python3 scripts/demo/export.py <local d1 sqlite file> /tmp/demo-ages.json
import json, sqlite3, sys
from datetime import datetime, timedelta
db = sqlite3.connect(sys.argv[1]); db.row_factory = sqlite3.Row
meta = json.load(open(sys.argv[2]))
oid, ages, emails = meta['officeId'], meta['ages'], meta['emails']
built = datetime.fromisoformat(meta['built'].replace('Z', '+00:00')).replace(tzinfo=None)
skip = {'_migrations', '_meta', 'sessions', 'otp_codes', 'auth_fails', 'idempotency', 'ai_requests', 'public_submissions', 'tijori_vaults', 'tijori_entries'}
tables = [r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name")]
office_tables = [t for t in tables if t not in skip and any(c[1] == 'office_id' for c in db.execute(f'PRAGMA table_info("{t}")'))]
def made(age):
  return (built - timedelta(days=age)).strftime('%Y-%m-%d %H:%M:%S')
out = {'built': meta['built'], 'office_id': oid, 'office_tables': office_tables, 'tables': []}
def add(name, rows):
  if not rows: return
  cols = list(rows[0].keys())
  out['tables'].append({'name': name, 'cols': cols, 'rows': [[r[c] for c in cols] for r in rows]})
members = [r['user_id'] for r in db.execute('SELECT user_id FROM office_members WHERE office_id = ?', (oid,))]
users = []
for r in db.execute(f"SELECT * FROM users WHERE id IN ({','.join('?' * len(members))})", members):
  r = dict(r)
  r['email'] = emails[r['id']]; r['phone_verified'] = 0; r['last_login_at'] = None; r['is_admin'] = 0
  if r['id'] in ages: r['created_at'] = made(ages[r['id']])
  else: r['created_at'] = made(210)
  users.append(r)
add('users', users)
o = dict(db.execute('SELECT * FROM offices WHERE id = ?', (oid,)).fetchone())
o['verification_status'] = 'verified'; o['created_at'] = made(220)
o['admin_notes'] = 'DEMO office: sample data for showing the app. Reset any time from Admin > Demo office.'
add('offices', [o])
add('office_members', [dict(r) | {'created_at': made(200)} for r in db.execute('SELECT * FROM office_members WHERE office_id = ?', (oid,))])
# Parents before children (issue_updates refers to issues).
for t in sorted(office_tables, key=lambda t: t != 'issues'):
  if t in ('offices', 'office_members'): continue
  rows = []
  for r in db.execute(f'SELECT * FROM "{t}" WHERE office_id = ?', (oid,)):
    r = dict(r)
    rid = r.get('id') or ''
    if t == 'activity_log' and r.get('record_id') in ages: r['created_at'] = made(ages[r['record_id']])
    elif rid in ages and 'created_at' in r: r['created_at'] = made(ages[rid])
    if 'updated_at' in r and r['updated_at'] and 'created_at' in r and r['updated_at'] < r['created_at']: r['updated_at'] = r['created_at']
    if t == 'member_invites': r['token_hash'] = None
    rows.append(r)
  add(t, rows)
json.dump(out, open('worker/demo/snapshot.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print({t['name']: len(t['rows']) for t in out['tables']})
