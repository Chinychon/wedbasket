import { notFound } from "next/navigation";
import { ListingBrowser } from "@/components/filters";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";
import { BANDS, bandRows } from "../../guides/budget-per-table/page";
import { tr } from "@/lib/localize";
import { asLocale, LOCALE_CODES } from "@/lib/locales";
import { localize } from "@/lib/localize";

export function generateStaticParams() {
  return BANDS.filter((band) => bandRows(band.slug).length >= 3).flatMap((band) => LOCALE_CODES.map((locale) => ({ locale, band: band.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; band: string }> }) {
  const { locale: rawLocale, band } = await params;
  const locale = asLocale(rawLocale);
  const item = BANDS.find((entry) => entry.slug === band);
  return pageMeta({
    locale,
    path: `/prices/${band}/`,
    title: item ? localize(locale, item) : band,
    description:
      tr(locale, "Filed venues in one per-table price band. Nett and ++ are not converted.", "同一每席价格区间里的已入档场地。净价与 ++ 不换算。"),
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
    <div className="page-hero">
      <h1>{localize(locale, item)}</h1>
      <p>
        {tr(locale, "This page lists only a venue’s own published price when it can be read as one per-table amount. Secondary-guide ranges are not listed here. Nett, plus and plus-plus prices can share a band and still settle differently. Open the venue page and read the tax wording and the minimum before the amount. Stale showcase prices stay off this page. The band is a way to find sheets. It is not a recommendation, and it is not a promise that the printed figure will be honoured on a chosen date.", "这一页只列出场地自己公布、并且能读成单一每席金额的价格。二手指南的区间不在这里。净价、加号和双加号可能落在同一区间，账单仍可能不同。请打开场地页，先看税项和最低席数，再看金额。过期的展示价不进入这一页。区间只是查找价目的方法，不是推荐，也不保证印出的数字会在选定的日子兑现。")}
      </p>
      <ListingBrowser locale={locale} rows={rows} />
      <section className="essay-after">
        <Essay paragraphs={essay("budget", locale)} />
      </section>
    </div>
  );
}
