import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deskWhatsApp } from "@/lib/brand";
import { catalog } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = raw === "zh" ? "zh" : "en";
  return pageMetadata({
    locale,
    path: "/about",
    title: locale === "zh" ? "给商家：价格如何上线" : "For venues and vendors",
    description:
      locale === "zh"
        ? "WedBasket 如何收录场地公布的价格，以及新人如何通过我们查询。"
        : "How WedBasket lists the prices venues publish, and how couples reach you through an enquiry.",
  });
}

const COPY = {
  en: {
    title: "For venues and vendors",
    lede: "WedBasket lists the wedding prices that venues already publish, so couples can compare before they call. Couples find us by searching for a number.",
    sections: [
      [
        "How a price gets listed",
        "We read your own website or public PDF, respect robots.txt, wait between requests, and keep the original file with its address and the time we read it. A price is published only when the printed figure is found in that file, and it is shown in your terms: nett, ++ or before tax. If a sheet has no price, the venue is listed as price on request. We never estimate.",
      ],
      [
        "When the sheet changes",
        "Every listed price carries the date we read it. When your file changes, the old check no longer matches and the price is reviewed again before it goes back up. A price past its printed date stays visible and is marked.",
      ],
      [
        "Enquiries",
        "Couples send their date, tables and budget through WedBasket, and we introduce them to the venue they asked about. Venues pay for introductions. Featured listings are a separate product.",
      ],
    ],
    contactTitle: "Correct a price or add your sheet",
    contact: "If a figure here is out of date, or you would like your published package listed, message us.",
    whatsapp: "Message us on WhatsApp",
    form: "Send us a note",
  },
  zh: {
    title: "给场地与商家",
    lede: "WedBasket 收录场地已经公布的婚宴价格，让新人在打电话之前先比较。新人是因为搜索价格才找到这里的。",
    sections: [
      [
        "价格怎么上线",
        "我们只读取你自己的网站或公开 PDF，遵守 robots.txt，放慢抓取速度，并保存原文件、网址和读取时间。只有在原文件里找到印出的数字才会公布，并保留你的说法：净价、++ 或另加税。没有印价格的场地会标成「价格洽询」。我们从不估价。",
      ],
      ["价目更新时", "每个价格都注明读取日期。原文件一变，原先的核对就失效，价格会重新核对后才再上线。过了印刷日期的价格仍会显示，并加上标记。"],
      ["查询", "新人通过 WedBasket 留下婚期、席数和预算，我们把他们介绍给所查询的场地。场地为介绍付费。推荐位是另一项服务。"],
    ],
    contactTitle: "更正价格或加入你的价目",
    contact: "如果这里的数字已经过时，或你想让已公布的配套上架，请联系我们。",
    whatsapp: "WhatsApp 联系我们",
    form: "留言给我们",
  },
} as const;

export default async function About({ params }: PageProps<"/[locale]/about">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const text = COPY[locale];
  const desk = deskWhatsApp();
  const data = catalog();
  return (
    <div className="wrap page-hero prose">
      <p className="kicker">WedBasket</p>
      <h1>{text.title}</h1>
      <p className="lede-muted">{text.lede}</p>
      <dl className="stat-row">
        <div>
          <dt>{locale === "zh" ? "场地" : "Venues listed"}</dt>
          <dd>{data.vendors.length}</dd>
        </div>
        <div>
          <dt>{locale === "zh" ? "来源文件" : "Source files"}</dt>
          <dd>{data.sources.length}</dd>
        </div>
      </dl>
      {text.sections.map(([heading, body]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          <p>{body}</p>
        </section>
      ))}
      <section className="callout glass">
        <h2>{text.contactTitle}</h2>
        <p>{text.contact}</p>
        <p className="inline-actions">
          {desk ? (
            <a className="btn seal" href={`https://wa.me/${desk}`} target="_blank" rel="noopener noreferrer">
              {text.whatsapp}
            </a>
          ) : (
            <Link className="btn seal" href={`/${locale}/enquire`}>
              {text.form}
            </Link>
          )}
        </p>
      </section>
    </div>
  );
}
