import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Filters, ResultGrid, rows, type Query } from "@/components/directory";
import { copy, isLocale } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "zh" ? "吉隆坡中式婚宴价格" : "Chinese wedding banquet prices",
    description:
      locale === "zh"
        ? "按地区、每席价格、最低席数和价格日期筛选吉隆坡与巴生谷婚宴。"
        : "Filter Klang Valley Chinese wedding banquets by area, price per table, minimum tables and the date of the price.",
    alternates: { languages: { en: "/en/banquets", "zh-Hans": "/zh/banquets" } },
  };
}

export default async function Banquets({
  params,
  searchParams,
}: LayoutProps<"/[locale]"> & { searchParams: Promise<Query> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const query = await searchParams;
  const t = copy(locale);
  const { items } = rows(locale, "banquet", undefined, query);
  return (
    <div className="wrap page-hero">
      <p className="kicker">WedBasket</p>
      <h1>{t.banquetTitle}</h1>
      <p className="lede" style={{ color: "var(--muted)" }}>
        {t.banquetLede}
      </p>
      <Filters locale={locale} action={`/${locale}/banquets`} query={query} />
      <ResultGrid locale={locale} items={items} />
    </div>
  );
}
