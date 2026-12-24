import type { Metadata } from "next";
import { localizedPaths } from "./language-paths";
import { pageExists } from "./language-switch";
import { allowIndex, canonical, siteUrl } from "./site";
import type { Locale } from "./types";

export function pageMeta({
  locale,
  path,
  title,
  description,
  image = "/editorial/venue.jpg",
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  image?: string;
}): Metadata {
  const url = canonical(`/${locale}${path}`);
  const languages: Record<string, string> = {};
  const paths = localizedPaths();
  if (pageExists("en", path, paths)) languages.en = canonical(`/en${path}`);
  if (pageExists("zh", path, paths)) languages["zh-Hans"] = canonical(`/zh${path}`);
  languages["x-default"] = languages.en ?? languages["zh-Hans"] ?? url;
  const robots = allowIndex() ? { index: true, follow: true } : { index: false, follow: false };
  return {
    title,
    description,
    robots,
    alternates: {
      canonical: url,
      languages,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "WedBasket 婚篮",
      locale: locale === "zh" ? "zh_CN" : "en_MY",
      images: [{ url: `${siteUrl()}${image}`, alt: title }],
    },
  };
}
