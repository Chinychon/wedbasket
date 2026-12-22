import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquiryForm } from "./enquiry-form";
import { PriceBlock } from "@/components/site";
import { deskWhatsApp } from "@/lib/brand";
import { packagesFor, vendorBySlug } from "@/lib/catalog";
import { copy, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params, searchParams }: PageProps<"/[locale]/enquire">): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = raw === "zh" ? "zh" : "en";
  const query = await searchParams;
  return pageMetadata({
    locale,
    path: "/enquire",
    title: locale === "zh" ? "查询婚宴档期与价格" : "Enquire about a wedding venue",
    description:
      locale === "zh"
        ? "留下婚期、席数和预算，我们把查询转给场地。"
        : "Send your date, tables and budget once. WedBasket passes the enquiry to the venue.",
    // A venue-specific form is a duplicate of the plain one.
    noindex: Boolean(query.vendor),
  });
}

export default async function Enquire({ params, searchParams }: PageProps<"/[locale]/enquire">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const t = copy(locale);
  const query = await searchParams;
  const slug = typeof query.vendor === "string" ? query.vendor : "";
  const venue = slug ? vendorBySlug(slug) : undefined;
  const lead = venue ? packagesFor(venue.slug).find((pkg) => pkg.amount != null && !pkg.stale) : undefined;
  return (
    <div className="wrap page-hero enquire">
      <div className="enquire-intro">
        <p className="kicker">WedBasket</p>
        <h1>{t.enquireTitle}</h1>
        <p className="lede-muted">{t.enquireLede}</p>
        {venue ? (
          <aside className="enquire-venue glass">
            <p className="kicker">{t.enquireFor}</p>
            <h2>
              <Link href={`/${locale}/vendors/${venue.slug}`}>{venue.name}</Link>
            </h2>
            {lead ? <PriceBlock pkg={lead} locale={locale} compact /> : null}
          </aside>
        ) : null}
      </div>
      <EnquiryForm locale={locale} vendor={venue?.slug ?? ""} desk={deskWhatsApp()} />
    </div>
  );
}
