import { notFound } from "next/navigation";
import { ListingBrowser } from "@/components/filters";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { catalog, venueKind } from "@/lib/catalog";
import { CompiledList } from "@/components/compiled-list";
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
    path: "/restaurants/",
    title: tr(locale, "Chinese restaurant wedding banquets in KL", "吉隆坡中餐厅婚宴"),
    description:
      tr(locale, "Chinese restaurant banquet prices from the restaurants’ own sheets, with secondary-guide ranges kept separate.", "中餐厅自己公布的婚宴价目，以及另行标明的二手指南区间。"),
  });
}

export default async function Restaurants({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="page-hero">
      <h1>{tr(locale, "Restaurant banquet rooms", "中餐厅婚宴")}</h1>
      <ListingBrowser
        locale={locale}
        rows={listingRows((vendor) => venueKind(vendor) === "restaurant" && !vendor.secondary)}
      />
      <section className="essay-after">
        <Essay paragraphs={essay("restaurants", locale)} />
      </section>
      <h2>{tr(locale, "Secondary guide ranges", "二手指南区间")}</h2>
      <p className="note">
        {tr(locale, "The rows below are price ranges from The Wedding Notebook, a secondary guide. They are not the restaurants’ own package prices, and they stay separate from the sheets above.", "以下 51 行来自《婚礼笔记》的价格区间，不是餐厅自己的配套价。它们与上面的自有价目分开。")}
      </p>
      <CompiledList packages={catalog().packages.filter((pkg) => pkg.secondary)} locale={locale} />
    </div>
  );
}
