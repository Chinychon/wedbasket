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
import { venueEssay } from "@/lib/venue-essay";
import type { Locale } from "@/lib/types";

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
          address: { "@type": "PostalAddress", addressLocality: vendor.city, addressCountry: "MY" },
        }}
      />
      <p className="meta">{areaName(vendor.areaSlug, locale)}</p>
      <h1>{vendor.name}</h1>
      <p className="note">{t.notAQuote}</p>
      <p className="lede">{locale === "zh" ? vendor.summaryZh : vendor.summaryEn}</p>
      {vendor.secondary ? (
        <p className="note">
          {locale === "zh"
            ? "这一页的数字来自二手指南 The Wedding Notebook，是价格区间，不是餐厅自己的配套价。"
            : "The figures on this page come from The Wedding Notebook, a secondary guide. They are price ranges, not the restaurant’s own package prices."}
        </p>
      ) : null}
      {locale === "zh" ? (
        <p>
          {vendor.name} 的中文页与英文页读同一份公开文件。价格按原文显示，税项不改写。若这一页标了暂定、手册年份或二手来源，那些标记优先于金额。没有印出的费用保持空白。这一页不是报价，也不是评价。
        </p>
      ) : null}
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
                    locale === "zh" && pkg.nameZh ? pkg.nameZh : pkg.name
                  ) : (
                    <Link href={`/${locale}/packages/${pkg.id}/`}>{locale === "zh" && pkg.nameZh ? pkg.nameZh : pkg.name}</Link>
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
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </div>
            </div>
          </section>
        ))}
      </div>
      <section className="essay-after">
        <h2>{locale === "zh" ? "关于这些价格" : "About these figures"}</h2>
        <Essay paragraphs={venueEssay(vendor, locale)} />
      </section>
      <figure className="figure">
        <Image src="/editorial/tables.jpg" alt="" width={1600} height={1000} />
        <figcaption>
          <CreditLine locale={locale} />
        </figcaption>
      </figure>
    </article>
  );
}
