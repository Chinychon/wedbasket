import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/types";

// Plain-language notice for the enquiry form. Review before launch: it describes
// what the code does (src/lib/enquiries-store.ts, components/analytics.tsx).
const COPY = {
  en: {
    title: "How we handle your details",
    sections: [
      ["What we collect", "When you send an enquiry: your name, WhatsApp number, and anything you choose to add (wedding date, guests, tables, budget, notes), the venue you asked about, and the time you agreed to this notice."],
      ["Why", "To pass your enquiry to the venue you asked about and to contact you on WhatsApp about it. We do not sell your details or use them for unrelated marketing."],
      ["Who sees it", "The WedBasket desk, and the venue you enquired about. Enquiries are stored in a database hosted by Cloudflare."],
      ["How long we keep it", "Only as long as we need it to arrange the introduction. You can ask us to delete your enquiry at any time by replying on WhatsApp, quoting your reference."],
      ["Analytics", "We count page views and clicks to see which pages help couples. We never send what you type into the form to our analytics tool."],
    ],
  },
  zh: {
    title: "我们如何处理你的资料",
    sections: [
      ["我们收集什么", "当你送出查询时：你的姓名、WhatsApp 号码，以及你选择填写的内容（婚期、宾客人数、席数、预算、备注）、你查询的场地，以及你同意本说明的时间。"],
      ["用途", "把你的查询转给你所问的场地，并通过 WhatsApp 就这次查询联系你。我们不会出售你的资料，也不会用于无关的推广。"],
      ["谁能看到", "WedBasket 的查询台，以及你查询的场地。查询保存在 Cloudflare 托管的数据库中。"],
      ["保存多久", "只在安排介绍所需的期间内保存。你可以随时在 WhatsApp 上附上编号，要求我们删除你的查询。"],
      ["网站分析", "我们统计浏览量和点击，以了解哪些页面对新人有帮助。你在表格里填写的内容从不会发送到分析工具。"],
    ],
  },
} as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = raw === "zh" ? "zh" : "en";
  return pageMetadata({ locale, path: "/privacy", title: COPY[locale].title, description: COPY[locale].sections[1][1] });
}

export default async function Privacy({ params }: PageProps<"/[locale]/privacy">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const text = COPY[raw];
  return (
    <div className="wrap page-hero prose">
      <p className="kicker">WedBasket</p>
      <h1>{text.title}</h1>
      {text.sections.map(([heading, body]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          <p>{body}</p>
        </section>
      ))}
    </div>
  );
}
