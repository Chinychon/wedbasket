import { catalog, sourceFor } from "./catalog";
import type { PackagePrice, Vendor } from "./types";
import type { CardPrice } from "@/components/vendor-card";

export function leadFor(vendor: Vendor): PackagePrice | null {
  const packages = catalog()
    .packages.filter(
      (pkg) =>
        pkg.vendorSlug === vendor.slug &&
        (pkg.amount != null || Boolean(pkg.priceAsPublished)) &&
        !pkg.tags.includes("outstation") &&
        !pkg.secondary,
    )
    .sort((a, b) => (a.amount ?? a.rangeLow ?? Number.MAX_SAFE_INTEGER) - (b.amount ?? b.rangeLow ?? Number.MAX_SAFE_INTEGER));
  const tables = packages.filter((pkg) => pkg.unit === "per_table");
  return (vendor.category === "banquet" && tables.length ? tables : packages)[0] ?? null;
}

export function cardFor(pkg: PackagePrice | null): CardPrice {
  if (!pkg) return null;
  const source = sourceFor(pkg);
  return {
    amount: pkg.amount,
    rangeLow: pkg.rangeLow,
    rangeHigh: pkg.rangeHigh,
    priceAsPublished: pkg.priceAsPublished,
    provisional: pkg.provisional,
    secondary: pkg.secondary,
    brochureYear: pkg.brochureYear,
    basis: pkg.basis,
    unit: pkg.unit,
    fromPrice: pkg.fromPrice,
    stale: pkg.stale,
    minTables: pkg.minTables,
    sourceName: source.name,
    sourceUrl: source.url,
    retrievedAt: source.retrievedAt,
  };
}

export function listingRows(filter: (vendor: Vendor) => boolean) {
  return catalog()
    .vendors.filter(filter)
    .map((vendor) => {
      const lead = leadFor(vendor);
      const slim = lead
        ? { ...lead, notes: undefined, inclusions: [], taxNote: undefined, reviewerNote: undefined }
        : null;
      return { vendor, lead: slim, card: cardFor(lead) };
    });
}
