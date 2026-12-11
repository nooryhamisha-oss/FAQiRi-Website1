import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

import { buildCheckoutMessage, normalizeNumber, waUrl } from "../src/shop/whatsapp.js";
import { lineTotal } from "../src/shop/pricing.js";
import { T } from "../src/shop/i18n.js";

const require = createRequire(import.meta.url);
const { products, settings } = require("../src/shop/seed.json");

for (const lang of ["en", "fa"]) {
  test(`WhatsApp checkout uses the store destination and complete ${lang} message`, () => {
    const product = products.find((item) => item.id === 14);
    const lines = [{ p: product, qty: 2 }];
    const customer = { name: "Test Customer", phone: "+93700123456", district: "Central", address: "Street 5" };
    const province = { en: "Balkh", fa: "بلخ" };
    const message = buildCheckoutMessage({
      lang,
      t: T[lang],
      customer,
      province,
      lines,
      num: (value) => String(value),
      money: (value) => `${value} ${T[lang].afn}`,
    });
    const url = new URL(waUrl(settings.whatsapp, message));

    assert.equal(url.origin + url.pathname, "https://wa.me/93706673585");
    assert.equal(normalizeNumber(customer.phone), "93700123456");
    assert.equal(url.searchParams.get("text"), message);
    assert.match(message, new RegExp(String(product.id)));
    assert.ok(message.includes(product.name[lang]));
    assert.ok(message.includes(customer.name));
    assert.ok(message.includes(customer.phone));
    assert.ok(message.includes("Street 5"));
    assert.ok(message.includes(String(product.price)));
    assert.ok(message.includes(String(lineTotal(product, 2))));
  });
}

test("the checkout destination uses the current store WhatsApp setting", () => {
  assert.equal(settings.whatsapp, "93706673585");
  assert.equal(normalizeNumber(settings.whatsapp), "93706673585");
});
