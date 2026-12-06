import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/site";
import { isLocale } from "@/lib/i18n";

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
      <Header />
      <main id="main">{children}</main>
      <Footer locale={locale} />
    </div>
  );
}
