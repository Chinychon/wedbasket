import Link from "next/link";
import { notFound } from "next/navigation";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return {
    ...pageMeta({
      locale: locale === "zh" ? "zh" : "en",
      path: "/photographers/",
      title: locale === "zh" ? "摄影师名单" : "Photographers",
      description:
        locale === "zh"
          ? "摄影师与婚纱摄影室使用同一份已找到出处的价目。"
          : "Photographers and bridal studios share the same sourced package list.",
    }),
    robots: { index: false, follow: false },
  };
}

export default async function Photographers({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="wrap ruled page-hero">
      <h1>{locale === "zh" ? "摄影师" : "Photographers"}</h1>
      <Essay paragraphs={essay("bridal", locale)} />
      <p>
        <Link href={`/${locale}/bridal/`}>{locale === "zh" ? "打开婚纱摄影名单" : "Open the bridal studio list"}</Link>
      </p>
    </div>
  );
}
