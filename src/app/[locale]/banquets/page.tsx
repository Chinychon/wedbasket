import { notFound } from "next/navigation";
import { isBanquetVenue } from "@/lib/catalog";
import { ListingBrowser } from "@/components/filters";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { copy, isLocale } from "@/lib/i18n";
import { listingRows } from "@/lib/listing";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";
import { tr } from "@/lib/localize";
import { asLocale } from "@/lib/locales";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale: rawLocale } = await params;
  const locale = asLocale(rawLocale);
  return pageMeta({
    locale,
    path: "/banquets/",
    title: tr(locale, "Chinese wedding banquet prices", "吉隆坡中式婚宴价格"),
    description:
      tr(locale, "Klang Valley banquet venues, with sourced prices, source URLs and retrieval dates.", "巴生谷婚宴场地名单，价格附出处与读取日期。"),
  });
}

export default async function Banquets({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const t = copy(locale);
  return (
    <div className="page-hero">
      <h1>{t.banquetTitle}</h1>
      <p className="lede">{t.banquetLede}</p>
      <ListingBrowser locale={locale} rows={listingRows((vendor) => isBanquetVenue(vendor))} />
      <section className="essay-after">
        <Essay paragraphs={essay("banquets", locale)} />
      </section>
    </div>
  );
}
