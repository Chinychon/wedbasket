import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Catalog, PackagePrice, Vendor } from "./types";
import { sourceName } from "./sources";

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

export function packageById(id: string): PackagePrice | undefined {
  return catalog().packages.find((pkg) => pkg.id === id);
}

export function sourceFor(pkg: PackagePrice) {
  const source = catalog().sources.find((item) => item.id === pkg.sourceId);
  return {
    name: sourceName(pkg.sourceId),
    url: pkg.sourceUrl,
    retrievedAt: pkg.observedAt || source?.fetchedAt.slice(0, 10) || "",
  };
}

export function venueKind(vendor: Vendor): "hotel" | "restaurant" | "studio" {
  if (vendor.category === "bridal") return "studio";
  if (vendor.slug === "hao-xiang-chi-pudu") return "restaurant";
  return "hotel";
}
