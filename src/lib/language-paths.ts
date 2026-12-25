import { AREAS } from "./areas";
import { catalog, isBanquetVenue } from "./catalog";
import { LOCALE_CODES, ONLY_IN } from "./locales";

export { ONLY_IN };

const BANDS = [
  { slug: "under-2500", min: 0, max: 2499 },
  { slug: "2500-3499", min: 2500, max: 3499 },
  { slug: "3500-4499", min: 3500, max: 4499 },
  { slug: "4500-plus", min: 4500, max: 99999 },
];

function bandCount(min: number, max: number): number {
  const data = catalog();
  return data.vendors.filter((vendor) => isBanquetVenue(vendor)).filter((vendor) => {
    const prices = data.packages.filter(
      (pkg) => pkg.vendorSlug === vendor.slug && pkg.unit === "per_table" && pkg.amount != null && !pkg.stale && !pkg.secondary,
    );
    const lead = prices.sort((a, b) => a.amount! - b.amount!)[0];
    return Boolean(lead && lead.amount! >= min && lead.amount! <= max);
  }).length;
}

const STATIC_PATHS = [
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

/** Every built locale path. The Kuala Lumpur price guide exists only in Chinese. */
export function localizedPaths(): string[] {
  const areas = Object.keys(AREAS).filter(
    (area) => area !== "singapore" && area !== "klang-valley" && catalog().vendors.some((vendor) => vendor.areaSlug === area),
  );
  const bands = BANDS.filter((band) => bandCount(band.min, band.max) >= 3).map((band) => `/prices/${band.slug}/`);
  const everywhere = [
    ...STATIC_PATHS,
    ...areas.map((area) => `/banquets/${area}/`),
    ...bands,
    ...catalog().vendors.map((vendor) => `/vendors/${vendor.slug}/`),
    ...catalog()
      .packages.filter((pkg) => !pkg.id.startsWith("compiled-"))
      .map((pkg) => `/packages/${pkg.id}/`),
  ];
  return [
    ...everywhere.flatMap((path) => LOCALE_CODES.map((locale) => `/${locale}${path === "/" ? "/" : path}`)),
    ...Object.entries(ONLY_IN).flatMap(([path, locales]) => locales.map((locale) => `/${locale}${path}`)),
  ];
}
