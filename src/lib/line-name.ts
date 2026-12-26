import { tr } from "./localize";
import type { Locale } from "./locales";

/** The importer's own name for a secondary guide row; not a name the venue printed. */
export const RANGE_NAME = "published price range (all menus)";
const RANGE_ZH = "各款菜单的公开价格区间";

type Named = { name: string; nameZh?: string; secondary?: boolean };

/**
 * How a package line is named on a page. A venue's own package name stays as printed in
 * every language; Chinese pages use the Chinese name where one was filed. The importer's
 * label for a guide range is translated.
 *
 * zh: "secondary" names a secondary row by the range label (venue pages, comparisons);
 * "always" uses the range label for any row without a Chinese name (compiled lists);
 * "name" keeps the printed name.
 */
export function lineName(pkg: Named, locale: Locale, zh: "secondary" | "always" | "name" = "secondary"): string {
  if (locale === "en") return pkg.name;
  if (locale === "zh") {
    if (pkg.nameZh) return pkg.nameZh;
    if (zh === "always" || (zh === "secondary" && pkg.secondary)) return RANGE_ZH;
    return pkg.name;
  }
  return pkg.name === RANGE_NAME ? tr(locale, RANGE_NAME, RANGE_ZH) : pkg.name;
}
