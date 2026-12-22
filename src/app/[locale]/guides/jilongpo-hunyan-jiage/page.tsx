import type { Metadata } from "next";
import { KEYWORD_PATH, KeywordGuide } from "@/components/keyword-guide";
import { pageMetadata } from "@/lib/seo";

// Only /zh/guides/jilongpo-hunyan-jiage is built. The other locale redirects (next.config.ts).
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ locale: "zh" }];
}

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({
    locale: "zh",
    path: KEYWORD_PATH.zh,
    pathOther: KEYWORD_PATH.en,
    title: "吉隆坡婚宴价格一桌（2026）",
    description: "吉隆坡酒店与中餐厅公布的婚宴每席价格，净价与 ++ 分开列出，并注明读取日期。",
  });
}

export default function Page() {
  return <KeywordGuide locale="zh" />;
}
