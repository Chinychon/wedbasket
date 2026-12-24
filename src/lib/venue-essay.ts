import { packagesFor, sourceFor } from "./catalog";
import { basisLabel, money, unitLabel, unsourcedLabel } from "./money";
import { readerNote } from "./reader-note";
import type { Locale, PackagePrice, Vendor } from "./types";

function priced(packages: PackagePrice[]) {
  return packages.filter((pkg) => pkg.amount != null || Boolean(pkg.priceAsPublished));
}

export function venueEssay(vendor: Vendor, locale: Locale): string[] {
  return tidy(venueEssayRaw(vendor, locale));
}

// Joined source text can leave doubled stops ("persons..") or a stop after a semicolon.
function tidy(paragraphs: string[]): string[] {
  return paragraphs.map((text) => text.replace(/([.。])\1+(?!\.)/g, "$1").replace(/;\s*\./g, ".").replace(/\s{2,}/g, " ").trim());
}

function venueEssayRaw(vendor: Vendor, locale: Locale): string[] {
  const packages = packagesFor(vendor.slug);
  const pricedPkgs = priced(packages);
  const zh = locale === "zh";
  const paragraphs: string[] = [];

  if (vendor.capacityNoteEn || vendor.capacityNoteZh) {
    paragraphs.push(
      zh
        ? `容量按原文：${vendor.capacityNoteZh || vendor.capacityNoteEn}。这个数字用来判断房间是否装得下计划中的席数，不是婚篮对场地的估计。`
        : `Capacity, as printed: ${vendor.capacityNoteEn}. That figure is here so a guest count can be checked against the room. It is not a WedBasket estimate.`,
    );
  }

  if (pricedPkgs.length === 0) {
    paragraphs.push(
      zh
        ? `已保存的页面没有配套价格，因此这一页写「${unsourcedLabel(locale)}」。没有价格，并不等于免费，也不等于场地拒绝报价。`
        : `The saved page does not print a package price, so this page says ${unsourcedLabel(locale)}. A missing price does not mean the venue is free, or that it refused to quote.`,
    );
  }

  for (const pkg of packages) {
    const name = zh && pkg.nameZh ? pkg.nameZh : pkg.name;
    if (pkg.secondary) {
      paragraphs.push(guideNote(pkg, locale));
      continue;
    }
    const bits = packageBits(pkg, locale);
    const inclusions = pkg.inclusions.slice(0, 6);
    if (!bits.length && !inclusions.length) continue;
    const origin = zh ? "这一条照抄场地的价目。" : "This line is copied from the venue’s sheet.";
    paragraphs.push(
      zh
        ? `${name}：${origin}${bits.length ? bits.join("；") + "。" : ""}${inclusions.length ? `印出的包含项目包括：${inclusions.join("；")}。` : ""}`
        : `${name}: ${origin} ${bits.length ? bits.join("; ") + "." : ""} ${inclusions.length ? `Printed inclusions include: ${inclusions.join("; ")}.` : ""}`,
    );
  }

  const source = packages[0] ? sourceFor(packages[0]) : null;
  if (source) {
    paragraphs.push(
      zh
        ? `${vendor.name} 这一页只复述已保存来源里的内容。来源是 ${source.name}，读取于 ${source.retrievedAt}。来源没有写明的项目，这一页写「来源未写明」，不补数字。`
        : `${vendor.name} is described here only from the saved source ${source.name}, read on ${source.retrievedAt}. Where that source is silent, this page says Not stated in source and does not fill the gap.`,
    );
  }

  return paragraphs;
}

