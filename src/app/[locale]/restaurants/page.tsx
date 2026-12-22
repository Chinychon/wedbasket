import { notFound } from "next/navigation";
import { ListingBrowser } from "@/components/filters";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { venueKind } from "@/lib/catalog";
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
        ? "已入档的中餐厅婚宴价目。目前有出处的是 ICC Pudu 的 Hao Xiang Chi。"
        : "Filed Chinese restaurant banquet sheets. The sourced restaurant on file is Hao Xiang Chi at ICC Pudu.",
  });
}

export default async function Restaurants({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="wrap ruled page-hero">
      <h1>{locale === "zh" ? "中餐厅婚宴" : "Restaurant banquet rooms"}</h1>
      <Essay paragraphs={essay("restaurants", locale)} />
      <ListingBrowser locale={locale} rows={listingRows((vendor) => venueKind(vendor) === "restaurant")} />
    </div>
  );
}
