import { notFound } from "next/navigation";
import { CompiledList } from "@/components/compiled-list";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { compiledPackages } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";
import { tr } from "@/lib/localize";
import { asLocale } from "@/lib/locales";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = asLocale(rawLocale);
  return pageMeta({
    locale,
    path: "/guo-da-li/",
    title: tr(locale, "Guo da li checklist", "过大礼清单"),
    description:
      tr(locale, "Guo da li is a common betrothal visit. Published gift-set prices are listed with sources.", "过大礼是常见的聘礼拜访。已公布的礼盒价格附出处。"),
  });
}

export default async function GuoDaLiPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const packages = compiledPackages("compiled").filter((pkg) => /guo da li|hui li/i.test(`${pkg.tags.join(" ")} ${pkg.name}`));
  return (
    <div className="page-hero">
      <h1>{tr(locale, "Guo da li", "过大礼")}</h1>
      <Essay paragraphs={essay("guodali", locale)} />
      <CompiledList packages={packages} locale={locale} />
    </div>
  );
}
