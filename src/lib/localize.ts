import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Locale } from "./locales";

/**
 * Server-side text for every locale.
 *
 * Copy and data are written as an English and a Chinese string. English pages get `en`,
 * Chinese pages get `zh`, and any other locale gets the translation of the English string
 * from src/content/translations/<locale>.json, keyed by that exact English string.
 *
 * A string may hold {name} placeholders, filled from `vars` after the lookup, so one catalog
 * entry covers every venue name, amount or date. A placeholder value is inserted as is.
 *
 * When a translation is missing, the English string is used and the key is recorded in
 * .i18n/missing.jsonl. `node scripts/i18n.mjs check` fails the build on any recorded key.
 *
 * Client components cannot use this module (it reads files); they take their words from
 * the copy objects in src/lib/i18n.ts.
 */

export type Pair = { en: string; zh: string };
export type Vars = Record<string, string | number>;

const catalogs = new Map<string, Record<string, string>>();
const recorded = new Set<string>();

export const MISSING_FILE = join(process.cwd(), ".i18n", "missing.jsonl");

function catalogFor(locale: string): Record<string, string> {
  let found = catalogs.get(locale);
  if (!found) {
    const file = join(process.cwd(), "src", "content", "translations", `${locale}.json`);
    found = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Record<string, string>) : {};
    catalogs.set(locale, found);
  }
  return found;
}

function recordMissing(locale: string, en: string) {
  const key = `${locale}\u0000${en}`;
  if (recorded.has(key)) return;
  recorded.add(key);
  try {
    mkdirSync(join(process.cwd(), ".i18n"), { recursive: true });
    appendFileSync(MISSING_FILE, `${JSON.stringify({ locale, en })}\n`);
  } catch {
    // Recording is a build aid; a read-only file system must not break a render.
  }
}

function fill(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole));
}

/** The string for this locale, before placeholders are filled. */
export function lookup(locale: Locale, en: string, zh: string): string {
  if (locale === "en") return en;
  if (locale === "zh") return zh;
  // A pure layout template ("{name}: {origin} {bits}") has no words to translate.
  if (!/\p{L}/u.test(en.replace(/\{\w+\}/g, ""))) return en;
  const hit = catalogFor(locale)[en];
  if (typeof hit === "string" && hit.length) return hit;
  recordMissing(locale, en);
  return en;
}

/** tr(locale, "minimum {n} tables", "最低 {n} 席", { n: 20 }) */
export function tr(locale: Locale, en: string, zh: string, vars?: Vars): string {
  return fill(lookup(locale, en, zh), vars);
}

/** A data pair ({ en, zh }) for this locale: an area name, a vendor fact, an essay paragraph. */
export function localize(locale: Locale, pair: Pair, vars?: Vars): string {
  return tr(locale, pair.en, pair.zh, vars);
}

/** A data string that only exists in English (a vendor's capacity note with no Chinese line). */
export function fromEnglish(locale: Locale, en: string, zh = en): string {
  return tr(locale, en, zh);
}

const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/**
 * "12 March 2025" in a translated locale's month names, taken from its catalog
 * (key "month:March"). English and Chinese callers keep their own date wording.
 */
export function localeDate(locale: Locale, text: string): string {
  if (locale === "en" || locale === "zh") return text;
  return text.replace(/\b(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})\b/g, (_, day, month, year) => {
    if (!EN_MONTHS.includes(month)) return `${day} ${month} ${year}`;
    return `${day} ${lookup(locale, `month:${month}`, month)} ${year}`;
  });
}

/**
 * Paragraph lists: Chinese pages keep their own paragraphs (which need not match the English
 * ones one for one); other locales translate the English paragraphs.
 */
export function localizeList(locale: Locale, lists: { en: string[]; zh: string[] }): string[] {
  if (locale === "en") return lists.en;
  if (locale === "zh") return lists.zh;
  return lists.en.map((text) => lookup(locale, text, text));
}
