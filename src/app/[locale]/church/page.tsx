import Image from "next/image";
import { notFound } from "next/navigation";
import { CreditLine, Essay, PriceBlock } from "@/components/site";
import { essay } from "@/content/essays";
import { packagesFor, vendorBySlug } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  return pageMeta({
    locale: locale === "zh" ? "zh" : "en",
    path: "/church/",
    title: locale === "zh" ? "教堂婚礼与注册" : "Church weddings and solemnisation",
    description:
      locale === "zh"
        ? "教堂仪式与民事注册的常见安排。堂区费用尚未找到出处。"
        : "Common arrangements for a church rite and civil registration. Parish fees are not yet sourced.",
    image: "/editorial/church.jpg",
  });
}

export default async function ChurchPage({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const rom = packagesFor("le-meridien-kuala-lumpur");
  const vendor = vendorBySlug("le-meridien-kuala-lumpur");
  return (
    <div className="wrap ruled page-hero">
      <h1>{locale === "zh" ? "教堂婚礼" : "Church weddings"}</h1>
      <Essay paragraphs={essay("church", locale)} />
      {rom.map((pkg) => (
        <section className="package" key={pkg.id}>
          <h2>{vendor?.name}</h2>
          <PriceBlock pkg={pkg} locale={locale} />
        </section>
      ))}
      <figure className="figure">
        <Image src="/editorial/church.jpg" alt="" width={1600} height={1000} />
        <figcaption>
          <CreditLine locale={locale} />
        </figcaption>
      </figure>
    </div>
  );
}
