import { copy } from "./i18n";
import type { Basis, Locale, PackagePrice, PriceUnit } from "./types";

export function money(amount: number): string {
  return new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: "MYR",
    maximumFractionDigits: amount % 1 ? 2 : 0,
  }).format(amount);
}

export function basisLabel(basis: Basis, locale: Locale): string {
  return copy(locale).basis[basis];
}

export function unitLabel(unit: PriceUnit, locale: Locale): string {
  return copy(locale).unit[unit];
}

export function unsourcedLabel(locale: Locale): string {
  return copy(locale).unsourced;
}

export function priceLine(pkg: PackagePrice, locale: Locale): string {
  if (pkg.amount == null) return unsourcedLabel(locale);
  const prefix = pkg.fromPrice ? `${copy(locale).from} ` : "";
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
