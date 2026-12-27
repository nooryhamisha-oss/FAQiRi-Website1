import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (name) => readFile(new URL("../supabase/manual-setup/" + name, import.meta.url), "utf8");

function splitSqlList(input) {
  const values = [];
  let quoted = false;
  let depth = 0;
  let start = 0;
  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    if (quoted) {
      if (char === "'" && input[index + 1] === "'") { index += 1; continue; }
      if (char === "'") quoted = false;
      continue;
    }
    if (char === "'") quoted = true;
    else if (char === "(") depth += 1;
    else if (char === ")") {
      depth -= 1;
      assert.ok(depth >= 0, "unmatched closing parenthesis in SQL list");
    } else if (char === "," && depth === 0) {
      values.push(input.slice(start, index).trim());
      start = index + 1;
    }
  }
  assert.equal(quoted, false, "unclosed SQL string literal");
  assert.equal(depth, 0, "unclosed SQL parenthesis");
  values.push(input.slice(start).trim());
  return values;
}

test("order status transitions release reservations on cancel and consume stock on fulfillment", async () => {
  const sql = await read("002_relationships_indexes_constraints.sql");
  const start = sql.indexOf("create or replace function public.faqiri_update_order_status");
  const end = sql.indexOf("revoke all on function public.faqiri_update_order_status", start);
  const fn = sql.slice(start, end);
  assert.match(fn, /if next_status=current_status then return current_status; end if;/);
  assert.match(fn, /next_status in \('cancelled','rejected','fulfilled'\)/);
  assert.match(fn, /quantity_reserved=quantity_reserved-order_quantity/);
  assert.match(fn, /quantity_on_hand=quantity_on_hand-order_quantity/);
  assert.match(fn, /inventory_reservation_mismatch/);
  assert.match(fn, /for update/);
  assert.match(fn, /oi\.order_id=faqiri_update_order_status\.order_id/);
});

test("pending to rejected releases reservations once without deducting on-hand stock", async () => {
  const sql = await read("002_relationships_indexes_constraints.sql");
  const start = sql.indexOf("create or replace function public.faqiri_update_order_status");
  const end = sql.indexOf("revoke all on function public.faqiri_update_order_status", start);
  const fn = sql.slice(start, end);
  assert.match(fn, /when 'pending' then next_status in \('confirmed','cancelled','rejected'\)/);
  const releaseStart = fn.indexOf("if next_status in ('cancelled','rejected') then");
  const releaseEnd = fn.indexOf("\n        else", releaseStart);
  const rejectionRelease = fn.slice(releaseStart, releaseEnd);
  assert.match(rejectionRelease, /quantity_reserved=quantity_reserved-order_quantity/);
  assert.doesNotMatch(rejectionRelease, /quantity_on_hand=quantity_on_hand-order_quantity/);
  assert.match(fn, /quantity_on_hand=quantity_on_hand-order_quantity/);
  assert.match(fn, /if next_status=current_status then return current_status; end if;/);
  assert.match(fn, /select status into current_status from public\.faqiri_orders where id=order_id for update/);
});

test("tracking states are constrained by order state and use idempotent row locking", async () => {
  const sql = await read("002_relationships_indexes_constraints.sql");
  const start = sql.indexOf("create or replace function public.faqiri_update_order_tracking");
  const end = sql.indexOf("revoke all on function public.faqiri_update_order_tracking", start);
  const fn = sql.slice(start, end);
  assert.match(fn, /from public\.faqiri_orders where id=order_id for update/);
  assert.match(fn, /when 'paid' then next_payment_status in \('paid','refunded'\)/);
  assert.match(fn, /when 'refunded' then next_payment_status='refunded'/);
  assert.match(fn, /current_order_status in \('cancelled','rejected'\)[\s\S]*invalid_terminal_order_payment_transition/);
  assert.match(fn, /when 'processing' then[\s\S]*old_fulfillment='shipped' and next_fulfillment_status='shipped'/);
  assert.match(fn, /when 'cancelled' then old_fulfillment='cancelled' and next_fulfillment_status='cancelled'/);
  assert.match(fn, /next_payment_status=old_payment and next_fulfillment_status=old_fulfillment then return/);
});

