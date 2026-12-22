import { notFound } from "next/navigation";
import { catalog } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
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
    <div className="wrap ruled page-hero">
      <h1>{locale === "zh" ? "出处" : "Sources"}</h1>
      <p>
        {locale === "zh"
          ? "每一份文件都在读取当日保存。跳过的网站记在项目说明里，价格不会从搜索摘要补上。"
          : "Each file was saved on the day it was read. Skipped sites stay in the project notes. Prices are not filled in from search snippets."}
      </p>
      <p>
        {locale === "zh"
          ? "下列每一行都是流程保存过的公开文件。读取日期是保存当天，不是酒店确认报价的日期。有的文件印了价格，有的只确认场地存在。没有印价格的文件仍然列出，因为场地页需要说明自己读过哪一份原文。被 robots.txt 或证书错误挡住的网站没有抓取，也不会用搜索摘要补价格。"
          : "Each row below is a public file the pipeline saved. The retrieval date is the day the file was saved, not a date on which the hotel confirmed a quote. Some files print a price. Others only confirm that the venue exists. A file with no price is still listed, because the venue page has to say which original it read. Sites blocked by robots.txt or a certificate error were not fetched, and search snippets were not used to fill a price."}
      </p>
      <ul className="inclusions">
        {data.sources.map((source) => (
          <li key={source.id}>
            {sourceName(source.id)}.{" "}
            <a href={source.url} rel="noreferrer">
              {source.url}
            </a>
            . {locale === "zh" ? "读取于" : "Retrieved"} {source.fetchedAt.slice(0, 10)}.
          </li>
        ))}
      </ul>
    </div>
  );
}
