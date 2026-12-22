import { catalog, sourceFor } from "./catalog";
import type { PackagePrice, Vendor } from "./types";
import type { CardPrice } from "@/components/vendor-card";

export function leadFor(vendor: Vendor): PackagePrice | null {
  const packages = catalog()
    .packages.filter((pkg) => pkg.vendorSlug === vendor.slug && pkg.amount != null && !pkg.tags.includes("outstation"))
    .sort((a, b) => (a.amount ?? 0) - (b.amount ?? 0));
  const tables = packages.filter((pkg) => pkg.unit === "per_table");
  return (vendor.category === "banquet" && tables.length ? tables : packages)[0] ?? null;
}

export function cardFor(pkg: PackagePrice | null): CardPrice {
  if (!pkg) return null;
  const source = sourceFor(pkg);
  return {
    amount: pkg.amount,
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
      return { vendor, lead, card: cardFor(lead) };
    });
}
