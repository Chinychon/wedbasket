import type { Metadata } from "next";
import { Cormorant_Garamond, Jost, Noto_Sans_SC, Noto_Serif_SC } from "next/font/google";
import { HtmlLang } from "@/components/html-lang";
import { allowIndex, siteUrl } from "@/lib/site";
import "./globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const sans = Jost({
  subsets: ["latin"],
  variable: "--font-sans",
});

const serifZh = Noto_Serif_SC({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-serif-zh",
});

const sansZh = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-sans-zh",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "WedBasket 婚篮", template: "%s · WedBasket 婚篮" },
  description: "Published wedding banquet prices per table in Kuala Lumpur and the Klang Valley.",
  applicationName: "WedBasket 婚篮",
  robots: allowIndex() ? { index: true, follow: true } : { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${serif.variable} ${sans.variable} ${serifZh.variable} ${sansZh.variable}`}>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.lang=(location.pathname==='/zh'||location.pathname.indexOf('/zh/')===0)?'zh-Hans':'en';",
          }}
        />
        <HtmlLang />
        {children}
      </body>
    </html>
  );
}
