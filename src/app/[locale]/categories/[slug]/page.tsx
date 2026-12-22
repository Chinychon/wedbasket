import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PriceBlock } from "@/components/site";
import { vendorBySlug } from "@/lib/catalog";
import { CATEGORY_SLUGS, categoryIndexable, PAGES, romPackages } from "@/lib/categories";
import { copy, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORY_SLUGS.flatMap((slug) => [
    { locale: "en", slug },
    { locale: "zh", slug },
  ]);
}

export async function generateMetadata({ params }: PageProps<"/[locale]/categories/[slug]">): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const page = PAGES[slug as keyof typeof PAGES];
  if (!page) return {};
  const locale: Locale = raw === "zh" ? "zh" : "en";
  const [title, body] = locale === "zh" ? page.zh : page.en;
  return pageMetadata({
    locale,
    path: `/categories/${slug}`,
    title,
    description: body,
    // Categories with nothing priced yet are placeholders, not search results.
    noindex: !categoryIndexable(slug),
  });
}

export default async function Category({ params }: PageProps<"/[locale]/categories/[slug]">) {
  const { locale: raw, slug } = await params;
  if (!isLocale(raw)) notFound();
  const page = PAGES[slug as keyof typeof PAGES];
  if (!page) notFound();
  const locale: Locale = raw;
  const t = copy(locale);
  const [title, body] = locale === "zh" ? page.zh : page.en;
  const rom = slug === "rom" ? romPackages() : [];
  const vendor = vendorBySlug("le-meridien-kuala-lumpur");
  return (
    <div className="wrap page-hero">
      <p className="kicker">WedBasket</p>
      <h1>{title}</h1>
      <p className="lede-muted">{body}</p>
      {rom.map((pkg) => (
        <section className="package single" key={pkg.id}>
          <div className="package-head">
            <h2>{vendor?.name}</h2>
            <PriceBlock pkg={pkg} locale={locale} />
          </div>
          <div className="package-body">
            {pkg.notes ? <p>{pkg.notes}</p> : null}
            <Link className="arrow-link" href={`/${locale}/vendors/le-meridien-kuala-lumpur`}>
              {t.openVenue}
            </Link>
          </div>
        </section>
      ))}
      {rom.length === 0 ? <p className="empty-note">{t.emptyCategory}</p> : null}
      <p className="inline-actions">
        <Link className="btn seal" href={`/${locale}/enquire`}>
          {t.leaveEnquiry}
        </Link>
      </p>
    </div>
  );
}
