import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { EnquiryAnalytics } from "@/components/enquiry-analytics";
import { PageFrame } from "@/components/page-frame";
import { Reveal } from "@/components/reveal";
import { Footer } from "@/components/site";
import { isLocale } from "@/lib/i18n";
import { localizedPaths } from "@/lib/language-paths";

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "zh" }];
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <div lang={locale === "zh" ? "zh-Hans" : "en"}>
      <a className="skip" href="#main">
        Skip
      </a>
      <Header paths={localizedPaths()} />
      <main id="main">
        <PageFrame locale={locale}>{children}</PageFrame>
      </main>
      <Footer locale={locale} />
      <EnquiryAnalytics />
      <Reveal />
    </div>
  );
}
