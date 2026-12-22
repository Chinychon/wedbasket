import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/directory";
import { CreditLine, Essay, PriceBlock } from "@/components/site";
import { areaName } from "@/lib/areas";
import { catalog, packagesFor, vendorBySlug } from "@/lib/catalog";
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
    <article className="wrap ruled page-hero">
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
      <Essay paragraphs={venueEssay(vendor, locale)} />
      <div className="inline-actions">
        <Link className="btn seal" href={`/${locale}/enquire/`}>
          {t.enquire}
        </Link>
        <a className="btn line" href={vendor.website} rel="noreferrer">
          {vendor.website.replace(/^https?:\/\//, "").slice(0, 48)}
        </a>
      </div>
      <div>
        {packages.map((pkg) => (
          <section className="package" key={pkg.id}>
            <div className="split">
              <div>
                <h3>
                  <Link href={`/${locale}/packages/${pkg.id}/`}>{locale === "zh" && pkg.nameZh ? pkg.nameZh : pkg.name}</Link>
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
      <figure className="figure">
        <Image src="/editorial/tables.jpg" alt="" width={1600} height={1000} />
        <figcaption>
          <CreditLine locale={locale} />
        </figcaption>
      </figure>
    </article>
  );
}
