import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/directory";
import { Photo, PriceBlock } from "@/components/site";
import { TrackedLink } from "@/components/tracked-link";
import { areaName } from "@/lib/areas";
import { catalog, packagesFor, vendorBySlug } from "@/lib/catalog";
import { copy, fill, formatDate, isLocale } from "@/lib/i18n";
import { money, unitLabel } from "@/lib/money";
import { absoluteUrl, breadcrumbs, pageMetadata } from "@/lib/seo";
import type { Locale, PackagePrice } from "@/lib/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return catalog().vendors.flatMap((vendor) => [
    { locale: "en", slug: vendor.slug },
    { locale: "zh", slug: vendor.slug },
  ]);
}

export async function generateMetadata({ params }: PageProps<"/[locale]/vendors/[slug]">): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const vendor = vendorBySlug(slug);
  if (!vendor || !isLocale(raw)) return {};
  const locale: Locale = raw;
  const lead = packagesFor(slug).find((pkg) => pkg.amount != null && !pkg.stale) ?? packagesFor(slug).find((pkg) => pkg.amount != null);
  const kind = vendor.category === "banquet" ? (locale === "zh" ? "婚宴价格" : "wedding banquet price") : locale === "zh" ? "婚纱摄影价格" : "pre-wedding package price";
  const price = lead?.amount
    ? `${lead.fromPrice ? (locale === "zh" ? "起 " : "from ") : ""}${money(lead.amount)} ${unitLabel(lead.unit, locale)}`
    : copy(locale).onRequest;
  return pageMetadata({
    locale,
    path: `/vendors/${slug}`,
    title: locale === "zh" ? `${vendor.name} ${kind}：${price}` : `${vendor.name} ${kind}: ${price}`,
    description: locale === "zh" ? vendor.summaryZh : vendor.summaryEn,
  });
}

