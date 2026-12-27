# Proposed FAQiRi Database Schema

Status: architecture proposal only. The repository already contains a different, unverified migration proposal in `supabase/migrations/`. No SQL was executed and no external Supabase state was inspected.

## Design principles

- PostgreSQL is authoritative for publication and admin-managed catalog data; preserve existing React/Vite routes and IDs.
- Preserve numeric source IDs in `products.legacy_id` uniquely. Use UUID primary keys for new rows and never recycle a legacy ID.
- Preserve imported names, descriptions, notes, prices, deals and image references verbatim. Do not invent inventory quantities, variants or translations.
- Keep empty categories in the database. Only show active categories with at least one published product in the public catalog.
- Public reads should go through a narrow view or RPC that returns storefront fields only. Do not expose admin review flags, private settings, role data or internal notes.
- Prefer archive over deletion; use foreign keys and explicit retention rules.

## Proposed entities

### `categories`

`id text primary key` (preserve current slugs: `electronics`, `care`, `decor`, `beauty`, `home`); `parent_id text null references categories(id)`; unique `slug`; localized `name_en` (required) and `name_fa`; `description_en/fa`; `icon`; `sort_order`; `active`; timestamps. Use a self-FK for unlimited depth (UI may initially limit visible nesting to one level). Block cycles using a trigger or constrain the editor to valid parent choices. Deactivation hides a category publicly but does not delete products. Deletion is blocked while children or products reference it.

### `products`

UUID PK; `legacy_id bigint unique null`; unique `slug`; `category_id` FK with delete restrict; `name_en` required, `name_fa`; localized short/full descriptions; nonnegative `price numeric(12,2)`; currency code (initial existing catalog is displayed in AFN); nullable nonnegative `compare_at_price`; existing price note/label fields retained during migration; `minimum_quantity >= 1`; JSONB `package_deals` only during compatibility phase, with validation; status enum/check (`draft`, `published`, `archived`); `published_at`; `sort_order`; `featured`; timestamps; optional `translation_review_required` as private editorial metadata. Public data comes from a view filtered on published product + active category. Keep ratings/reviews only if backed by real data; current values are all zero.

### `product_images`

UUID PK; `product_id` FK cascade only after explicit product deletion policy; `bucket_id`; `storage_path` unique; optional public URL derived from bucket/path rather than duplicated; localized or plain `alt_text`; `sort_order`; `is_primary`; timestamps. Keep the current image order as source order. Validate that Storage object belongs to the designated product namespace. Use a controlled orphan-cleanup process and do not automatically delete original project assets.

### `product_variants` (conditional)

Only create/populate when real options/SKUs exist. UUID PK; product FK; stable SKU/option key; localized label/value; optional price delta and active state. Variant stock belongs to variant inventory if that becomes necessary. Current seed contains no variant records, so migration creates no variants.

### `product_attributes` (conditional/normalized)

UUID PK; product FK; attribute key; localized label and value (or a constrained JSONB value if types vary); sort order. Use only when attributes need filtering/reporting. Existing seed does not contain structured attributes; do not derive attributes from prose without review.

### `inventory` (conditional)

At minimum `product_id` unique FK, `quantity_on_hand >= 0`, `quantity_reserved >= 0`, `allow_backorder`, `updated_at`; add `inventory_movements` with actor, delta, reason and reference for auditable edits. Do not seed a numeric quantity from `inStock: true`. If the shop only needs available/unavailable, retain a boolean availability field until operational stock counts are confirmed.

### `user_roles` and permissions

`user_roles(user_id uuid references auth.users on delete cascade, role_key, created_at, granted_by)` with unique `(user_id, role_key)`. Use a private enum/check or `roles`/`permissions` tables only if more than a small fixed role set is operationally required. Initial role: `store_admin`; separate `store_owner`/read-only staff only if approved. Role grants are service-side/owner-controlled, never from user-editable metadata. If RLS helper reads this table, use a carefully secured `SECURITY DEFINER` function with fixed `search_path`, minimal execute grants, and tested policies; alternatively trusted `app_metadata` claims with documented revocation/token refresh. Do not maintain contradictory authorization sources.

### `store_settings`

