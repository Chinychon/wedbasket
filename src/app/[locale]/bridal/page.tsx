import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Filters, ResultGrid, rows, type Query } from "@/components/directory";
import { copy, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/bridal">): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = raw === "zh" ? "zh" : "en";
  return pageMetadata({
    locale,
    path: "/bridal",
    title: locale === "zh" ? "吉隆坡婚纱摄影价格" : "Pre-wedding photography prices in KL",
    description: locale === "zh" ? "摄影室官网公布的婚纱摄影配套与价格。" : "Pre-wedding photography packages and prices printed on Kuala Lumpur studios’ own sites.",
  });
}

export default async function Bridal({ params, searchParams }: PageProps<"/[locale]/bridal">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const query = (await searchParams) as Query;
  const t = copy(locale);
  const { items } = rows(locale, "bridal", undefined, query);
  return (
    <div className="wrap page-hero">
      <p className="kicker">WedBasket</p>
      <h1>{t.bridalTitle}</h1>
      <p className="lede-muted">{t.bridalLede}</p>
      <Filters locale={locale} action={`/${locale}/bridal`} query={query} />
      <ResultGrid locale={locale} items={items} />
    </div>
  );
}
