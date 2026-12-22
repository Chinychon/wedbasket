import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { extractSource } from "./extract.ts";
import { decideRobots } from "./robots.ts";
import { validateDraft } from "./validate.ts";

test("InterContinental brochure prices match the printed lines", () => {
  const text = readFileSync("data/snapshots/ickl-brochure-pdf/text.txt", "utf8");
  const packages = extractSource("ickl-brochure-pdf", text);
  assert.deepEqual(
    packages.map((pkg) => pkg.amount),
    [3888, 4088, 4588],
  );
  assert.equal(packages.every((pkg) => pkg.basis === "nett" && pkg.fromPrice), true);
});

test("a per-table price outside the sanity range is rejected", () => {
  const result = validateDraft(
    {
      vendorSlug: "example",
      key: "x",
      name: "x",
      amount: 50,
      currency: "MYR",
      unit: "per_table",
      basis: "nett",
      fromPrice: false,
      inclusions: [],
      tags: [],
    },
    "2026-12-06",
    "2026-12-06",
  );
  assert.equal(result.ok, null);
  assert.equal(result.issues.length, 1);
});

test("robots.txt disallow is respected", () => {
  const decision = decideRobots("User-agent: *\nDisallow: /private\n", 200, "https://example.com/private/menu");
  assert.equal(decision.allowed, false);
  const open = decideRobots("User-agent: *\nDisallow:\n", 200, "https://example.com/weddings");
  assert.equal(open.allowed, true);
});

test("a bullet wrapped onto an indented line is joined back", async () => {
  const { bulletLines } = await import("./util.ts");
  const lines = bulletLines("• One night stay with breakfast at the\n  COLLECTION Club Lounge\n• Parking\n  Ballroom heading");
  assert.deepEqual(lines, ["One night stay with breakfast at the COLLECTION Club Lounge", "Parking"]);
});
