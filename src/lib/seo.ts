import type { Metadata } from "next";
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
  const en = canonical(`/en${path}`);
  const zh = canonical(`/zh${path}`);
  const robots = allowIndex() ? { index: true, follow: true } : { index: false, follow: false };
  return {
    title,
    description,
    robots,
    alternates: {
      canonical: url,
      languages: { en, "zh-Hans": zh, "x-default": en },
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
