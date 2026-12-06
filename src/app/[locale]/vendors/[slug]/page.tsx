import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/directory";
import { PriceBlock } from "@/components/site";
import { areaName } from "@/lib/areas";
import { catalog, packagesFor, vendorBySlug } from "@/lib/catalog";
import { copy, isLocale } from "@/lib/i18n";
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
  const price = lead?.amount ? `MYR ${lead.amount}` : locale === "zh" ? "价格洽询" : "price on request";
  return {
    title: `${vendor.name} wedding price ${price}`,
    description: locale === "zh" ? vendor.summaryZh : vendor.summaryEn,
    alternates: { languages: { en: `/en/vendors/${slug}`, "zh-Hans": `/zh/vendors/${slug}` } },
  };
}

export default async function VendorPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: raw, slug } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const vendor = vendorBySlug(slug);
  if (!vendor) notFound();
  const t = copy(locale);
  const packages = packagesFor(slug);
  const summary = locale === "zh" ? vendor.summaryZh : vendor.summaryEn;
  const capacity = locale === "zh" ? vendor.capacityNoteZh : vendor.capacityNoteEn;
  const offers = packages
    .filter((pkg) => pkg.amount != null)
    .map((pkg) => ({
      "@type": "Offer",
      name: pkg.name,
      price: pkg.amount,
      priceCurrency: "MYR",
      url: pkg.sourceUrl,
      validThrough: pkg.validUntil,
      description: pkg.taxNote,
    }));
  return (
    <article className="wrap page-hero">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: vendor.name,
          url: vendor.website,
          telephone: vendor.phone,
          email: vendor.email,
          address: { "@type": "PostalAddress", addressLocality: vendor.city, addressCountry: "MY" },
          makesOffer: offers,
        }}
      />
      <p className="kicker">{areaName(vendor.areaSlug, locale)}</p>
      <h1>{vendor.name}</h1>
      <p style={{ maxWidth: "40rem" }}>{summary}</p>
      {capacity ? (
        <p>
          <strong>{t.capacity}. </strong>
          {capacity}
        </p>
      ) : null}
      <p className="note">{t.notAQuote}</p>
      <div className="inline-actions">
        <Link className="btn seal" href={`/${locale}/enquire?vendor=${vendor.slug}`}>
          {t.enquire}
        </Link>
        <a className="btn line" href={vendor.website} rel="noreferrer">
          {vendor.website.replace(/^https?:\/\//, "").slice(0, 48)}
        </a>
      </div>
      {vendor.phone ? <p className="meta">{vendor.phone}</p> : null}
      <div>
        {packages.map((pkg) => (
          <section className="package" key={pkg.id}>
            <div className="split">
              <div>
                <h3>{locale === "zh" && pkg.nameZh ? pkg.nameZh : pkg.name}</h3>
                <PriceBlock pkg={pkg} locale={locale} />
                {pkg.minTables ? (
                  <p className="meta">
                    {t.minTables}: {pkg.minTables}
                    {pkg.maxTables ? `–${pkg.maxTables}` : ""}
                  </p>
                ) : null}
                {pkg.minPax ? <p className="meta">{pkg.minPax}{pkg.maxPax ? `–${pkg.maxPax}` : ""} pax</p> : null}
              </div>
              <div>
                {pkg.taxNote ? <p>{pkg.taxNote}</p> : null}
                {pkg.notes ? <p>{pkg.notes}</p> : null}
                {pkg.inclusions.length ? (
                  <>
                    <p className="kicker">{t.includes}</p>
                    <ul className="inclusions">
                      {pkg.inclusions.slice(0, 12).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </>
                ) : null}
                <p className="meta">
                  {t.observed} {pkg.observedAt}
                  {pkg.validUntil ? ` · ${pkg.validUntil}` : ""}
                  {pkg.stale && pkg.staleReason ? ` · ${pkg.staleReason}` : ""}
                </p>
                <p>
                  <a className="source-link" href={pkg.sourceUrl} rel="noreferrer">
                    {t.source}
                  </a>
                </p>
              </div>
            </div>
          </section>
        ))}
        {packages.length === 0 ? <p className="package">{t.onRequest}</p> : null}
      </div>
      <figure className="figure">
        <Image src="/editorial/floral.jpg" alt="" width={1600} height={1000} />
        <figcaption>
          {t.footerNote} Unsplash.
        </figcaption>
      </figure>
    </article>
  );
}
