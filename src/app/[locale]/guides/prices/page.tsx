import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { insightGroups, JsonLd } from "@/components/directory";
import { KEYWORD_PATH } from "@/components/keyword-guide";
import { areaName } from "@/lib/areas";
import { catalog } from "@/lib/catalog";
import { copy, formatDate, isLocale } from "@/lib/i18n";
import { basisLabel, money } from "@/lib/money";
import { breadcrumbs, pageMetadata } from "@/lib/seo";
import type { Basis, Locale } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]/guides/prices">): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = raw === "zh" ? "zh" : "en";
  return pageMetadata({
    locale,
    path: "/guides/prices",
    title: locale === "zh" ? "吉隆坡婚宴价格指南" : "Klang Valley wedding banquet price guide",
    description:
      locale === "zh"
        ? "按地区和计价方式计算的婚宴每席中位数，数据来自已收录的官方价目。"
        : "Median per-table banquet prices by area and price basis, computed from the venues’ own published sheets.",
  });
}

export default async function Prices({ params }: PageProps<"/[locale]/guides/prices">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const t = copy(locale);
  const data = catalog();
  const groups = insightGroups();
  const top = Math.max(...groups.map((group) => group.high), 1);
  const priced = data.packages.filter((pkg) => pkg.amount != null).length;
  return (
    <div className="wrap page-hero">
      <JsonLd
        data={breadcrumbs([
          ["WedBasket", `/${locale}`],
          [t.guideTitle, `/${locale}/guides/prices`],
        ])}
      />
      <p className="kicker">WedBasket</p>
      <h1>{t.guideTitle}</h1>
      <p className="lede-muted">{t.guideLede}</p>
      <dl className="stat-row">
        <div>
          <dt>{t.priced}</dt>
          <dd>{priced}</dd>
        </div>
        <div>
          <dt>{t.sources}</dt>
          <dd>{data.sources.length}</dd>
        </div>
        <div>
          <dt>{t.updated}</dt>
          <dd>{formatDate(data.asOf, locale)}</dd>
        </div>
      </dl>
      <p className="note">
        {t.basisNote} {locale === "zh" ? "过了印刷日期的价格不进入中位数。" : "Prices past their printed date are left out of the median."}
      </p>
      <div className="bars guide-bars">
        {groups.map((group) => (
          <article className="bar-row" key={`${group.area}-${group.basis}`}>
            <strong>
              {areaName(group.area, locale)} · {basisLabel(group.basis as Basis, locale)}
              <span className="bar-value">{money(group.median)}</span>
            </strong>
            <div className="bar range" aria-hidden="true">
              <i style={{ left: `${(group.low / top) * 100}%`, width: `${Math.max(1.5, ((group.high - group.low) / top) * 100)}%` }} />
              <b style={{ left: `${(group.median / top) * 100}%` }} />
            </div>
            <span className="meta">
              {t.medianLabel} {money(group.median)} · n={group.count} · {money(group.low)}–{money(group.high)}
            </span>
          </article>
        ))}
      </div>
      <p className="inline-actions">
        <Link className="btn line" href={`/${locale}${KEYWORD_PATH[locale]}`}>
          {locale === "zh" ? "吉隆坡婚宴价格一桌" : "Wedding banquet price per table in KL"}
        </Link>
        <Link className="btn seal" href={`/${locale}/banquets`}>
          {t.compare}
        </Link>
      </p>
    </div>
  );
}
