import { catalog, packagesFor, venueKind } from "./catalog";
import { money, basisLabel, unitLabel } from "./money";
import { venueContext } from "./venue-context";
import type { Locale, PackagePrice, Vendor } from "./types";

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
  const zh = locale === "zh";
  if (pkg.rangeLow != null && pkg.rangeHigh != null) {
    return zh ? `${money(pkg.rangeLow)} 至 ${money(pkg.rangeHigh)}` : `${money(pkg.rangeLow)} to ${money(pkg.rangeHigh)}`;
  }
  if (pkg.amount != null) return `${pkg.fromPrice ? (zh ? "起价 " : "from ") : ""}${money(pkg.amount)}`;
  return pkg.priceAsPublished || (zh ? "价格尚未找到出处" : "Price not yet sourced");
}

function rangePhrase(low: number, high: number | null, locale: Locale): string {
  if (high == null || high === low) return locale === "zh" ? money(low) : money(low);
  return locale === "zh" ? `${money(low)} 至 ${money(high)}` : `${money(low)} to ${money(high)}`;
}

function taxText(pkg: PackagePrice, locale: Locale): string {
  if (pkg.basis === "as_printed") return locale === "zh" ? "销售与服务税未注明" : "SST not stated";
  return basisLabel(pkg.basis, locale);
}

function sourceLabel(pkg: PackagePrice, locale: Locale): string {
  if (pkg.secondary) return locale === "zh" ? "《婚礼笔记》" : "The Wedding Notebook";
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

  paragraphs.push(
    zh
      ? `${name} 这一页只写已保存来源里的内容。${place ? `地点按来源写作 ${place}。` : ""}${readOn ? `来源读取于 ${readOn}。` : ""}没有印出的项目保持空白。`
      : `${name} is described only from the saved source. ${place ? `The source files the place as ${place}.` : ""}${readOn ? ` The source was read on ${readOn}.` : ""} Anything the source does not print stays blank.`,
  );

  if (vendor.capacityNoteEn || vendor.capacityNoteZh) {
    paragraphs.push(
      zh
        ? `容量按原文：${vendor.capacityNoteZh || vendor.capacityNoteEn}。`
        : `Capacity, as printed: ${vendor.capacityNoteEn}.`,
    );
  }

  const listed = own.filter((pkg) => pkg.inclusions.length);
  if (listed.length) {
    const count = listed[0].inclusions.length;
    const same = listed.every((pkg) => pkg.inclusions.length === count);
    paragraphs.push(
      zh
        ? same
          ? `包含项目在上方列出，共 ${count} 项。`
          : "包含项目在上方各配套下列出。"
        : same
          ? `${count} inclusions are listed above.`
          : "Inclusions are listed above under each package.",
    );
  }

  for (const pkg of own) {
    const title = zh && pkg.nameZh ? pkg.nameZh : pkg.name;
    const min = pkg.minTables
      ? zh
        ? `最低订购 ${pkg.minTables} 席`
        : `a minimum booking of ${pkg.minTables} tables`
      : pkg.minPax
        ? zh
          ? `最低 ${pkg.minPax} 位`
          : `a minimum of ${pkg.minPax} persons`
        : zh
          ? "最低席数来源未写明"
          : "the minimum is not stated in the source";
    const inclusions = pkg.inclusions.length
      ? ""
      : zh
        ? "来源没有另列包含项目。"
        : "No separate inclusion list is printed.";
    paragraphs.push(
      zh
        ? `「${title}」印价 ${priceText(pkg, locale)}，${unitLabel(pkg.unit, locale)}，税项写法是${taxText(pkg, locale)}，${min}。${inclusions}出处是 ${sourceLabel(pkg, locale)}，读取于 ${pkg.observedAt || readOn || "来源未写明"}。`
        : `${title} is printed at ${priceText(pkg, locale)}, ${unitLabel(pkg.unit, locale)}, with tax wording ${taxText(pkg, locale)} and ${min}. ${inclusions ? `${inclusions} ` : ""}The source is ${sourceLabel(pkg, locale)}, read on ${pkg.observedAt || readOn || "a date not stated in the source"}.`,
    );
  }

  for (const pkg of guide) {
    const notes = pkg.notes || "";
    const dates = notes.match(/published (\d{1,2} \w+ \d{4}), updated (\d{1,2} \w+ \d{4})/);
    paragraphs.push(
      zh
        ? `《婚礼笔记》给 ${name} 的区间是 ${priceText(pkg, locale)}，覆盖各款菜单，不是单一配套价。${dates ? `文章写于 ${zhDate(dates[1])}，改于 ${zhDate(dates[2])}。` : ""}指南没有写出最低席数，也没有写明税费，所以记为销售与服务税未注明。这一条读取于 ${pkg.observedAt}。`
        : `The Wedding Notebook lists ${name} as ${priceText(pkg, locale)} across its menus, not as one package price.${dates ? ` The article was published on ${dates[1]} and updated on ${dates[2]}.` : ""} The guide does not print a minimum table count or the tax wording, so the page records SST not stated. This row was read on ${pkg.observedAt}.`,
    );
  }

  if (!pkgs.length) {
    paragraphs.push(
      zh
        ? `${name} 没有入档的配套价格，所以这一页写价格尚未找到出处。`
        : `${name} has no package price on file, so this page says Price not yet sourced.`,
    );
  }

  for (const standing of ctx.standings) {
    paragraphs.push(
      zh
        ? `在 ${standing.count} 条同类价格里，${standing.lower} 条更低，${standing.same} 条相同，${standing.higher} 条更高。这一组的中位起价是 ${money(standing.medianLow)}，最低 ${money(standing.minLow)}，最高 ${money(standing.maxLow)}。`
        : `Among ${standing.count} filed prices of the same kind, ${standing.lower} are lower, ${standing.same} are the same, and ${standing.higher} are higher. The median start in that group is ${money(standing.medianLow)}, the lowest is ${money(standing.minLow)}, and the highest is ${money(standing.maxLow)}.`,
    );
  }

  if (ctx.figure) {
    const mine = rangePhrase(ctx.figure.low, ctx.figure.high, locale);
    const ranged = ctx.figure.high != null && ctx.figure.high !== ctx.figure.low;
    paragraphs.push(
      zh
        ? ranged
          ? `本页价格是 ${mine}。`
          : `本页起价是 ${mine}。`
        : ranged
          ? `The price on this page is ${mine}.`
          : `The starting figure on this page is ${mine}.`,
    );
  }

  if (ctx.figure && ctx.budget.length) {
    const lines = ctx.budget.map((row) => {
      const total = rangePhrase(row.low, row.high, locale);
      return zh ? `${row.tables} 席为 ${total}` : `${row.tables} tables come to ${total}`;
    });
    paragraphs.push(
      zh
        ? `按来源印出的席数相乘，只是算术，不是报价：${lines.join("；")}。来源没有印出的费用没有加进去。`
        : `Multiplying by the table count the source prints is arithmetic only, not a quote: ${lines.join("; ")}. Charges the source does not print are not added.`,
    );
  }

  const kind = venueKind(vendor);
  const missing: string[] = [];
  if (!pkgs.some((pkg) => pkg.minTables || pkg.minPax) && (kind === "hotel" || kind === "restaurant")) {
    missing.push(zh ? "最低席数" : "the minimum table count");
  }
  if (pkgs.some((pkg) => pkg.basis === "as_printed")) missing.push(zh ? "销售与服务税" : "SST");
  if (!vendor.capacityNoteEn && !pkgs.some((pkg) => pkg.maxTables || pkg.maxPax)) missing.push(zh ? "容量" : "capacity");
  if (missing.length) {
    paragraphs.push(
      zh
        ? `来源没有写明${missing.join("、")}。这些项目要在订之前向场地确认。`
        : `The source does not state ${missing.join(", ")}. Those points need to be confirmed with the venue before booking.`,
    );
  }

  return paragraphs.filter((text) => text.trim().length > 0);
}

