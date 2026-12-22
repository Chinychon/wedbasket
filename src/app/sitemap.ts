import type { MetadataRoute } from "next";
import { KEYWORD_PATH } from "@/components/keyword-guide";
import { liveAreas } from "@/lib/areas";
import { siteUrl } from "@/lib/brand";
import { CATEGORY_SLUGS, categoryIndexable } from "@/lib/categories";
import { catalog } from "@/lib/catalog";

type Pair = { en: string; zh: string; priority: number };

const same = (path: string, priority: number): Pair => ({ en: path, zh: path, priority });

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const data = catalog();
  const lastModified = new Date(data.generatedAt);
  const pairs: Pair[] = [
    same("", 1),
    same("/banquets", 0.9),
    same("/bridal", 0.7),
    same("/guides/prices", 0.8),
    same("/enquire", 0.5),
    same("/about", 0.4),
    same("/privacy", 0.2),
    ...liveAreas().map((area) => same(`/banquets/${area}`, 0.8)),
    ...data.vendors.map((vendor) => same(`/vendors/${vendor.slug}`, 0.7)),
    ...CATEGORY_SLUGS.filter(categoryIndexable).map((slug) => same(`/categories/${slug}`, 0.5)),
  ];
  const entries: MetadataRoute.Sitemap = [];
  for (const pair of pairs) {
    const languages = { en: `${base}/en${pair.en}`, "zh-Hans": `${base}/zh${pair.zh}` };
    entries.push({ url: languages.en, lastModified, priority: pair.priority, alternates: { languages } });
    entries.push({ url: languages["zh-Hans"], lastModified, priority: pair.priority, alternates: { languages } });
  }
  // The keyword guides exist once per language, under different paths.
  const guide = { en: `${base}/en${KEYWORD_PATH.en}`, "zh-Hans": `${base}/zh${KEYWORD_PATH.zh}` };
  entries.push({ url: guide.en, lastModified, priority: 0.9, alternates: { languages: guide } });
  entries.push({ url: guide["zh-Hans"], lastModified, priority: 0.9, alternates: { languages: guide } });
  return entries;
}
