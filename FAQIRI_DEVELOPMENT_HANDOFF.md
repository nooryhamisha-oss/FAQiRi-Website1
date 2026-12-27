# FAQiRi Development Handoff

## Project snapshot

React 19 / Vite 6 / JSX application with React Router 7 and Tailwind CSS 4. Main store code is under `src/pages`, `src/components/shop`, and `src/shop`. Current source catalog is `src/shop/seed.json` (42 products). Supabase integration, admin UI, migration files and import script already exist in the repository, but their external deployment state is unverified. The checkout currently hands off to WhatsApp and does not store orders.

## Preserve while implementing

- Keep FAQiRi's current green/cream visual identity, route URLs, shared shell, card/detail/cart behavior, language and theme providers, RTL handling, and WhatsApp flow.
- Keep current legacy product IDs for local carts and route links. Use UUIDs for new database IDs plus unique `legacy_id` for the imported catalog.
- Preserve source text, product prices, deals, category associations and product image order. Do not auto-correct mojibake or invent specifications/stock counts.
- Keep the Node/Netlify contact and AI service separate from catalog/admin work. Do not commit `.env`, provider keys, or Supabase service role credentials.
- Do not delete original/duplicate assets as a cleanup shortcut. Map them first.

## Repository hotspots

| Area | Files |
|---|---|
| App shell/routes | `src/main.jsx`, `src/App.jsx`, `src/components/Navbar.jsx`, `src/components/Footer.jsx` |
| Store pages | `src/pages/Home.jsx`, `Shop.jsx`, `ProductDetails.jsx`, `Order.jsx` |
| Store UI/runtime | `src/components/shop/ShopRuntime.jsx`, `ProductCard.jsx`, `ProductImage.jsx`, `ProductPage.jsx`, `CartDrawer.jsx`; `src/components/shop/styles.css`, `responsive.css`, `admin.css` |
| Catalog and localization | `src/shop/seed.json`, `data.js`, `i18n.js`, `ui-i18n.js`, `localized.js`, `pricing.js`, `whatsapp.js`, `order-intent.js`, `supabase.js` |
| Admin | `src/pages/Admin.jsx`, `src/shop/supabase.js`, `src/components/shop/admin.css` |
| Supabase proposal/import | `supabase/migrations/*.sql`, `scripts/import-seed-catalog.js`, `SUPABASE_SETUP.md` |
| Existing API/deployment | `server/index.js`, `netlify/functions/api.mjs`, `netlify.toml`, `vite.config.js`, `scripts/dev.js` |
| Existing tests | `tests/api.test.js`, `tests/order-intent.test.js`, `tests/whatsapp-order.test.js` |

## Recommended execution order

1. **Source reconciliation and backup (low–medium).** Copy/verify the source repository and database state; reconcile 42-row seed against 48-row image CSV and stale setup claims. Capture checksums for every referenced image. Resolve intended WhatsApp target without changing settings.
2. **Schema and security review (medium–high).** Review `DATABASE_SCHEMA.md`; decide on category depth, publication states, inventory semantics, role model, image bucket visibility and whether order persistence is in scope. Write new, forward-only migrations only after approval. Apply to a non-production Supabase project first.
3. **RLS/Storage proof (high, security-critical).** Exercise anonymous, ordinary user, admin, revoked admin and wrong-path cases. Verify the public view returns only storefront fields. Confirm service-role key is never shipped to Vite/browser.
4. **Deterministic import tooling (medium).** Add dry-run report, backup requirement, stable legacy mapping, conflict detection and idempotency. Import rows transactionally where possible, upload images without deleting originals, preserve image order and report exceptions. Compare IDs, names, descriptions, price, deal, availability, categories and asset checksums.
5. **Catalog integration (medium).** Move public reads to safe catalog view/RPC, preserve seed fallback deliberately with a visible error state, support dynamic category names and hierarchy, filter out inactive categories and empty categories publicly, retain empty categories in admin.
6. **Admin completeness (high).** Add draft/publish/archive; category parent, ordering and safe deactivate/delete; dedicated image metadata; robust upload/save compensation; validated structured attributes. Add inventory only when real quantities and operational rules are supplied. Use real database counts and explicit loading/error states.
7. **Order/checkout decision (medium–high).** If orders must be managed, add server-side validation and order/item snapshots, then retain the WhatsApp handoff as notification/channel. If not, describe checkout accurately as an inquiry handoff and do not call it a recorded order.
8. **Regression and release (medium).** Run the matrix below against staging, review responsive/browser behavior, deploy, then smoke-test. Record only executed results in `IMPLEMENTATION_LOG.md`.

Complexity is relative and depends on external Supabase configuration, asset reconciliation and operational decisions; it is not a schedule guarantee.

## Test matrix (not executed during audit)

