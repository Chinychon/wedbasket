import { catalog, packagesFor } from "./catalog";
import { areaName } from "./areas";
import { money } from "./money";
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
  const zh = locale === "zh";
  const name = areaName(area, locale);
  const vendors = catalog().vendors.filter((vendor) => vendor.areaSlug === area && vendor.category === "banquet");
  const lines = vendors.map((vendor) => {
    const start = startOf(vendor.slug);
    if (zh) {
      return start
        ? `${name}名单上的 ${vendor.name}，已入档起价 ${start}。`
        : `${name}名单上的 ${vendor.name}，价格尚未找到出处。`;
    }
    return start
      ? `${vendor.name} is on the ${name} list with a filed starting figure of ${start}.`
      : `${vendor.name} is on the ${name} list and says Price not yet sourced.`;
  });
  const lead = zh
    ? `${name} 这一页只列这个地区已入档的婚宴场地，共 ${vendors.length} 家。价格按各家自己的写法保留。`
    : `This ${name} page lists only the ${vendors.length} banquet venues filed in ${name}. Each price keeps that venue’s own wording.`;
  return [lead, ...lines];
}
