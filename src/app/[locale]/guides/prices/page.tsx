import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { insightGroups } from "@/components/directory";
import { areaName } from "@/lib/areas";
import { catalog } from "@/lib/catalog";
import { copy, isLocale } from "@/lib/i18n";
import { basisLabel, money } from "@/lib/money";
import type { Basis, Locale } from "@/lib/types";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === "zh" ? "吉隆坡婚宴价格指南" : "Klang Valley wedding price guide",
    description:
      locale === "zh"
        ? "按地区和计价方式计算的婚宴每席中位数，数据来自已收录的官方价目。"
        : "Median per-table banquet prices by area and price basis, computed from filed official sheets.",
    alternates: { languages: { en: "/en/guides/prices", "zh-Hans": "/zh/guides/prices" } },
  };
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
    <div className="wrap page-hero">
      <p className="kicker">WedBasket</p>
      <h1>{t.guideTitle}</h1>
      <p style={{ maxWidth: "40rem", color: "var(--muted)" }}>{t.guideLede}</p>
      <p className="note">
        {priced} {locale === "zh" ? "个已标价配套。" : "priced packages on file."} {t.basisNote}{" "}
        {locale === "zh"
          ? "过了印刷日期的价格不进入中位数。"
          : "Prices past their printed date are left out of the median."}
      </p>
      <div className="bars" style={{ marginTop: "1.5rem" }}>
        {groups.map((group) => (
          <article className="bar-row" key={`${group.area}-${group.basis}`}>
            <strong>
              {areaName(group.area, locale)} · {basisLabel(group.basis as Basis, locale)}
            </strong>
            <div className="bar">
              <i style={{ width: `${Math.max(8, (group.median / top) * 100)}%` }} />
            </div>
            <span className="meta">
              {locale === "zh" ? "中位" : "median"} {money(group.median)} · n={group.count} · {money(group.low)}–{money(group.high)}
            </span>
          </article>
        ))}
      </div>
    </div>
  );
}
