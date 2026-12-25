import Image from "next/image";
import { notFound } from "next/navigation";
import { CompiledList } from "@/components/compiled-list";
import { CreditLine, Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { compiledPackages } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";
import { tr } from "@/lib/localize";
import { asLocale } from "@/lib/locales";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = asLocale(rawLocale);
  return pageMeta({
    locale,
    path: "/tea-ceremony/",
    title: tr(locale, "Tea ceremony at a Chinese wedding", "华人婚礼敬茶"),
    description:
      tr(locale, "The tea ceremony is common practice, not a rule. Published tea-set and refreshment prices are listed with sources.", "敬茶是常见做法，不是规定。已公布的茶点与配套价格附出处。"),
    image: "/editorial/tea.jpg",
  });
}

export default async function TeaPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const packages = compiledPackages("compiled").filter((pkg) => /tea/i.test(pkg.tags.join(" ")) || /tea ceremony/i.test(pkg.name));
  return (
    <div className="page-hero">
      <h1>{tr(locale, "Tea ceremony", "敬茶")}</h1>
      <Essay paragraphs={essay("tea", locale)} />
      <CompiledList packages={packages} locale={locale} />
      <figure className="figure">
        <Image src="/editorial/tea.jpg" alt="" width={1600} height={1000} />
        <figcaption>
          {tr(locale, "Photo: csss, Wikimedia Commons, CC BY-SA 2.0. Atmosphere photograph, not a venue on this site.", "照片：csss，Wikimedia Commons，CC BY-SA 2.0。气氛照片，不是本站场地实拍。")}
        </figcaption>
      </figure>
      <CreditLine locale={locale} />
    </div>
  );
}
