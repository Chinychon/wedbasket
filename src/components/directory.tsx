import { catalog, isBanquetVenue } from "@/lib/catalog";

export function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function insightGroups() {
  const data = catalog();
  const groups = new Map<string, number[]>();
  for (const pkg of data.packages) {
    if (pkg.amount == null || pkg.stale || pkg.unit !== "per_table" || pkg.secondary || pkg.provisional) continue;
    const vendor = data.vendors.find((item) => item.slug === pkg.vendorSlug);
    if (!vendor || !isBanquetVenue(vendor)) continue;
    const key = `${vendor.areaSlug}|${pkg.basis}`;
    groups.set(key, [...(groups.get(key) ?? []), pkg.amount]);
  }
  return [...groups.entries()]
    .map(([key, values]) => {
      const [area, basis] = key.split("|");
      return { area, basis, count: values.length, median: median(values) ?? 0, low: Math.min(...values), high: Math.max(...values) };
    })
    .sort((a, b) => a.median - b.median);
}

export function JsonLd({ data }: { data: unknown }) {
  // Escape "<" so a value can never close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