| Area | Required evidence |
|---|---|
| Authentication | Valid admin login, invalid credentials, refresh/expiry, sign out, revoked role, ordinary account denied |
| Admin authorization | Direct `/admin` navigation and direct REST calls; ordinary user cannot read private rows or mutate any table/storage |
| RLS | Anonymous and ordinary authenticated role can read only published catalog projection; insert/update/delete denied; admin allowed only intended actions |
| Storage | Anonymous read matches bucket design; non-admin upload/update/delete denied; admin allowed; MIME/size/path constraints enforced; failed DB save does not silently orphan media |
| Product CRUD | Create, read, update, archive, restore, controlled delete; preserve legacy ID and prevent duplicate; validation and failure states |
| Category CRUD | Add/edit/deactivate/reorder, nested category rules, referenced-category delete rejection, empty category retained in admin |
| Public category visibility | Active category with published product visible; empty/inactive category hidden; category tree and product counts correct |
| Images | Existing seed image order/mapping, upload preview, primary/alt metadata, removal and fallback image behavior |
| Cart | Add/change/remove, minimum quantity and package deals, stale/missing ID, variant identity if variants are introduced, localStorage recovery |
| WhatsApp | Correct configured recipient, localized complete order text, phone normalization, popup blocked fallback, unavailable settings |
| Responsive/accessibility | Phone/tablet/desktop, RTL/LTR, keyboard focus, screen-reader names, overflow and dialog behavior |
| Loading/error states | Slow network, no data, timeout, malformed response, permission failure, offline fallback and retry visibility |
| Security/privacy | No service key in built JS/source maps, no private settings exposed via public endpoint, CSP/XSS review, no customer data logged unnecessarily |
| Regression | Existing API, order intent and WhatsApp tests; build and route-refresh smoke checks |

No tests/build were executed for this audit, so no result is marked passing.

## Continue in another Claude account

Start with `PROJECT_AUDIT_REPORT.md`, `DATABASE_SCHEMA.md`, this handoff, and the latest `IMPLEMENTATION_LOG.md`. Confirm the user approved moving beyond audit before writing application code or executing SQL. Check `git status` first: the audit found pre-existing edits to `server/index.js`, `src/components/AIAssistant.css`, `src/components/AIAssistant.jsx`, `src/style.css`, three untracked public images, source audit ZIPs and `README_FOR_CLAUDE.txt`; preserve those changes. Never print or copy `.env` values. Read `SUPABASE_SETUP.md` as historical repo guidance, not evidence that migrations were applied; it currently says 48 products and no product images, both contradicted by the current seed. Ask for the intended WhatsApp number only if it remains unresolved after reviewing approved records. Do not execute migrations until a concrete schema and security review is approved.

## Phase 2 reconciliation and architecture addendum (2026-12-19)

Read `PRODUCT_DATA_RECONCILIATION.md`, `MIGRATION_PLAN.md` and `ADMIN_DASHBOARD_PLAN.md` before implementation. The seed has 42 products; the CSV has 48 unique IDs, with CSV-only IDs 1, 2, 7, 11, 39 and 48. All 42 English names match; 36 Dari names differ textually. Preserve source values and get content-owner review rather than copying CSV names over seed. The 42 seed name/description fields are readable Unicode; all 42 `note.fa` fields match the repository's mojibake detector and should be preserved/flagged. All 56 seed image references resolve; 17 CSV `missing` statuses conflict with current seed image references; CSV ID 3's included path is stale. Full mappings and hashes are in the reconciliation report.

`DATABASE_SCHEMA.md` now specifies the recommended logical schema, including persisted orders, category tree, normalized media/variants/attributes, inventory ledger, role/permission tables, safe public catalog projection, RLS matrix and private Storage signed delivery. It is documentation only; no SQL was created or executed in this phase. Current `/admin` source has product/category/settings forms and Auth/REST/Storage client calls, but no orders, category nesting/deletion, inventory quantity, publication draft or role management. No live operation was tested.

`MIGRATION_PLAN.md` specifies backup, dry-run, immutable/idempotent import, image checksum verification, staged verification and rollback. The existing importer merge-upserts products, categories and settings, so rerunning it over an edited live catalog can overwrite values. Do not run it as-is.

## Phase 3 continuation handoff (2026-12-19)

- Fresh source snapshot: `backups/phase3-workspace-snapshot-20261219-*.zip`; `.env` was excluded.
- Run `node scripts/verify-seed-migration.js` for local source checks; use `--write-report` to refresh the image checksum report. It never reads `.env` or makes network requests.
- No Supabase URL/key, project history or CLI was available. Do not run SQL, import data, upload images or change accounts until an authorized staging project and its existing migration history are checked.
- The new `faqiri_*` migrations and current browser `products`/`categories` client are not integrated. Image delivery requires a tested private bucket signing path; order creation requires a trusted server endpoint because its RPC is service-role-only.
- Review `IMPLEMENTATION_REPORT.md`, `MIGRATION_VERIFICATION_REPORT.md` and `SECURITY_TEST_REPORT.md` before continuing. Owner decisions still needed for initial publication treatment of the 42 source products and the conflicting old WhatsApp settings values.
# Manual Supabase handoff update (2026-12-20)

Use SUPABASE_MANUAL_SETUP_GUIDE_FA.md as the owner checklist. It lists the exact order for all seven SQL files, Auth user creation and role assignment, Storage checks, frontend configuration and verification. The source adapter and dashboard now target the faqiri_* model. Manual SQL and seed import are still awaiting the owner's execution; live database behavior has not been verified. The 42 imported products are drafts and media remains pending until upload.
# Handoff update — manual Supabase setup and dashboard

The current implementation adds the seven owner-run SQL files, permission-aware dashboard, namespaced browser adapter, and a server-only public order persistence endpoint while retaining WhatsApp handoff. This supersedes the earlier project snapshot above, which described the pre-implementation state. Run the steps in SUPABASE_MANUAL_SETUP_GUIDE_FA.md. No live Supabase operations have been performed; the owner must configure server-only SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY privately for stored orders.
