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
      <p className="note">
        {locale === "zh"
          ? "Shangri-La、Four Seasons 和 Pavilion Hotel 的手册无法直接下载，这些行标为暂定，并保留出处。One World Hotel 的手册年份是 2025。Grand Hyatt 只有容量，价格尚未找到出处。DoubleTree by Hilton 和 Hilton Kuala Lumpur 没有收录配套价格。"
          : "Shangri-La, Four Seasons and Pavilion Hotel brochures blocked a direct download. Those rows are marked provisional and keep their source. The One World Hotel brochure year is 2025. Grand Hyatt has a capacity figure and no package price. DoubleTree by Hilton and Hilton Kuala Lumpur have no filed package price."}
      </p>
      <ListingBrowser locale={locale} rows={listingRows((vendor) => venueKind(vendor) === "hotel")} />
    </div>
  );
}
