import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// Checks on the generated catalogue that the site reads (data/published.json).
const data = JSON.parse(readFileSync("data/published.json", "utf8"));

test("every package belongs to a listed vendor and is approved", () => {
  const slugs = new Set(data.vendors.map((vendor: { slug: string }) => vendor.slug));
  for (const pkg of data.packages) {
    assert.ok(slugs.has(pkg.vendorSlug), pkg.id);
    assert.equal(pkg.reviewStatus, "approved", pkg.id);
    assert.ok(/^https:\/\//.test(pkg.sourceUrl), pkg.id);
  }
});

test("package ids and vendor slugs are unique", () => {
  const ids = data.packages.map((pkg: { id: string }) => pkg.id);
  assert.equal(new Set(ids).size, ids.length);
  const slugs = data.vendors.map((vendor: { slug: string }) => vendor.slug);
  assert.equal(new Set(slugs).size, slugs.length);
});

test("no inclusion is cut off mid-sentence by a PDF line wrap", () => {
  for (const pkg of data.packages) {
    for (const line of pkg.inclusions) {
      assert.doesNotMatch(line, /\b(the|a|an|and|or|of|for|with|to|at|in|per)$/i, `${pkg.id}: ${line}`);
    }
  }
});

test("vendor websites are https", () => {
  for (const vendor of data.vendors) assert.ok(/^https:\/\//.test(vendor.website), vendor.slug);
});
