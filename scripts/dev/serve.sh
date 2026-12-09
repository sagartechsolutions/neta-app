#!/usr/bin/env bash
# Local test server for development: the built app + API on http://127.0.0.1:$PORT with a throwaway local database.
# Usage: scripts/dev/serve.sh [PORT]     (run `npm run build` first; re-run build and restart after changing code)
# One-time codes are shown on screen (OTP_TEST_MODE), admin@test.in can claim platform admin with the key "Local Key 123".
# It runs from a temporary folder of links, so the real wrangler.toml (production settings) is never used or touched.
set -euo pipefail
PORT="${1:-8788}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
RUN="${TMPDIR:-/tmp}/neta-run-$PORT"
rm -rf "$RUN/app"; mkdir -p "$RUN/app" "$RUN/state"
for d in dist functions worker shared node_modules package.json; do ln -s "$ROOT/$d" "$RUN/app/$d"; done
cd "$RUN/app"
exec env WRANGLER_SEND_METRICS=false npx wrangler pages dev dist --port "$PORT" --ip 127.0.0.1 \
  --d1 DB=neta-app-db --r2 DOCS=neta-app-docs --compatibility-date 2026-11-01 --compatibility-flags nodejs_compat \
  --persist-to "$RUN/state" --binding ADMIN_EMAILS=admin@test.in,boss@test.in --binding 'ADMIN_SETUP_KEY= "Local Key 123" ' --binding OTP_TEST_MODE=1 ${DEMO_OFF:+--binding DEMO_OFF=1}
