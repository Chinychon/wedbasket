import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { outletName, parsePrice } from "../scripts/import-compiled.mjs";

test("outlet names drop research notes and addresses", () => {
  assert.equal(outletName("Oriental Star", "EkoCheras Mall (Kuala Lumpur)"), "EkoCheras Mall");
  assert.equal(outletName("Dragon-i", "not stated"), "");
  assert.equal(outletName("Lai Ching Yuen", "Lai Ching Yuen, Kuala Lumpur"), "");
  assert.doesNotMatch(outletName("Ruyi", "Level 3, Jalan Example"), /jalan/i);
});

test("prices printed with a trailing currency or a nett note are read", () => {
  const pavilion = parsePrice("4,288 nett MYR per table");
  assert.equal(pavilion.amount, 4288);
  assert.equal(pavilion.basis, "nett");
  const plus = parsePrice("RM2,988++ per table (MYR 3,516 nett)");
  assert.equal(plus.amount, 2988);
});

test("the compiled catalogue keeps prices that can be compared", () => {
  const data = JSON.parse(readFileSync("data/compiled.json", "utf8"));
  const slugs = new Set(data.vendors.map((vendor) => vendor.slug));
  for (const pkg of data.packages) assert.ok(slugs.has(pkg.vendorSlug), pkg.id);
  for (const vendor of data.vendors) assert.doesNotMatch(vendor.name, /not stated|\(per |jalan /i, vendor.slug);
  const priced = data.packages.filter((pkg) => pkg.amount !== null || pkg.rangeLow !== null);
  assert.ok(priced.length / data.packages.length > 0.9, `${priced.length} of ${data.packages.length} priced`);
});
