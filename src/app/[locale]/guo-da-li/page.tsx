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
    path: "/guo-da-li/",
    title: locale === "zh" ? "过大礼清单" : "Guo da li checklist",
    description:
      locale === "zh"
        ? "过大礼是常见的聘礼拜访。礼篮费用尚未找到出处。"
        : "Guo da li is a common betrothal visit. Gift-basket fees are not yet sourced.",
  });
}

export default async function GuoDaLiPage({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="wrap ruled page-hero">
      <h1>{locale === "zh" ? "过大礼" : "Guo da li"}</h1>
      <p className="price">
        <strong>{unsourcedLabel(locale)}</strong>
      </p>
      <Essay paragraphs={essay("guodali", locale)} />
    </div>
  );
}
