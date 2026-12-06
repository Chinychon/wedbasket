import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Filters, ResultGrid, rows, type Query } from "@/components/directory";
import { copy, isLocale } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "zh" ? "吉隆坡婚纱摄影价格" : "Pre-wedding photography prices in KL",
    description: locale === "zh" ? "摄影室官网公布的婚纱配套。" : "Pre-wedding packages printed on the studios’ own sites.",
  };
}

export default async function Bridal({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Query>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const query = await searchParams;
  const t = copy(locale);
  const { items } = rows(locale, "bridal", undefined, query);
  return (
    <div className="wrap page-hero">
      <p className="kicker">WedBasket</p>
      <h1>{t.bridalTitle}</h1>
      <p style={{ color: "var(--muted)" }}>{t.bridalLede}</p>
      <Filters locale={locale} action={`/${locale}/bridal`} query={query} />
      <ResultGrid locale={locale} items={items} />
    </div>
  );
}
