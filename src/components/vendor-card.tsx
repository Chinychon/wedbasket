"use client";

import Link from "next/link";
import { SourceLink } from "./source-link";
import type { Locale } from "@/lib/types";
import { copy } from "@/lib/i18n";
import { areaName } from "@/lib/areas";
import { basisLabel, money, unitLabel, unsourcedLabel } from "@/lib/money";

export type CardPrice = {
  amount: number | null;
  priceAsPublished?: string;
  provisional?: boolean;
  secondary?: boolean;
  brochureYear?: string;
  basis: "nett" | "plus_plus" | "plus" | "before_tax" | "as_printed";
  unit: "per_table" | "per_person" | "package";
  fromPrice: boolean;
  stale: boolean;
  minTables?: number;
  sourceName: string;
  sourceUrl: string;
  retrievedAt: string;
} | null;

export function VendorCard({
  locale,
  name,
  area,
  price,
  href,
}: {
  locale: Locale;
  name: string;
  area: string;
  price: CardPrice;
  href: string;
}) {
  const t = copy(locale);
  return (
    <Link className="vendor-card" href={href}>
      <header>
        <h2>{name}</h2>
        <span className="meta">{areaName(area, locale)}</span>
      </header>
      {price?.priceAsPublished ? (
        <p className={price.priceAsPublished.length > 28 ? "price price-long" : "price"}>
          <strong>{price.priceAsPublished}</strong>
          <em>
            {price.provisional ? (locale === "zh" ? "暂定" : "provisional") : ""}
            {price.secondary ? (locale === "zh" ? "二手指南" : "secondary guide") : ""}
            {price.brochureYear ? ` ${locale === "zh" ? "手册" : "brochure"} ${price.brochureYear}` : ""}
          </em>
        </p>
      ) : !price || price.amount == null ? (
        <p className="price">
          <strong>{unsourcedLabel(locale)}</strong>
        </p>
      ) : (
        <p className="price">
          {price.fromPrice ? <span className="from">{t.from}</span> : null}
          <strong>{money(price.amount)}</strong>
          <em>
            {basisLabel(price.basis, locale)} · {unitLabel(price.unit, locale)}
          </em>
          {price.stale ? <span className="stale">{t.stale}</span> : null}
        </p>
      )}
      {price ? (
        <p className="cite">
          {t.source}: {price.sourceName}. {price.sourceUrl ? <SourceLink url={price.sourceUrl} /> : null}. {t.retrieved} {price.retrievedAt}.
        </p>
      ) : null}
      {price?.minTables ? (
        <p className="meta">
          {t.minTables}: {price.minTables}
        </p>
      ) : null}
    </Link>
  );
}
