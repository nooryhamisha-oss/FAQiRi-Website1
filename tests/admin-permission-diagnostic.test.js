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

test("decor category gets a Persian-only label fallback without changing category data", () => {
  const category = { id: "decor", name_en: "Decorative Products", name_fa: null };
  assert.equal(adminCategoryLabel(category, "fa"), "\u0645\u062d\u0635\u0648\u0644\u0627\u062a \u062a\u0632\u0626\u06cc\u0646\u06cc");
  assert.equal(adminCategoryLabel(category, "en"), "Decorative Products");
  assert.equal(category.name_fa, null);
});
