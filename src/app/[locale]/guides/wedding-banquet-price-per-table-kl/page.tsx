import Link from "next/link";
import { notFound } from "next/navigation";
import { isBanquetVenue } from "@/lib/catalog";
import { ListingBrowser } from "@/components/filters";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { isLocale } from "@/lib/i18n";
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
    path: "/guides/wedding-banquet-price-per-table-kl/",
    // The Chinese page has always kept the English title and description here.
    title: tr(locale, "Wedding banquet price per table KL", "Wedding banquet price per table KL"),
    description: tr(
      locale,
      "Per-table Chinese wedding banquet prices printed by Kuala Lumpur venues, with the date each price was read.",
      "Per-table Chinese wedding banquet prices printed by Kuala Lumpur venues, with the date each price was read.",
    ),
  });
}

export default async function KeywordEn({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="page-hero">
      <h1>{tr(locale, "Wedding banquet price per table in KL", "吉隆坡婚宴每席价格")}</h1>
      <p>
        <Link href="/zh/guides/jilongpo-hunyan-jiage/">吉隆坡婚宴价格一桌</Link>
      </p>
      <ListingBrowser
        locale={locale}
        areaLocked="kuala-lumpur"
        rows={listingRows((vendor) => isBanquetVenue(vendor) && vendor.areaSlug === "kuala-lumpur")}
      />
      <section className="essay-after">
        <Essay paragraphs={essay("banquets", locale)} />
      </section>
    </div>
  );
}
