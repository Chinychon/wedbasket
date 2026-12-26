import { catalog, packagesFor, venueKind } from "./catalog";
import { money, basisLabel, unitLabel } from "./money";
import { venueContext } from "./venue-context";
import { lineName } from "./line-name";
import { capacityNote } from "./venue-essay";
import { localeDate } from "./localize";
import type { Locale, PackagePrice, Vendor } from "./types";
import { tr } from "@/lib/localize";

/**
 * A reading of one venue from that venue's own rows and from catalogue comparisons.
 * Facts already printed on the page are not repeated. No figure is estimated.
 */

const ZH_MONTHS: Record<string, string> = {
  January: "1",
  February: "2",
  March: "3",
  April: "4",
  May: "5",
  June: "6",
  July: "7",
  August: "8",
  September: "9",
  October: "10",
  November: "11",
  December: "12",
};

function zhDate(text: string): string {
  const match = text.match(/(\d{1,2}) (\w+) (\d{4})/);
  if (!match || !ZH_MONTHS[match[2]]) return text;
  return `${match[3]}年${ZH_MONTHS[match[2]]}月${match[1]}日`;
}

function lowOf(pkg: PackagePrice): number | null {
  return pkg.amount ?? pkg.rangeLow ?? null;
}

function priceText(pkg: PackagePrice, locale: Locale): string {
  if (pkg.rangeLow != null && pkg.rangeHigh != null) {
    return tr(locale, "{rangeLow} to {rangeHigh}", "{rangeLow} 至 {rangeHigh}", { rangeLow: money(pkg.rangeLow), rangeHigh: money(pkg.rangeHigh) });
  }
  if (pkg.amount != null) return `${pkg.fromPrice ? tr(locale, "from ", "起价 ") : ""}${money(pkg.amount)}`;
  return pkg.priceAsPublished || tr(locale, "Price not yet sourced", "价格尚未找到出处");
}

function rangePhrase(low: number, high: number | null, locale: Locale): string {
  if (high == null || high === low) return money(low);
  return tr(locale, "{low} to {high}", "{low} 至 {high}", { low: money(low), high: money(high) });
}

function taxText(pkg: PackagePrice, locale: Locale): string {
  if (pkg.basis === "as_printed") return tr(locale, "SST not stated", "销售与服务税未注明");
  return basisLabel(pkg.basis, locale);
}

function sourceLabel(pkg: PackagePrice, locale: Locale): string {
  if (pkg.secondary) return tr(locale, "The Wedding Notebook", "《婚礼笔记》");
  return pkg.sourceName || pkg.sourceUrl;
}

function retrievedOf(vendor: Vendor, pkgs: PackagePrice[]): string {
  const fromPkg = pkgs.map((pkg) => pkg.observedAt).filter(Boolean).sort().at(-1);
  if (fromPkg) return fromPkg;
  const source = catalog().sources.find((item) => vendor.sourceIds.includes(item.id));
  return source?.fetchedAt?.slice(0, 10) || "";
}

function placeOf(vendor: Vendor): string {
  const city = vendor.city || "";
  if (!city || /not stated/i.test(city)) return "";
  return city;
}

