#!/usr/bin/env node
/**
 * Build-time uniqueness check.
 * Pages below the word/CJK threshold, or with too much repeated template text,
 * are marked noindex and dropped from the sitemap.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(process.cwd(), "out");
const MIN_WORDS = 350;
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

function textOf(html) {
  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? html;
  return main
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function counts(text) {
  const cjk = (text.match(/[\u3400-\u9fff]/g) || []).length;
  const words = text
    .replace(/[\u3400-\u9fff]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  // Each Chinese character counts as one word. A page is Chinese when it has more characters than Latin words.
  return { cjk, words, score: words + cjk, zh: cjk > words };
}

function tokens(text, zh) {
  if (zh) return [...text.replace(/\s+/g, "")];
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}'’-]+/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function shingles(text, zh) {
  const parts = tokens(text, zh);
  const set = new Set();
  for (let i = 0; i + 8 <= parts.length; i += 1) set.add(parts.slice(i, i + 8).join(zh ? "" : " "));
  return set;
}

function templateRatio(mine, corpus, selfIndex) {
  if (!mine.size) return 1;
  let shared = 0;
  for (const item of mine) {
    let others = 0;
    for (let i = 0; i < corpus.length; i += 1) {
      if (i === selfIndex) continue;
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

const files = walk(root);
const pages = files.map((file) => {
  const html = readFileSync(file, "utf8");
  const text = textOf(html);
  const counted = counts(text);
  return { file, html, text, ...counted, shingle: shingles(text, counted.zh) };
});
const corpus = pages.map((page) => page.shingle);
const thin = [];

for (const page of pages) {
  const min = MIN_WORDS;
  const ratio = templateRatio(page.shingle, corpus, pages.indexOf(page));
  const skip = /\/(404|_not-found)(\.html|\/|$)/.test(page.file) || page.file.endsWith("/out/index.html") || page.file.endsWith("out/index.html");
  const fail = !skip && (page.score < min || ratio > MAX_TEMPLATE);
  if (fail) {
    thin.push({ file: page.file.replace(root, ""), score: page.score, ratio: Number(ratio.toFixed(3)), min });
    writeFileSync(page.file, forceNoindex(page.html));
  }
}

const sitemapPath = join(root, "sitemap.xml");
try {
  let sitemap = readFileSync(sitemapPath, "utf8");
  for (const item of thin) {
    const slug = item.file.replace(/\/index\.html$/, "/").replace(/\.html$/, "/");
    const needle = slug === "/index.html" ? "/" : slug;
    sitemap = sitemap.replace(new RegExp(`<url>\\s*<loc>[^<]*${needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[^<]*</loc>[\\s\\S]*?</url>`, "g"), "");
  }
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
