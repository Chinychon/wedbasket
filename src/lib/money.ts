import type { Basis, Locale, PackagePrice, PriceUnit } from "./types";

const basisEn: Record<Basis, string> = {
  nett: "nett",
  plus_plus: "++",
  plus: "+",
  before_tax: "before 8% service tax",
  as_printed: "as printed",
};

const basisZh: Record<Basis, string> = {
  nett: "净价",
  plus_plus: "++",
  plus: "+",
  before_tax: "另加 8% 服务税",
  as_printed: "页面原文",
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
