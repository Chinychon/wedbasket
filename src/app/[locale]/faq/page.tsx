import { notFound } from "next/navigation";
import { JsonLd } from "@/components/directory";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  return pageMeta({
    locale: locale === "zh" ? "zh" : "en",
    path: "/faq/",
    title: locale === "zh" ? "婚篮问答" : "WedBasket FAQ",
    description:
      locale === "zh"
        ? "关于出处、税项写法、未找到价格和预览站的问答。"
        : "Answers on sources, tax wording, missing prices, and the preview site.",
  });
}

export default async function FaqPage({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const paragraphs = essay("faq", locale);
  return (
    <div className="wrap ruled page-hero">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: paragraphs.map((text) => ({
            "@type": "Question",
            name: text.slice(0, 80),
            acceptedAnswer: { "@type": "Answer", text },
          })),
        }}
      />
      <h1>{locale === "zh" ? "问答" : "FAQ"}</h1>
      <Essay paragraphs={paragraphs} />
    </div>
  );
}
