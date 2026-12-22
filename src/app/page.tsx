import type { Metadata } from "next";
import Link from "next/link";
import { allowIndex, canonical, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "WedBasket 婚篮",
  description: "Published wedding prices for the Klang Valley, in English and Chinese.",
  robots: allowIndex() ? { index: true, follow: true } : { index: false, follow: false },
  alternates: {
    canonical: canonical("/"),
    languages: {
      en: canonical("/en/"),
      "zh-Hans": canonical("/zh/"),
      "x-default": canonical("/"),
    },
  },
  metadataBase: new URL(siteUrl()),
};

export default function Index() {
  return (
    <main className="wrap ruled chooser">
      <p className="meta">WedBasket 婚篮</p>
      <h1>Wedding prices, with the source.</h1>
      <p>吉隆坡与巴生谷的婚礼公开价格，附出处。Published Klang Valley wedding prices, with the source of each figure.</p>
      <div className="chooser-actions">
        <Link className="btn seal" href="/en/">
          English
        </Link>
        <Link className="btn line" href="/zh/">
          中文
        </Link>
      </div>
    </main>
  );
}
