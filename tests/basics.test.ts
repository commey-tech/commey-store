import assert from "node:assert/strict";
import { test } from "node:test";
import { displayPhone, money, normaliseGhanaPhone, slugify } from "../src/lib/format.ts";
import { hashPassword, verifyPassword } from "../src/lib/password.ts";
import { CATEGORY_TREE, PRODUCTS, ZONES } from "../src/lib/seed-data.ts";

test("Ghanaian phone numbers are recognised in every common form", () => {
  for (const n of ["024 123 4567", "0241234567", "+233 24 123 4567", "00233241234567", "233-24-123-4567", "241234567"]) assert.equal(normaliseGhanaPhone(n), "+233241234567");
  for (const n of ["", "12345", "+44 7700 900123", "024123456", "02412345678", "abc"]) assert.equal(normaliseGhanaPhone(n), null);
  assert.equal(displayPhone("+233241234567"), "+233 24 123 4567");
});
test("prices are shown in cedis", () => {
  assert.equal(money(128000), "GH₵1,280");
  assert.equal(money(4550), "GH₵45.50");
});
test("slugs are safe for addresses", () => assert.equal(slugify("  Café & Crème / Tee  "), "cafe-creme-tee"));
test("passwords verify and never match a different one", () => {
  const hash = hashPassword("correct horse");
  assert.ok(verifyPassword("correct horse", hash));
  assert.ok(!verifyPassword("wrong horse", hash));
  assert.ok(!hash.includes("correct"));
});
test("the starting catalogue is complete", () => {
  assert.ok(PRODUCTS.length >= 40);
  assert.equal(new Set(PRODUCTS.map((p) => slugify(p.name))).size, PRODUCTS.length);
  assert.equal(ZONES.length, 16);
  assert.deepEqual(Object.keys(CATEGORY_TREE), ["Shoes", "Clothing", "Accessories"]);
});
