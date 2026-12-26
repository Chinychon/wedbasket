import Link from "next/link";
import { notFound } from "next/navigation";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { catalog, isBanquetVenue } from "@/lib/catalog";
import { cardFor } from "@/lib/listing";
import { isLocale } from "@/lib/i18n";
import { money } from "@/lib/money";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";
import { tr } from "@/lib/localize";
import { asLocale } from "@/lib/locales";
import { localize } from "@/lib/localize";

const BANDS = [
  { slug: "under-2500", min: 0, max: 2499, en: "Under RM2,500 per table", zh: "每席低于 RM2,500" },
  { slug: "2500-3499", min: 2500, max: 3499, en: "RM2,500 to RM3,499 per table", zh: "每席 RM2,500 至 RM3,499" },
  { slug: "3500-4499", min: 3500, max: 4499, en: "RM3,500 to RM4,499 per table", zh: "每席 RM3,500 至 RM4,499" },
  { slug: "4500-plus", min: 4500, max: 99999, en: "RM4,500 and above per table", zh: "每席 RM4,500 及以上" },
];

export function bandFor(amount: number) {
  return BANDS.find((band) => amount >= band.min && amount <= band.max);
}

export function bandRows(slug: string) {
  const band = BANDS.find((item) => item.slug === slug);
  if (!band) return [];
  const data = catalog();
  return data.vendors
    .filter((vendor) => isBanquetVenue(vendor))
    .map((vendor) => {
      const prices = data.packages.filter(
        (pkg) => pkg.vendorSlug === vendor.slug && pkg.unit === "per_table" && pkg.amount != null && !pkg.stale && !pkg.secondary,
      );
      const lead = prices.sort((a, b) => a.amount! - b.amount!)[0];
      const slim = lead ? { ...lead, notes: undefined, inclusions: [], taxNote: undefined, reviewerNote: undefined } : null;
      return slim && slim.amount! >= band.min && slim.amount! <= band.max ? { vendor, lead: slim, card: cardFor(lead) } : null;
    })
    .filter((row): row is NonNullable<typeof row> => Boolean(row));
}

export { BANDS };

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale: rawLocale } = await params;
  const locale = asLocale(rawLocale);
  return pageMeta({
    locale,
    path: "/guides/budget-per-table/",
    title: tr(locale, "Banquet budget per table", "每席婚宴预算对照"),
    description:
      tr(locale, "A multiplication from sourced per-table prices. Unsourced costs are left out of the total.", "用已找到出处的每席价格做乘法，不把未找到出处的费用加进去。"),
  });
}

export default async function BudgetPage({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="page-hero">
      <h1>{tr(locale, "Budget per table", "每席预算")}</h1>
      <Essay paragraphs={essay("budget", locale)} />
      <p>
        {tr(locale, "The bands use only a venue’s own published price when that price can be read as one per-table amount. Wedding Notebook ranges stay out, because a range is not one table price. Per-person prices stay out. A provisional Shangri-La, Four Seasons or Pavilion figure stays on the venue page in the published wording. It enters a band only when it is one per-table amount, not because the brochure downloaded cleanly. A couple who wants a dinner total still multiplies the venue page figure by the table count, then adds only the extras that same sheet prints. Church fees, cars, photography and gifts stay on their own pages and are not folded into the table bands.", "对照表只收场地自己公布、并且能读成单一每席金额的价格。《婚礼笔记》的区间不进入区间页，因为区间不是一个席价。每位价格也不进入。Shangri-La、Four Seasons 和 Pavilion 的暂定价若是每席单一数字，仍按原文保留在场地页；是否进入对照表，取决于它是不是单一每席金额，而不是取决于手册能否直接下载。若要估算晚宴总数，仍用场地页的数字乘以席数，再只加上同一份价目印出的额外项目。教堂费用、婚车、摄影和礼品留在各自的页面，不并进每席区间。区间页列出的是查找结果，不是推荐名单，也不保证某一天的价格。净价和加号价格即使落在同一区间，也不能直接相减。先看单位，再看金额，最后才比较。")}
      </p>
      <ul className="inclusions">
        {BANDS.map((band) => {
          const rows = bandRows(band.slug);
          if (rows.length < 3) return null;
          return (
            <li key={band.slug}>
              <Link href={`/${locale}/prices/${band.slug}/`}>{localize(locale, band)}</Link>
              {" · "}
              {rows.length} {tr(locale, "venues", "家")}
              {" · "}
              {money(Math.min(...rows.map((row) => row.lead.amount!)))}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