export function venueReading(vendor: Vendor, locale: Locale): string[] {
  const zh = locale === "zh";
  const name = vendor.name;
  const pkgs = packagesFor(vendor.slug);
  const own = pkgs.filter((pkg) => !pkg.secondary);
  const guide = pkgs.filter((pkg) => pkg.secondary);
  const ctx = venueContext(vendor);
  const place = placeOf(vendor);
  const readOn = retrievedOf(vendor, pkgs);
  const paragraphs: string[] = [];

  if (place) {
    paragraphs.push(tr(locale, "The source gives the place as {place}.", "来源把 {name} 的地点写作 {place}。", { name, place }));
  }

  if (vendor.capacityNoteEn || vendor.capacityNoteZh) {
    paragraphs.push(
      tr(locale, "Capacity, as printed: {note}.", "容量按原文：{note}。", { note: capacityNote(vendor, locale) }),
    );
  }

  for (const pkg of own) {
    const title = lineName(pkg, locale, "name");
    const min = pkg.minTables
      ? tr(locale, "a minimum booking of {minTables} tables", "最低订购 {minTables} 席", { minTables: pkg.minTables })
      : pkg.minPax
        ? tr(locale, "a minimum of {minPax} persons", "最低 {minPax} 位", { minPax: pkg.minPax })
        : tr(locale, "the minimum is not stated in the source", "最低席数来源未写明");
    const inclusions = pkg.inclusions.length
      ? ""
      : tr(locale, "No separate inclusion list is printed.", "来源没有另列包含项目。");
    paragraphs.push(
      tr(
        locale,
        "{title} is printed at {price}, {unit}, with tax wording {tax} and {min}. {inclusions}The source is {source}, read on {date}.",
        "「{title}」印价 {price}，{unit}，税项写法是{tax}，{min}。{inclusions}出处是 {source}，读取于 {date}。",
        {
          title,
          price: priceText(pkg, locale),
          unit: unitLabel(pkg.unit, locale),
          tax: taxText(pkg, locale),
          min,
          inclusions: inclusions && !zh ? `${inclusions} ` : inclusions,
          source: sourceLabel(pkg, locale),
          date: pkg.observedAt || readOn || tr(locale, "a date not stated in the source", "来源未写明"),
        },
      ),
    );
  }

  for (const pkg of guide) {
    const notes = pkg.notes || "";
    const dates = notes.match(/published (\d{1,2} \w+ \d{4}), updated (\d{1,2} \w+ \d{4})/);
    const dated = dates
      ? zh
        ? `文章写于 ${zhDate(dates[1])}，改于 ${zhDate(dates[2])}。`
        : ` ${tr(locale, "The article was published on {published} and updated on {updated}.", "", {
            published: localeDate(locale, dates[1]),
            updated: localeDate(locale, dates[2]),
          })}`
      : "";
    paragraphs.push(
      tr(
        locale,
        "The Wedding Notebook lists {name} as {price} across its menus, not as one package price.{dates} The guide does not print a minimum table count or the tax wording, so the page records SST not stated. This row was read on {date}.",
        "《婚礼笔记》给 {name} 的区间是 {price}，覆盖各款菜单，不是单一配套价。{dates}指南没有写出最低席数，也没有写明税费，所以记为销售与服务税未注明。这一条读取于 {date}。",
        { name, price: priceText(pkg, locale), dates: dated, date: pkg.observedAt },
      ),
    );
  }

  if (!pkgs.length) {
    paragraphs.push(
      tr(locale, "{name} has no package price on file, so this page says Price not yet sourced.", "{name} 没有入档的配套价格，所以这一页写价格尚未找到出处。", { name }),
    );
  }

  for (const standing of ctx.standings) {
    const vars = { count: standing.count, lower: standing.lower, higher: standing.higher, same: standing.same, name };
    const guide = standing.pool === "guide";
    paragraphs.push(
      zh
        ? `${guide ? "指南区间" : "场地自己公布的价格"}共 ${standing.count} 条：${standing.lower} 条比 ${name} 低，${standing.higher} 条更高${standing.same ? `，${standing.same} 条相同` : ""}。`
        : standing.same
          ? guide
            ? tr(locale, "Of {count} guide ranges on file, {lower} start below {name}, {same} at the same figure and {higher} above.", "", vars)
            : tr(locale, "Of {count} venue-published prices on file, {lower} start below {name}, {same} at the same figure and {higher} above.", "", vars)
          : guide
            ? tr(locale, "Of {count} guide ranges on file, {lower} start below {name} and {higher} above.", "", vars)
            : tr(locale, "Of {count} venue-published prices on file, {lower} start below {name} and {higher} above.", "", vars),
    );
  }

  if (ctx.figure && ctx.budget.length) {
    const lines = ctx.budget.map((row) => {
      const total = rangePhrase(row.low, row.high, locale);
      return tr(locale, "{tables} tables come to {total}", "{tables} 席为 {total}", { tables: row.tables, total });
    });
    paragraphs.push(
      tr(locale, "Multiplying by the table count the source prints is arithmetic only, not a quote: {lines}. Charges the source does not print are not added.", "按来源印出的席数相乘，只是算术，不是报价：{lines}。来源没有印出的费用没有加进去。", { lines: lines.join(zh ? "；" : "; ") }),
    );
  }

  const kind = venueKind(vendor);
  const missing: string[] = [];
  if (!pkgs.some((pkg) => pkg.minTables || pkg.minPax) && (kind === "hotel" || kind === "restaurant")) {
    missing.push(tr(locale, "the minimum table count", "最低席数"));
  }
  if (pkgs.some((pkg) => pkg.basis === "as_printed")) missing.push(tr(locale, "SST", "销售与服务税"));
  if (!vendor.capacityNoteEn && !pkgs.some((pkg) => pkg.maxTables || pkg.maxPax)) missing.push(tr(locale, "capacity", "容量"));
  if (missing.length) {
    paragraphs.push(
      tr(locale, "The source does not state {missing}. Those points need to be confirmed with the venue before booking.", "来源没有写明{missing}。这些项目要在订之前向场地确认。", { missing: missing.join(zh ? "、" : ", ") }),
    );
  }

  return paragraphs.filter((text) => text.trim().length > 0);
}

