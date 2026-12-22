import { notFound } from "next/navigation";
import { EnquireForm } from "@/components/enquire-form";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  return pageMeta({
    locale: locale === "zh" ? "zh" : "en",
    path: "/enquire/",
    title: locale === "zh" ? "预览查询表" : "Preview enquiry form",
    description: locale === "zh" ? "预览用查询表，不会送出。" : "A preview enquiry form. Nothing is sent.",
  });
}

export default async function Enquire({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="wrap ruled page-hero">
      <h1>{locale === "zh" ? "查询" : "Enquire"}</h1>
      <Essay paragraphs={essay("faq", locale)} />
      <EnquireForm locale={locale} />
    </div>
  );
}
