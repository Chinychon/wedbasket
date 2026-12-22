import { notFound } from "next/navigation";
import { CompiledList } from "@/components/compiled-list";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { compiledPackages } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return pageMeta({
    locale: locale === "zh" ? "zh" : "en",
    path: "/guo-da-li/",
    title: locale === "zh" ? "过大礼清单" : "Guo da li checklist",
    description:
      locale === "zh"
        ? "过大礼是常见的聘礼拜访。已公布的礼盒价格附出处。"
        : "Guo da li is a common betrothal visit. Published gift-set prices are listed with sources.",
  });
}

export default async function GuoDaLiPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const packages = compiledPackages("compiled").filter((pkg) => /guo da li|hui li/i.test(`${pkg.tags.join(" ")} ${pkg.name}`));
  return (
    <div className="wrap ruled page-hero">
      <h1>{locale === "zh" ? "过大礼" : "Guo da li"}</h1>
      <Essay paragraphs={essay("guodali", locale)} />
      <CompiledList packages={packages} locale={locale} />
    </div>
  );
}
