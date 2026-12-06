import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Filters, ResultGrid, rows, type Query } from "@/components/directory";
import { AREAS, areaName } from "@/lib/areas";
import { copy, isLocale } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export function generateStaticParams() {
  return Object.keys(AREAS).flatMap((area) => [
    { locale: "en", area },
    { locale: "zh", area },
  ]);
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; area: string }> }): Promise<Metadata> {
  const { locale, area } = await params;
  const name = areaName(area, locale === "zh" ? "zh" : "en");
  return {
    title: locale === "zh" ? `${name}婚宴价格一桌` : `Wedding banquet price per table in ${name}`,
    description:
      locale === "zh"
        ? `${name}中式婚宴已公布的每席价格。`
        : `Published per-table Chinese banquet prices in ${name}.`,
    alternates: {
      languages: { en: `/en/banquets/${area}`, "zh-Hans": `/zh/banquets/${area}` },
    },
  };
}

export default async function AreaBanquets({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; area: string }>;
  searchParams: Promise<Query>;
}) {
  const { locale: raw, area } = await params;
  if (!isLocale(raw) || !AREAS[area]) notFound();
  const locale = raw as Locale;
  const query = await searchParams;
  const t = copy(locale);
  const { items } = rows(locale, "banquet", area, query);
  const name = areaName(area, locale);
  return (
    <div className="wrap page-hero">
      <p className="kicker">{name}</p>
      <h1>{locale === "zh" ? `${name}婚宴价格` : `${name} banquet prices`}</h1>
      <p className="lede" style={{ color: "var(--muted)" }}>
        {t.banquetLede}
      </p>
      {items.length === 0 ? <p>{locale === "zh" ? "这一区还没有核实过的价格。" : "No verified price is filed for this area yet."}</p> : null}
      <Filters locale={locale} action={`/${locale}/banquets/${area}`} query={query} areaLocked={area} />
      <ResultGrid locale={locale} items={items} />
    </div>
  );
}
