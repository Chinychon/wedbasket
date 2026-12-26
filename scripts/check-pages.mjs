#!/usr/bin/env node
/**
 * Build-time uniqueness check.
 * Tokens: each CJK character is one token, each Latin or digit run is one token,
 * and punctuation is ignored. A page fails under its locale's minWords (350 for English,
 * Chinese and Malay; a CJK character counts as one word; see src/lib/locales.ts) or when
 * more than 40% of its 8-token runs also appear on 5 or more other pages. Failing pages
 * are marked noindex and dropped from the sitemap by exact path.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DEFAULT_LOCALE, localeFromPath, localeInfo } from "../src/lib/locales.ts";

const root = join(process.cwd(), "out");
const MIN_WORDS = localeInfo(DEFAULT_LOCALE).minWords;

function minWordsFor(path) {
  return localeInfo(localeFromPath(path)).minWords ?? MIN_WORDS;
}
const MAX_TEMPLATE = 0.4;
const OTHER_PAGES = 5;

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else if (name.endsWith(".html")) files.push(path);
  }
  return files;
}

function stripHidden(html) {
  let text = html;
  const hidden = /<([a-z0-9]+)([^>]*\s(?:hidden|aria-hidden=(?:"true"|'true'))[^>]*)>[\s\S]*?<\/\1>/gi;
  for (let i = 0; i < 8; i += 1) {
    const next = text.replace(hidden, " ");
    if (next === text) break;
    text = next;
  }
  return text.replace(/<input\b[^>]*\btype=(?:"hidden"|'hidden')[^>]*>/gi, " ");
}

function textOf(html) {
  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? html;
  const visible = stripHidden(main)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<header[\s\S]*?<\/header>/gi, " ")
    .replace(/<aside[\s\S]*?<\/aside>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ");
  return visible
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokens(text) {
  return text.match(/[\u3400-\u9fff]|[A-Za-z0-9]+/g) || [];
}

function counts(text) {
  const parts = tokens(text);
  const cjk = parts.filter((part) => /^[\u3400-\u9fff]$/.test(part)).length;
  return { score: parts.length, zh: cjk > parts.length - cjk };
}

function shingles(text) {
  const parts = tokens(text);
  const set = new Set();
  for (let i = 0; i + 8 <= parts.length; i += 1) set.add(parts.slice(i, i + 8).join("\u0001"));
  return set;
}

// English and Chinese pages are compared with each other, as before. A translated locale's
// page is compared with its own locale's pages and the English ones (one other language, as
// for English and Chinese), and never counts against an English or Chinese page.
const AUTHORED = new Set(["en", "zh"]);

function comparable(locale, other) {
  return AUTHORED.has(locale) ? AUTHORED.has(other) : other === locale || other === DEFAULT_LOCALE;
}

function templateRatio(mine, corpus, selfIndex, locales) {
  if (!mine.size) return 1;
  let shared = 0;
  const own = locales[selfIndex];
  for (const item of mine) {
    let others = 0;
    for (let i = 0; i < corpus.length; i += 1) {
      if (i === selfIndex || !comparable(own, locales[i])) continue;
      if (corpus[i].has(item)) others += 1;
      if (others >= OTHER_PAGES) break;
    }
    if (others >= OTHER_PAGES) shared += 1;
  }
  return shared / mine.size;
}

function forceNoindex(html) {
  if (/name="robots"/i.test(html)) {
    return html.replace(/<meta[^>]*name="robots"[^>]*>/i, '<meta name="robots" content="noindex, nofollow"/>');
  }
  return html.replace("</head>", '<meta name="robots" content="noindex, nofollow"/></head>');
}

function pagePath(file) {
  const slug = file.replace(root, "").replace(/\/index\.html$/, "/").replace(/\.html$/, "/");
  return slug.startsWith("/") ? slug : `/${slug}`;
}

const files = walk(root);
const pages = files.map((file) => {
  const html = readFileSync(file, "utf8");
  const text = textOf(html);
  return { file, html, text, ...counts(text), shingle: shingles(text) };
});
const corpus = pages.map((page) => page.shingle);
const locales = pages.map((page) => localeFromPath(pagePath(page.file)));
const thin = [];

for (const page of pages) {
  const ratio = templateRatio(page.shingle, corpus, pages.indexOf(page), locales);
  const path = pagePath(page.file);
  const skip = path === "/" || /^\/(404|_not-found)\//.test(path);
  const min = minWordsFor(path);
  const fail = !skip && (page.score < min || ratio > MAX_TEMPLATE);
  if (fail) {
    thin.push({ file: page.file.replace(root, ""), path: pagePath(page.file), score: page.score, ratio: Number(ratio.toFixed(3)), min });
    writeFileSync(page.file, forceNoindex(page.html));
  }
}

const thinPaths = new Set(thin.map((item) => item.path));
const sitemapPath = join(root, "sitemap.xml");
try {
  let sitemap = readFileSync(sitemapPath, "utf8");
  sitemap = sitemap.replace(/<url>[\s\S]*?<\/url>/g, (block) => {
    const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
    if (!loc) return block;
    let path = "/";
    try {
      path = new URL(loc).pathname;
    } catch {
      return block;
    }
    if (!path.endsWith("/")) path += "/";
    return thinPaths.has(path) ? "" : block;
  });
  writeFileSync(sitemapPath, sitemap);
  writeFileSync(
    join(root, "sitemap-index.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${(process.env.SITE_URL || "https://wedbasket-preview.chin-gabriel.workers.dev").replace(/\/$/, "")}/sitemap.xml</loc></sitemap></sitemapindex>\n`,
  );
} catch {
  // sitemap is optional during a partial build
}

writeFileSync(join(process.cwd(), "data", "page-check.json"), JSON.stringify({ checked: pages.length, thin }, null, 2));
console.log(`checked ${pages.length} pages, thin ${thin.length}`);
for (const item of thin) console.log(`thin ${item.file} score=${item.score} template=${item.ratio}`);
