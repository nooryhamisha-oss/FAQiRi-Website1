import test from "node:test";
import assert from "node:assert/strict";
import { productDuplicateQuery, productSlugForPersianName } from "../src/shop/productDuplicateQuery.js";

test("duplicate lookup is scoped to the exact trimmed Persian product name", () => {
  const query = productDuplicateQuery("  محصول آزمایشی  ");
  assert.equal(query.get("select"), "id");
  assert.equal(query.get("name_fa"), "eq.محصول آزمایشی");
  assert.equal(query.get("limit"), "1");
});

test("same normalized Persian name produces the same unique product slug", () => {
  assert.equal(productSlugForPersianName("نام  محصول"), productSlugForPersianName(" نام محصول "));
  assert.notEqual(productSlugForPersianName("محصول اول"), productSlugForPersianName("محصول دوم"));
});
