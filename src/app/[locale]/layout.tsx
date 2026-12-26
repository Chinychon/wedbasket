import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { EnquiryAnalytics } from "@/components/enquiry-analytics";
import { PageFrame } from "@/components/page-frame";
import { Reveal } from "@/components/reveal";
import { Footer } from "@/components/site";
import { copy, isLocale } from "@/lib/i18n";
import { localizedPaths } from "@/lib/language-paths";
import { LOCALE_CODES, localeInfo } from "@/lib/locales";

export function generateStaticParams() {
  return LOCALE_CODES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <div lang={localeInfo(locale).htmlLang} dir={localeInfo(locale).dir === "rtl" ? "rtl" : undefined}>
      <a className="skip" href="#main">
        {copy(locale).skip}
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
