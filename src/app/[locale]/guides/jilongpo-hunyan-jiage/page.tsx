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

export function generateStaticParams() {
  return [{ locale: "zh" }];
}

export async function generateMetadata() {
  return pageMeta({
    locale: "zh",
    path: "/guides/jilongpo-hunyan-jiage/",
    title: "吉隆坡婚宴价格一桌",
    description: "吉隆坡酒店与中餐厅公布的婚宴每席价格，附观察日期、净价或 ++，以及原文链接。",
  });
}

export default async function KeywordZh({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw) || raw !== "zh") notFound();
  const locale = raw as Locale;
  return (
    <div className="page-hero">
      <h1>吉隆坡婚宴价格一桌</h1>
      <p>
        <Link href="/en/guides/wedding-banquet-price-per-table-kl/">wedding banquet price per table KL</Link>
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
