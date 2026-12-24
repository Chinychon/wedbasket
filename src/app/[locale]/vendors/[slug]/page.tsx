import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/directory";
import { SourceLink } from "@/components/source-link";
import { CreditLine, Essay, PriceBlock } from "@/components/site";
import { areaName } from "@/lib/areas";
import { capacities, catalog, packagesFor, vendorBySlug } from "@/lib/catalog";
import { copy, isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { venueReading } from "@/lib/venue-reading";
import { VendorFacts } from "@/components/venue-context";
import type { Locale, PackagePrice } from "@/lib/types";

function packageTitle(pkg: PackagePrice, locale: Locale) {
  if (locale === "zh" && pkg.nameZh) return pkg.nameZh;
  if (locale === "zh" && pkg.secondary) return "各款菜单的公开价格区间";
  return pkg.name;
}

export function generateStaticParams() {
  return catalog().vendors.flatMap((vendor) => [
    { locale: "en", slug: vendor.slug },
    { locale: "zh", slug: vendor.slug },
  ]);
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const vendor = vendorBySlug(slug);
  if (!vendor) return {};
  const pkgs = packagesFor(slug).filter((pkg) => pkg.amount != null);
  const lead = pkgs[0];
  const price = lead?.amount ? `MYR ${lead.amount}` : locale === "zh" ? "价格尚未找到出处" : "Price not yet sourced";
  return pageMeta({
    locale: locale === "zh" ? "zh" : "en",
    path: `/vendors/${slug}/`,
    title: `${vendor.name} · ${price}`,
    description: locale === "zh" ? vendor.summaryZh : vendor.summaryEn,
  });
}

export default async function VendorPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: raw, slug } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const vendor = vendorBySlug(slug);
  if (!vendor) notFound();
  const t = copy(locale);
  const packages = packagesFor(slug);
  return (
    <article className="page-hero">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: vendor.name,
          url: vendor.website,
          address: {
            "@type": "PostalAddress",
            ...(vendor.city && !/not stated/i.test(vendor.city) ? { addressLocality: vendor.city } : {}),
            addressCountry: "MY",
          },
        }}
      />
      <p className="meta">{areaName(vendor.areaSlug, locale)}</p>
      <h1>{vendor.name}</h1>
      {vendor.secondary ? (
        <p className="note">
          {locale === "zh"
            ? `${vendor.name} 的数字来自二手指南《婚礼笔记》，是 ${vendor.name} 的价格区间，不是这家餐厅自己的配套价。`
            : `${vendor.name} is listed from The Wedding Notebook. The figure is a range for ${vendor.name}, not that restaurant’s own package price.`}
        </p>
      ) : (
        <>
          <p className="note">
            {packages.some((pkg) => pkg.amount != null || pkg.rangeLow != null || pkg.priceAsPublished)
              ? t.notAQuote
              : locale === "zh"
                ? "这一页列出场地自己公布的内容，不是婚篮发出的报价。"
                : "This page lists what the venue itself publishes. It is not a quote from WedBasket."}
          </p>
          <p className="lede">{locale === "zh" ? vendor.summaryZh : vendor.summaryEn}</p>
        </>
      )}
      {packages.some((pkg) => pkg.provisional) ? (
        <p className="note">
          {locale === "zh"
            ? "这一页的价格按公开手册原文列出，并附出处和读取日期。"
            : "Prices on this page are shown as published, with the source and the date read."}
        </p>
      ) : null}
      {packages.some((pkg) => pkg.brochureYear) ? (
        <p className="note">{(() => {
            const year = packages.find((pkg) => pkg.brochureYear)?.brochureYear;
            return locale === "zh" ? `手册年份：${year}。这份手册可能已被取代。` : `Brochure year: ${year}. This brochure may have been superseded.`;
          })()}</p>
      ) : null}
      {(() => {
        const rows = capacities().filter(
          (row) => vendor.name.startsWith(row.venue) || row.venue.startsWith(vendor.name.split(" · ")[0]),
        );
        if (!rows.length) return null;
        return (
          <div className="capacity">
            <p className="meta">{t.capacity}</p>
            <ul>
              {rows.map((row) => (
                <li key={row.id}>
                  <strong>{row.space}</strong> {row.capacityAsPublished}{" "}
                  <span className="cite">
                    <SourceLink url={row.sourceUrl} /> · {t.retrieved} {row.retrievedAt}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        );
      })()}
      <div className="inline-actions">
        <Link className="btn seal" href={`/${locale}/enquire/#referrer=vendor:${slug}&venue=${encodeURIComponent(vendor.name)}`}>
          {t.enquire}
        </Link>
        <a className="btn line" href={vendor.website} rel="noreferrer">
          {vendor.website.replace(/^https?:\/\//, "").split("/")[0]}
        </a>
      </div>
      <div>
        {packages.map((pkg) => (
          <section className="package" key={pkg.id}>
            <div className="split">
              <div>
                <h3>
                  {pkg.id.startsWith("compiled-") ? (
                    packageTitle(pkg, locale)
                  ) : (
                    <Link href={`/${locale}/packages/${pkg.id}/`}>{packageTitle(pkg, locale)}</Link>
                  )}
                </h3>
                <PriceBlock pkg={pkg} locale={locale} />
              </div>
              <div>
                {pkg.inclusions.length ? (
                  <>
                    <p className="meta">{t.includes}</p>
                    <ul className="inclusions">
                      {pkg.inclusions.slice(0, 12).map((item) => (
                        <li key={item}>{locale === "zh" ? `${vendor.name}：${item}` : item}</li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </div>
            </div>
          </section>
        ))}
      </div>
      <VendorFacts vendor={vendor} locale={locale} />
      <Essay paragraphs={venueReading(vendor, locale)} />
      <figure className="figure">
        <Image src="/editorial/tables.jpg" alt="" width={1600} height={1000} />
        <figcaption>
          <CreditLine locale={locale} subject={vendor.name} />
        </figcaption>
      </figure>
    </article>
  );
}