Singleton row with checked ID; public fields explicitly separated from private settings: WhatsApp destination, contact channel, currency, accepting-orders flag, storefront hero reference and safe public config. Keep credentials and service keys only in server secret storage. Public clients get only an explicit public view. Admin-only update; seed one reviewed row after confirming desired WhatsApp target.

### `orders` / `order_items` (optional future scope)

Not required for today's WhatsApp handoff. If orders need tracking, create server-validated order headers and immutable item snapshots (product ID, displayed name, SKU/variant, unit price, quantity, totals, currency) with status/timestamps and contact/delivery data access restricted to authorized staff. Never trust browser totals or expose customer/order records publicly. Define retention and privacy rules first.

### `audit_log` (recommended)

Append-only administrative event records for actor, action, entity, entity ID, timestamp and minimal before/after diff. Deny update/delete to normal clients. Avoid logging credentials, full customer data or secrets.

## Relationships

```mermaid
erDiagram
  CATEGORIES ||--o{ CATEGORIES : parent_of
  CATEGORIES ||--o{ PRODUCTS : classifies
  PRODUCTS ||--o{ PRODUCT_IMAGES : displays
  PRODUCTS ||--o{ PRODUCT_VARIANTS : offers
  PRODUCTS ||--o{ PRODUCT_ATTRIBUTES : describes
  PRODUCTS ||--o| INVENTORY : tracks
  AUTH_USERS ||--o{ USER_ROLES : assigned
  AUTH_USERS ||--o{ AUDIT_LOG : performs
  PRODUCTS ||--o{ ORDER_ITEMS : snapshot_source
  ORDERS ||--|{ ORDER_ITEMS : contains
```

`orders` and `inventory` are optional until the operational requirement and source data are confirmed.

## Access model

| Data | Anonymous | Signed-in customer | Authorized admin |
|---|---|---|---|
| Public catalog view | Read published products, public fields, active categories with products | Same | Read all through admin APIs |
| Products/categories base tables | No broad direct reads; public view only | No broad write | CRUD through RLS and validated UI |
| Images | Public read only if bucket is intentionally public | Same | Upload/update/delete with ownership/path checks |
| Inventory/internal editorial metadata | No | No | Admin only |
| Settings | Explicit public settings view | Same | Update singleton |
| Roles/audit | No | No | Owner or narrowly delegated read; changes via trusted admin path |
| Orders | No | No unless customer identity model is introduced | Authorized order staff only |

For every table, grant only needed SQL privileges and enable RLS. Test both USING and WITH CHECK behavior for SELECT/INSERT/UPDATE/DELETE. Test anonymous, ordinary authenticated, admin, revoked-admin, wrong-bucket and wrong-path cases. RLS does not replace constraints, input validation, least-privilege grants, safe views, monitoring or backup.

## Indexes and constraints

- Unique `products.legacy_id` where non-null; unique slug; indexes on `(status, category_id, sort_order)`, published ordering, and category parent/order.
- Check nonnegative price, valid currency, allowed statuses, minimum quantity, valid deal shapes and unique image storage path.
- Foreign-key delete behavior must preserve history: restrict category deletion when referenced; prefer archival for products; explicit order-item snapshots retain order history.
- Use transactions for product plus image metadata operations where possible; Storage is external to SQL transactions, so implement compensating cleanup and orphan checks.

## Mapping from current source

`src/shop/seed.json` (42 products, IDs 3–47 with gaps) maps `id -> legacy_id`, `cat -> category_id`, `name`/`desc`/`note` to localized columns, `price -> price`, `old -> compare_at_price`, `minQty -> minimum_quantity`, `deal -> package_deals`, `images -> ordered product_images`, `inStock -> availability only`, `badge -> badge`, `rating/reviews -> source values`. All products are currently in stock, all old prices null, ratings/reviews zero, and there are no structured specifications or variants. Category translations and mojibaked Dari values require review but remain preserved during first import. Do not infer numeric inventory from a boolean.

## Difference from checked-in SQL proposal

