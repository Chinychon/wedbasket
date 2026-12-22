import Link from "next/link";
import { AREAS, areaName, liveAreas } from "@/lib/areas";
import { catalog } from "@/lib/catalog";
import { copy } from "@/lib/i18n";
import { basisLabel } from "@/lib/money";
import type { Basis, Locale, PackagePrice, Vendor } from "@/lib/types";
import { VendorCard } from "./site";

export type Query = {
  area?: string;
  max?: string;
  minTables?: string;
  basis?: string;
  sort?: string;
  fresh?: string;
};

export function rows(locale: Locale, category: "banquet" | "bridal", fixedArea: string | undefined, query: Query) {
  const data = catalog();
  const area = fixedArea || query.area || "";
  const max = query.max ? Number(query.max) : undefined;
  const minTables = query.minTables ? Number(query.minTables) : undefined;
  const restrictive = Boolean(max || minTables || query.basis || query.fresh);
  const items = data.vendors
    .filter((vendor) => vendor.category === category)
    .filter((vendor) => {
      if (!area || area === "all") return true;
      if (area === "klang-valley") return vendor.areaSlug !== "singapore";
      return vendor.areaSlug === area;
    })
    .map((vendor) => {
      let packages = data.packages.filter((pkg) => pkg.vendorSlug === vendor.slug && pkg.amount != null);
      if (query.fresh) packages = packages.filter((pkg) => !pkg.stale);
      if (query.basis) packages = packages.filter((pkg) => pkg.basis === query.basis);
      if (max) packages = packages.filter((pkg) => (pkg.amount ?? 0) <= max);
      if (minTables) packages = packages.filter((pkg) => pkg.minTables == null || pkg.minTables <= minTables);
      const tables = packages.filter((pkg) => pkg.unit === "per_table");
      const pool = category === "banquet" && tables.length ? tables : packages;
      pool.sort((a, b) => (a.amount ?? 0) - (b.amount ?? 0));
      const count = data.packages.filter((pkg) => pkg.vendorSlug === vendor.slug && pkg.amount != null).length;
      return { vendor, lead: pool[0] ?? null, count, hidden: restrictive && packages.length === 0 };
    })
    .filter((row) => !row.hidden);

  const unitRank = (unit?: string) => (unit === "per_table" ? 0 : unit === "package" ? 1 : unit === "per_person" ? 2 : 3);
  items.sort((a, b) => {
    const staleDelta = Number(Boolean(a.lead?.stale)) - Number(Boolean(b.lead?.stale));
    if (staleDelta) return staleDelta;
    const unitDelta = unitRank(a.lead?.unit) - unitRank(b.lead?.unit);
    if (unitDelta) return unitDelta;
    const av = a.lead?.amount ?? Number.MAX_SAFE_INTEGER;
    const bv = b.lead?.amount ?? Number.MAX_SAFE_INTEGER;
    return query.sort === "desc" ? bv - av : av - bv;
  });
  return { items, locale };
}

const FILTER_KEYS = ["area", "max", "minTables", "basis", "fresh"] as const;

export function activeFilters(query: Query, areaLocked?: string): number {
  return FILTER_KEYS.filter((key) => (key === "area" && areaLocked ? false : Boolean(query[key]))).length;
}

export function Filters({ locale, action, query, areaLocked }: { locale: Locale; action: string; query: Query; areaLocked?: string }) {
  const t = copy(locale);
  const active = activeFilters(query, areaLocked);
  return (
    <details className="filters-wrap" open={active > 0 ? true : undefined}>
      <summary className="filters-toggle">
        <span>{t.filters}</span>
        {active ? (
          <span className="pill">
            {active} {t.filtersActive}
          </span>
        ) : null}
      </summary>
      <form className="filters glass" action={action} method="get">
        {areaLocked ? null : (
          <label>
            {t.filterArea}
            <select name="area" defaultValue={query.area ?? ""}>
              <option value="">{t.any}</option>
              {Object.keys(AREAS).map((slug) => (
                <option key={slug} value={slug}>
                  {areaName(slug, locale)}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          {t.filterMax}
          <input name="max" type="number" inputMode="numeric" min={0} step={100} placeholder="5000" defaultValue={query.max ?? ""} />
        </label>
        <label>
          {t.filterMin}
          <input name="minTables" type="number" inputMode="numeric" min={0} placeholder="20" defaultValue={query.minTables ?? ""} />
        </label>
        <label>
          {t.filterBasis}
          <select name="basis" defaultValue={query.basis ?? ""}>
            <option value="">{t.any}</option>
            {(["nett", "plus_plus", "plus", "before_tax", "as_printed"] as Basis[]).map((basis) => (
              <option key={basis} value={basis}>
                {basisLabel(basis, locale)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t.filterSort}
          <select name="sort" defaultValue={query.sort ?? "asc"}>
            <option value="asc">{t.low}</option>
            <option value="desc">{t.high}</option>
          </select>
        </label>
        <label className="check">
          <input type="checkbox" name="fresh" value="1" defaultChecked={query.fresh === "1"} />
          {t.filterFresh}
        </label>
        <div className="filter-actions">
          <button className="btn seal" type="submit">
            {t.apply}
          </button>
          {active ? (
            <Link className="btn line" href={action}>
              {t.clear}
            </Link>
          ) : null}
        </div>
      </form>
    </details>
  );
}

export function ResultGrid({ locale, items }: { locale: Locale; items: { vendor: Vendor; lead: PackagePrice | null; count?: number }[] }) {
  const t = copy(locale);
  if (!items.length) return <p className="empty-note">{t.empty}</p>;
  return (
    <>
      <p className="note result-count">
        <strong>
          {items.length} {t.results}
        </strong>
        <span>{t.basisNote}</span>
      </p>
      <div className="cards">
        {items.map(({ vendor, lead, count }) => (
          <VendorCard
            key={vendor.slug}
            locale={locale}
            name={vendor.name}
            area={vendor.areaSlug}
            pkg={lead}
            count={count}
            href={`/${locale}/vendors/${vendor.slug}`}
          />
        ))}
      </div>
    </>
  );
}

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
    if (pkg.amount == null || pkg.stale || pkg.unit !== "per_table") continue;
    const vendor = data.vendors.find((item) => item.slug === pkg.vendorSlug);
    if (!vendor || vendor.category !== "banquet") continue;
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

export function Crumb({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <p className="note">
      <Link href={href}>{children}</Link>
    </p>
  );
}

export function AreaLinks({ locale, current }: { locale: Locale; current?: string }) {
  return (
    <nav className="chips" aria-label={copy(locale).filterArea}>
      <Link href={`/${locale}/banquets`} aria-current={current ? undefined : "page"}>
        {locale === "zh" ? "全部地区" : "All areas"}
      </Link>
      {liveAreas().map((slug) => (
        <Link key={slug} href={`/${locale}/banquets/${slug}`} aria-current={current === slug ? "page" : undefined}>
          {areaName(slug, locale)}
        </Link>
      ))}
    </nav>
  );
}

