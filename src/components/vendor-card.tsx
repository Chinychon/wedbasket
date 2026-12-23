"use client";

import Link from "next/link";
import { SourceLink } from "./source-link";
import type { Locale } from "@/lib/types";
import { copy } from "@/lib/i18n";
import { areaName } from "@/lib/areas";
import { basisLabel, unitLabel, unsourcedLabel } from "@/lib/money";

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

function splitPublished(text: string): { amount: string; unit: string } {
  const match = text.match(/^(.*?)(\s+(?:(?:nett|NETT)\s+)?(?:per\s+(?:person|table|pax|box|hour)|PER TABLE\b.*|an hour))$/i);
  if (!match || !match[1].trim()) return { amount: text, unit: "" };
  return { amount: match[1].trim(), unit: match[2].trim() };
}

function displayPrice(text: string): string {
  return text.replace(/\b(RM|MYR)\s*(?=\d)/gi, "$1 ");
}

function cardMoney(amount: number): string {
  const digits = new Intl.NumberFormat("en-MY", {
    maximumFractionDigits: amount % 1 ? 2 : 0,
    minimumFractionDigits: amount % 1 ? 2 : 0,
  }).format(amount);
  return `RM ${digits}`;
}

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
        <h2>
          <CardName name={name} />
        </h2>
        <span className="meta">{areaName(area, locale)}</span>
      </header>
      {price?.priceAsPublished ? (
        <p className="price">
          <span className="from">{"\u00a0"}</span>
          <strong>{displayPrice(splitPublished(price.priceAsPublished).amount)}</strong>
          {splitPublished(price.priceAsPublished).unit ? <em>{splitPublished(price.priceAsPublished).unit}</em> : null}
          <em>
            {price.provisional ? (locale === "zh" ? "暂定" : "provisional") : ""}
            {price.secondary ? (locale === "zh" ? "二手指南" : "secondary guide") : ""}
            {price.brochureYear ? ` ${locale === "zh" ? "手册" : "brochure"} ${price.brochureYear}` : ""}
          </em>
        </p>
      ) : !price || price.amount == null ? (
        <p className="price">
          <span className="from">{"\u00a0"}</span>
          <strong>{unsourcedLabel(locale)}</strong>
        </p>
      ) : (
        <p className="price">
          <span className="from">{price.fromPrice ? t.from : "\u00a0"}</span>
          <strong>
            {cardMoney(price.amount)}
            {price.basis === "plus" ? "+" : ""}
            {price.basis === "plus_plus" ? "++" : ""}
          </strong>
          {price.basis === "plus" || price.basis === "plus_plus" ? null : <em>{basisLabel(price.basis, locale)}</em>}
          <em>{unitLabel(price.unit, locale)}</em>
          {price.stale ? <span className="stale">{t.stale}</span> : null}
        </p>
      )}
      <p className="cite">
        {price ? (
          <>
            {t.source}: {price.sourceName}. {price.sourceUrl ? <SourceLink url={price.sourceUrl} /> : null}. {t.retrieved} {price.retrievedAt}.
          </>
        ) : null}
      </p>
      <p className="meta">{price?.minTables ? `${t.minTables}: ${price.minTables}` : ""}</p>
    </Link>
  );
}
