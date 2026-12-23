import Link from "next/link";
import { notFound } from "next/navigation";
import { Essay, PriceBlock } from "@/components/site";
import { catalog, packageById, vendorBySlug } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { packageEssay } from "@/lib/venue-essay";
import { PackageContextSections } from "@/components/venue-context";
import type { Locale } from "@/lib/types";

export function generateStaticParams() {
  return catalog()
    .packages.filter((pkg) => !pkg.id.startsWith("compiled-"))
    .flatMap((pkg) => [
      { locale: "en", id: pkg.id },
      { locale: "zh", id: pkg.id },
    ]);
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  const pkg = packageById(id);
  const vendor = pkg ? vendorBySlug(pkg.vendorSlug) : undefined;
  if (!pkg || !vendor) return {};
  const name = locale === "zh" && pkg.nameZh ? pkg.nameZh : pkg.name;
  return pageMeta({
    locale: locale === "zh" ? "zh" : "en",
    path: `/packages/${id}/`,
    title: `${name} · ${vendor.name}`,
    description:
      locale === "zh"
        ? `${vendor.name} 的 ${name}，价格与出处按已保存的公开文件。`
        : `${name} at ${vendor.name}, with the printed price and the source file.`,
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
  const name = locale === "zh" && pkg.nameZh ? pkg.nameZh : pkg.name;
  return (
    <article className="page-hero">
      <p className="meta">
        <Link href={`/${locale}/vendors/${vendor.slug}/`}>{vendor.name}</Link>
      </p>
      <h1>{name}</h1>
      <PriceBlock pkg={pkg} locale={locale} />
      <Essay paragraphs={packageEssay(vendor, pkg, locale)} />
      <section className="context-block">
        <h3>{locale === "zh" ? `关于 ${vendor.name}` : `About ${vendor.name}`}</h3>
        <p>{locale === "zh" ? vendor.summaryZh : vendor.summaryEn}</p>
        {vendor.capacityNoteEn || vendor.capacityNoteZh ? (
          <p>
            {locale === "zh"
              ? `容量按原文：${vendor.capacityNoteZh || vendor.capacityNoteEn}`
              : `Capacity, as printed: ${vendor.capacityNoteEn}`}
          </p>
        ) : null}
        {vendor.phone || vendor.email ? (
          <p>
            {locale === "zh" ? "入档资料里的联系方式：" : "Contact details on file: "}
            {[vendor.phone, vendor.email].filter(Boolean).join(" · ")}
          </p>
        ) : null}
        {vendor.facts?.length ? (
          <ul>
            {vendor.facts.map((fact) => (
              <li key={fact.quote}>
                {locale === "zh" ? fact.zh : fact.en}
                {fact.showcase ? (locale === "zh" ? "（2026 年 4 月展示会）" : " (April 2026 showcase)") : ""}
              </li>
            ))}
          </ul>
        ) : null}
      </section>
      <section className="essay-after">
        <h2>{locale === "zh" ? "放在名单里看" : "Against the rest of the index"}</h2>
        <PackageContextSections pkg={pkg} locale={locale} />
      </section>
    </article>
  );
}
