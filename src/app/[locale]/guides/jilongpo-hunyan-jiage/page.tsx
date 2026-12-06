import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ResultGrid, rows } from "@/components/directory";
import { isLocale } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "吉隆坡婚宴价格一桌",
    description: "吉隆坡酒店与中餐厅公布的婚宴每席价格，附观察日期、净价或 ++，以及原文链接。",
    alternates: {
      languages: {
        en: "/en/guides/wedding-banquet-price-per-table-kl",
        "zh-Hans": "/zh/guides/jilongpo-hunyan-jiage",
      },
    },
  };
}

export default async function KeywordZh({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const { items } = rows(locale, "banquet", "kuala-lumpur", {});
  return (
    <div className="wrap page-hero">
      <p className="kicker">吉隆坡 婚宴 价格 一桌</p>
      <h1>吉隆坡婚宴价格一桌</h1>
      <p style={{ maxWidth: "42rem" }}>
        这里收录吉隆坡场地印在自己网站或 PDF 上的每席价格。一席按文件所写，多数是十位。净价不是 ++，本页不做换算。英文页：
        <Link href="/en/guides/wedding-banquet-price-per-table-kl"> wedding banquet price per table KL</Link>.
      </p>
      <ResultGrid locale={locale} items={items} />
    </div>
  );
}
