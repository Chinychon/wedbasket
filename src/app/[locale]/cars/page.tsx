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
    path: "/cars/",
    title: locale === "zh" ? "婚车" : "Wedding cars",
    description:
      locale === "zh"
        ? "Grandpride 公布的婚车费率，附出处。其他业者的价格尚未找到出处。"
        : "Grandpride wedding-car rates, with the source. Other operators’ prices are not yet sourced.",
  });
}

export default async function CarsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="wrap ruled page-hero">
      <h1>{locale === "zh" ? "婚车" : "Wedding cars"}</h1>
      <Essay paragraphs={essay("cars", locale)} />
      <CompiledList packages={compiledPackages("car")} locale={locale} />
    </div>
  );
}