const ZH_MONTHS = ["", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
const EN_MONTHS = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function zhDate(text: string): string {
  const match = text.match(/(\d{1,2}) (\w+) (\d{4})/);
  if (!match) return text;
  const month = EN_MONTHS.indexOf(match[2]);
  return month > 0 ? `${match[3]} 年 ${ZH_MONTHS[month]} 月 ${match[1]} 日` : text;
}

/**
 * The Wedding Notebook rows carry the same compiler note; restate it plainly,
 * keep the article dates it records, and keep any venue-specific remark.
 */
export function guideNote(pkg: PackagePrice, locale: Locale): string {
  const zh = locale === "zh";
  const notes = pkg.notes || "";
  const dates = notes.match(/published (\d{1,2} \w+ \d{4}), updated (\d{1,2} \w+ \d{4})/);
  const tenPax = /10 pax/i.test(pkg.unitAsPublished || "");
  const outside = /outside the Klang Valley/i.test(notes);
  const tao = /Overlaps InterContinental Tao/i.test(notes);
  if (zh) {
    return [
      `The Wedding Notebook 给的是这家餐厅各款菜单合起来的价格区间，不是单一配套${tenPax ? "，按每席 10 位计" : ""}。`,
      dates ? `文章发表于 ${zhDate(dates[1])}，更新于 ${zhDate(dates[2])}。` : "",
      "指南说明餐厅通常要求最低席数，但没有写出具体席数，也没有写明价格是否含服务费和税。",
      outside ? "这个地点看来在巴生谷以外，因指南把它列在雪兰莪而保留。" : "",
      tao ? "这一条与 InterContinental 的 Tao 小型婚宴配套重叠，酒店自己的价目另列在酒店页。" : "",
    ].join("");
  }
  return [
    `The Wedding Notebook gives one range across this restaurant’s menus, not a single package${tenPax ? ", for tables of 10" : ""}.`,
    dates ? ` The article was published on ${dates[1]} and updated on ${dates[2]}.` : "",
    " It says restaurants usually ask for a minimum number of tables, but it does not give the number or say whether service charge and tax are included.",
    outside ? " This location appears to be outside the Klang Valley; it stays because the guide lists it under Selangor." : "",
    tao ? " This entry overlaps the InterContinental’s Tao intimate packages, which are listed from the hotel’s own sheet." : "",
  ].join("");
}

function packageBits(pkg: PackagePrice, locale: Locale): string[] {
  const zh = locale === "zh";
  const bits: string[] = [];
  if (pkg.minTables) bits.push(zh ? `最低 ${pkg.minTables} 席` : `minimum ${pkg.minTables} tables`);
  if (pkg.maxTables) bits.push(zh ? `最多 ${pkg.maxTables} 席` : `up to ${pkg.maxTables} tables`);
  if (pkg.minPax) bits.push(zh ? `最低 ${pkg.minPax} 人` : `minimum ${pkg.minPax} persons`);
  if (pkg.validUntil) bits.push(zh ? `有效期至 ${pkg.validUntil}` : `valid until ${pkg.validUntil}`);
  if (pkg.stale) bits.push(zh ? "已过印刷日期" : "past the printed date");
  if (pkg.taxNote && !/^not stated$/i.test(pkg.taxNote) && !/what it adds is not stated/i.test(pkg.taxNote)) bits.push(pkg.taxNote);
  else if (!pkg.taxNote || /^not stated$/i.test(pkg.taxNote)) bits.push(zh ? "销售与服务税未注明" : "SST not stated");
  const note = readerNote(pkg.notes);
  const minimum = (pkg.notes || "").match(/minimum quantity of (\d+) (box|boxes|set|sets|pieces?)/i);
  if (minimum && pkg.amount != null && /per (box|set|piece)/i.test(pkg.priceAsPublished || pkg.unitAsPublished || "")) {
    const count = Number(minimum[1]);
    const total = money(count * pkg.amount);
    bits.push(
      zh
        ? `最少订购 ${count} 份；按起价 ${money(pkg.amount)} 计算，最少一单起码 ${total}，这只是算术，定制细节会改变价格`
        : `the minimum order is ${count}; at the from-price of ${money(pkg.amount)} that is at least ${total}, as arithmetic only, before customisation`,
    );
  } else if (note) {
    bits.push(
      zh
        ? note
            .replace(/\(amount not stated\)/gi, "（金额来源未写明）")
            .replace(/Location not stated on pricing page/gi, "价目页没有写地点")
            .replace(/Store location not stated/gi, "店址来源未写明")
        : note,
    );
  }
  // Source notes end in their own stop; the caller adds one.
  return bits.map((bit) => bit.trim().replace(/[.。;；]+$/, ""));
}

export function packageEssay(vendor: Vendor, pkg: PackagePrice, locale: Locale): string[] {
  const zh = locale === "zh";
  const name = zh && pkg.nameZh ? pkg.nameZh : pkg.name;
  const paragraphs: string[] = [];
  const amount = pkg.priceAsPublished
    ? pkg.priceAsPublished
    : pkg.amount == null
      ? null
      : `${pkg.fromPrice ? (zh ? "起 " : "from ") : ""}${[money(pkg.amount), basisLabel(pkg.basis, locale), unitLabel(pkg.unit, locale)].join(zh ? "，" : ", ")}`;
  if (zh) {
    paragraphs.push(
      `${name} 是 ${vendor.name} 价目上的一条。${amount ? `印出的价格是 ${amount}。` : "这一条没有印出价格，因此写价格尚未找到出处。"}`,
    );
  } else {
    paragraphs.push(`${name} is one line on the ${vendor.name} sheet. ${amount ? `The printed price is ${amount}.` : "It does not print a price, so the page says Price not yet sourced."}`);
  }
  const bits = packageBits(pkg, locale);
  if (bits.length) paragraphs.push(zh ? `${bits.join("；")}。` : `${bits.join("; ")}.`);
  if (pkg.inclusions.length) {
    paragraphs.push(
      zh
        ? `印出的包含项目：${pkg.inclusions.join("；")}。没有写进这份名单的项目，不视为包含。`
        : `Printed inclusions: ${pkg.inclusions.join("; ")}. An item that is not on this list is not treated as included.`,
    );
  }
  return tidy(paragraphs);
}
