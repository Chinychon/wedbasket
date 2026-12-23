import { notFound } from "next/navigation";
import { catalog } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import { SourceLink } from "@/components/source-link";
import { sourceName } from "@/lib/sources";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  return pageMeta({
    locale: locale === "zh" ? "zh" : "en",
    path: "/sources/",
    title: locale === "zh" ? "价格出处" : "Price sources",
    description: locale === "zh" ? "本站已保存的公开价目出处、网址与读取日期。" : "Saved public price sources, with URL and retrieval date.",
  });
}

export default async function SourcesPage({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const data = catalog();
  return (
    <div className="page-hero">
      <h1>{locale === "zh" ? "出处" : "Sources"}</h1>
      <p>
        {locale === "zh"
          ? "下列每一行是一份公开价目或场地页面。列出出版方、读取日期和链接。读取日期是本站读到该页的日期，不是场地确认报价的日期。"
          : "Each row below is a public price sheet or venue page. The publisher, the date read, and the link are listed. The date is the day this site read the page, not a date on which the venue confirmed a quote."}
      </p>
      <ul className="inclusions">
        {data.sources.map((source) => (
          <li key={source.id}>
            {sourceName(source.id)}.{" "}
            <SourceLink url={source.url} />
            . {locale === "zh" ? "读取于" : "Retrieved"} {source.fetchedAt.slice(0, 10)}.
          </li>
        ))}
      </ul>
    </div>
  );
}
