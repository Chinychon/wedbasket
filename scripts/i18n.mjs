#!/usr/bin/env node
/**
 * Translation catalog tooling. Catalogs live in src/content/translations/<locale>.json and map
 * an exact English string (with any {placeholders}) to its translation.
 *
 *   node scripts/i18n.mjs reset     clear the record of missing strings (run before next build)
 *   node scripts/i18n.mjs check     fail if the build recorded a missing string, or if any
 *                                   catalog entry breaks a fact (numbers, URLs, ++, RM, ...)
 *   node scripts/i18n.mjs missing   write .i18n/missing.<locale>.json, ready for a translator
 *   node scripts/i18n.mjs parity    only the fact check on the catalogs (no build needed)
 *
 * The record (.i18n/missing.jsonl) is written by src/lib/localize.ts while pages render.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LOCALES } from "../src/lib/locales.ts";
import { parityProblems } from "./i18n-parity.mjs";

const root = process.cwd();
const dir = join(root, ".i18n");
const recordFile = join(dir, "missing.jsonl");
const catalogDir = join(root, "src", "content", "translations");
const translated = LOCALES.filter((item) => item.code !== "en" && item.code !== "zh").map((item) => item.code);

function catalog(locale) {
  const file = join(catalogDir, `${locale}.json`);
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
}

function recorded() {
  if (!existsSync(recordFile)) return new Map();
  const byLocale = new Map();
  for (const line of readFileSync(recordFile, "utf8").split("\n")) {
    if (!line.trim()) continue;
    const { locale, en } = JSON.parse(line);
    if (catalog(locale)[en]) continue; // filled since the build
    if (!byLocale.has(locale)) byLocale.set(locale, new Set());
    byLocale.get(locale).add(en);
  }
  return byLocale;
}

function parity() {
  const problems = [];
  for (const locale of translated) {
    for (const [en, text] of Object.entries(catalog(locale))) {
      for (const problem of parityProblems(en, text)) problems.push(`${locale}: ${problem}\n    en: ${en}\n    ${locale}: ${text}`);
    }
  }
  return problems;
}

const command = process.argv[2] || "check";

if (command === "reset") {
  rmSync(recordFile, { force: true });
  console.log("i18n: cleared the missing-string record");
} else if (command === "missing") {
  mkdirSync(dir, { recursive: true });
  const missing = recorded();
  for (const locale of translated) {
    const keys = [...(missing.get(locale) ?? [])].sort();
    const file = join(dir, `missing.${locale}.json`);
    writeFileSync(file, `${JSON.stringify(Object.fromEntries(keys.map((key) => [key, ""])), null, 2)}\n`);
    console.log(`i18n: ${keys.length} missing ${locale} strings -> ${file.replace(`${root}/`, "")}`);
  }
} else if (command === "parity") {
  const problems = parity();
  for (const problem of problems) console.error(problem);
  console.log(`i18n: ${problems.length} fact mismatches in ${translated.join(", ")} catalogs`);
  if (problems.length) process.exit(1);
} else if (command === "check") {
  const missing = recorded();
  let failed = false;
  for (const [locale, keys] of missing) {
    failed = true;
    console.error(`i18n: ${keys.size} ${locale} strings have no translation. Run \`npm run i18n:missing\` and fill .i18n/missing.${locale}.json into src/content/translations/${locale}.json:`);
    for (const key of [...keys].sort()) console.error(`  - ${JSON.stringify(key)}`);
  }
  const problems = parity();
  for (const problem of problems) console.error(problem);
  if (problems.length) failed = true;
  for (const locale of translated) console.log(`i18n: ${locale} catalog has ${Object.keys(catalog(locale)).length} entries`);
  if (failed) process.exit(1);
  console.log("i18n: every rendered string is translated and every catalog entry keeps its facts");
} else {
  console.error(`unknown command ${command}`);
  process.exit(2);
}
