import published from "../../data/published.json";
import type { Catalog, PackagePrice, Vendor } from "./types";

// Imported, not read from disk: the Cloudflare Worker has no filesystem, so the
// catalogue is bundled at build time. `npm run build` regenerates the JSON first.
const data = published as unknown as Catalog;

export function catalog(): Catalog {
  return data;
}

export function vendorBySlug(slug: string): Vendor | undefined {
  return data.vendors.find((vendor) => vendor.slug === slug);
}

export function packagesFor(slug: string): PackagePrice[] {
  return data.packages
    .filter((pkg) => pkg.vendorSlug === slug)
    .sort((a, b) => (a.amount ?? Number.MAX_SAFE_INTEGER) - (b.amount ?? Number.MAX_SAFE_INTEGER));
}
