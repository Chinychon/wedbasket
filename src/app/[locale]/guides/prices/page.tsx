import { notFound } from "next/navigation";
import { insightGroups } from "@/components/directory";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { areaName } from "@/lib/areas";
import { catalog } from "@/lib/catalog";
import { copy, isLocale } from "@/lib/i18n";
import { basisLabel, money } from "@/lib/money";
import { pageMeta } from "@/lib/seo";
import type { Basis, Locale } from "@/lib/types";
import { tr } from "@/lib/localize";
import { asLocale } from "@/lib/locales";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale: rawLocale } = await params;
  const locale = asLocale(rawLocale);
  return pageMeta({
    locale,
    path: "/guides/prices/",
    title: tr(locale, "Klang Valley wedding price guide", "吉隆坡婚宴价格指南"),
    description:
      tr(locale, "Median per-table banquet prices by area and price basis, from filed official sheets.", "按地区和计价方式计算的婚宴每席中位数。"),
  });
}

export default async function Prices({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const t = copy(locale);
  const groups = insightGroups();
  const top = Math.max(...groups.map((group) => group.median), 1);
  const priced = catalog().packages.filter((pkg) => pkg.amount != null).length;
  return (
    <div className="page-hero">
      <h1>{t.guideTitle}</h1>
      <p>{t.guideLede}</p>
      <p className="note">
        {priced} {tr(locale, "priced packages on file.", "个已标价配套。")} {t.basisNote}
      </p>
      <Essay paragraphs={essay("budget", locale)} />
      <p>
        {tr(locale, "The median uses only per-table prices that can be read as one amount. Secondary-guide ranges, per-person prices, and figures with no printed currency symbol stay out of the median. Provisional rows still show the published wording and the source on the venue page. The guide is a finding aid. The venue page remains the sheet, with the tax wording the venue printed. A median is not a quote, and it is not an average across nett and plus-plus prices.", "中位数只使用能读成单一金额的每席价格。二手指南的区间、每位价格、以及页面没有印货币符号的数字，都不进入中位数。暂定行仍在场地页显示原文和出处。这份指南是查找工具，不是报价。场地页才是价目，税项按场地原文保留。中位数不会把净价和双加号价格平均成一个数字。比较两家场地时，仍应打开各自的场地页。")}
      </p>
      <div className="bars">
        {groups.map((group) => (
          <article className="bar-row" key={`${group.area}-${group.basis}`}>
            <strong>
              {areaName(group.area, locale)} · {basisLabel(group.basis as Basis, locale)}
            </strong>
            <div className="bar">
              <i style={{ width: `${Math.max(8, (group.median / top) * 100)}%` }} />
            </div>
            <span className="meta">
              {tr(locale, "median", "中位")} {money(group.median)} · n={group.count} · {money(group.low)}–{money(group.high)}
            </span>
          </article>
        ))}
      </div>
    </div>
  );
}
