import Image from "next/image";
import { notFound } from "next/navigation";
import { CreditLine, Essay, PriceBlock } from "@/components/site";
import { essay } from "@/content/essays";
import { churchFees, packagesFor, vendorBySlug } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n";
import { unsourcedLabel } from "@/lib/money";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";
import { tr } from "@/lib/localize";
import { asLocale } from "@/lib/locales";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = asLocale(rawLocale);
  return pageMeta({
    locale,
    path: "/church/",
    title: tr(locale, "Church weddings and solemnisation", "教堂婚礼与注册"),
    description:
      tr(locale, "No Klang Valley church publishes its wedding fee. This page lists JPN civil fees and says the church fee is not yet sourced.", "巴生谷教堂没有公布婚礼费用。本页列出注册局民事费用，并写明教堂费用尚未找到出处。"),
    image: "/editorial/church.jpg",
  });
}

export default async function ChurchPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const rom = packagesFor("le-meridien-kuala-lumpur");
  const vendor = vendorBySlug("le-meridien-kuala-lumpur");
  return (
    <div className="page-hero">
      <h1>{tr(locale, "Church weddings", "教堂婚礼")}</h1>
      <p className="price">
        <strong>{tr(locale, "Church fee: Price not yet sourced", "教堂费用：价格尚未找到出处")}</strong>
      </p>
      <Essay paragraphs={essay("church", locale)} />
      <h2>{tr(locale, "JPN civil fees", "注册局民事费用")}</h2>
      {churchFees().map((fee) => (
        <section className="package" key={fee.id}>
          <h3>{fee.item}</h3>
          <p className="price">
            <strong>{fee.priceAsPublished}</strong>
          </p>
          <p className="note">{fee.appliesTo}</p>
          <p className="cite">
            {tr(locale, "Source", "出处")}: {fee.sourceName}.{" "}
            <a className="source-link" href={fee.sourceUrl} title={fee.sourceUrl} rel="noreferrer">
              {fee.sourceUrl.replace(/^https?:\/\//, "").split("/")[0]}
            </a>
            . {tr(locale, "Retrieved", "读取于")} {fee.retrievedAt}.
          </p>
        </section>
      ))}
      <p className="note">{unsourcedLabel(locale)}</p>
      {rom.map((pkg) => (
        <section className="package" key={pkg.id}>
          <h2>{vendor?.name}</h2>
          <PriceBlock pkg={pkg} locale={locale} />
        </section>
      ))}
      <figure className="figure">
        <Image src="/editorial/church.jpg" alt="" width={1600} height={1000} />
        <figcaption>
          <CreditLine locale={locale} />
        </figcaption>
      </figure>
    </div>
  );
}