Current migration has flat categories, three base tables, product JSONB for specs/images/variants/deals, `active|archived` product status, and `in_stock` boolean. It grants public SELECT to base tables and public-read Storage. It uses a `store_admin` JWT `app_metadata` claim. This is a useful starting proposal, but it lacks category hierarchy, draft/publish distinction, restricted public projection, normalized image metadata, inventory, role grants/audit, and order tables. Review it rather than applying it unchanged. The two WhatsApp setting migrations set different values; decide the intended destination before approving either.

## Phase 2 — final recommended logical schema

This section supersedes optionality in earlier proposal paragraphs where the Phase 2 request explicitly requires the entity. It is a logical schema recommendation, not executable SQL and not an assertion that any table exists.

### Core table definitions

| Table | Core columns and rules |
|---|---|
| `categories` | `id text PK` (retain legacy keys); `parent_id text null FK categories.id ON DELETE RESTRICT`; `slug text unique`; localized required `name_en`, optional `name_fa`, descriptions; icon; sort order; `active boolean`; timestamps. Prevent cycles, self-parent and cross-tree invalid moves in a transaction. |
| `products` | `id uuid PK`; `legacy_id bigint unique null`; slug unique; `category_id text FK categories ON DELETE RESTRICT`; localized name/short/full descriptions; `price numeric(12,2) >= 0`, `currency char(3)`; nullable `compare_at_price >= 0`; raw source price notes; minimum quantity >=1; badge/featured/sort order; `status` check `draft|published|archived`; `published_at`; editorial translation-review flag; timestamps. Publish requires an active category, valid price/currency and any configured media requirements. |
| `product_images` | UUID PK; product FK; unique source key; private bucket ID and unique `storage_path`; source path and SHA-256; alt text; nonnegative sort order; primary flag; upload state (`pending|ready|failed`); timestamps. Unique `(product_id, sort_order)` and at most one primary per product (partial unique index). Preserve all 56 source entries and their array order. |
| `product_variants` | UUID PK; product FK; optional unique SKU; stable variant key; localized label; option values JSONB with shape validation; optional nonnegative price delta; active flag; sort order; timestamps. Create table for future real choices; current seed imports zero variants. |
| `product_attributes` | UUID PK; product FK; stable attribute key; localized label/value; optional unit; sort order; timestamps; unique `(product_id, attribute_key)`. Current seed imports zero structured attributes; descriptive prose stays verbatim, not parsed into attributes. |
| `inventory` | one row per product or variant (exactly one target via CHECK); product/variant FKs; nullable `quantity_on_hand` (NULL means unknown, not zero); nonnegative reserved quantity; backorder rule; source availability override (`available|unavailable|unknown`); timestamps. Do not derive quantity from seed boolean. |
| `inventory_movements` | UUID PK; product/variant target; signed delta; reason/reference; idempotency key unique; actor FK; created timestamp. Append-only to normal clients; adjustments use a transactional RPC and enforce nonnegative/oversell policy. |
| `roles` | fixed role key PK, description, active flag, timestamps. Initial `store_owner`, `store_admin`, optional `catalog_editor`, `order_manager`, `inventory_manager`, `read_only` only if approved. |
| `permissions` | stable permission key PK (e.g. `products.write`, `categories.manage`, `orders.read`, `roles.manage`), description. |
| `role_permissions` | composite PK `(role_key, permission_key)` with FKs; grants capabilities. |
| `user_roles` | `user_id uuid FK auth.users ON DELETE CASCADE`, role FK, granted/revoked timestamps, `granted_by uuid FK auth.users`, composite unique/current assignment rule. Role writes only through owner-controlled trusted operation. |
| `store_settings` | singleton `id smallint PK CHECK(id=1)`; WhatsApp/contact/currency/accepting orders/hero and safe public config; updated timestamp. No credentials. Expose public fields via safe projection only. |
| `orders` | UUID PK; unique human-safe order reference; unique idempotency key; status check (`pending|confirmed|processing|fulfilled|cancelled|rejected`); customer name/phone/address fields; currency; subtotal/delivery/discount/total nonnegative; notes; created/updated/confirmed timestamps; optional authenticated customer FK if added later. PII private. |
| `order_items` | UUID PK; `order_id FK ON DELETE RESTRICT`; product and optional variant FKs with `ON DELETE SET NULL`; immutable snapshots of name, SKU/variant label, unit price, quantity, line total, currency; quantity >=1 and nonnegative money; created timestamp. Snapshot survives product rename/archive. |
| `audit_log` | UUID PK; actor FK; action/entity/entity UUID; minimal JSON diff; request/correlation ID; created timestamp. Deny update/delete to client roles; avoid secrets and unnecessary PII. |

