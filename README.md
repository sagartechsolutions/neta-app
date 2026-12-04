# Neta App (working name)

Digital office for elected representatives in India, from Sarpanch to MP/MLA/Minister, and their staff.
Fully separate from all Sagar Tech Solutions (STS) products: its own repo, Cloudflare Pages project, D1 database and R2 bucket.

Live: https://neta.sagartechsolutions.in

## What's in this MVP (Phase 1 core)

- Accounts (email + password) and private, multi-office workspaces
- Team and roles: leader, PA, staff, field associate, accountant; staff join with an office code and the leader/PA approves
- Dashboard
- Issues and grievances with reference numbers, progress timeline, status, priority, WhatsApp follow-up link
- Janata Darbar visitor register, one click to turn a visit into an issue
- Citizens contact book, karyakarta network (village/booth), officer contacts
- Development works tracker (fund source, sanctioned/spent, progress)
- Inward/outward register with scanned file upload (R2)
- Letters, with an AI assistant for letters, replies, summaries, translation and speeches in Marathi, Hindi, English
- Tasks, calendar and events, including social obligations with gift notes
- Cash book: tracker only (no money held or moved), cash and bank side by side, separate books; leader and accountant only
- Tijori: private ledger encrypted in the browser with the user's PIN (AES-GCM, PBKDF2). The server stores ciphertext only. Forgotten PIN means the data cannot be recovered.

## Phase 2 and 3 modules

Config-driven in `shared/modules.ts` (tables and columns are created automatically):
donations and vargani, staff salaries, vehicles and travel, election expense register (ECI categories, bills),
booths, surveys, schemes and beneficiaries, camps and melas, media and press, hoardings, relief work,
assembly/parliament work (MLA, MLC, MP, Minister), party work, legal cases, archive and achievements,
personal and family (leader only).

Also: WhatsApp messages to lists (one tap per person, CSV export), reports with an AI-written public work report,
a public citizen complaint link with QR code (rate-limited, no login), and a "due in 14 days" panel
(hearings, hoarding permissions, renewals, work deadlines, follow-ups).

Not built on purpose: real payments or wallets, government portal logins, voter-roll data.
Needs outside accounts first: bulk WhatsApp Business API / SMS (DLT), Android/iOS store apps.

## Stack

- React + Vite + Tailwind (static, `dist/`)
- Cloudflare Pages Functions (`functions/api/[[route]].ts`) running a Hono app (`worker/`)
- D1 (SQLite) for data. Migrations live in `worker/schema.ts` and are applied automatically on first request.
- R2 for files, Workers AI as the default AI model; set the `ANTHROPIC_API_KEY` secret to use Claude instead.

## Rename the product

Change `APP_NAME` in `src/config.ts`, `wrangler.toml` and the `<title>` in `index.html`.

## Local development

```
npm install
npm run build
npx wrangler pages dev dist --d1 DB=neta-app-db --r2 DOCS=neta-app-docs --compatibility-flags nodejs_compat
```

(Move `wrangler.toml` aside for fully offline dev, since the AI binding needs a Cloudflare login.)

## Deploy

Cloudflare Pages is connected to this repo: every push to `main` builds (`npm run build`, output `dist`) and deploys.
Bindings come from `wrangler.toml`: `DB` (D1 `neta-app-db`), `DOCS` (R2 `neta-app-docs`), `AI`.

## Live

- https://neta.sagartechsolutions.in (Cloudflare Pages project `neta-app`, D1 `neta-app-db`, R2 `neta-app-docs`). Pushes to `main` deploy automatically.
