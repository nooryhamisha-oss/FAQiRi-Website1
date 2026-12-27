import test from "node:test";
import assert from "node:assert/strict";
import { createCategoryPayload } from "../src/shop/categoryPayload.js";

test("new category payload trims names, generates its slug and preserves parent id", () => {
  const result = createCategoryPayload({
    name_fa: "  دسته آزمایشی  ",
    name_en: "  Test Category  ",
    parent_id: "decor",
    description_fa: "شرح",
    sort_order: "4",
    active: true,
  }, () => "12345678-0000-0000-0000-000000000000");

  assert.equal(result.id, "test-category-12345678");
  assert.equal(result.row.id, result.id);
  assert.equal(result.row.slug, "test-category-12345678");
  assert.equal(result.row.name_fa, "دسته آزمایشی");
  assert.equal(result.row.name_en, "Test Category");
  assert.equal(result.row.parent_id, "decor");
  assert.equal(result.row.sort_order, 4);
});

test("category payload requires a Persian name and falls back to it for English", () => {
  assert.throws(() => createCategoryPayload({ name_fa: "  " }), { message: "category_name_fa_required" });
  const result = createCategoryPayload({ name_fa: "دسته نو" }, () => "abcdef12-0000");
  assert.equal(result.row.name_en, "دسته نو");
  assert.equal(result.row.parent_id, null);
});
