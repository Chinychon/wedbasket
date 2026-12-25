import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DEFAULT_LOCALE, LOCALES, ONLY_IN } from "../src/lib/locales.ts";

const root = join(process.cwd(), "out");

// Pages built in some languages only (ONLY_IN). Next also emits them under the other
// locales; remove those copies.
function walk(dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) files.push(...walk(path));
    else if (name.endsWith(".html")) files.push(path);
  }
  return files;
}

const prefixes = LOCALES.filter((item) => item.code !== DEFAULT_LOCALE);
for (const file of walk(root)) {
  const locale = prefixes.find((item) => file.includes(`/${item.code}/`) || file.endsWith(`/${item.code}.html`));
  if (!locale) continue;
  const html = readFileSync(file, "utf8");
  const attrs = `<html lang="${locale.htmlLang}"${locale.dir === "rtl" ? ' dir="rtl"' : ""}`;
  writeFileSync(file, html.replace('<html lang="en"', attrs));
}

const removed = [];
for (const [path, only] of Object.entries(ONLY_IN)) {
  for (const item of LOCALES) {
    if (only.includes(item.code)) continue;
    const dir = join(root, item.code, ...path.split("/").filter(Boolean));
    if (existsSync(dir) || existsSync(`${dir}.html`)) removed.push(`/${item.code}${path}`);
    rmSync(dir, { recursive: true, force: true });
    rmSync(`${dir}.html`, { force: true });
  }
}
console.log(`set html lang for ${prefixes.map((item) => item.htmlLang).join(", ")}; removed ${removed.join(", ") || "nothing"}`);
