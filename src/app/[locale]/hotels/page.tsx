import { notFound } from "next/navigation";
import { ListingBrowser } from "@/components/filters";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { venueKind } from "@/lib/catalog";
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
    path: "/hotels/",
    title: tr(locale, "Hotel ballroom wedding packages in KL", "吉隆坡酒店婚宴配套"),
    description:
      tr(locale, "Hotel ballroom Chinese wedding packages, with the source of each printed price.", "酒店宴会厅已公布的中式婚宴配套，附出处。"),
  });
}

export default async function Hotels({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="page-hero">
      <h1>{tr(locale, "Hotel ballrooms", "酒店宴会厅")}</h1>
      <p className="note">
        {tr(locale, "Shangri-La, Four Seasons and Pavilion Hotel prices are shown as published, with their source. The One World Hotel brochure year is 2025. Grand Hyatt has a capacity figure and no package price.", "Shangri-La、Four Seasons 和 Pavilion Hotel 的价格按公开手册原文列出，并附出处。One World Hotel 的手册年份是 2025。Grand Hyatt 只有容量，价格尚未找到出处。")}
      </p>
      <ListingBrowser locale={locale} rows={listingRows((vendor) => venueKind(vendor) === "hotel")} />
      <section className="essay-after">
        <Essay paragraphs={essay("hotels", locale)} />
      </section>
    </div>
  );
}
