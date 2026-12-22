import { notFound } from "next/navigation";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { isLocale } from "@/lib/i18n";
import { unsourcedLabel } from "@/lib/money";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  return pageMeta({
    locale: locale === "zh" ? "zh" : "en",
    path: "/cars/",
    title: locale === "zh" ? "婚车" : "Wedding cars",
    description:
      locale === "zh" ? "婚车租用说明。租车价格尚未找到出处。" : "Notes on wedding-car hire. Car-hire prices are not yet sourced.",
  });
}

export default async function CarsPage({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="wrap ruled page-hero">
      <h1>{locale === "zh" ? "婚车" : "Wedding cars"}</h1>
      <p className="price">
        <strong>{unsourcedLabel(locale)}</strong>
      </p>
      <Essay paragraphs={essay("cars", locale)} />
    </div>
  );
}
