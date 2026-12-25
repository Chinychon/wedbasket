import { notFound } from "next/navigation";
import { JsonLd } from "@/components/directory";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";
import { tr } from "@/lib/localize";
import { asLocale } from "@/lib/locales";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale: rawLocale } = await params;
  const locale = asLocale(rawLocale);
  return pageMeta({
    locale,
    path: "/faq/",
    title: tr(locale, "WedBasket FAQ", "婚篮问答"),
    description:
      tr(locale, "Answers on sources, tax wording, missing prices, and the preview site.", "关于出处、税项写法、未找到价格和预览站的问答。"),
  });
}

export default async function FaqPage({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const paragraphs = essay("faq", locale);
  return (
    <div className="page-hero">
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
      <h1>{tr(locale, "FAQ", "问答")}</h1>
      <Essay paragraphs={paragraphs} />
    </div>
  );
}