export function packageReading(vendor: Vendor, pkg: PackagePrice, locale: Locale): string[] {
  const zh = locale === "zh";
  const name = lineName(pkg, locale, "name");
  const siblings = packagesFor(vendor.slug).filter((item) => item.id !== pkg.id && !item.secondary);
  const paragraphs = [
    tr(
      locale,
      "{name} is one line on the {vendor} sheet, printed at {price}, {unit}, with tax wording {tax}. The source is {source}, read on {date}.",
      "{name} 是 {vendor} 价目上的一条，印价 {price}，{unit}，税项写法是{tax}。出处是 {source}，读取于 {date}。",
      {
        name,
        vendor: vendor.name,
        price: priceText(pkg, locale),
        unit: unitLabel(pkg.unit, locale),
        tax: taxText(pkg, locale),
        source: sourceLabel(pkg, locale),
        date: pkg.observedAt || tr(locale, "a date not stated in the source", "来源未写明"),
      },
    ),
  ];
  if (pkg.minTables) {
    paragraphs.push(tr(locale, "The minimum booking printed for this line is {minTables} tables.", "这一条的最低订购是 {minTables} 席。", { minTables: pkg.minTables }));
  } else if (pkg.minPax) {
    paragraphs.push(tr(locale, "The minimum printed for this line is {minPax} persons.", "这一条的最低人数是 {minPax} 位。", { minPax: pkg.minPax }));
  } else {
    paragraphs.push(tr(locale, "The minimum for this line is not stated in the source.", "这一条的最低席数来源未写明。"));
  }
  if (pkg.inclusions.length) {
    paragraphs.push(
      tr(locale, "Printed inclusions: {inclusions}. An item that is not on this list is not treated as included.", "印出的包含项目：{inclusions}。没有写进这份名单的项目，不视为包含。", { inclusions: pkg.inclusions.join(zh ? "；" : "; ") }),
    );
  }
  if (siblings.length) {
    const lines = siblings.map((item) => {
      const title = lineName(item, locale, "name");
      const low = lowOf(item);
      const mine = lowOf(pkg);
      const gap = low != null && mine != null ? low - mine : null;
      const diff = gap == null ? "" : money(Math.abs(gap));
      const gapText =
        gap == null
          ? ""
          : gap === 0
            ? tr(locale, ", the same price", "，价格相同")
            : gap > 0
              ? tr(locale, ", {diff} more", "，相差 {diff}", { diff })
              : tr(locale, ", {diff} less", "，相差 {diff}", { diff });
      return `${title} ${priceText(item, locale)}${gapText}`;
    });
    paragraphs.push(tr(locale, "Other lines on the same sheet: {lines}.", "同一份价目上的其他条目：{lines}。", { lines: lines.join(zh ? "；" : "; ") }));
  }
  if (pkg.validUntil) {
    paragraphs.push(tr(locale, "The printed validity runs until {validUntil}.", "印出的有效期至 {validUntil}。", { validUntil: pkg.validUntil }));
  } else {
    paragraphs.push(tr(locale, "The source does not print an end date.", "来源没有印出结束日期。"));
  }
  if (pkg.notes && !/compiled|secondary|brochure blocked|fetch tool/i.test(pkg.notes)) {
    paragraphs.push(tr(locale, "Source note: {notes}", "来源备注：{notes}", { notes: pkg.notes }));
  }
  return paragraphs;
}

export function vendorReadOn(vendor: Vendor): string {
  return retrievedOf(vendor, packagesFor(vendor.slug));
}
