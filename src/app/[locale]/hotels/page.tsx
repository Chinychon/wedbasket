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
    path: "/hotels/",
    title: locale === "zh" ? "吉隆坡酒店婚宴配套" : "Hotel ballroom wedding packages in KL",
    description:
      locale === "zh"
        ? "酒店宴会厅已公布的中式婚宴配套，附出处。"
        : "Hotel ballroom Chinese wedding packages, with the source of each printed price.",
  });
}

export default async function Hotels({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="wrap ruled page-hero">
      <h1>{locale === "zh" ? "酒店宴会厅" : "Hotel ballrooms"}</h1>
      <Essay paragraphs={essay("hotels", locale)} />
      <ListingBrowser locale={locale} rows={listingRows((vendor) => venueKind(vendor) === "hotel")} />
    </div>
  );
}
