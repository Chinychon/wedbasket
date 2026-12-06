import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Catalog, PackagePrice, Vendor } from "./types";

let cache: Catalog | null = null;

export function catalog(): Catalog {
  if (cache) return cache;
  const path = join(process.cwd(), "data", "published.json");
  cache = JSON.parse(readFileSync(path, "utf8")) as Catalog;
  return cache;
}

export function vendorBySlug(slug: string): Vendor | undefined {
  return catalog().vendors.find((vendor) => vendor.slug === slug);
}

export function packagesFor(slug: string): PackagePrice[] {
  return catalog()
    .packages.filter((pkg) => pkg.vendorSlug === slug)
    .sort((a, b) => (a.amount ?? Number.MAX_SAFE_INTEGER) - (b.amount ?? Number.MAX_SAFE_INTEGER));
}
