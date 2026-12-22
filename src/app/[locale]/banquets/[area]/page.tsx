import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AreaLinks, Filters, ResultGrid, rows, type Query } from "@/components/directory";
import { AREAS, areaName, liveAreas } from "@/lib/areas";
import { copy, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/banquets/[area]">): Promise<Metadata> {
  const { locale: raw, area } = await params;
  const locale: Locale = raw === "zh" ? "zh" : "en";
  const name = areaName(area, locale);
  return pageMetadata({
    locale,
    path: `/banquets/${area}`,
    title: locale === "zh" ? `${name}婚宴价格一桌` : `Wedding banquet price per table in ${name}`,
    description: locale === "zh" ? `${name}中式婚宴已公布的每席价格，附日期与出处。` : `Published per-table Chinese banquet prices in ${name}, with the date and source of each figure.`,
    // Areas with no venue yet stay reachable but out of search results.
    noindex: !liveAreas().includes(area),
  });
}

export default async function AreaBanquets({ params, searchParams }: PageProps<"/[locale]/banquets/[area]">) {
  const { locale: raw, area } = await params;
  if (!isLocale(raw) || !AREAS[area]) notFound();
  const locale: Locale = raw;
  const query = (await searchParams) as Query;
  const t = copy(locale);
  const { items } = rows(locale, "banquet", area, query);
  const name = areaName(area, locale);
  return (
    <div className="wrap page-hero">
      <p className="kicker">{name}</p>
      <h1>{locale === "zh" ? `${name}婚宴价格` : `${name} banquet prices`}</h1>
      <p className="lede-muted">{t.banquetLede}</p>
      <AreaLinks locale={locale} current={area} />
      <Filters locale={locale} action={`/${locale}/banquets/${area}`} query={query} areaLocked={area} />
      <ResultGrid locale={locale} items={items} />
    </div>
  );
}
