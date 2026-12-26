import type { Metadata } from "next";
import { localizedPaths } from "./language-paths";
import { pageExists } from "./language-switch";
import { allowIndex, canonical, siteUrl } from "./site";
import { DEFAULT_LOCALE, LOCALES, localeInfo, type Locale } from "./locales";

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
  for (const item of LOCALES) {
    if (pageExists(item.code, path, paths)) languages[item.hreflang] = canonical(`/${item.code}${path}`);
  }
  // x-default points at the English page, or at the first language the page exists in.
  const fallback = [localeInfo(DEFAULT_LOCALE), ...LOCALES].find((item) => languages[item.hreflang]);
  languages["x-default"] = fallback ? languages[fallback.hreflang] : url;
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
      locale: localeInfo(locale).ogLocale,
      images: [{ url: `${siteUrl()}${image}`, alt: title }],
    },
  };
}
