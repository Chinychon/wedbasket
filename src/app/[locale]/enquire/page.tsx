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
    title: locale === "zh" ? "婚宴场地查询" : "Enquire about a wedding venue",
    description:
      locale === "zh"
        ? "向婚篮询问一家场地印出的婚宴配套价格。"
        : "Ask the WedBasket desk about a venue’s printed wedding package price.",
  });
}

export default async function Enquire({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="page-hero">
      <h1>{locale === "zh" ? "查询" : "Enquire"}</h1>
      <p className="lede">
        {locale === "zh"
          ? "留下名字和电话，说说日期和桌数。婚篮会就你问的场地跟进。"
          : "Leave your name and phone, with the date and the number of tables. The WedBasket desk follows up about the venue you asked about."}
      </p>
      <EnquireForm locale={locale} />
      <section className="essay-after">
        <Essay paragraphs={essay("faq", locale)} />
      </section>
    </div>
  );
}
