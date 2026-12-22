import { notFound } from "next/navigation";
import { ListingBrowser } from "@/components/filters";
import { Essay } from "@/components/site";
import { isLocale } from "@/lib/i18n";
import { listingRows } from "@/lib/listing";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return pageMeta({
    locale: locale === "zh" ? "zh" : "en",
    path: "/vendors/",
    title: locale === "zh" ? "场地与商家索引" : "Venue and vendor index",
    description:
      locale === "zh"
        ? "婚篮收录的酒店、餐厅、摄影室和其他商家，按已公布价格列出。"
        : "Hotels, restaurants, studios and other vendors filed on WedBasket, with the published price where one exists.",
  });
}

export default async function VendorsIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const rows = listingRows(() => true);
  return (
    <div className="page-hero">
      <h1>{locale === "zh" ? "场地索引" : "Venue index"}</h1>
      <Essay
        paragraphs={
          locale === "zh"
            ? [
                "这一页把已入档的场地和商家放在同一份名单里，方便按名称查找。酒店宴会厅、中餐厅、摄影室、婚车和礼品商家都在这里。每一张卡片只显示该商家自己公布的价格，或在没有价格时写明价格尚未找到出处。",
                "比较时先看计价单位和税项，再看金额。每席价格和每位价格不能直接相减。二手指南的价格区间留在餐厅页，并与商家自己的配套价分开。没有公开价格的场地仍然列出，因为空白比猜测更准确。",
                "打开一张卡片会进入该商家的页面。页面上的出处、网址和读取日期，是判断这个数字从哪里来的依据。这一页不是推荐名单，也不是报价。",
              ]
            : [
                "This index puts every filed venue and vendor in one list, so a name can be found without opening each category. Hotel ballrooms, Chinese restaurants, studios, wedding cars and gift sellers are all here. Each card shows that vendor’s own published price, or says Price not yet sourced when no price was filed.",
                "Compare the unit and the tax wording before the amount. A per-table price and a per-person price are not interchangeable. Secondary-guide ranges stay on the restaurant page, separate from a restaurant’s own package sheet. A venue with no public price stays listed, because a blank line is more accurate than a guess.",
                "Opening a card leads to that vendor’s page. The source, the link and the date read are the record of where the figure came from. This index is not a recommendation and not a quote.",
              ]
        }
      />
      <ListingBrowser locale={locale} rows={rows} />
    </div>
  );
}
