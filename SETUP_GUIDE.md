# FAQiRi Setup Guide

This guide documents the current repository and the proposed safe next steps. It does not certify that an external Supabase project is configured, that any migration has run, or that live credentials work.

## Local application

Requirements from repository configuration: Node.js compatible with Vite 6 and the lockfile (Netlify build is set to Node 22), npm, and a Windows PowerShell-compatible shell for documented `.cmd` examples.

```powershell
npm.cmd install
npm.cmd run dev
```

The `dev` script starts the Node API and Vite; Vite serves the UI and proxies `/api` to the local API. `npm.cmd run build` creates `dist`; `npm.cmd run preview` serves the built app. These commands are documented, not run as part of this audit.

## Environment variables

Copy `.env.example` to `.env` for local server development and set provider credentials in that ignored file or a secrets manager. Server variables include `GROQ_API_KEY`, `RESEND_API_KEY`, sender/receiver email values and optional port/model configuration. Do not use a `VITE_` prefix for secrets.

The browser Supabase integration reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; these are public values and must be protected by correct RLS. The import script and server-only order RPC use `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in a trusted private environment. Never put a service role key in frontend code, Netlify public build variables, screenshots, or Git.

The `.env.example` contains placeholders. The local `.env` was not copied into this document or inspected for values.

## Current catalog behavior

The storefront uses `src/shop/seed.json` only when public Supabase settings are not configured. With them configured it requests the public FAQiRi catalog through `src/shop/supabase.js`; failed requests show an error and do not silently substitute seed products. The active source contains 42 product rows and 56 image references. The catalog CSV and `SUPABASE_SETUP.md` refer to an older 48-row set; reconcile before import.

## Supabase readiness checklist (do not execute from this audit)

1. Confirm project identity, environment and owner-controlled recovery access.
2. Take a database backup/export and verify it can be restored.
3. Review and approve `DATABASE_SCHEMA.md`; compare with checked-in SQL files.
4. Resolve the conflicting WhatsApp destination values in the two settings migrations against an authorized source.
5. Build new forward-only migrations and test them in non-production. Do not assume repository SQL is applied or approved.
6. Verify RLS using anonymous, ordinary authenticated, admin and revoked-admin accounts. Test direct PostgREST calls, not just hidden UI controls.
7. Decide whether Storage is public read. Restrict upload/update/delete to authorized admin and validate paths and content.
8. Configure only the publishable URL/anon key for the browser. Store service-role and provider secrets only in trusted server-side secrets.
9. Produce an import dry-run from `src/shop/seed.json`; compare source IDs/counts, category mapping, text, price/deal/stock and checksums for all referenced image files. Keep originals.
10. Execute import only after separate implementation approval; save before/after manifests and exception report.

## Admin account

The existing client expects Supabase email/password Auth and a trusted `app_metadata.role === "store_admin"` claim. Do not grant this via user-editable metadata. The SQL setup note contains a sample privileged update, but it is not evidence that a live admin exists. Prefer a reviewed owner-only provisioning method, require strong unique credentials and MFA where supported, disable open signups if not needed, and test role revocation/token refresh.

## Troubleshooting observations

- `/admin` without the two browser variables shows setup instructions; with configuration, failed Auth/data calls should be treated as errors, not evidence of successful setup.
- A public catalog request failure currently falls back to local seed. Confirm the storefront signals that fallback before release so stale data is not mistaken for live data.
- mojibaked Dari source values are preserved by import and flagged for review. Do not auto-translate or replace them in migration.
- Product images currently reference local public assets. The current import script stores JSON image paths; it does not upload source files into Supabase Storage.
- Orders are WhatsApp handoffs and are not persisted in a database.

## Verification record

No install, build, test, Supabase login, migration, RLS check, Storage request, import or deployment was performed for this audit. Record later results (including failures) in `IMPLEMENTATION_LOG.md`.

## Phase 2 reconciliation addendum (2026-12-19)

`PRODUCT_DATA_RECONCILIATION.md` supersedes the earlier coarse 42-vs-48 summary. The seed contains 42 unique IDs; the CSV has 48 unique IDs and six CSV-only candidates (1, 2, 7, 11, 39, 48). All 42 English names match exactly. Six Dari names match exactly and 36 differ, so preserve both variants pending owner review. Product descriptions, prices, categories and stock are not present in CSV; use the current seed for those 42 product records. The seed's 56 image paths all resolve, while 17 CSV rows marked missing still have valid seed image references. Do not import the six CSV-only candidates or alter any product based only on CSV.

Correction: seed `name.fa` and `desc.fa` are readable Unicode; `note.fa` is mojibake-pattern text for all 42 products. Preserve price-note source values and flag for review. See the updated logical schema in `DATABASE_SCHEMA.md`, and the no-execution procedure in `MIGRATION_PLAN.md`.

## Phase 3 implementation access status

The Phase 3 local preflight found no Supabase variables in the workspace `.env` (only variable names were inspected), no `supabase/config.toml`, and no installed Supabase CLI. No project URL/key values are included in the repository reports. Database execution and product/image migration were therefore stopped. See `IMPLEMENTATION_REPORT.md`, `MIGRATION_VERIFICATION_REPORT.md` and `SECURITY_TEST_REPORT.md`.

To continue safely, configure the project reference and publishable/anon key for local app validation, and authorize a trusted Supabase CLI login or read-only migration history inspection. Before any database write, an owner must verify a restorable backup and provide trusted deployment access outside Vite/browser configuration. Inspect applied migrations and schema first. Do not apply the checked-in SQL blindly.

Run `node scripts/verify-seed-migration.js` for repository-only source validation. Add `--write-report` to refresh `MIGRATION_VERIFICATION_REPORT.md`. This command is local-only; it never reads `.env` or accesses Supabase.
# Supabase manual setup update (2026-12-20)

The browser now reads and writes the namespaced faqiri_* schema documented in DATABASE_SCHEMA.md. For manual installation, follow SUPABASE_MANUAL_SETUP_GUIDE_FA.md and run the seven files under supabase/manual-setup in their numbered order. The SQL is prepared only; none of it has been executed in an owner's Supabase project.

The `.env.example` documents browser-public values and server-only variables with placeholders. Put real values only in the ignored local `.env` or a private deployment environment. Never put a service-role key in a Vite variable.

After SQL setup, create the first Auth user, grant its UUID the store_owner role as shown in the Dari guide, configure the product image bucket, and set the two public browser values in local .env. Seed products are drafts and their media rows remain pending until real image files are uploaded through the dashboard.

The public checkout records orders through the existing server/API layer. It needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY only in the private server or Netlify Functions environment. Do not prefix these values with VITE_ and never place them in browser configuration. If absent, WhatsApp handoff remains available but database order creation reports unavailable.

Final local verification on 2026-12-20: npm.cmd test passed (12/12); npm.cmd run build passed after the sandboxed build was denied parent-directory access and the elevated build completed.
