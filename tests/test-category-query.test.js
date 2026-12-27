import test from "node:test";
import assert from "node:assert/strict";
import { testCategoryQuery } from "../src/shop/testCategoryQuery.js";

test("test category lookup selects only diagnostic fields and matches either exact name", () => {
  const query = testCategoryQuery();
  assert.equal(query.get("select"), "id,name_fa,name_en,slug,active");
  assert.equal(query.get("or"), "(name_fa.eq.صنایع دستی آزمایشی,name_en.eq.Test Handicrafts)");
  assert.deepEqual([...query.keys()].sort(), ["or", "select"]);
});
