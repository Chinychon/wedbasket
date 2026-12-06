import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ResultGrid, rows } from "@/components/directory";
import { isLocale } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Wedding banquet price per table KL",
    description: "Per-table Chinese wedding banquet prices printed by Kuala Lumpur hotels and restaurants, with the date each price was read.",
    alternates: {
      languages: {
        en: "/en/guides/wedding-banquet-price-per-table-kl",
        "zh-Hans": "/zh/guides/jilongpo-hunyan-jiage",
      },
    },
  };
}

export default async function KeywordEn({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const { items } = rows(locale, "banquet", "kuala-lumpur", {});
  return (
    <div className="wrap page-hero">
      <p className="kicker">wedding banquet price per table KL</p>
      <h1>{locale === "zh" ? "吉隆坡婚宴每席价格" : "Wedding banquet price per table in KL"}</h1>
      <p style={{ maxWidth: "40rem" }}>
        {locale === "zh"
          ? "下面只列出吉隆坡、并且印了价格的婚宴。净价、++ 和另加服务税分开，不做换算。中文关键词页在"
          : "These are Kuala Lumpur venues with a price on file. Nett, ++ and before-tax figures stay in the form the venue printed. The Chinese keyword page is "}
        <Link href={locale === "zh" ? "/zh/guides/jilongpo-hunyan-jiage" : "/zh/guides/jilongpo-hunyan-jiage"}>吉隆坡婚宴价格一桌</Link>.
      </p>
      <ResultGrid locale={locale} items={items} />
    </div>
  );
}
