import { notFound } from "next/navigation";
import { ListingBrowser } from "@/components/filters";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { AREAS, areaName } from "@/lib/areas";
import { catalog } from "@/lib/catalog";
import { copy, isLocale } from "@/lib/i18n";
import { listingRows } from "@/lib/listing";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";

const INDEXABLE_AREAS = Object.keys(AREAS).filter((area) => {
  if (area === "singapore" || area === "klang-valley") return false;
  return catalog().vendors.some((vendor) => vendor.areaSlug === area);
});

export function generateStaticParams() {
  return INDEXABLE_AREAS.flatMap((area) => [
    { locale: "en", area },
    { locale: "zh", area },
  ]);
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; area: string }> }) {
  const { locale, area } = await params;
  const name = areaName(area, locale === "zh" ? "zh" : "en");
  return pageMeta({
    locale: locale === "zh" ? "zh" : "en",
    path: `/banquets/${area}/`,
    title: locale === "zh" ? `${name}婚宴价格` : `${name} banquet prices`,
    description: locale === "zh" ? `${name}已入档的婚宴场地与出处。` : `Filed banquet venues in ${name}, with sources.`,
  });
}

export default async function AreaBanquets({ params }: { params: Promise<{ locale: string; area: string }> }) {
  const { locale: raw, area } = await params;
  if (!isLocale(raw) || !INDEXABLE_AREAS.includes(area)) notFound();
  const locale = raw as Locale;
  const t = copy(locale);
  const name = areaName(area, locale);
  return (
    <div className="wrap ruled page-hero">
      <h1>{locale === "zh" ? `${name}婚宴价格` : `${name} banquet prices`}</h1>
      <Essay
        paragraphs={[
          ...essay("banquets", locale),
          locale === "zh"
            ? `${name} 这一页只列出该地区已入档的婚宴场地。名单上的价格仍按各场地自己的税项写法显示。没有印价格的场地留在名单上，并写明价格尚未找到出处。地区页不把其他地区的酒店借过来凑数。`
            : `This ${name} page lists only banquet venues filed in that area. Prices keep each venue’s own tax wording. A venue with no printed price stays on the list and says Price not yet sourced. The page does not borrow hotels from another area to fill the list.`,
        ]}
      />
      <ListingBrowser
        locale={locale}
        areaLocked={area}
        rows={listingRows((vendor) => vendor.category === "banquet" && vendor.areaSlug === area)}
      />
      <p className="note">{t.basisNote}</p>
    </div>
  );
}
