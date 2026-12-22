"use client";

import Link from "next/link";
import { SourceLink } from "./source-link";
import type { Locale } from "@/lib/types";
import { copy } from "@/lib/i18n";
import { areaName } from "@/lib/areas";
import { headlineAmount, termsLine, unsourcedLabel } from "@/lib/money";

export type CardPrice = {
  amount: number | null;
  rangeLow?: number | null;
  rangeHigh?: number | null;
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

function CardName({ name }: { name: string }) {
  return name.split(/(\s+)/).map((part, index) =>
    part.includes("-") ? (
      <span className="nowrap" key={`${part}-${index}`}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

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
        <span className="meta">{areaName(area, locale)}</span>
        <h2>
          <CardName name={name} />
        </h2>
      </header>
      <CardPriceLine price={price} locale={locale} />
      {price ? (
        <p className="cite">
          <SourceLink url={price.sourceUrl} plain /> · {t.retrieved} {price.retrievedAt}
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

function CardPriceLine({ price, locale }: { price: CardPrice; locale: Locale }) {
  const t = copy(locale);
  if (!price) {
    return (
      <p className="price">
        <strong className="unsourced">{unsourcedLabel(locale)}</strong>
      </p>
    );
  }
  const headline = headlineAmount(price);
  const flags = [
    price.provisional ? (locale === "zh" ? "暂定" : "provisional") : "",
    price.secondary ? (locale === "zh" ? "二手指南" : "secondary guide") : "",
    price.brochureYear ? `${locale === "zh" ? "手册" : "brochure"} ${price.brochureYear}` : "",
  ].filter(Boolean);
  if (!headline) {
    return (
      <p className="price">
        <strong className={price.priceAsPublished ? "price-text" : "unsourced"}>{price.priceAsPublished || unsourcedLabel(locale)}</strong>
        {flags.length ? <em>{flags.join(" · ")}</em> : null}
      </p>
    );
  }
  return (
    <p className="price">
      {price.fromPrice ? <span className="from">{t.from}</span> : null}
      <strong>{headline}</strong>
      <em>
        {termsLine(price, locale)}
        {flags.length ? ` · ${flags.join(" · ")}` : ""}
      </em>
      {price.stale ? <span className="stale">{t.stale}</span> : null}
    </p>
  );
}
