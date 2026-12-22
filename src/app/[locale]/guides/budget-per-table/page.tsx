import Link from "next/link";
import { notFound } from "next/navigation";
import { Essay } from "@/components/site";
import { essay } from "@/content/essays";
import { catalog } from "@/lib/catalog";
import { cardFor } from "@/lib/listing";
import { isLocale } from "@/lib/i18n";
import { money } from "@/lib/money";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";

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
    .filter((vendor) => vendor.category === "banquet")
    .map((vendor) => {
      const prices = data.packages.filter(
        (pkg) => pkg.vendorSlug === vendor.slug && pkg.unit === "per_table" && pkg.amount != null && !pkg.stale,
      );
      const lead = prices.sort((a, b) => a.amount! - b.amount!)[0];
      return lead && lead.amount! >= band.min && lead.amount! <= band.max ? { vendor, lead, card: cardFor(lead) } : null;
    })
    .filter((row): row is NonNullable<typeof row> => Boolean(row));
}

export { BANDS };

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  return pageMeta({
    locale: locale === "zh" ? "zh" : "en",
    path: "/guides/budget-per-table/",
    title: locale === "zh" ? "每席婚宴预算对照" : "Banquet budget per table",
    description:
      locale === "zh"
        ? "用已找到出处的每席价格做乘法，不把未找到出处的费用加进去。"
        : "A multiplication from sourced per-table prices. Unsourced costs are left out of the total.",
  });
}

export default async function BudgetPage({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="wrap ruled page-hero">
      <h1>{locale === "zh" ? "每席预算" : "Budget per table"}</h1>
      <Essay paragraphs={essay("budget", locale)} />
      <ul className="inclusions">
        {BANDS.map((band) => {
          const rows = bandRows(band.slug);
          if (rows.length < 3) return null;
          return (
            <li key={band.slug}>
              <Link href={`/${locale}/prices/${band.slug}/`}>{locale === "zh" ? band.zh : band.en}</Link>
              {" · "}
              {rows.length} {locale === "zh" ? "家" : "venues"}
              {" · "}
              {money(Math.min(...rows.map((row) => row.lead.amount!)))}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
