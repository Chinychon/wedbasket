import type { Metadata } from "next";
import { KEYWORD_PATH, KeywordGuide } from "@/components/keyword-guide";
import { pageMetadata } from "@/lib/seo";

// Only /en/guides/wedding-banquet-price-per-table-kl is built. The other locale redirects (next.config.ts).
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ locale: "en" }];
}

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({
    locale: "en",
    path: KEYWORD_PATH.en,
    pathOther: KEYWORD_PATH.zh,
    title: "Wedding banquet price per table in KL (2026)",
    description: "Per-table Chinese wedding banquet prices printed by Kuala Lumpur hotels and restaurants, with nett and ++ kept apart and the date each price was read.",
  });
}

export default function Page() {
  return <KeywordGuide locale="en" />;
}
