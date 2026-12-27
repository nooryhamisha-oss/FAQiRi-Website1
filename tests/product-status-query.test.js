import test from "node:test";
import assert from "node:assert/strict";
import { productStatusUpdateQuery } from "../src/shop/productStatusQuery.js";

const productId = "cba0c99b-3de7-4165-99bb-20342d0ea7a9";

test("publishing a draft scopes the update by id and a valid draft filter", () => {
  const { nextStatus, query } = productStatusUpdateQuery(productId, "active");
  assert.equal(nextStatus, "published");
  assert.equal(query.get("id"), `eq.${productId}`);
  assert.equal(query.get("status"), "eq.draft");
});

test("unpublishing a product scopes the update by id and a valid published filter", () => {
  const { nextStatus, query } = productStatusUpdateQuery(productId, "draft");
  assert.equal(nextStatus, "draft");
  assert.equal(query.get("id"), `eq.${productId}`);
  assert.equal(query.get("status"), "eq.published");
});

test("archiving scopes the update to published or draft rows without malformed filters", () => {
  const { nextStatus, query } = productStatusUpdateQuery(productId, "archived");
  assert.equal(nextStatus, "archived");
  assert.equal(query.get("id"), `eq.${productId}`);
  assert.equal(query.get("status"), "in.(draft,published)");
});
