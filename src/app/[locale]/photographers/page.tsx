import Link from "next/link";
import { notFound } from "next/navigation";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { catalog, venueKind } from "@/lib/catalog";
import { isAddOn } from "@/lib/venue-context";
import { headlineAmount, money, unitLabel } from "@/lib/money";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";
import { tr } from "@/lib/localize";
import { asLocale } from "@/lib/locales";
import { lineName } from "@/lib/line-name";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = asLocale(rawLocale);
  return {
    ...pageMeta({
      locale,
      path: "/photographers/",
      title: tr(locale, "Photographers", "摄影师名单"),
      description:
        tr(locale, "Photographers and bridal studios share the same sourced package list.", "摄影师与婚纱摄影室使用同一份已找到出处的价目。"),
    }),
    robots: { index: false, follow: false },
  };
}

export default async function Photographers({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const studios = new Map(catalog().vendors.filter((vendor) => venueKind(vendor) === "studio").map((vendor) => [vendor.slug, vendor]));
  const lines = catalog()
    .packages.filter((pkg) => studios.has(pkg.vendorSlug))
    .filter((pkg) => /photo|video|pre-?wedding|outdoor|indoor|destination/i.test(`${pkg.name} ${pkg.tags.join(" ")}`))
    .filter((pkg) => !isAddOn(pkg) && !/makeup|make-up|\bhair\b/i.test(`${pkg.name} ${pkg.tags.join(" ")}`))
    .sort((a, b) => (a.amount ?? a.rangeLow ?? Infinity) - (b.amount ?? b.rangeLow ?? Infinity));
  const amounts = lines.map((pkg) => pkg.amount ?? pkg.rangeLow).filter((value): value is number => value != null);
  const vendorCount = new Set(lines.map((pkg) => pkg.vendorSlug)).size;
  return (
    <div className="page-hero">
      <h1>{tr(locale, "Photographers", "摄影师")}</h1>
      {lines.length ? (
        <section className="context-block">
          <p>
            {tr(
              locale,
              "{lines} photography and video lines from {studios} studios are on file{priced}. They are listed from the lowest price up, each with its unit; the studio page shows the source and the date it was read.",
              "已收录 {studios} 家摄影室的 {lines} 条摄影或录像配套{priced}。下面按价格由低到高排列，每一条都写明计价单位，点进商家页可看出处和读取日期。",
              {
                lines: lines.length,
                studios: vendorCount,
                priced: amounts.length
                  ? tr(locale, ", priced from {min} to {max}", "，标价从 {min} 到 {max}", {
                      min: money(Math.min(...amounts)),
                      max: money(Math.max(...amounts)),
                    })
                  : "",
              },
            )}
          </p>
          <ul>
            {lines.map((pkg) => (
              <li key={pkg.id}>
                <Link href={`/${locale}/vendors/${pkg.vendorSlug}/`}>{studios.get(pkg.vendorSlug)!.name}</Link>
                {" · "}
                {lineName(pkg, locale, "name")}
                {": "}
                {headlineAmount(pkg) ?? pkg.priceAsPublished ?? tr(locale, "price not yet sourced", "价格尚未找到出处")}
                {` ${unitLabel(pkg.unit, locale)}`}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <Essay paragraphs={essay("bridal", locale)} />
      <p>
        <Link href={`/${locale}/bridal/`}>{tr(locale, "Open the bridal studio list", "打开婚纱摄影名单")}</Link>
      </p>
    </div>
  );
}
