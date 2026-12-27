# Supabase Manual Setup Correction Report

Date: 2026-12-20

## Corrections made

1. **Order and inventory lifecycle:** order creation and inventory adjustment take transaction-scoped advisory locks for idempotency keys. The order status RPC locks the order and affected inventory rows. Repeating the current status returns without applying inventory changes. Cancellation and rejection release each recorded reservation and do not deduct on-hand quantity. Fulfillment subtracts the order quantity from known on-hand stock and releases the reservation. Reservation mismatches and insufficient on-hand stock raise errors, rolling back the status transition. Unknown/null on-hand quantities are left unchanged.
2. **Persian price notes:** the verified seed contains mojibake in all 42 note.fa values; the CSV contains no price-note field and offers no reliable original. The generator and SQL import now use NULL for price_note_fa, keep the note translation review flag enabled, and retain the 42-product draft/no-overwrite behavior. A scan found no mojibake-pattern text elsewhere in the generated product SQL.
3. **Storage:** files 001 and 004 now configure faqiri-product-images consistently as a public-read bucket with a 5 MiB limit and the same image MIME allowlist. Select is allowed for public product images; insert/update/delete still require the database permission products.images.write, with writes restricted to the products/ path. The browser uses public object URLs and the Dari guide describes this public-media model.
4. **Public category hierarchy:** the public catalog traverses active descendants from active roots and considers every visible node as a branch root. It returns active parent and child categories with a published product in their subtree, and excludes empty branches and inactive descendants.
5. **Dependency comment:** file 002 now names supabase/manual-setup/001_create_tables.sql, which is the actual preceding package dependency.
6. **Tracking transitions:** payment and fulfillment tracking remain separate from order status and require orders.manage. Payment transitions are unpaid→pending/paid/failed, pending→paid/failed, paid→refunded, failed→pending/paid, plus idempotent same-state writes; refunded is terminal. On cancelled/rejected orders, no new payment may be recorded; pending/unpaid may only be marked failed, and paid may only be marked refunded. Fulfillment tracking is constrained by order status: pending/confirmed→unfulfilled, processing→processing→shipped, fulfilled→delivered→returned, cancelled/rejected→cancelled. Backward tracking moves are rejected. Main status changes synchronize processing, delivered, and cancelled tracking states. Tracking writes lock the order row, and repeated identical values do not write or audit again. No automatic payment capture or refund is performed.
7. **Import SQL syntax:** removed one unmatched trailing closing parenthesis from each of the 42 product SELECT value lists. Product and image source values, Persian fields, prices, paths, and SHA-256 digests were otherwise preserved. Static validation now checks balanced SQL lists and matching column/value counts across all product and image inserts.

## Rerun and scope review

- The setup order remains 001 through 007. Files 001–005 use guarded creation, replaceable functions/policies, or conflict-safe upserts; 006 and 007 use ON CONFLICT DO NOTHING to preserve existing category/product/image rows.
- The seed scope remains 42 verified products. CSV-only products are absent. All seeded products remain drafts. No numeric stock quantity was added or inferred.
- Import validation: 42 product INSERTs each have 24 columns and 24 values; 56 image INSERTs each have 8 columns and 8 values. All literal/list parentheses are balanced. Both insert groups retain ON CONFLICT DO NOTHING.
- The seven SQL files were reviewed together for table/function dependencies, RLS grants, role checks, Storage policy permissions, category visibility, and transactional order transitions.

## Validation and limits

- Local static SQL contract tests cover rejection inventory release and order-specific payment/fulfillment constraints. Full npm test suite: 21 passed, 0 failed.
- The tests inspect SQL text and expected invariants. No PostgreSQL parser, live database, or Supabase project was used; SQL behavior has not been integration-tested.
- No SQL was executed and no live project was contacted.
- Existing records from an earlier setup are not repaired automatically. If previous cancelled orders left reservations behind, the owner must reconcile those records before applying manual stock corrections; this package does not guess or silently adjust existing quantities.
