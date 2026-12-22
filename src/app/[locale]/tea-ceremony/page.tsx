import Image from "next/image";
import { notFound } from "next/navigation";
import { CreditLine, Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { isLocale } from "@/lib/i18n";
import { unsourcedLabel } from "@/lib/money";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  return pageMeta({
    locale: locale === "zh" ? "zh" : "en",
    path: "/tea-ceremony/",
    title: locale === "zh" ? "华人婚礼敬茶" : "Tea ceremony at a Chinese wedding",
    description:
      locale === "zh"
        ? "敬茶是常见做法，不是规定。独立敬茶费用尚未找到出处。"
        : "The tea ceremony is common practice, not a rule. A standalone tea-ceremony fee is not yet sourced.",
    image: "/editorial/tea.jpg",
  });
}

export default async function TeaPage({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="wrap ruled page-hero">
      <h1>{locale === "zh" ? "敬茶" : "Tea ceremony"}</h1>
      <p className="price">
        <strong>{unsourcedLabel(locale)}</strong>
      </p>
      <Essay paragraphs={essay("tea", locale)} />
      <figure className="figure">
        <Image src="/editorial/tea.jpg" alt="" width={1600} height={1000} />
        <figcaption>
          {locale === "zh"
            ? "照片：csss，Wikimedia Commons，CC BY-SA 2.0。气氛照片，不是本站场地实拍。"
            : "Photo: csss, Wikimedia Commons, CC BY-SA 2.0. Atmosphere photograph, not a venue on this site."}
        </figcaption>
      </figure>
      <CreditLine locale={locale} />
    </div>
  );
}