Use `created_at timestamptz NOT NULL DEFAULT now()` and `updated_at` trigger for mutable records. Add checks for prices, quantities, currency format, allowed enums and JSON shapes. Use restrict/archive behavior for categories/products with historical references. Product deletion should normally be archival; order line snapshots must remain immutable.

### Catalog/category visibility rule

Public catalog reads must be a narrow server-owned RPC or safe view. A recursive query starts with active categories and follows active descendants only; each public category is returned only if its own active subtree has at least one `published` product assigned to an active category whose entire ancestor path is active. Inactive ancestor hides its branch. Empty active categories remain stored and visible in admin but not in public nav. Public product output is restricted to published products in active category paths. Include localized category names and product counts from this same query so Home, Shop, cards and details do not fall back to hard-coded five-category labels.

For a `SECURITY DEFINER` public RPC, use a dedicated non-login owner with only column-level read grants required for its fixed query, fixed `search_path`, fully qualified relations, no dynamic SQL, explicit output columns, and explicit `EXECUTE` grants only to `anon` and `authenticated`; revoke default `PUBLIC` execute. A `security_invoker` view is an alternative only when base-table privileges and RLS allow the caller to read exactly those columns/rows. Do not create a view owned by a privileged role that silently bypasses RLS. Test every route against PostgREST and direct RPC calls.

Use a cycle-safe recursive CTE with visited-ID tracking and database-side parent-cycle prevention. Add indexes for `categories(parent_id, active, sort_order)`, `products(category_id, status, sort_order)`, `products(legacy_id)`, slug uniqueness and the image/order foreign keys. Do not trust a client-provided category count or published flag.

### Orders and transactional persistence

Current checkout is a client-generated WhatsApp handoff and does not persist order rows. To make orders real, submit through a trusted Edge Function/server endpoint. It validates customer fields, idempotency key, accepting-orders setting, product/variant publication and sellability, then re-reads current prices/deals and computes totals server-side. A single database transaction calls a constrained order-creation RPC to insert `orders` and immutable `order_items`; inventory reservations (if enabled) are applied atomically. Only after success return the order reference and WhatsApp message details. Do not accept browser totals as authority. Anonymous callers may create an order through the narrow endpoint but receive no list/read/update access. Admin permissions gate management operations.

### Admin authorization model

Use Supabase Auth for identity and the database role/permission tables above as the authorization source. A `has_permission(permission_key)` helper resolves `auth.uid()` assignments; if implemented as `SECURITY DEFINER`, fix `search_path`, schema-qualify objects, revoke default execute grants, expose only the minimal helper, and test recursion/ownership. Users cannot edit their own roles. A trusted owner-only Edge Function/service operation grants/revokes roles and writes an audit event. Do not store authorization grants in user-editable metadata or rely only on the React route/session check. Revocation must take effect at the database policy boundary even with an old browser session.

### RLS policy matrix

| Relation | `anon` | Authenticated customer | Staff/admin |
|---|---|---|---|
| Base `products`, `categories`, `product_images`, variants, attributes | No direct broad SELECT/CRUD | No direct broad CRUD | Read/write only with specific permission; draft rows admin only |
| Public catalog RPC/view | Execute/read safe published fields; includes only categories passing recursive visibility | Same safe public projection | Admin uses separate permission-gated query |
| `inventory`, movements | No | No | Inventory permission; adjustments via atomic RPC; movements read-only |
| `store_settings` | Safe public projection only | Same | Settings permission to update; never credentials |
| `orders`, `order_items` | Narrow create endpoint only; no direct table read/update/delete | No direct access unless customer identity/link policy is later designed | `orders.read` / `orders.manage`; all writes validated, snapshots protected |
| roles/permissions/user_roles/audit | No | No role table read/write | Least privilege; only owner can assign roles/permissions; audit append-only |

