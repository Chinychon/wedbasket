import Link from "next/link";
import { insightGroups, JsonLd, ResultGrid, rows } from "./directory";
import { areaName } from "@/lib/areas";
import { copy, formatDate } from "@/lib/i18n";
import { catalog } from "@/lib/catalog";
import { basisLabel, money } from "@/lib/money";
import { breadcrumbs } from "@/lib/seo";
import type { Basis, Locale } from "@/lib/types";

export const KEYWORD_PATH = { en: "/guides/wedding-banquet-price-per-table-kl", zh: "/guides/jilongpo-hunyan-jiage" } as const;

const TEXT = {
  en: {
    kicker: "Guide",
    title: "Wedding banquet price per table in KL",
    lede: "Every per-table Chinese banquet price that a Kuala Lumpur hotel or restaurant prints on its own site or PDF, with the date we read it. A table is usually ten guests.",
    readTitle: "How to read the prices",
    read: [
      ["Nett", "The amount you pay per table. Service charge and tax are already inside."],
      ["++", "The venue adds service charge and government tax on top of the printed figure. Each sheet states its rates."],
      ["+ or before tax", "The hotel adds tax, and sometimes service charge. The sheet says which."],
      ["Minimum tables", "Most ballrooms set a minimum. A price for 15 tables is not a price for 70."],
    ],
    medians: "Medians in Kuala Lumpur",
    list: "Venues with a price on file",
    other: "Chinese version",
  },
  zh: {
    kicker: "指南",
    title: "吉隆坡婚宴价格一桌",
    lede: "吉隆坡酒店与中餐厅印在自己网站或 PDF 上的中式婚宴每席价格，并注明读取日期。一席通常是十位。",
    readTitle: "怎么看这些价格",
    read: [
      ["净价", "每席实付金额，服务费和税已经包含在内。"],
      ["++", "在印出的价格上另加服务费和政府税。各份价目会写明税率。"],
      ["+ 或另加税", "酒店另加税，有时也加服务费。价目上会写明。"],
      ["最低席数", "多数宴会厅设最低席数。15 席的价格不等于 70 席的价格。"],
    ],
    medians: "吉隆坡中位数",
    list: "已有价格的场地",
    other: "English version",
  },
} as const;

/** The two keyword landing pages, one per language. */
export function KeywordGuide({ locale }: { locale: Locale }) {
  const text = TEXT[locale];
  const t = copy(locale);
  const { items } = rows(locale, "banquet", "kuala-lumpur", {});
  const groups = insightGroups().filter((group) => group.area === "kuala-lumpur");
  const other: Locale = locale === "zh" ? "en" : "zh";
  return (
    <div className="wrap page-hero">
      <JsonLd
        data={breadcrumbs([
          ["WedBasket", `/${locale}`],
          [t.guideTitle, `/${locale}/guides/prices`],
          [text.title, `/${locale}${KEYWORD_PATH[locale]}`],
        ])}
      />
      <p className="kicker">{text.kicker}</p>
      <h1>{text.title}</h1>
      <p className="lede-muted">{text.lede}</p>
      <p className="note">
        {t.updated} {formatDate(catalog().asOf, locale)} ·{" "}
        <Link href={`/${other}${KEYWORD_PATH[other]}`} lang={other === "zh" ? "zh-Hans" : "en"}>
          {text.other}
        </Link>
      </p>
      <section className="guide-grid">
        <div>
          <h2 className="small-title">{text.readTitle}</h2>
          <dl className="glossary">
            {text.read.map(([term, meaning]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className="small-title">{text.medians}</h2>
          <div className="bars">
            {groups.map((group) => (
              <div className="bar-row" key={group.basis}>
                <strong>
                  {areaName(group.area, locale)} · {basisLabel(group.basis as Basis, locale)}
                  <span className="bar-value">{money(group.median)}</span>
                </strong>
                <span className="meta">
                  n={group.count} · {money(group.low)}–{money(group.high)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <h2 className="small-title">{text.list}</h2>
      <ResultGrid locale={locale} items={items} />
    </div>
  );
}
