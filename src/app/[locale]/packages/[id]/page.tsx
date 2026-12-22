import Link from "next/link";
import { notFound } from "next/navigation";
import { Essay, PriceBlock } from "@/components/site";
import { catalog, packageById, vendorBySlug } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { packageEssay } from "@/lib/venue-essay";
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
    <article className="wrap ruled page-hero">
      <p className="meta">
        <Link href={`/${locale}/vendors/${vendor.slug}/`}>{vendor.name}</Link>
      </p>
      <h1>{name}</h1>
      <PriceBlock pkg={pkg} locale={locale} />
      <Essay paragraphs={packageEssay(vendor, pkg, locale)} />
    </article>
  );
}
