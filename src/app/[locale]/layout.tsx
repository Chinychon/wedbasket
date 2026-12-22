import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { Analytics } from "@/components/analytics";
import { JsonLd } from "@/components/directory";
import { Header } from "@/components/header";
import { Footer } from "@/components/site";
import { BRAND, siteUrl } from "@/lib/brand";
import { serif, sans } from "@/lib/fonts";
import { copy, isLocale } from "@/lib/i18n";

// Only /en and /zh exist. Anything else is a 404 at the routing level.
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "zh" }];
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: BRAND.en, template: `%s · ${BRAND.en}` },
  applicationName: BRAND.en,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#f3eee6",
  colorScheme: "light",
};

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = copy(locale);
  return (
    <html lang={locale === "zh" ? "zh-Hans" : "en"} className={`${serif.variable} ${sans.variable}`}>
      <body>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: BRAND.en,
            alternateName: BRAND.zhAlternate,
            url: `${siteUrl()}/${locale}`,
            inLanguage: locale === "zh" ? "zh-Hans" : "en",
            description: t.heroLede,
          }}
        />
        <a className="skip" href="#main">
          {t.skip}
        </a>
        <Header locale={locale} />
        <main id="main">{children}</main>
        <Footer locale={locale} />
        <Analytics />
      </body>
    </html>
  );
}
