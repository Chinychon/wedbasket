import { catalog, packagesFor, venueKind } from "./catalog";
import { money, basisLabel, unitLabel } from "./money";
import { venueContext } from "./venue-context";
import type { Locale, PackagePrice, Vendor } from "./types";

/**
 * A reading of one venue, written from that venue's own rows and from
 * comparisons with other rows already on file. No figure is estimated.
 * Sentences carry the venue name so the page is about this place, not a shared template.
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
  if (pkg.amount != null) return `${pkg.fromPrice ? (zh ? "起 " : "from ") : ""}${money(pkg.amount)}`;
  return pkg.priceAsPublished || (zh ? "价格尚未找到出处" : "Price not yet sourced");
}

function taxText(pkg: PackagePrice, locale: Locale): string {
  if (pkg.basis === "as_printed") return locale === "zh" ? "销售与服务税未注明" : "SST not stated";
  return basisLabel(pkg.basis, locale);
}

function sourceLabel(pkg: PackagePrice, locale: Locale): string {
  if (pkg.secondary) return locale === "zh" ? "《婚礼笔记》二手指南" : "The Wedding Notebook, a secondary guide";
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

  if (zh) {
    paragraphs.push(
      `${name} 只采用已保存来源。${name} 的地点${place ? `写作 ${place}` : "未写明"}。${name} 的读取日是 ${readOn || "未写明"}。${name} 没有印出的项目保持空白。`,
    );
  } else {
    paragraphs.push(
      `${name} is recorded only from its saved source${place ? `, filed at ${place}` : ", with the place not stated"}${readOn ? `, read on ${readOn}` : ""}. Anything ${name} does not print stays blank on this page.`,
    );
  }

  if (vendor.capacityNoteEn || vendor.capacityNoteZh) {
    paragraphs.push(
      zh
        ? `${name} 的容量按原文：${vendor.capacityNoteZh || vendor.capacityNoteEn}。`
        : `Capacity printed for ${name}: ${vendor.capacityNoteEn}.`,
    );
  }

  for (const pkg of own) {
    const title = zh && pkg.nameZh ? pkg.nameZh : pkg.name;
    const min = pkg.minTables
      ? zh
        ? `最低订购 ${pkg.minTables} 席`
        : `minimum booking ${pkg.minTables} tables`
      : pkg.minPax
        ? zh
          ? `最低 ${pkg.minPax} 位`
          : `minimum ${pkg.minPax} persons`
        : zh
          ? "最低席数来源未写明"
          : "minimum not stated in source";
    const inclusions = pkg.inclusions.length
      ? zh
        ? `包含项目在上方列出，共 ${pkg.inclusions.length} 项。`
        : `${pkg.inclusions.length} inclusions are listed above.`
      : zh
        ? "来源没有另列包含项目。"
        : "No separate inclusion list is printed.";
    paragraphs.push(
      zh
        ? `${name} 的「${title}」印价 ${priceText(pkg, locale)}，${unitLabel(pkg.unit, locale)}，税项写法是${taxText(pkg, locale)}，${min}。${inclusions}出处是 ${sourceLabel(pkg, locale)}，读取于 ${pkg.observedAt || readOn || "来源未写明"}。`
        : `${title} at ${name} is printed at ${priceText(pkg, locale)}, ${unitLabel(pkg.unit, locale)}, with tax wording ${taxText(pkg, locale)} and ${min}. ${inclusions} The source is ${sourceLabel(pkg, locale)}, read on ${pkg.observedAt || readOn || "a date not stated in source"}.`,
    );
  }

  for (const fact of vendor.facts ?? []) {
    paragraphs.push(zh ? `${name} 的来源原文提到：${fact.zh}` : `${name} source wording: ${fact.en}`);
  }

  for (const pkg of guide) {
    const notes = pkg.notes || "";
    const dates = notes.match(/published (\d{1,2} \w+ \d{4}), updated (\d{1,2} \w+ \d{4})/);
    paragraphs.push(
      zh
        ? `${name} 在《婚礼笔记》的区间是 ${priceText(pkg, locale)}。${dates ? `${name} 所据文章写于 ${zhDate(dates[1])}，改于 ${zhDate(dates[2])}。` : ""}${name} 的最低席数未写。${name} 的税费未写，记为销售与服务税未注明。${name} 读取于 ${pkg.observedAt}。`
        : `${name} appears in The Wedding Notebook as ${priceText(pkg, locale)}, a span across the menus at ${name}.${dates ? ` The ${name} row comes from an article dated ${dates[1]} and updated ${dates[2]}.` : ""} The guide leaves the minimum at ${name} unstated, and it leaves tax at ${name} unstated, so ${name} is marked SST not stated. The ${name} row was read on ${pkg.observedAt}.`,
    );
  }

  if (!pkgs.length) {
    paragraphs.push(
      zh
        ? `${name} 没有入档的配套价格，所以这一页写价格尚未找到出处。`
        : `${name} has no package price on file, so this page says Price not yet sourced.`,
    );
  }

  const siblings = [...ctx.sameName, ...ctx.ownSheet].filter((peer, index, list) => list.findIndex((item) => item.vendor.slug === peer.vendor.slug) === index);
  if (ctx.standings.length) {
    for (const standing of ctx.standings) {
      paragraphs.push(
        zh
          ? `${name} 放在 ${standing.count} 条同类价格里：${standing.lower} 条更低，${standing.same} 条相同，${standing.higher} 条更高。${name} 这一组的中位起价是 ${money(standing.medianLow)}，最低 ${money(standing.minLow)}，最高 ${money(standing.maxLow)}。`
          : `${name} sits among ${standing.count} filed prices of the same kind: ${standing.lower} lower, ${standing.same} the same, ${standing.higher} higher. In that group the median start is ${money(standing.medianLow)}, the lowest is ${money(standing.minLow)}, and the highest is ${money(standing.maxLow)}.`,
      );
    }
  } else if (!zh && siblings.length) {
    const lines = siblings.slice(0, 8).map((peer) => {
      const figure = peer.figure;
      const amount = figure ? (figure.high != null ? `${money(figure.low)}–${money(figure.high)}` : money(figure.low)) : zh ? "价格尚未找到出处" : "Price not yet sourced";
      return zh ? `${name} 对照 ${peer.vendor.name}，对方起价 ${amount}` : `${peer.vendor.name} at ${amount}`;
    });
    paragraphs.push(
      zh
        ? `${name} 的同名条目如下。${lines.join("。")}。这些数字属于各条目自己的来源，不是 ${name} 的报价。`
        : `Other filed entries under the same name or brand as ${name}: ${lines.join("; ")}. Each figure belongs to that entry’s own source and is not a quote for ${name}.`,
    );
  }

  const nearest = ctx.nearest.filter((peer) => peer.figure).slice(0, 3);
  if (!zh && nearest.length && ctx.figure) {
    const mine = ctx.figure.high != null ? `${money(ctx.figure.low)}–${money(ctx.figure.high)}` : money(ctx.figure.low);
    const lines = nearest.map((peer) => {
      const figure = peer.figure!;
      const amount = figure.high != null ? `${money(figure.low)}–${money(figure.high)}` : money(figure.low);
      const gap = figure.low - ctx.figure!.low;
      const gapText = gap === 0 ? (zh ? "起价相同" : "the same starting figure") : zh ? `起价相差 ${money(Math.abs(gap))}` : `${money(Math.abs(gap))} ${gap > 0 ? "higher" : "lower"} at the start`;
      return zh ? `${name} 对照 ${peer.vendor.name} 为 ${amount}，${gapText}` : `${name} beside ${peer.vendor.name} at ${amount}, ${gapText}`;
    });
    paragraphs.push(
      zh
        ? `${name} 本页起价 ${mine}。${lines.join("。")}。${name} 若与对方的计价单位或税项不同，就不直接相比。`
        : `${name} starts at ${mine}. ${lines.join(". ")}. A different unit or tax wording means ${name} is not set directly against that figure.`,
    );
  }

  const kind = venueKind(vendor);
  if (!zh && ctx.kindLow && ctx.kindCount) {
    const closest = ctx.kindPeers[0];
    paragraphs.push(
      zh
        ? `${name} 的最低价是 ${money(ctx.kindLow.low)}。同类另有 ${ctx.kindCount} 家，其中 ${ctx.kindCheaper} 家低于 ${name}。${closest ? `${name} 价位最接近的是 ${closest.vendor.name}，${money(closest.low)}。` : ""}`
        : `Among ${ctx.kindCount} other filed vendors of the same kind, ${ctx.kindCheaper} have a lower lowest price than ${money(ctx.kindLow.low)} on this ${name} page.${closest ? ` The closest of those lines is ${closest.name} at ${closest.vendor.name}, ${money(closest.low)}.` : ""}`,
    );
  }

  if (ctx.figure && ctx.budget.length) {
    const lines = ctx.budget.map((row) => {
      const total = row.high != null ? `${money(row.low)}–${money(row.high)}` : money(row.low);
      return zh ? `${row.tables} 席为 ${total}` : `${row.tables} tables come to ${total}`;
    });
    paragraphs.push(
      zh
        ? `按 ${name} 来源印出的席数，把每席价格相乘，只是算术，不是报价：${lines.join("；")}。来源没有印出的费用没有加进去。`
        : `Multiplying the per-table figure for ${name} by the table count the source prints is arithmetic only, not a quote: ${lines.join("; ")}. Charges the source does not print are not added.`,
    );
  }

  const missing: string[] = [];
  if (!pkgs.some((pkg) => pkg.minTables || pkg.minPax) && (kind === "hotel" || kind === "restaurant")) {
    missing.push(zh ? "最低席数" : "the minimum table count");
  }
  if (pkgs.some((pkg) => pkg.basis === "as_printed")) missing.push(zh ? "销售与服务税" : "SST");
  if (!vendor.capacityNoteEn && !pkgs.some((pkg) => pkg.maxTables || pkg.maxPax)) missing.push(zh ? "容量" : "capacity");
  if (missing.length) {
    paragraphs.push(
      zh
        ? `${name} 未写明${missing.join("、")}。${name} 这些项目要在订之前向场地确认。`
        : `For ${name}, the source does not state ${missing.join(", ")}. Those points need to be confirmed with the venue before booking.`,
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
      : `${name} is one line on the ${vendor.name} sheet, printed at ${priceText(pkg, locale)}, ${unitLabel(pkg.unit, locale)}, with tax wording ${taxText(pkg, locale)}. The source is ${sourceLabel(pkg, locale)}, read on ${pkg.observedAt || "a date not stated in source"}.`,
  ];
  if (pkg.minTables) {
    paragraphs.push(zh ? `${vendor.name} 这一条的最低订购是 ${pkg.minTables} 席。` : `The minimum booking printed for ${name} at ${vendor.name} is ${pkg.minTables} tables.`);
  } else if (pkg.minPax) {
    paragraphs.push(zh ? `${vendor.name} 这一条的最低人数是 ${pkg.minPax} 位。` : `The minimum printed for ${name} at ${vendor.name} is ${pkg.minPax} persons.`);
  } else {
    paragraphs.push(zh ? `${name} 的最低席数来源未写明。` : `The minimum for ${name} is not stated in source.`);
  }
  if (pkg.inclusions.length) {
    paragraphs.push(
      zh
        ? `${name} 印出的包含项目：${pkg.inclusions.join("；")}。没有写进这份名单的项目，不视为包含。`
        : `Inclusions printed for ${name}: ${pkg.inclusions.join("; ")}. An item that is not on this list is not treated as included.`,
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
    paragraphs.push(
      zh
        ? `${vendor.name} 同一份价目上的其他条目：${lines.join("；")}。`
        : `Other lines on the same ${vendor.name} sheet: ${lines.join("; ")}.`,
    );
  }
  if (pkg.validUntil) {
    paragraphs.push(zh ? `${name} 印出的有效期至 ${pkg.validUntil}。` : `${name} prints a validity end of ${pkg.validUntil}.`);
  } else {
    paragraphs.push(zh ? `${name} 没有印出结束日期。` : `${name} does not print an end date.`);
  }
  if (vendor.capacityNoteEn || vendor.capacityNoteZh) {
    paragraphs.push(
      zh
        ? `${vendor.name} 的容量按原文：${vendor.capacityNoteZh || vendor.capacityNoteEn}。这是 ${name} 所在场地印出的容量。`
        : `Capacity printed for ${vendor.name}, the venue behind ${name}: ${vendor.capacityNoteEn}.`,
    );
  }
  for (const fact of vendor.facts ?? []) {
    paragraphs.push(zh ? `${vendor.name} 的来源写明：${fact.zh}` : `${vendor.name} source: ${fact.en}`);
  }
  if (pkg.notes) {
    paragraphs.push(zh ? `${name} 的来源备注：${pkg.notes}` : `Source note for ${name}: ${pkg.notes}`);
  }
  paragraphs.push(
    zh
      ? `${name} 这一条只复述 ${vendor.name} 已保存的价目。${vendor.name} 没有写进价目的项目，${name} 这一页不补。`
      : `${name} repeats only the saved ${vendor.name} sheet. A detail the sheet leaves out is not added to this ${name} page.`,
  );
  return paragraphs;
}

export function vendorReadOn(vendor: Vendor): string {
  return retrievedOf(vendor, packagesFor(vendor.slug));
}
