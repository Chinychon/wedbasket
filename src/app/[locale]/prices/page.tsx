import Link from "next/link";
import { notFound } from "next/navigation";
import { Essay } from "@/components/site";
import { isLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";
import { BANDS, bandRows } from "../guides/budget-per-table/page";
import { tr } from "@/lib/localize";
import { asLocale } from "@/lib/locales";
import { localizeList } from "@/lib/localize";
import { localize } from "@/lib/localize";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale = asLocale(rawLocale);
  return pageMeta({
    locale,
    path: "/prices/",
    title: tr(locale, "Banquet price index", "婚宴价格索引"),
    description:
      tr(locale, "Find published banquet sheets by the per-table price band.", "按每席价格区间查找已公布的婚宴价目。"),
  });
}

export default async function PricesIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  return (
    <div className="page-hero">
      <h1>{tr(locale, "Price index", "价格索引")}</h1>
      <Essay
        paragraphs={localizeList(locale, {
          en: [
                "This index groups published banquet sheets by the per-table price. A band is a finding aid. A nett price and a plus price can share a band and still settle differently. After opening a band, open the venue page and read the tax wording and the minimum before the amount.",
                "Only a price that can be read as one per-table amount enters a band. Per-person prices, secondary-guide ranges, and figures with no printed currency symbol stay out. Showcase prices past their printed date stay out as well.",
                "A dinner total still comes from the venue page: multiply the per-table figure by the table count, then add only the extras that same sheet prints. Church fees, cars, photography and gifts are not part of this index.",
                "The bands used here are under MYR 2,500, MYR 2,500 to 3,499, MYR 3,500 to 4,499, and MYR 4,500 and above. A venue appears in the band of its lowest qualifying per-table price. A higher package from the same venue is not listed again on the band page. Open the venue page to see every package that was filed.",
                "Hotel ballrooms and Chinese restaurants can both appear in the same band. That does not make the packages comparable. One sheet may include the room, the drinks and a minimum table count. Another may print only the dinner price. The band page keeps the printed amount and leaves the inclusions on the venue page.",
                "Provisional figures from brochures that could not be downloaded directly stay in the band if the price itself was read. The venue page marks those figures as provisional and names the source. A secondary guide range is never moved into a band, even when the range overlaps a band.",
                "If a band has fewer than three venues, this index does not link to it. A short list would look like a ranking. The venue pages still show those prices. The budget guide explains how to multiply a per-table price without mixing in a per-person price or a secondary range.",
                "Read the date on each card. A showcase price that has passed its printed date is left out of the bands, even if the venue page still shows it with a stale label. The index is a way to find sheets. It is not a quote, and it does not say which venue to book.",
              ],
          zh: [
                "这一页按每席价格把已公布的婚宴价目分成几个区间。区间只是查找工具。同一区间里的净价和加号价格，账单写出来仍可能不同。打开区间页之后，仍应进入场地页，先读税项和最低席数。",
                "只有能读成单一每席金额的价格才进入区间。每位价格、二手指南的区间，以及页面没有印货币符号的数字，都不放进这些区间。过了印刷日期的展示价也不进入。",
                "若要估算晚宴总数，用场地页上的每席价格乘以席数，再只加上同一份价目印出的额外项目。教堂费用、婚车、摄影和礼品不在这个索引里。",
                "这里使用的区间是每席低于 2,500 令吉、2,500 至 3,499、3,500 至 4,499，以及 4,500 或以上。场地按其最低的合格每席价格进入一个区间。同一场地更高的配套不会在区间页再列一次。要看全部配套，请打开场地页。",
                "酒店宴会厅和中餐厅可以出现在同一区间。这不表示配套可以互相比较。一份价目可能包含场地、饮料和最低席数，另一份可能只印晚宴价格。区间页保留印出的金额，包含项目留在场地页。",
                "无法直接下载、但价格已经读到的手册数字，仍可进入区间。场地页会把这些数字标为暂定，并写明出处。二手指南的价格区间即使与某个区间重叠，也不会放进区间。",
                "若某个区间少于三家场地，这一页不连过去。太短的名单看起来像排名。那些价格仍在场地页上。预算指南说明如何用每席价格相乘，而不把每位价格或二手区间混进去。",
                "请看每张卡片上的日期。已过印刷日期的展示价不进入区间，即使场地页仍以过期标签显示它。这个索引用来查找价目，不是报价，也不说明该订哪一家。",
              ],
        })}
      />
      <ul className="inclusions">
        {BANDS.map((band) => {
          const rows = bandRows(band.slug);
          if (rows.length < 3) return null;
          return (
            <li key={band.slug}>
              <Link href={`/${locale}/prices/${band.slug}/`}>{localize(locale, band)}</Link>
              {" · "}
              {rows.length} {tr(locale, "venues", "家")}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
