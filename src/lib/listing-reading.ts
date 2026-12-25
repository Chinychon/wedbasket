import { catalog, packagesFor } from "./catalog";
import { areaName } from "./areas";
import { money } from "./money";
import { tr } from "./localize";
import type { Locale } from "./types";

function startOf(slug: string): string | null {
  const lows = packagesFor(slug)
    .map((pkg) => pkg.amount ?? pkg.rangeLow)
    .filter((value): value is number => value != null);
  if (!lows.length) return null;
  return money(Math.min(...lows));
}

/** One paragraph per venue in this area, so the area page is not a copy of the banquet essay. */
export function areaRollCall(area: string, locale: Locale): string[] {
  const name = areaName(area, locale);
  const vendors = catalog().vendors.filter((vendor) => vendor.areaSlug === area && vendor.category === "banquet");
  const lines = vendors.map((vendor) => {
    const start = startOf(vendor.slug);
    return start
      ? tr(locale, "{vendor} is on the {area} list with a filed starting figure of {start}.", "{area}名单上的 {vendor}，已入档起价 {start}。", { vendor: vendor.name, area: name, start })
      : tr(locale, "{vendor} is on the {area} list and says Price not yet sourced.", "{area}名单上的 {vendor}，价格尚未找到出处。", { vendor: vendor.name, area: name });
  });
  const lead = tr(
    locale,
    "This {area} page lists only the {count} banquet venues filed in {area}. Each price keeps that venue’s own wording.",
    "{area} 这一页只列这个地区已入档的婚宴场地，共 {count} 家。价格按各家自己的写法保留。",
    { area: name, count: vendors.length },
  );
  return [lead, ...lines];
}
