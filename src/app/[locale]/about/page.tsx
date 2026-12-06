import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "zh" ? "关于婚篮与商家合作" : "About WedBasket, for vendors",
    description: "How WedBasket publishes prices and introduces couples to wedding vendors.",
  };
}

export default async function About({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  if (locale === "zh") {
    return (
      <div className="wrap page-hero">
        <p className="kicker">建议译名 · 待确认</p>
        <h1>给商家</h1>
        <p>婚篮把酒店和餐厅已经印出来的价格放在可以搜索的页面上。新人因为「吉隆坡婚宴价格一桌」这类词来到这里，而不是因为一则广告。</p>
        <h2>查询怎么收费</h2>
        <p>一场中式婚宴的介绍，主理人目前的规划区间是每位客人 RM300 至 RM800。这是商业假设，不是从任何价目表上抄来的数字。推荐位另计。</p>
        <h2>价格怎么上线</h2>
        <p>抓取只针对商家自己的网站和公开 PDF，遵守 robots.txt，限速，并保存原文、网址和时间。没有印价格的场地会标成「价格洽询」。新抓到的数字默认待审，文件一变，原先的核对就会失效。</p>
        <h2>中文名</h2>
        <p>建议使用「婚篮」，口号「价格写在明处」。请主理人确认后再当作正式译名。</p>
      </div>
    );
  }
  return (
    <div className="wrap page-hero">
      <p className="kicker">WedBasket</p>
      <h1>For vendors</h1>
      <p>
        WedBasket is a price index with an introduction desk, on the same idea as a medical-tourism referral site. Couples arrive by searching for a number their hotel would rather discuss on the phone.
      </p>
      <h2>What an enquiry is worth</h2>
      <p>
        The owner’s planning range for a Chinese banquet introduction is RM300 to RM800. That is a commercial assumption, not a figure copied from a banquet sheet. Featured listings are a separate product.
      </p>
      <h2>How a price gets published</h2>
      <p>
        The pipeline reads a vendor’s own website or a public PDF, checks robots.txt, waits between requests, and stores the raw file with the URL and the time. If the sheet has no price, the venue is listed as price on request. A new extraction stays unpublished until its fingerprint is signed. If the file changes, that signature no longer matches.
      </p>
      <h2>The Chinese name</h2>
      <p>
        Suggested name: 婚篮. Suggested line: 价格写在明处. Both are flagged for the owner to confirm.
      </p>
    </div>
  );
}
