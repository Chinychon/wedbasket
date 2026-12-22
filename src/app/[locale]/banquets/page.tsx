import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AreaLinks, Filters, ResultGrid, rows, type Query } from "@/components/directory";
import { copy, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/banquets">): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = raw === "zh" ? "zh" : "en";
  return pageMetadata({
    locale,
    path: "/banquets",
    title: locale === "zh" ? "吉隆坡中式婚宴价格" : "Chinese wedding banquet prices in KL",
    description:
      locale === "zh"
        ? "按地区、每席价格、最低席数和价格日期筛选吉隆坡与巴生谷婚宴。"
        : "Filter Klang Valley Chinese wedding banquets by area, price per table, minimum tables and the date of the price.",
  });
}

export default async function Banquets({ params, searchParams }: PageProps<"/[locale]/banquets">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const query = (await searchParams) as Query;
  const t = copy(locale);
  const { items } = rows(locale, "banquet", undefined, query);
  return (
    <div className="wrap page-hero">
      <p className="kicker">WedBasket</p>
      <h1>{t.banquetTitle}</h1>
      <p className="lede-muted">{t.banquetLede}</p>
      <AreaLinks locale={locale} />
      <Filters locale={locale} action={`/${locale}/banquets`} query={query} />
      <ResultGrid locale={locale} items={items} />
    </div>
  );
}
