import Link from "next/link";
import { notFound } from "next/navigation";
import { Essay, PriceBlock } from "@/components/site";
import { catalog, packageById, vendorBySlug } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { packageReading } from "@/lib/venue-reading";
import type { Locale } from "@/lib/types";
import { tr } from "@/lib/localize";
import { asLocale, LOCALE_CODES } from "@/lib/locales";
import { localize } from "@/lib/localize";
import { lineName } from "@/lib/line-name";
import { capacityNote } from "@/lib/venue-essay";

export function generateStaticParams() {
  return catalog()
    .packages.filter((pkg) => !pkg.id.startsWith("compiled-"))
    .flatMap((pkg) => LOCALE_CODES.map((locale) => ({ locale, id: pkg.id })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: rawLocale, id } = await params;
  const locale = asLocale(rawLocale);
  const pkg = packageById(id);
  const vendor = pkg ? vendorBySlug(pkg.vendorSlug) : undefined;
  if (!pkg || !vendor) return {};
  const name = lineName(pkg, locale, "name");
  return pageMeta({
    locale,
    path: `/packages/${id}/`,
    title: `${name} · ${vendor.name}`,
    description:
      tr(locale, "{name} at {vendor}, with the printed price and the source file.", "{vendor} 的 {name}，价格与出处按已保存的公开文件。", { vendor: vendor.name, name }),
  });
}

export default async function PackagePage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: raw, id } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const pkg = packageById(id);
  if (!pkg) notFound();
  const vendor = vendorBySlug(pkg.vendorSlug);
  if (!vendor) notFound();
  const name = lineName(pkg, locale, "name");
  return (
    <article className="page-hero">
      <p className="meta">
        <Link href={`/${locale}/vendors/${vendor.slug}/`}>{vendor.name}</Link>
      </p>
      <h1>{name}</h1>
      <PriceBlock pkg={pkg} locale={locale} />
      <Essay paragraphs={packageReading(vendor, pkg, locale)} />
      <section className="context-block">
        <h3>{tr(locale, "About {name}", "关于 {name}", { name: vendor.name })}</h3>
        <p>{localize(locale, { en: vendor.summaryEn, zh: vendor.summaryZh })}</p>
        {vendor.capacityNoteEn || vendor.capacityNoteZh ? (
          <p>
            {tr(locale, "Capacity, as printed: {note}", "容量按原文：{note}", { note: capacityNote(vendor, locale) })}
          </p>
        ) : null}
        {vendor.phone || vendor.email ? (
          <p>
            {tr(locale, "Contact details on file: ", "入档资料里的联系方式：")}
            {[vendor.phone, vendor.email].filter(Boolean).join(" · ")}
          </p>
        ) : null}
        {vendor.facts?.length ? (
          <ul>
            {vendor.facts.map((fact) => (
              <li key={fact.quote}>
                {localize(locale, fact)}
                {fact.showcase ? tr(locale, " (April 2026 showcase)", "（2026 年 4 月展示会）") : ""}
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </article>
  );
}
