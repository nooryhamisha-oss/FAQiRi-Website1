import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

import { localized } from "../src/shop/localized.js";
import { lineTotal, minQty } from "../src/shop/pricing.js";
import { createOrderIntent, productDetailsPath } from "../src/shop/order-intent.js";
import { SHOP_UI } from "../src/shop/ui-i18n.js";
import { T } from "../src/shop/i18n.js";

const require = createRequire(import.meta.url);
const products = require("../src/shop/seed.json").products;
// Keep these examples tied to products present in the current seed catalog.
const cases = [3, 14, 35].map((id) => products.find((product) => product.id === id));

test("product details and order paths keep each selected product id", () => {
  for (const product of cases) {
    assert.equal(productDetailsPath(product.id), `/product/${product.id}`);
    const intent = createOrderIntent([], product);
    assert.equal(intent.path, `/order/${product.id}`);
    assert.equal(intent.state.productId, product.id);
    assert.deepEqual(intent.cart, [{ id: product.id, qty: minQty(product) }]);
  }
});

test("order cards keep labels, localized product names, and AFN in both languages", () => {
  for (const lang of ["en", "fa"]) {
    assert.equal(SHOP_UI[lang].orderNow, lang === "en" ? "Order now" : "ثبت سفارش");
    assert.equal(SHOP_UI[lang].details, lang === "en" ? "Product details" : "جزئیات محصول");
    assert.ok(T[lang].afn);
    for (const product of cases) assert.ok(localized(product.name, lang));
  }
});

test("order intent preserves existing quantities, minimums, and package pricing", () => {
  const regular = cases[0];
  const bundle = cases[1];
  const minimumOrder = cases[2];
  const intent = createOrderIntent([{ id: regular.id, qty: 2 }], regular);

  assert.deepEqual(intent.cart, [{ id: regular.id, qty: 2 }]);
  assert.equal(minQty(minimumOrder), 3);
  assert.equal(lineTotal(bundle, 2), bundle.deal.price);
  assert.equal(lineTotal(minimumOrder, minQty(minimumOrder)), minimumOrder.price * 3);
});

test("out-of-stock products cannot start a new order", () => {
  assert.equal(createOrderIntent([], { ...cases[0], inStock: false }), null);
});
