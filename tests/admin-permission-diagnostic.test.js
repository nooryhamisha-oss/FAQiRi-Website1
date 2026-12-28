import test from "node:test";
import assert from "node:assert/strict";
import { summarizeAdminPermissionChecks } from "../src/shop/adminPermissionDiagnostic.js";
import { adminCategoryLabel } from "../src/shop/adminCategoryLabel.js";

test("admin permission diagnostic exposes only the three requested booleans", () => {
  assert.deepEqual(summarizeAdminPermissionChecks({
    "products.manage": true,
    "products.images.write": false,
    "products.publish": true,
    "dashboard.read": true,
  }), {
    "products.manage": true,
    "products.images.write": false,
    "products.publish": true,
  });
});

test("admin category labels are localized without changing stored category data", () => {
  const categories = [
    { id: "electronics", name_en: "Electronics & Appliances", name_fa: null, expectedFa: "الکترونیک و لوازم برقی" },
    { id: "care", name_en: "Care, Medical & Sports", name_fa: null, expectedFa: "مراقبت، طبی و ورزشی" },
    { id: "decor", name_en: "Decorative Products", name_fa: null, expectedFa: "وسایل تزئینی" },
    { id: "beauty", name_en: "Beauty & Hygiene", name_fa: null, expectedFa: "زیبایی و بهداشت" },
    { id: "home", name_en: "Home & Miscellaneous", name_fa: null, expectedFa: "خانه و متفرقه" },
  ];

  for (const category of categories) {
    assert.equal(adminCategoryLabel(category, "fa"), category.expectedFa);
    assert.equal(adminCategoryLabel(category, "en"), category.name_en);
    assert.equal(category.name_fa, null);
  }
});

test("admin category labels prefer stored translations and never show English as Persian fallback", () => {
  const custom = { id: "custom", name_en: "Custom English", name_fa: "نام فارسی" };
  assert.equal(adminCategoryLabel(custom, "fa"), "نام فارسی");
  assert.equal(adminCategoryLabel(custom, "en"), "Custom English");
  assert.equal(adminCategoryLabel({ id: "electronics", name_en: "Electronics & Appliances", name_fa: "Electronics & Appliances" }, "fa"), "الکترونیک و لوازم برقی");
  assert.equal(adminCategoryLabel({ id: "other", name_en: "Other English" }, "fa"), "دسته‌بندی (other)");
});
