import type { Basis, Locale, PackagePrice, PriceUnit } from "./types";

const basisEn: Record<Basis, string> = {
  nett: "nett",
  plus_plus: "++",
  plus: "+",
  before_tax: "before 8% service tax",
  as_printed: "tax terms not printed",
};

const basisZh: Record<Basis, string> = {
  nett: "净价",
  plus_plus: "++",
  plus: "+",
  before_tax: "另加 8% 服务税",
  as_printed: "未注明税费",
};

const unitEn: Record<PriceUnit, string> = {
  per_table: "per table",
  per_person: "per person",
  package: "package",
};

const unitZh: Record<PriceUnit, string> = {
  per_table: "每席",
  per_person: "每人",
  package: "套",
};

export function money(amount: number): string {
  return new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: "MYR",
    maximumFractionDigits: amount % 1 ? 2 : 0,
  }).format(amount);
}

export function basisLabel(basis: Basis, locale: Locale): string {
  return locale === "zh" ? basisZh[basis] : basisEn[basis];
}

export function unitLabel(unit: PriceUnit, locale: Locale): string {
  return locale === "zh" ? unitZh[unit] : unitEn[unit];
}

export function unsourcedLabel(locale: Locale): string {
  return locale === "zh" ? "价格尚未找到出处" : "Price not yet sourced";
}

export function priceLine(pkg: PackagePrice, locale: Locale): string {
  if (pkg.amount == null) return unsourcedLabel(locale);
  const prefix = pkg.fromPrice ? (locale === "zh" ? "起 " : "from ") : "";
  return `${prefix}${money(pkg.amount)} ${basisLabel(pkg.basis, locale)}`;
}

type Priced = Pick<PackagePrice, "amount" | "basis" | "unit" | "fromPrice"> & {
  rangeLow?: number | null;
  rangeHigh?: number | null;
  priceAsPublished?: string;
};

/** "RM 1,688" or "RM 1,188–3,288", or null when the sheet gives no figure we could read. */
export function headlineAmount(pkg: Priced): string | null {
  if (pkg.amount != null) return money(pkg.amount);
  if (pkg.rangeLow != null && pkg.rangeHigh != null) return `${money(pkg.rangeLow)}–${money(pkg.rangeHigh).replace(/^RM\s?/, "")}`;
  return null;
}

/** The basis and unit line under a headline amount: "nett · per table". */
export function termsLine(pkg: Priced, locale: Locale): string {
  return `${basisLabel(pkg.basis, locale)} · ${unitLabel(pkg.unit, locale)}`;
}

/** The venue's own wording, shown under a normalised figure when it adds something. */
export function printedAs(pkg: Priced): string | null {
  const text = (pkg.priceAsPublished || "").trim();
  if (!text) return null;
  return text;
}
