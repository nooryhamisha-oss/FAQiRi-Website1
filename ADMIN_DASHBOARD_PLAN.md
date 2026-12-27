# FAQiRi Admin Dashboard Review and Plan

Status: source inspection only. Statements below describe code presence, not successful live Supabase operation. No admin login, database request, Storage operation, or test was performed.

## Existing implementation verified in source

| Capability | Current implementation | Evidence / limit |
|---|---|---|
| Route and login UI | `/admin` route loads `src/pages/Admin.jsx`; email/password form calls `signInAdmin` | Route presence verified in `src/App.jsx`. Client session is held in `sessionStorage`; this is not a security boundary. |
| Admin claim check | Client accepts `user.app_metadata.role === "store_admin"` | `src/shop/supabase.js`; SQL prototype repeats role check in RLS policies. No live user/role was verified. |
| Session refresh/logout | Refresh token flow and logout REST call exist | Source implementation present; expiry/revocation behavior not integration-tested. |
| Dashboard counts | Counts fetched products, status `active`, active products with `in_stock=false`, active categories | Derived from `fetchAdminCatalog`; not fabricated in source after a successful response. However no explicit draft/published counts or inventory quantities. Failed load can leave empty initial values alongside an error. |
| Product CRUD | Create and update use PostgREST; status can be archived/restored; permanent delete uses DELETE | `saveProduct`, `setProductStatus`, `deleteProduct`. Form validates required English name/category/nonnegative numeric price and parses JSON specs/variants. Actual server constraints/RLS are not proven live. |
| Product fields | Localized names/descriptions, price/old price/notes/min qty/deal, specs/variants JSON, image list, boolean stock, status, featured and order | Existing SQL has these mostly as text/JSONB/boolean. No normalized variant, attribute, SKU or stock movement tables. |
| Product images | Upload file preview/list/reorder; remove control calls Storage DELETE for `path` | Client MIME allowlist JPEG/PNG/WebP/AVIF and 5 MB limit; bucket prototype is public. Upload occurs before product save, and Storage delete occurs before product row save; failure can orphan a file or leave a broken reference. No normalized image metadata. |
| Category management | Add/edit/activate/deactivate and sort order | `saveCategory`, category form and category query. IDs are immutable on edit. No parent/subcategory field; no delete UI; no handling that prevents active empty categories from showing publicly. |
| Store settings | WhatsApp, email, phone, hero URL, currency, accepting-orders flag | Upserts singleton settings row. Existing migration makes settings row publicly readable at SQL table level; public projection needs tightening. Intended WhatsApp value differs between two checked-in migrations. |
| Loading/errors | Boot loading, busy state, notices and errors | UI code exists. End-to-end error states were not verified. Generic failures map mostly to a generic load error. |
| Orders | None | No order tables or Admin orders tab; website currently builds a WhatsApp message and stores no order record. |
| Roles/permissions | Single `store_admin` claim | No role/permission administration screen, role table, staff read-only role, audit view or owner provisioning workflow. |

## Gaps to close

1. **Publication lifecycle:** current product state is `active|archived`; add draft/published/archived with explicit `published_at` and preview. Keep archived products and legacy IDs.
2. **Dynamic category tree:** add parent selection and cycle-safe tree UI; preserve empty/inactive categories in Admin. Public API must return a node only when its active visible subtree contains at least one published product. Homepage, product card/detail labels and Shop filters must use returned localized category data rather than five hard-coded categories.
3. **Product images:** relational image rows with stable order, alt text, primary flag, source/storage path and upload state. Save database metadata and Storage object with compensation/retry; track unreferenced objects. Preserve legacy image ordering.
4. **Structured data:** replace free-form JSON-only admin editing with validated variant/attribute forms when data exists. No variants/attributes are to be fabricated for current seed.
5. **Inventory:** show `unknown` versus tracked quantity. Add inventory edits through a transactional adjustment action and immutable movement log; never convert the seed boolean to a number.
6. **Orders:** add order list/detail/status and item snapshots, backed by server-validated persistence. No orders/sales metrics until actual records exist. Restrict customer PII to authorized order staff and define retention.
7. **Role administration:** owner-only grants/revocations, least privilege roles, MFA/recovery plan and audit trail. Never let browser-editable metadata grant roles.
8. **Admin audit:** record actor/action/entity/time and minimal diff for price, status, category, inventory, settings, images, roles and order changes. Restrict log reads and never log secrets or full customer contact details.
9. **Operational states:** explicit loading/error/empty/success per panel; pagination/search; conflict/version handling; no zero counts presented as real data after a failed fetch.

