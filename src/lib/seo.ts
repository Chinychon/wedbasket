import type { Metadata } from "next";
import { BRAND, siteUrl } from "./brand";
import type { Locale } from "./types";

type PageMeta = {
  locale: Locale;
  /** Path after the locale, e.g. "/banquets". "" for the home page. */
  path: string;
  /** The same page in the other locale, when its path differs (keyword pages). */
  pathOther?: string;
  title: string;
  description: string;
  /** Keep the page out of search results (empty categories, enquiry results). */
  noindex?: boolean;
  /** Use the title as-is, without the " · WedBasket" template. */
  absoluteTitle?: boolean;
  image?: string;
};

/** The URL of a page in a locale, relative to the site root. */
export function localePath(locale: Locale, path: string): string {
  return `/${locale}${path}`;
}

/**
 * Metadata for one page: canonical URL, hreflang alternates (en, zh-Hans,
 * x-default → English), Open Graph and Twitter cards. Every page uses this so
 * a filtered listing (/en/banquets?max=3000) still canonicalises to the list.
 */
export function pageMetadata({ locale, path, pathOther, title, description, noindex, absoluteTitle, image }: PageMeta): Metadata {
  const other: Locale = locale === "zh" ? "en" : "zh";
  const here = localePath(locale, path);
  const there = localePath(other, pathOther ?? path);
  const en = locale === "en" ? here : there;
  const zh = locale === "zh" ? here : there;
  const og = image ?? "/og.jpg";
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: here,
      languages: { en, "zh-Hans": zh, "x-default": en },
    },
    openGraph: {
      type: "website",
      siteName: locale === "zh" ? BRAND.zh : BRAND.en,
      locale: locale === "zh" ? "zh_CN" : "en_MY",
      alternateLocale: locale === "zh" ? ["en_MY"] : ["zh_CN"],
      url: here,
      title,
      description,
      images: [{ url: og, width: 1200, height: 630, alt: "" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [og] },
    robots: noindex ? { index: false, follow: true } : undefined,
  };
}

export function absoluteUrl(path: string): string {
  return `${siteUrl()}${path}`;
}

/** schema.org BreadcrumbList from [name, path] pairs. */
export function breadcrumbs(items: Array<[string, string]>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: absoluteUrl(path),
    })),
  };
}
