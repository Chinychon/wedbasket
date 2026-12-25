import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { DEFAULT_LOCALE, LOCALES, LOCALE_CODES, ONLY_IN, asLocale, isLocale, localeFromPath } from "../src/lib/locales.ts";
import { localize, localeDate, localizeList, tr } from "../src/lib/localize.ts";
import { parityProblems } from "../scripts/i18n-parity.mjs";

const catalogs = Object.fromEntries(
  readdirSync("src/content/translations")
    .filter((name) => name.endsWith(".json"))
    .map((name) => [name.replace(/\.json$/, ""), JSON.parse(readFileSync(`src/content/translations/${name}`, "utf8"))]),
);

test("the locale registry is complete and consistent", () => {
  assert.equal(new Set(LOCALE_CODES).size, LOCALE_CODES.length);
  assert.ok(LOCALE_CODES.includes(DEFAULT_LOCALE));
  for (const item of LOCALES) {
    for (const field of ["code", "hreflang", "htmlLang", "ogLocale", "label", "short", "dir", "fonts"]) assert.ok(item[field], `${item.code}.${field}`);
    assert.ok(item.minWords > 0, item.code);
    assert.ok(["ltr", "rtl"].includes(item.dir), item.code);
  }
  for (const locales of Object.values(ONLY_IN)) for (const locale of locales) assert.ok(isLocale(locale), locale);
});

test("every translated locale has a catalog, and every catalog belongs to a locale", () => {
  for (const item of LOCALES) if (item.code !== "en" && item.code !== "zh") assert.ok(catalogs[item.code], `missing catalog for ${item.code}`);
  for (const code of Object.keys(catalogs)) assert.ok(isLocale(code), `catalog ${code}.json has no locale entry`);
});

test("locale from path and route params", () => {
  assert.equal(localeFromPath("/ms/faq/"), "ms");
  assert.equal(localeFromPath("/zh"), "zh");
  assert.equal(localeFromPath("/"), "en");
  assert.equal(localeFromPath("/msx/"), "en");
  assert.equal(asLocale("id"), "en");
  assert.equal(asLocale("ms"), "ms");
});

test("catalog entries keep every number, URL, email, placeholder, ++ and RM", () => {
  for (const [locale, entries] of Object.entries(catalogs)) {
    for (const [en, text] of Object.entries(entries)) {
      assert.deepEqual(parityProblems(en, text), [], `${locale}: ${en}`);
    }
  }
});

test("the parity check catches a changed fact", () => {
  assert.notDeepEqual(parityProblems("RM2,788 nett for 25 tables", "RM2,778 nett untuk 25 meja"), []);
  assert.notDeepEqual(parityProblems("from RM1,388++", "dari RM1,388+"), []);
  assert.notDeepEqual(parityProblems("Capacity: {note}.", "Kapasiti: {nota}."), []);
});

test("English and Chinese come from the pair; other locales from the catalog", () => {
  assert.equal(tr("en", "minimum {n} tables", "最低 {n} 席", { n: 20 }), "minimum 20 tables");
  assert.equal(tr("zh", "minimum {n} tables", "最低 {n} 席", { n: 20 }), "最低 20 席");
  const en = Object.keys(catalogs.ms).find((key) => key.includes("{") && !key.startsWith("month:"));
  assert.ok(en);
  const vars = Object.fromEntries([...en.matchAll(/\{(\w+)\}/g)].map((match) => [match[1], `<${match[1]}>`]));
  const out = tr("ms", en, "", vars);
  assert.ok(!/\{\w+\}/.test(out), out);
  assert.equal(localize("ms", { en: "Price index", zh: "价格索引" }), catalogs.ms["Price index"]);
  assert.deepEqual(localizeList("zh", { en: ["a", "b"], zh: ["甲"] }), ["甲"]);
  assert.equal(localeDate("ms", "published 12 March 2025"), "published 12 Mac 2025");
  assert.equal(localeDate("en", "12 March 2025"), "12 March 2025");
});
