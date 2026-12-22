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

const LINKS = [
  { en: "Hotel ballrooms", zh: "酒店宴会厅", href: "/hotels/" },
  { en: "Chinese restaurants", zh: "中餐厅宴会", href: "/restaurants/" },
  { en: "Bridal studios", zh: "婚纱摄影", href: "/bridal/" },
  { en: "Wedding cars", zh: "婚车", href: "/cars/" },
  { en: "Church weddings", zh: "教堂婚礼", href: "/church/" },
  { en: "Tea ceremony", zh: "过大礼与敬茶", href: "/tea-ceremony/" },
] as const;

export default function Index() {
  return (
    <main className="wrap ruled chooser">
      <div className="chooser-copy">
        <p className="meta">WedBasket 婚篮</p>
        <h1>Wedding prices, with the source.</h1>
        <p className="chooser-zh">吉隆坡与巴生谷的婚礼公开价格，附出处。</p>
        <p>Published Klang Valley wedding prices, with the source of each figure.</p>
        <div className="chooser-actions">
          <Link className="btn seal" href="/en/">
            English
          </Link>
          <Link className="btn line" href="/zh/">
            中文
          </Link>
        </div>
      </div>
      <nav className="chooser-links" aria-label="Categories">
        <p className="meta">Start with a list · 从名单开始</p>
        <ul>
          {LINKS.map((item) => (
            <li key={item.href}>
              <Link href={`/en${item.href}`}>{item.en}</Link>
              <Link href={`/zh${item.href}`} lang="zh-Hans">
                {item.zh}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