function Inclusions({ items, locale }: { items: string[]; locale: Locale }) {
  const t = copy(locale);
  if (!items.length) return null;
  const shown = items.slice(0, 4);
  const rest = items.slice(4);
  return (
    <>
      <p className="kicker">{t.includes}</p>
      <ul className="inclusions">
        {shown.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {rest.length ? (
        <details className="more">
          <summary>{fill(t.showAll, { n: items.length })}</summary>
          <ul className="inclusions">
            {rest.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </details>
      ) : null}
    </>
  );
}

function PackageRow({ pkg, locale }: { pkg: PackagePrice; locale: Locale }) {
  const t = copy(locale);
  return (
    <section className="package" id={pkg.key}>
      <div className="package-head">
        <h2>{locale === "zh" && pkg.nameZh ? pkg.nameZh : pkg.name}</h2>
        <PriceBlock pkg={pkg} locale={locale} />
        <ul className="facts">
          {pkg.minTables ? (
            <li>
              {t.minTables} {pkg.minTables}
              {pkg.maxTables ? `–${pkg.maxTables}` : ""}
            </li>
          ) : null}
          {pkg.minPax ? (
            <li>
              {pkg.minPax}
              {pkg.maxPax ? `–${pkg.maxPax}` : ""} {t.pax}
            </li>
          ) : null}
          <li>
            {t.observed} {formatDate(pkg.observedAt, locale)}
          </li>
          {pkg.validUntil ? (
            <li>
              {locale === "zh" ? "有效至" : "Valid until"} {formatDate(pkg.validUntil, locale)}
            </li>
          ) : null}
        </ul>
      </div>
      <div className="package-body">
        {pkg.taxNote ? <p>{pkg.taxNote}</p> : null}
        {pkg.notes ? <p className="muted">{pkg.notes}</p> : null}
        <Inclusions items={pkg.inclusions} locale={locale} />
        {pkg.stale && pkg.staleReason && locale === "en" ? <p className="meta">{pkg.staleReason}</p> : null}
        <p>
          <TrackedLink className="source-link" href={pkg.sourceUrl} event="source_clicked" props={{ vendor: pkg.vendorSlug, package: pkg.key }}>
            {t.source} ↗
          </TrackedLink>
        </p>
      </div>
    </section>
  );
}

export default async function VendorPage({ params }: PageProps<"/[locale]/vendors/[slug]">) {
  const { locale: raw, slug } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const vendor = vendorBySlug(slug);
  if (!vendor) notFound();
  const t = copy(locale);
  const packages = packagesFor(slug);
  const summary = locale === "zh" ? vendor.summaryZh : vendor.summaryEn;
  const capacity = locale === "zh" ? vendor.capacityNoteZh : vendor.capacityNoteEn;
  const listPath = vendor.category === "banquet" ? "/banquets" : "/bridal";
  const listName = vendor.category === "banquet" ? t.banquetTitle : t.bridalTitle;
  const host = new URL(vendor.website).hostname.replace(/^www\./, "");
  const offers = packages
    .filter((pkg) => pkg.amount != null && !pkg.stale)
    .map((pkg) => ({
      "@type": "Offer",
      name: pkg.name,
      priceCurrency: "MYR",
      price: pkg.amount,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: pkg.amount,
        priceCurrency: "MYR",
        unitText: unitLabel(pkg.unit, "en"),
        valueAddedTaxIncluded: pkg.basis === "nett",
      },
      validThrough: pkg.validUntil,
      url: absoluteUrl(`/${locale}/vendors/${slug}#${pkg.key}`),
    }));
  const enquire = `/${locale}/enquire?vendor=${vendor.slug}`;
  return (
    <article className="vendor-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": vendor.category === "banquet" ? "EventVenue" : "LocalBusiness",
          name: vendor.name,
          url: absoluteUrl(`/${locale}/vendors/${slug}`),
          sameAs: vendor.website,
          telephone: vendor.phone,
          address: { "@type": "PostalAddress", addressLocality: vendor.city, addressCountry: "MY" },
          makesOffer: offers.length ? offers : undefined,
        }}
      />
      <JsonLd
        data={breadcrumbs([
          ["WedBasket", `/${locale}`],
          [listName, `/${locale}${listPath}`],
          [vendor.name, `/${locale}/vendors/${slug}`],
        ])}
      />
      <div className="wrap page-hero">
        <nav className="crumbs" aria-label={locale === "zh" ? "位置" : "Breadcrumb"}>
          <Link href={`/${locale}${listPath}`}>{listName}</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/${locale}/banquets/${vendor.areaSlug}`}>{areaName(vendor.areaSlug, locale)}</Link>
        </nav>
        <h1>{vendor.name}</h1>
        <p className="lede-muted">{summary}</p>
        {capacity ? (
          <p className="capacity">
            <strong>{t.capacity}. </strong>
            {capacity}
          </p>
        ) : null}
        <div className="inline-actions">
          <Link className="btn seal" href={enquire}>
            {t.enquire}
          </Link>
          <TrackedLink className="btn line" href={vendor.website} event="vendor_website_clicked" props={{ vendor: vendor.slug }} title={host}>
            {t.website} ↗
          </TrackedLink>
        </div>
        <p className="note">{t.notAQuote}</p>
      </div>
      <div className="wrap packages">
        {packages.map((pkg) => (
          <PackageRow key={pkg.id} pkg={pkg} locale={locale} />
        ))}
        {packages.length === 0 ? (
          <section className="package empty-package">
            <p className="price">
              <strong className="on-request">{t.onRequest}</strong>
            </p>
            <p>{t.emptyCategory}</p>
          </section>
        ) : null}
      </div>
      <div className="wrap">
        <figure className="figure">
          <Photo name="floral" sizes="(min-width: 1180px) 1180px, 100vw" />
          <figcaption>{t.footerNote}</figcaption>
        </figure>
      </div>
      <div className="sticky-cta">
        <Link className="btn seal" href={enquire}>
          {t.enquire}
        </Link>
      </div>
    </article>
  );
}
