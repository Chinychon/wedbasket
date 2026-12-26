import type { MetadataRoute } from "next";
import { AREAS } from "@/lib/areas";
import { catalog } from "@/lib/catalog";
import { ONLY_IN } from "@/lib/language-paths";
import { LOCALE_CODES } from "@/lib/locales";
import { canonical } from "@/lib/site";
import { BANDS, bandRows } from "./[locale]/guides/budget-per-table/page";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const locales = LOCALE_CODES;
  const staticPaths = [
    "/",
    "/banquets/",
    "/hotels/",
    "/restaurants/",
    "/bridal/",
    "/photographers/",
    "/church/",
    "/tea-ceremony/",
    "/guo-da-li/",
    "/cars/",
    "/guides/prices/",
    "/guides/budget-per-table/",
    "/guides/wedding-banquet-price-per-table-kl/",
    "/vendors/",
    "/prices/",
    "/faq/",
    "/credits/",
    "/sources/",
    "/enquire/",
  ];
  const areas = Object.keys(AREAS).filter(
    (area) => area !== "singapore" && area !== "klang-valley" && catalog().vendors.some((vendor) => vendor.areaSlug === area),
  );
  const bands = BANDS.filter((band) => bandRows(band.slug).length >= 3).map((band) => band.slug);
  const urls = [
    canonical("/"),
    ...locales.flatMap((locale) => staticPaths.map((path) => canonical(`/${locale}${path === "/" ? "/" : path}`))),
    ...Object.entries(ONLY_IN).flatMap(([path, only]) => only.map((locale) => canonical(`/${locale}${path}`))),
    ...locales.flatMap((locale) => areas.map((area) => canonical(`/${locale}/banquets/${area}/`))),
    ...locales.flatMap((locale) => bands.map((band) => canonical(`/${locale}/prices/${band}/`))),
    ...locales.flatMap((locale) => catalog().vendors.map((vendor) => canonical(`/${locale}/vendors/${vendor.slug}/`))),
    ...locales.flatMap((locale) =>
      catalog()
        .packages.filter((pkg) => !pkg.id.startsWith("compiled-"))
        .map((pkg) => canonical(`/${locale}/packages/${pkg.id}/`)),
    ),
  ];
  return urls.map((url) => ({ url, changeFrequency: "weekly", priority: locales.some((locale) => url.endsWith(`/${locale}/`)) ? 1 : 0.6 }));
}
