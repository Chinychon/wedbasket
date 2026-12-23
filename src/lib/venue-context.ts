import { catalog, packagesFor, venueKind } from "./catalog";
import type { Basis, PackagePrice, PriceUnit, Vendor } from "./types";

/**
 * Facts about a venue that come from comparing it with the rest of the catalogue.
 * Everything here is derived from rows already on file: no figure is estimated,
 * and arithmetic (tables × a per-table price) is labelled as arithmetic where shown.
 */

export type Figure = {
  low: number;
  high: number | null;
  basis: Basis;
  unit: PriceUnit;
  secondary: boolean;
  /** The lowest line is past the date its source printed. */
  stale: boolean;
  /** The line the low figure comes from. */
  lead: PackagePrice;
};

export type Peer = { vendor: Vendor; figure: Figure | null };

const STOP = new Set([
  "the",
  "and",
  "restaurant",
  "restaurent",
  "banquet",
  "seafood",
  "kuala",
  "lumpur",
  "hotel",
  "mall",
  "centre",
  "center",
  "shopping",
  "cuisine",
  "chinese",
  "selangor",
]);

function norm(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 3 && !STOP.has(word));
}

/** "Grand Harbour Restaurant & Banquet, Fahrenheit 88" -> "grand harbour". */
export function brandKey(name: string): string {
  const head = name.split(/,| @| \(| - /)[0];
  return head
    .toLowerCase()
    .replace(/restaurant\s*&\s*banquet|restaurant(?!s)|restaurent|seafood/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Place names after the brand: "Grand Imperial, Bangsar Shopping Centre" -> ["bangsarshoppingcentre"]. */
export function placeKeys(name: string): string[] {
  const parts = name.split(/,| @/).slice(1);
  return parts.map((part) => norm(part.replace(/\(.*?\)/g, ""))).filter((key) => key.length >= 2 && key !== "kl");
}

const BANQUET_KINDS = new Set(["hotel", "restaurant"]);

export function isBanquet(vendor: Vendor): boolean {
  return BANQUET_KINDS.has(venueKind(vendor)) && vendor.category === "banquet";
}

function lowOf(pkg: PackagePrice): number | null {
  return pkg.amount ?? pkg.rangeLow ?? null;
}

function highOf(pkg: PackagePrice): number | null {
  return pkg.rangeHigh ?? pkg.amount ?? null;
}

/**
 * The lowest per-table figure on file for a vendor, and the highest figure beside it on the
 * same terms (same tax wording, same table size), so one label never spans two bases.
 */
export function perTableFigure(slug: string, keep: (pkg: PackagePrice) => boolean = () => true): Figure | null {
  const all = packagesFor(slug).filter((pkg) => pkg.unit === "per_table" && lowOf(pkg) != null && keep(pkg));
  // A venue's own sheet outranks a guide range for the same venue, and a current line outranks a lapsed one.
  const own = all.filter((pkg) => !pkg.secondary);
  const sourced = own.length ? own : all;
  const current = sourced.filter((pkg) => !pkg.stale);
  const rows = current.length ? current : sourced;
  if (!rows.length) return null;
  const lowest = rows.reduce((best, pkg) => (lowOf(pkg)! < lowOf(best)! ? pkg : best));
  const alike = rows.filter((pkg) => pkg.basis === lowest.basis && paxPerTable(pkg) === paxPerTable(lowest));
  const highs = alike.map(highOf).filter((value): value is number => value != null);
  const high = highs.length ? Math.max(...highs) : null;
  return {
    low: lowOf(lowest)!,
    high: high != null && high > lowOf(lowest)! ? high : null,
    basis: lowest.basis,
    unit: "per_table",
    secondary: Boolean(lowest.secondary),
    stale: Boolean(lowest.stale),
    lead: lowest,
  };
}

/** Table counts worth multiplying out: from the line's own minimum (and maximum) when it prints one. */
export function tableCounts(pkg: PackagePrice): number[] {
  const pax = paxPerTable(pkg) ?? (pkg.minPax || pkg.maxPax ? 10 : null);
  const minTables = pkg.minTables ?? (pkg.minPax && pax ? Math.ceil(pkg.minPax / pax) : null);
  const maxTables = pkg.maxTables ?? (pkg.maxPax && pax ? Math.floor(pkg.maxPax / pax) : null);
  const counts = minTables
    ? [minTables, minTables + 10, minTables + 20].filter((count) => maxTables == null || count <= maxTables)
    : [20, 30, 40].filter((count) => maxTables == null || count <= maxTables);
  if (maxTables != null && !counts.includes(maxTables) && (minTables == null || maxTables > minTables)) counts.push(maxTables);
  return [...new Set(counts)].sort((a, b) => a - b);
}

/** Travel fees and top-ups are not a vendor's cheapest package. */
export function isAddOn(pkg: PackagePrice): boolean {
  return pkg.tags.includes("outstation") || /travel fee|top.?up|add.?on/i.test(`${pkg.name} ${pkg.notes ?? ""}`);
}

export function isRelative(a: Vendor, b: Vendor): boolean {
  if (a.slug === b.slug) return false;
  const ka = brandKey(a.name);
  const kb = brandKey(b.name);
  if (ka.length >= 3 && kb.length >= 3 && (ka === kb || ka.startsWith(`${kb} `) || kb.startsWith(`${ka} `))) return true;
  const ta = tokens(a.name);
  const tb = tokens(b.name);
  const [short, long] = ta.length <= tb.length ? [ta, tb] : [tb, ta];
  return short.length >= 2 && short.every((word) => long.includes(word));
}

function sharedPlace(a: Vendor, b: Vendor): string | null {
  const pa = placeKeys(a.name);
  const pb = placeKeys(b.name);
  for (const key of pa) if (pb.includes(key)) return key;
  return null;
}

function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((x, y) => x - y);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

/** Guests per table that the source itself states, if it states one. */
export function paxPerTable(pkg: PackagePrice): number | null {
  if (pkg.unit !== "per_table") return null;
  if (pkg.paxPerTable) return pkg.paxPerTable;
  const match = (pkg.unitAsPublished || "").match(/(\d+)\s*pax/i);
  return match ? Number(match[1]) : null;
}

export type Standing = {
  pool: "guide" | "own";
  count: number;
  lower: number;
  same: number;
  higher: number;
  medianLow: number;
  minLow: number;
  maxLow: number;
};

export type KindPeer = { vendor: Vendor; low: number; name: string };

export type VenueContext = {
  figure: Figure | null;
  sameSource: Peer[];
  kindPeers: KindPeer[];
  kindLow: KindPeer | null;
  kindCount: number;
  kindCheaper: number;
  tagPeers: { pkg: PackagePrice; tag: string }[];
  standings: Standing[];
  ownSheet: Peer[];
  sameName: Peer[];
  samePlace: { place: string; peers: Peer[] }[];
  nearest: Peer[];
  areaOwn: Peer[];
  areaFallback: boolean;
  budget: { tables: number; low: number; high: number | null }[];
  perGuest: { pax: number; low: number; high: number | null } | null;
};

function peer(vendor: Vendor): Peer {
  return { vendor, figure: perTableFigure(vendor.slug) };
}

function byCloseness(target: number | null) {
  return (a: Peer, b: Peer) => {
    const fa = a.figure?.low ?? Number.MAX_SAFE_INTEGER;
    const fb = b.figure?.low ?? Number.MAX_SAFE_INTEGER;
    if (target == null) return fa - fb || a.vendor.name.localeCompare(b.vendor.name);
    return Math.abs(fa - target) - Math.abs(fb - target) || fa - fb || a.vendor.name.localeCompare(b.vendor.name);
  };
}

export function venueContext(vendor: Vendor): VenueContext {
  const all = catalog().vendors.filter((item) => item.slug !== vendor.slug);
  const banquets = all.filter(isBanquet);
  const figure = perTableFigure(vendor.slug);
  const shown = new Set<string>();

  const relatives = banquets.filter((item) => isRelative(vendor, item)).map(peer);
  const ownSheet = relatives.filter((item) => !item.vendor.secondary).sort(byCloseness(figure?.low ?? null));
  const sameName = relatives.filter((item) => item.vendor.secondary).sort(byCloseness(figure?.low ?? null));
  for (const item of relatives) shown.add(item.vendor.slug);

  const places = new Map<string, Peer[]>();
  for (const item of banquets) {
    if (shown.has(item.slug)) continue;
    const place = sharedPlace(vendor, item);
    if (!place) continue;
    places.set(place, [...(places.get(place) ?? []), peer(item)]);
  }
  const samePlace = [...places.entries()].map(([place, peers]) => {
    for (const item of peers) shown.add(item.vendor.slug);
    const label = vendor.name.split(/,| @/).slice(1).find((part) => norm(part.replace(/\(.*?\)/g, "")) === place)?.trim() ?? place;
    return { place: label, peers: peers.sort(byCloseness(figure?.low ?? null)) };
  });

  const priced = banquets.map(peer).filter((item) => item.figure);
  const standings: Standing[] = [];
  if (figure) {
    for (const pool of ["guide", "own"] as const) {
      const lows = priced
        .filter((item) => (pool === "guide") === Boolean(item.figure!.secondary) && !item.figure!.stale)
        .map((item) => item.figure!.low);
      if (lows.length < 3) continue;
      standings.push({
        pool,
        count: lows.length,
        lower: lows.filter((value) => value < figure.low).length,
        same: lows.filter((value) => value === figure.low).length,
        higher: lows.filter((value) => value > figure.low).length,
        medianLow: median(lows)!,
        minLow: Math.min(...lows),
        maxLow: Math.max(...lows),
      });
    }
  }

  const kind = venueKind(vendor);
  const nearest = figure
    ? priced
        .filter((item) => !shown.has(item.vendor.slug))
        .sort(byCloseness(figure.low))
        .slice(0, 6)
    : [];
  for (const item of nearest) shown.add(item.vendor.slug);

  // Vendors whose prices or perks come from the same saved page (the Marriott showcase, say).
  // Not for guide rows: every guide entry shares the one article, and "nearest" already covers it.
  const sameSource = (vendor.secondary ? [] : banquets)
    .filter((item) => !item.secondary && !shown.has(item.slug) && item.sourceIds.some((id) => vendor.sourceIds.includes(id)))
    // Only the lines that come from the shared page itself.
    .map((item) => ({ vendor: item, figure: perTableFigure(item.slug, (pkg) => vendor.sourceIds.includes(pkg.sourceId)) }))
    .filter((item) => item.figure)
    .sort(byCloseness(figure?.low ?? null))
    .slice(0, 6);
  for (const item of sameSource) shown.add(item.vendor.slug);

  const ownSheets = (BANQUET_KINDS.has(kind) ? priced : []).filter(
    (item) => !item.vendor.secondary && !shown.has(item.vendor.slug),
  );
  const inArea = ownSheets.filter((item) => item.vendor.areaSlug === vendor.areaSlug);
  // A venue alone in its area (Bandar Sunway, Putrajaya) is compared with hotels across the index instead.
  const othersInArea = all.some((item) => item.areaSlug === vendor.areaSlug);
  const areaFallback = !othersInArea && kind === "hotel";
  const areaOwn = (areaFallback ? ownSheets.filter((item) => venueKind(item.vendor) === "hotel") : inArea)
    .sort(byCloseness(figure?.low ?? null))
    .slice(0, 4);
  for (const item of areaOwn) shown.add(item.vendor.slug);

  // Studios, gift shops and the like: compare the cheapest priced line with others of the same kind.
  const group = (value: string) => (value === "tea" ? "gift" : value);
  const cheapest = (slug: string) => {
    const rows = packagesFor(slug).filter((pkg) => pkg.unit === "package" && lowOf(pkg) != null && !isAddOn(pkg));
    if (!rows.length) return null;
    return rows.reduce((best, pkg) => (lowOf(pkg)! < lowOf(best)! ? pkg : best));
  };
  const ownCheapest = BANQUET_KINDS.has(kind) ? null : cheapest(vendor.slug);
  const kindLow: KindPeer | null = ownCheapest ? { vendor, low: lowOf(ownCheapest)!, name: ownCheapest.name } : null;
  const kindAll = BANQUET_KINDS.has(kind)
    ? []
    : all
        .filter((item) => group(venueKind(item)) === group(kind))
        .map((item) => {
          const row = cheapest(item.slug);
          return row ? { vendor: item, low: lowOf(row)!, name: row.name } : null;
        })
        .filter((item): item is KindPeer => item != null);
  // Lines of the same type (a guo da li set, a pre-wedding shoot) at other vendors.
  const GENERIC = new Set(["compiled", "provisional", "currency-not-printed", "secondary", "own-brochure"]);
  const myTags = new Set(packagesFor(vendor.slug).flatMap((pkg) => pkg.tags.filter((tag) => !GENERIC.has(tag))));
  const tagPeers = BANQUET_KINDS.has(kind)
    ? []
    : catalog()
        .packages.filter(
          (pkg) => pkg.vendorSlug !== vendor.slug && lowOf(pkg) != null && !isAddOn(pkg) && pkg.tags.some((tag) => myTags.has(tag)),
        )
        .sort(
          (a, b) =>
            (kindLow ? Math.abs(lowOf(a)! - kindLow.low) - Math.abs(lowOf(b)! - kindLow.low) : 0) || lowOf(a)! - lowOf(b)! || a.id.localeCompare(b.id),
        )
        .slice(0, 5)
        .map((pkg) => ({ pkg, tag: pkg.tags.find((tag) => myTags.has(tag))! }));
  const kindPeers = kindAll
    .sort((a, b) => (kindLow ? Math.abs(a.low - kindLow.low) - Math.abs(b.low - kindLow.low) : a.low - b.low) || a.low - b.low)
    .slice(0, 5);

  const budget = figure
    ? tableCounts(figure.lead).map((tables) => ({
        tables,
        low: figure.low * tables,
        high: figure.high != null ? figure.high * tables : null,
      }))
    : [];

  let perGuest: VenueContext["perGuest"] = null;
  if (figure) {
    const pax = paxPerTable(figure.lead);
    if (pax) perGuest = { pax, low: figure.low / pax, high: figure.high != null ? figure.high / pax : null };
  }

  return {
    figure,
    sameSource,
    kindPeers,
    kindLow,
    kindCount: kindAll.length,
    tagPeers,
    kindCheaper: kindLow ? kindAll.filter((item) => item.low < kindLow.low).length : 0,
    standings,
    ownSheet,
    sameName,
    samePlace,
    nearest,
    areaOwn,
    areaFallback,
    budget,
    perGuest,
  };
}

/** Other lines on the same sheet, and the closest lines of the same unit at other vendors. */
export function packageContext(pkg: PackagePrice) {
  const vendor = catalog().vendors.find((item) => item.slug === pkg.vendorSlug);
  const siblings = packagesFor(pkg.vendorSlug).filter((item) => item.id !== pkg.id);
  const target = lowOf(pkg);
  const kind = vendor ? venueKind(vendor) : null;
  const elsewhere =
    target == null
      ? []
      : catalog()
          .packages.filter((item) => {
            if (item.vendorSlug === pkg.vendorSlug || item.unit !== pkg.unit || lowOf(item) == null) return false;
            const other = catalog().vendors.find((entry) => entry.slug === item.vendorSlug);
            if (!other) return false;
            const otherKind = venueKind(other);
            return kind === "studio" ? otherKind === "studio" : BANQUET_KINDS.has(otherKind);
          })
          .sort((a, b) => Math.abs(lowOf(a)! - target) - Math.abs(lowOf(b)! - target) || lowOf(a)! - lowOf(b)! || a.id.localeCompare(b.id))
          .slice(0, 4);
  const counts = tableCounts(pkg);
  const budget =
    pkg.unit === "per_table" && target != null
      ? counts.map((tables) => ({ tables, low: target * tables, high: pkg.rangeHigh ? pkg.rangeHigh * tables : null }))
      : [];
  // Where this line sits on its own sheet and across the index, for lines priced the same way.
  const sameUnitSiblings = siblings.filter((item) => item.unit === pkg.unit && lowOf(item) != null);
  const sheetRank =
    target != null && sameUnitSiblings.length
      ? {
          count: sameUnitSiblings.length + 1,
          cheaper: sameUnitSiblings.filter((item) => lowOf(item)! < target).length,
          dearer: sameUnitSiblings.filter((item) => lowOf(item)! > target).length,
        }
      : null;
  const pool =
    target == null
      ? []
      : catalog()
          .packages.filter((item) => {
            if (item.id === pkg.id || item.unit !== pkg.unit || lowOf(item) == null || item.secondary) return false;
            const other = catalog().vendors.find((entry) => entry.slug === item.vendorSlug);
            if (!other) return false;
            const otherKind = venueKind(other);
            return kind === "studio" ? otherKind === "studio" : BANQUET_KINDS.has(otherKind);
          })
          .map((item) => lowOf(item)!);
  const indexRank =
    target != null && pool.length >= 3
      ? {
          count: pool.length,
          cheaper: pool.filter((value) => value < target).length,
          dearer: pool.filter((value) => value > target).length,
          median: median(pool)!,
          min: Math.min(...pool),
          max: Math.max(...pool),
        }
      : null;
  const pax = paxPerTable(pkg);
  const perGuest =
    pax && target != null ? { pax, low: target / pax, high: pkg.rangeHigh ? pkg.rangeHigh / pax : null } : null;
  return { vendor, siblings, elsewhere, budget, perGuest, target, sheetRank, indexRank };
}

export function vendorOf(pkg: PackagePrice): Vendor | undefined {
  return catalog().vendors.find((item) => item.slug === pkg.vendorSlug);
}
