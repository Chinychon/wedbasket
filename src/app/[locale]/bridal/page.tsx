import { notFound } from "next/navigation";
import { ListingBrowser } from "@/components/filters";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { copy, isLocale } from "@/lib/i18n";
import { venueKind } from "@/lib/catalog";
import { listingRows } from "@/lib/listing";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";
import { tr } from "@/lib/localize";
import { asLocale } from "@/lib/locales";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale: rawLocale } = await params;
  const locale = asLocale(rawLocale);
  return pageMeta({
    locale,
    path: "/bridal/",
    title: tr(locale, "Pre-wedding photography prices in KL", "吉隆坡婚纱摄影价格"),
    description: tr(locale, "Pre-wedding packages printed on the studios’ own sites, with sources.", "摄影室官网公布的婚纱配套，附出处。"),
  });
}

export default async function Bridal({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const t = copy(locale);
  return (
    <div className="page-hero">
      <h1>{t.bridalTitle}</h1>
      <p>{t.bridalLede}</p>
      <ListingBrowser locale={locale} rows={listingRows((vendor) => venueKind(vendor) === "studio")} />
      <section className="essay-after">
        <Essay paragraphs={essay("bridal", locale)} />
      </section>
    </div>
  );
}