export function packageReading(vendor: Vendor, pkg: PackagePrice, locale: Locale): string[] {
  const zh = locale === "zh";
  const name = zh && pkg.nameZh ? pkg.nameZh : pkg.name;
  const siblings = packagesFor(vendor.slug).filter((item) => item.id !== pkg.id && !item.secondary);
  const paragraphs = [
    zh
      ? `${name} 是 ${vendor.name} 价目上的一条，印价 ${priceText(pkg, locale)}，${unitLabel(pkg.unit, locale)}，税项写法是${taxText(pkg, locale)}。出处是 ${sourceLabel(pkg, locale)}，读取于 ${pkg.observedAt || "来源未写明"}。`
      : `${name} is one line on the ${vendor.name} sheet, printed at ${priceText(pkg, locale)}, ${unitLabel(pkg.unit, locale)}, with tax wording ${taxText(pkg, locale)}. The source is ${sourceLabel(pkg, locale)}, read on ${pkg.observedAt || "a date not stated in the source"}.`,
  ];
  if (pkg.minTables) {
    paragraphs.push(zh ? `这一条的最低订购是 ${pkg.minTables} 席。` : `The minimum booking printed for this line is ${pkg.minTables} tables.`);
  } else if (pkg.minPax) {
    paragraphs.push(zh ? `这一条的最低人数是 ${pkg.minPax} 位。` : `The minimum printed for this line is ${pkg.minPax} persons.`);
  } else {
    paragraphs.push(zh ? "这一条的最低席数来源未写明。" : "The minimum for this line is not stated in the source.");
  }
  if (pkg.inclusions.length) {
    paragraphs.push(
      zh
        ? `印出的包含项目：${pkg.inclusions.join("；")}。没有写进这份名单的项目，不视为包含。`
        : `Printed inclusions: ${pkg.inclusions.join("; ")}. An item that is not on this list is not treated as included.`,
    );
  }
  if (siblings.length) {
    const lines = siblings.map((item) => {
      const title = zh && item.nameZh ? item.nameZh : item.name;
      const low = lowOf(item);
      const mine = lowOf(pkg);
      const gap = low != null && mine != null ? low - mine : null;
      const gapText = gap == null ? "" : gap === 0 ? (zh ? "，价格相同" : ", the same price") : zh ? `，相差 ${money(Math.abs(gap))}` : `, ${money(Math.abs(gap))} ${gap > 0 ? "more" : "less"}`;
      return `${title} ${priceText(item, locale)}${gapText}`;
    });
    paragraphs.push(zh ? `同一份价目上的其他条目：${lines.join("；")}。` : `Other lines on the same sheet: ${lines.join("; ")}.`);
  }
  if (pkg.validUntil) {
    paragraphs.push(zh ? `印出的有效期至 ${pkg.validUntil}。` : `The printed validity runs until ${pkg.validUntil}.`);
  } else {
    paragraphs.push(zh ? "来源没有印出结束日期。" : "The source does not print an end date.");
  }
  if (pkg.notes && !/compiled|secondary|brochure blocked|fetch tool/i.test(pkg.notes)) {
    paragraphs.push(zh ? `来源备注：${pkg.notes}` : `Source note: ${pkg.notes}`);
  }
  return paragraphs;
}

export function vendorReadOn(vendor: Vendor): string {
  return retrievedOf(vendor, packagesFor(vendor.slug));
}
