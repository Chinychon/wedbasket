import { notFound } from "next/navigation";
import { ListingBrowser } from "@/components/filters";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";
import { BANDS, bandRows } from "../../guides/budget-per-table/page";

export function generateStaticParams() {
  return BANDS.filter((band) => bandRows(band.slug).length >= 3).flatMap((band) => [
    { locale: "en", band: band.slug },
    { locale: "zh", band: band.slug },
  ]);
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; band: string }> }) {
  const { locale, band } = await params;
  const item = BANDS.find((entry) => entry.slug === band);
  return pageMeta({
    locale: locale === "zh" ? "zh" : "en",
    path: `/prices/${band}/`,
    title: locale === "zh" ? item?.zh ?? band : item?.en ?? band,
    description:
      locale === "zh"
        ? "同一每席价格区间里的已入档场地。净价与 ++ 不换算。"
        : "Filed venues in one per-table price band. Nett and ++ are not converted.",
  });
}

export default async function BandPage({ params }: { params: Promise<{ locale: string; band: string }> }) {
  const { locale: raw, band } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const item = BANDS.find((entry) => entry.slug === band);
  const rows = bandRows(band);
  if (!item || rows.length < 3) notFound();
  return (
    <div className="wrap ruled page-hero">
      <h1>{locale === "zh" ? item.zh : item.en}</h1>
      <Essay paragraphs={essay("budget", locale)} />
      <ListingBrowser locale={locale} rows={rows} />
    </div>
  );
}
