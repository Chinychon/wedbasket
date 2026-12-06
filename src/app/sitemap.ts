import type { MetadataRoute } from "next";
import { AREAS } from "@/lib/areas";
import { catalog } from "@/lib/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const locales = ["en", "zh"];
  const paths = ["", "/banquets", "/bridal", "/guides/prices", "/guides/wedding-banquet-price-per-table-kl", "/guides/jilongpo-hunyan-jiage", "/enquire", "/about"];
  const categories = ["church", "rom", "tea-ceremony", "guo-da-li", "cars", "gowns", "planners"];
  const urls = [
    ...locales.flatMap((locale) => paths.map((path) => `${base}/${locale}${path}`)),
    ...locales.flatMap((locale) => Object.keys(AREAS).map((area) => `${base}/${locale}/banquets/${area}`)),
    ...locales.flatMap((locale) => catalog().vendors.map((vendor) => `${base}/${locale}/vendors/${vendor.slug}`)),
    ...locales.flatMap((locale) => categories.map((slug) => `${base}/${locale}/categories/${slug}`)),
  ];
  return urls.map((url) => ({ url, changeFrequency: "weekly", priority: url.endsWith("/en") || url.endsWith("/zh") ? 1 : 0.7 }));
}
