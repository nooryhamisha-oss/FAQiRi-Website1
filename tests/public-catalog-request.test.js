import test from "node:test";
import assert from "node:assert/strict";
import { createPublicCatalogRequest } from "../src/shop/publicCatalogRequest.js";

test("public catalog request executes faqiri_public_catalog and receives a PromiseLike response", async () => {
  const expected = {
    data: { products: [{ id: 7, status: "published" }], categories: [], settings: { currency: "AFN" } },
    error: null,
    status: 200,
  };
  let cleaned = false;
  const request = createPublicCatalogRequest("faqiri_public_catalog", (rpcName) => {
    assert.equal(rpcName, "faqiri_public_catalog");
    return { then(resolve) { resolve(expected); } };
  }, () => { cleaned = true; });

  assert.deepEqual(await request, expected);
  assert.equal(cleaned, true);
});