Enable RLS on every exposed table and revoke default table privileges. Use explicit `USING` and `WITH CHECK` for each operation. Check authorization at both RLS and trusted endpoint where applicable. Verify anonymous, ordinary authenticated, each staff role, owner, revoked role and stale token against direct API requests. No claim that policies have been implemented or tested is made here.

### Storage policies

Recommended bucket: private `product-images`. Deny anonymous direct object access. Authenticated staff with `products.images.write` may insert/update/delete only under `products/{product_uuid}/{object_uuid}.{ext}` after validating the associated product and role. Do not allow arbitrary prefixes, overwrite by default, or owner-controlled path claims. Enforce size and MIME allowlists in Storage and independently validate file signatures in a trusted upload path. Public delivery uses a trusted Edge Function that confirms the product and all category ancestors are active and product is published, then issues a short-lived signed URL. Never put the service-role key in the browser. Keep existing `public/` assets served as-is through the transition.

If public bucket is chosen instead, public object reads are intentionally available to anyone with a URL; RLS cannot make those downloads private. Restrict mutations and document that trade-off. Do not treat a `public` bucket's SELECT policy as protection for confidential images.

### Source-data correction for prior proposal

Reconciliation shows the product `name.fa` and `desc.fa` strings in the seed are readable Unicode and do not match the repository's mojibake detector. All 42 `note.fa` values do match it. The earlier generalized wording “mojibaked Dari values” should be read as specifically referring to these price-note fields and some UI literals, not every product name/description. The CSV has no product descriptions or price notes, and its 36 differing Dari names are alternate source text, not approved corrections. Preserve seed product values and stage CSV alternatives for manual review.

### Prior migration safety

The checked-in migration is not this final design: it exposes base-table `SELECT` and uses a public Storage bucket, flat categories and one admin JWT role. The catalog importer uses merge-upsert (can overwrite later admin edits), inserts every product `active`, leaves category Dari names null, stores local URL arrays rather than Storage objects, and upserts settings. Do not execute it as the production importer. Reconcile external migration history first; prepare a new approved additive version and use `MIGRATION_PLAN.md` before any deployment.

## Phase 3 execution status (2026-12-19)

The checked-in `faqiri_*` SQL files are local proposals and have not been verified against an external project's migration history. The active browser client still targets the legacy `products`, `categories`, `store_settings`, and `product-images` contract; the proposed schema uses namespaced tables and a private `faqiri-product-images` bucket. Do not connect or deploy these pieces until a reviewed adapter and private image delivery path are validated in staging. Workspace configuration and CLI access were unavailable; see `IMPLEMENTATION_REPORT.md` and `SECURITY_TEST_REPORT.md`.
# Manual setup implementation status (2026-12-20)

The executable manual package is in supabase/manual-setup and is based on the additive faqiri_* schema and RPC definitions in the 2026-12-19 migration files. The first file creates the management tables and their base policies; file 002 installs catalog/order RPCs and adds payment_status and fulfillment_status. Files 003–005 reassert RLS/storage/role posture, file 006 seeds the five category IDs already present in the verified catalog, and file 007 inserts only the 42 rows from src/shop/seed.json with conflict-do-nothing behavior.

All seed products start as draft because the source contains no verified publication state. Their local image paths and SHA-256 digests are recorded with upload_state=pending. The seed SQL does not upload media. Product public reads are restricted to published products and ready image objects through faqiri_public_catalog().

RLS authorization is based on faqiri_user_roles → faqiri_roles → faqiri_role_permissions via faqiri_has_permission(), not user-editable Auth metadata. The browser uses only the public Supabase URL and publishable/anon key. Admin reads and mutations require a database permission; orders are created through the existing server API and service-role-only RPC, and are changed through permission-checked security-definer RPCs so the base order table has no direct update policy.

## Local implementation boundary

The current client code has been aligned with the faqiri_* contract and includes catalog, categories, product media, variant/attribute, inventory, settings, role assignment, order snapshots, and payment/fulfillment access. Owner-run SQL, Auth provisioning, Storage setup, actual RLS behavior, and any live data import remain unverified. The setup SQL must be compared with the target project's migration history before execution.