## Supabase operations to wire

| Admin action | Target records | Required server/database guarantee |
|---|---|---|
| Overview | `products`, `categories`, `inventory`, `orders` | Aggregate counts from persisted rows, permission-filtered and timestamped; distinguish unknown inventory and load failure. |
| Create/update/archive/publish product | `products`, `product_attributes`, `product_variants`, `inventory` | RLS + constraints; immutable legacy ID; slug conflict errors; publication transition audit. Use a transaction/RPC for multi-table edits. |
| Add/edit/reorder/deactivate category | `categories` | Parent FK, cycle prevention, restrict delete if referenced; public visibility computed from eligible descendant products. |
| Upload/order/remove image | private `product-images` bucket + `product_images` | Admin role + product ownership/path validation; signed delivery through trusted server; transaction/compensation; checksum and orphan audit. |
| Adjust stock | `inventory`, `inventory_movements` | Atomic adjustment with nonnegative/oversell rule; actor/reason and idempotency key. |
| Read/update settings | `store_settings` | Public view only for storefront-safe settings; admin-only writes and audit. Credentials never stored here. |
| Read/update order | `orders`, `order_items` | Server-validated create; snapshot totals; authorized staff-only read/update; no anonymous list or update. |
| Grant/revoke role | `user_roles`, `roles`, `permissions`, `role_permissions` | Owner-only trusted operation and audit; deny self-escalation; revoke promptly and account for JWT/session expiry. |

## Authentication, authorization, and Storage

- Keep Supabase Auth for identity. Use a private `user_roles` join to `auth.users` plus fixed role/permission tables or a carefully limited initial role model. Admin UI must check capability for UX, but RLS is the actual boundary.
- For policies, use a stable helper such as `has_permission(text)` backed by `auth.uid()` and private role tables. If `SECURITY DEFINER` is used, set a fixed `search_path`, qualify every object, revoke public execute and grant only required roles. Test recursion/ownership carefully. Never trust user-editable `user_metadata`.
- Deny anonymous and ordinary users direct access to base tables containing internal fields. Provide a safe public catalog view/RPC containing only required public columns. Apply category visibility on server/query layer and test recursive cases.
- Use a **private** Supabase Storage bucket for migrated product files. Admin Auth + permission + product UUID path rules permit writes/deletes. Serve public product images with short-lived signed URLs minted by a trusted Edge Function/server after confirming the product is published. Service-role secret stays only in that server environment. Existing static public assets remain unchanged during transition.
- If business elects a public bucket for cacheable product photos instead, document that anyone with an object URL can read it; Storage RLS cannot make a public bucket's downloads private. Still restrict writes, updates and deletes to admin and validate MIME/content/path/size server-side.
- Separate public settings from private/admin settings. No provider keys, service-role key, order PII or role metadata in public rows.

## Delivery phases and evidence

1. Build read-only Admin data mapping and confirm staging schema/roles.
2. Implement server/RLS permission helpers and prove direct API denials before connecting the dashboard.
3. Wire catalog/category, product and image operations with loading/error/conflict handling.
4. Add inventory only after physical counts and stock rules are supplied.
5. Add server-created orders and management workflow after retention/customer access decisions.
6. Test each operation through UI **and direct REST/Storage requests** for anon, ordinary, admin and revoked-admin accounts. Record results; source presence alone is not a pass.

Required test evidence is in `FAQIRI_DEVELOPMENT_HANDOFF.md`. No tests were run for this review.

## Phase 3 execution record (2026-12-19)

The dashboard plan remains a target design, not a completed live dashboard. Existing client operations target the legacy table/bucket contract; the new local migrations define another contract. No database setup was available to validate authentication, RLS, Storage, roles, orders or CRUD. Continue with a reviewed adapter and staging tests after authorized Supabase access is configured. See `IMPLEMENTATION_REPORT.md` and `SECURITY_TEST_REPORT.md`.
