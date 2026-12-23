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

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return {
    ...pageMeta({
      locale: locale === "zh" ? "zh" : "en",
      path: "/photographers/",
      title: locale === "zh" ? "摄影师名单" : "Photographers",
      description:
        locale === "zh"
          ? "摄影师与婚纱摄影室使用同一份已找到出处的价目。"
          : "Photographers and bridal studios share the same sourced package list.",
    }),
    robots: { index: false, follow: false },
  };
}

export default async function Photographers({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const zh = locale === "zh";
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
      <h1>{zh ? "摄影师" : "Photographers"}</h1>
      {lines.length ? (
        <section className="context-block">
          <p>
            {zh
              ? `已收录 ${vendorCount} 家摄影室的 ${lines.length} 条摄影或录像配套${amounts.length ? `，标价从 ${money(Math.min(...amounts))} 到 ${money(Math.max(...amounts))}` : ""}。下面按价格由低到高排列，每一条都写明计价单位，点进商家页可看出处和读取日期。`
              : `${lines.length} photography and video lines from ${vendorCount} studios are on file${amounts.length ? `, priced from ${money(Math.min(...amounts))} to ${money(Math.max(...amounts))}` : ""}. They are listed from the lowest price up, each with its unit; the studio page shows the source and the date it was read.`}
          </p>
          <ul>
            {lines.map((pkg) => (
              <li key={pkg.id}>
                <Link href={`/${locale}/vendors/${pkg.vendorSlug}/`}>{studios.get(pkg.vendorSlug)!.name}</Link>
                {" · "}
                {zh && pkg.nameZh ? pkg.nameZh : pkg.name}
                {": "}
                {headlineAmount(pkg) ?? pkg.priceAsPublished ?? (zh ? "价格尚未找到出处" : "price not yet sourced")}
                {` ${unitLabel(pkg.unit, locale)}`}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <Essay paragraphs={essay("bridal", locale)} />
      <p>
        <Link href={`/${locale}/bridal/`}>{locale === "zh" ? "打开婚纱摄影名单" : "Open the bridal studio list"}</Link>
      </p>
    </div>
  );
}
