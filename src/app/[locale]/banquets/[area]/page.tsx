import { notFound } from "next/navigation";
import { ListingBrowser } from "@/components/filters";
import { Essay } from "@/components/site";
import { areaRollCall } from "@/lib/listing-reading";
import { AREAS, areaName } from "@/lib/areas";
import { catalog, isBanquetVenue } from "@/lib/catalog";
import { copy, isLocale } from "@/lib/i18n";
import { listingRows } from "@/lib/listing";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";
import { tr } from "@/lib/localize";
import { asLocale, LOCALE_CODES } from "@/lib/locales";

const INDEXABLE_AREAS = Object.keys(AREAS).filter((area) => {
  if (area === "singapore" || area === "klang-valley") return false;
  return catalog().vendors.some((vendor) => vendor.areaSlug === area);
});

export function generateStaticParams() {
  return INDEXABLE_AREAS.flatMap((area) => LOCALE_CODES.map((locale) => ({ locale, area })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; area: string }> }) {
  const { locale: rawLocale, area } = await params;
  const locale = asLocale(rawLocale);
  const name = areaName(area, locale);
  return pageMeta({
    locale,
    path: `/banquets/${area}/`,
    title: tr(locale, "{name} banquet prices", "{name}婚宴价格", { name }),
    description: tr(locale, "Filed banquet venues in {name}, with sources.", "{name}已入档的婚宴场地与出处。", { name }),
  });
}

export default async function AreaBanquets({ params }: { params: Promise<{ locale: string; area: string }> }) {
  const { locale: raw, area } = await params;
  if (!isLocale(raw) || !INDEXABLE_AREAS.includes(area)) notFound();
  const locale = raw as Locale;
  const t = copy(locale);
  const name = areaName(area, locale);
  return (
    <div className="page-hero">
      <h1>{tr(locale, "{name} banquet prices", "{name}婚宴价格", { name })}</h1>
      <Essay
        paragraphs={areaRollCall(area, locale)}
      />
      <ListingBrowser
        locale={locale}
        areaLocked={area}
        rows={listingRows((vendor) => isBanquetVenue(vendor) && vendor.areaSlug === area)}
      />
      <p className="note">{t.basisNote}</p>
    </div>
  );
}
