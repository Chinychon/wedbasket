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

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  return pageMeta({
    locale: locale === "zh" ? "zh" : "en",
    path: "/restaurants/",
    title: locale === "zh" ? "吉隆坡中餐厅婚宴" : "Chinese restaurant wedding banquets in KL",
    description:
      locale === "zh"
        ? "中餐厅自己公布的婚宴价目，以及另行标明的二手指南区间。"
        : "Chinese restaurant banquet prices from the restaurants’ own sheets, with secondary-guide ranges kept separate.",
  });
}

export default async function Restaurants({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="page-hero">
      <h1>{locale === "zh" ? "中餐厅婚宴" : "Restaurant banquet rooms"}</h1>
      <ListingBrowser
        locale={locale}
        rows={listingRows((vendor) => venueKind(vendor) === "restaurant" && !vendor.secondary)}
      />
      <section className="essay-after">
        <Essay paragraphs={essay("restaurants", locale)} />
      </section>
      <h2>{locale === "zh" ? "二手指南区间" : "Secondary guide ranges"}</h2>
      <p className="note">
        {locale === "zh"
          ? "以下 51 行来自 The Wedding Notebook 的价格区间，不是餐厅自己的配套价。它们与上面的自有价目分开。"
          : "The rows below are price ranges from The Wedding Notebook, a secondary guide. They are not the restaurants’ own package prices, and they stay separate from the sheets above."}
      </p>
      <CompiledList packages={catalog().packages.filter((pkg) => pkg.secondary)} locale={locale} />
    </div>
  );
}