test("order creation and inventory adjustments serialize idempotency keys", async () => {
  const sql = await read("002_relationships_indexes_constraints.sql");
  assert.match(sql, /perform pg_advisory_xact_lock\(hashtextextended\(request_key,0\)\)/);
  assert.match(sql, /perform pg_advisory_xact_lock\(hashtextextended\(movement_key,0\)\)/);
});

test("public category response includes non-empty active descendant branches", async () => {
  const sql = await read("002_relationships_indexes_constraints.sql");
  assert.match(sql, /visible_tree[\s\S]*where c\.active and c\.parent_id is null[\s\S]*where c\.active/);
  assert.match(sql, /category_subtree[\s\S]*eligible_categories as \([\s\S]*select distinct s\.root_id as id[\s\S]*p\.status='published'[\s\S]*from visible_tree c join eligible_categories e on e\.id=c\.id/);
});

test("product image bucket is public-read and admin-write in every setup file", async () => {
  const [tables, storage] = await Promise.all([
    read("001_create_tables.sql"),
    read("004_create_storage_policies.sql"),
  ]);
  assert.match(tables, /'faqiri-product-images','faqiri-product-images',true,5242880/);
  assert.match(storage, /'faqiri-product-images','faqiri-product-images',true,5242880/);
  assert.match(storage, /for select to anon,authenticated using \(bucket_id='faqiri-product-images'\)/);
  for (const operation of ["insert", "update", "delete"]) {
    const policy = new RegExp("for " + operation + "[\\s\\S]*?faqiri_has_permission\\('products\\.images\\.write'\\)");
    assert.match(storage, policy);
  }
});

test("seed import contains exactly 42 drafts and nulls all corrupted Persian price notes", async () => {
  const sql = await read("007_import_42_verified_products.sql");
  assert.equal((sql.match(/^select [0-9]+,/gm) || []).length, 42);
  assert.equal((sql.match(/^select [0-9]+,.*?,null,[0-9]+,'\[/gm) || []).length, 42);
  assert.equal((sql.match(/false,'draft'/g) || []).length, 42);
  assert.match(sql, /on conflict \(legacy_id\) do nothing/);
  assert.doesNotMatch(sql, /[ÙÛØ](?:[A-Za-zÀ-ÿ]|\s)/u);
});

test("every product and image INSERT has matching balanced column and value counts", async () => {
  const sql = await read("007_import_42_verified_products.sql");
  const lines = sql.split(/\r?\n/);
  const counts = { products: 0, images: 0 };
  for (let index = 0; index < lines.length; index += 1) {
    const isProduct = lines[index].startsWith("insert into public.faqiri_products(");
    const isImage = lines[index].startsWith("insert into public.faqiri_product_images(");
    if (!isProduct && !isImage) continue;
    const columnsText = lines[index].slice(lines[index].indexOf("(") + 1, lines[index].lastIndexOf(")"));
    const valueLine = lines[index + 1];
    assert.match(valueLine, /^select /);
    const columns = splitSqlList(columnsText);
    const values = splitSqlList(valueLine.slice("select ".length));
    assert.equal(values.length, columns.length, isProduct ? "product INSERT column/value mismatch" : "image INSERT column/value mismatch");
    counts[isProduct ? "products" : "images"] += 1;
  }
  assert.equal(counts.products, 42);
  assert.equal(counts.images, 56);
  assert.match(sql, /\bbegin;/);
  assert.match(sql.trimEnd(), /commit;$/);
});

test("002 dependency comment names setup file 001", async () => {
  const sql = await read("002_relationships_indexes_constraints.sql");
  assert.match(sql.split(/\r?\n/, 2)[1], /supabase\/manual-setup\/001_create_tables\.sql/);
});
