import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parityProblems } from "../scripts/i18n-parity.mjs";

function packagesOnTheSite() {
  const published = JSON.parse(readFileSync("data/published.json", "utf8"));
  const compiled = JSON.parse(readFileSync("data/compiled.json", "utf8"));
  const packages = [...published.packages];
  for (const pkg of compiled.packages) {
    const duplicate = published.packages.some(
      (item) => item.vendorSlug === pkg.vendorSlug && item.amount != null && item.amount === pkg.amount && item.unit === pkg.unit,
    );
    if (!duplicate) packages.push(pkg);
  }
  return packages;
}

/** Notes that package pages print. "not stated" is replaced by the basis label instead. */
function renderedTaxNotes() {
  const notes = new Set();
  for (const pkg of packagesOnTheSite()) {
    const note = pkg.taxNote || "";
    if (!note || /^not stated$/i.test(note) || /what it adds is not stated/i.test(note)) continue;
    notes.add(note);
  }
  return [...notes].sort();
}

function taxNoteZh() {
  const source = readFileSync("src/lib/tax-notes.ts", "utf8");
  const match = source.match(/export const taxNoteZh: Record<string, string> = (\{[\s\S]*?\n\});/);
  assert.ok(match, "tax note map");
  return JSON.parse(match[1].replace(/,(\s*)}/, "$1}"));
}

test("every tax note a page prints has Chinese and Malay", () => {
  const zh = taxNoteZh();
  const ms = JSON.parse(readFileSync("src/content/translations/ms.json", "utf8"));
  const rendered = renderedTaxNotes();
  assert.deepEqual(Object.keys(zh).sort(), rendered);
  for (const en of rendered) {
    assert.notEqual(zh[en], en, en);
    assert.equal(typeof ms[en], "string", en);
    assert.deepEqual(parityProblems(en, zh[en]), [], `zh: ${en}`);
    assert.deepEqual(parityProblems(en, ms[en]), [], `ms: ${en}`);
  }
});
