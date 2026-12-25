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
    path: "/cars/",
    title: tr(locale, "Wedding cars", "婚车"),
    description:
      tr(locale, "Grandpride wedding-car rates, with the source. Other operators’ prices are not yet sourced.", "Grandpride 公布的婚车费率，附出处。其他业者的价格尚未找到出处。"),
  });
}

export default async function CarsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="page-hero">
      <h1>{tr(locale, "Wedding cars", "婚车")}</h1>
      <Essay paragraphs={essay("cars", locale)} />
      <CompiledList packages={compiledPackages("car")} locale={locale} />
    </div>
  );
}
