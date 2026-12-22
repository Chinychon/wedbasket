import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Catalog, PackagePrice, Vendor } from "./types";
import { sourceName } from "./sources";

type Compiled = {
  vendors: Vendor[];
  packages: PackagePrice[];
  sources: Catalog["sources"];
  churchFees: ChurchFee[];
  capacities: CapacityRow[];
};

export type ChurchFee = {
  id: string;
  authority: string;
  item: string;
  priceAsPublished: string;
  appliesTo: string;
  taxNote: string;
  sourceUrl: string;
  sourceName: string;
  retrievedAt: string;
  notes: string;
};

export type CapacityRow = {
  id: string;
  venue: string;
  space: string;
  location: string;
  capacityAsPublished: string;
  setup: string;
  sourceUrl: string;
  sourceName: string;
  retrievedAt: string;
  notes: string;
};

let cache: Catalog | null = null;
let compiledCache: Compiled | null = null;

function compiled(): Compiled {
  if (compiledCache) return compiledCache;
  compiledCache = JSON.parse(readFileSync(join(process.cwd(), "data", "compiled.json"), "utf8")) as Compiled;
  return compiledCache;
}

export function catalog(): Catalog {
  if (cache) return cache;
  const published = JSON.parse(readFileSync(join(process.cwd(), "data", "published.json"), "utf8")) as Catalog;
  const extra = compiled();
  const vendors = [...published.vendors];
  for (const vendor of extra.vendors) {
    if (!vendors.some((item) => item.slug === vendor.slug)) vendors.push(vendor);
  }
  const packages = [...published.packages];
  for (const pkg of extra.packages) {
    const duplicate = published.packages.some(
      (item) => item.vendorSlug === pkg.vendorSlug && item.amount != null && item.amount === pkg.amount && item.unit === pkg.unit,
    );
    if (!duplicate) packages.push(pkg);
  }
  cache = {
    ...published,
    vendors,
    packages,
    sources: [...published.sources, ...extra.sources],
  };
  return cache;
}

export function churchFees(): ChurchFee[] {
  return compiled().churchFees;
}

export function capacities(): CapacityRow[] {
  return compiled().capacities;
}

export function compiledPackages(tag: string): PackagePrice[] {
  return catalog().packages.filter((pkg) => pkg.tags.includes(tag));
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
    name: pkg.sourceName || sourceName(pkg.sourceId),
    url: pkg.sourceUrl,
    retrievedAt: pkg.observedAt || source?.fetchedAt.slice(0, 10) || "",
  };
}

/** Hotel ballrooms and restaurant banquet rooms with at least one price from the venue itself. */
export function isBanquetVenue(vendor: Vendor): boolean {
  const kind = venueKind(vendor);
  return (kind === "hotel" || kind === "restaurant") && !vendor.secondary;
}

export function venueKind(vendor: Vendor): "hotel" | "restaurant" | "studio" | "car" | "gift" | "tea" {
  if (vendor.venueKind) return vendor.venueKind;
  if (vendor.category === "bridal") return "studio";
  if (vendor.slug === "hao-xiang-chi-pudu") return "restaurant";
  return "hotel";
}
