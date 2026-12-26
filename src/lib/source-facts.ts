import { lineName } from "./line-name";
import { tr } from "./localize";
import { translateTaxNote } from "./tax-notes";
import type { Locale, PackagePrice, Vendor } from "./types";

/**
 * A plain checklist of what the saved source prints for one line, or for all of a
 * vendor's lines, and what it leaves out. Every item is read from the row itself.
 */

function lowOf(pkg: PackagePrice): number | null {
  return pkg.amount ?? pkg.rangeLow ?? null;
}

function pax(pkg: PackagePrice): number | null {
  if (pkg.paxPerTable) return pkg.paxPerTable;
  const match = (pkg.unitAsPublished || "").match(/(\d+)\s*pax/i);
  return match ? Number(match[1]) : null;
}

function unitFact(pkgs: PackagePrice[], locale: Locale): string {
  const units = [...new Set(pkgs.map((pkg) => pkg.unit))];
  const parts = units.map((unit) => {
    if (unit === "per_table") {
      const sizes = [...new Set(pkgs.filter((pkg) => pkg.unit === unit).map(pax).filter(Boolean))];
      const size = sizes.length === 1 ? sizes[0] : null;
      return size
        ? tr(locale, "per table of {size}, so a total depends on the table count", "每席（每席 {size} 位），总额要按席数相乘", { size })
        : tr(locale, "per table, so a total depends on the table count", "每席，总额要按席数相乘");
    }
    if (unit === "per_person") {
      return tr(
        locale,
        "per person, so a table total depends on how many sit at each table, and this page does not convert it",
        "每位，每席总额取决于每席坐几位，所以本页不把它换算成每席价格",
      );
    }
    return tr(locale, "one package, the price of the package as listed rather than a per-guest figure", "整套配套，是配套的标价，不是每位价格");
  });
  return tr(locale, "Unit: {parts}.", "计价单位：{parts}。", { parts: parts.join(tr(locale, "; ", "；")) });
}

function taxFact(pkgs: PackagePrice[], locale: Locale): string {
  const bases = [...new Set(pkgs.map((pkg) => pkg.basis))];
  const parts = bases.map((basis) => {
    const raw = pkgs.find((pkg) => pkg.basis === basis && pkg.taxNote)?.taxNote ?? "";
    const unstated = !raw || /not stated|what it adds is not stated/i.test(raw);
    const note = unstated ? "" : translateTaxNote(locale, raw);
    if (basis === "nett") return tr(locale, "nett, in the source’s own word", "净价，来源这样写");
    if (basis === "plus_plus" || basis === "plus") {
      const sign = basis === "plus_plus" ? "++" : "+";
      return unstated
        ? tr(locale, "{sign}, meaning charges are added on top, though the source does not say how much", "{sign}，表示价格之外另有附加费用，但来源没有写明加多少", { sign })
        : tr(locale, "{sign}; the source says: {note}", "{sign}，来源的说明是：{note}", { sign, note });
    }
    if (basis === "before_tax") return tr(locale, "before 8% service tax, as the source puts it", "另加 8% 服务税，来源这样写");
    return tr(locale, "not printed by the source", "来源没有印出税费写法");
  });
  return tr(locale, "Tax wording: {parts}.", "税项：{parts}。", { parts: parts.join(tr(locale, "; ", "；")) });
}

export function sourceFacts(pkgs: PackagePrice[], locale: Locale, vendor?: Vendor): string[] {
  if (!pkgs.length) return [];
  const facts: string[] = [];
  const priced = pkgs.filter((pkg) => lowOf(pkg) != null || pkg.priceAsPublished);
  if (pkgs.length > 1) {
    facts.push(
      priced.length === pkgs.length
        ? tr(locale, "Lines: {count} on file, all with an amount.", "条目：共 {count} 条，其中 {priced} 条印了金额。", { count: pkgs.length, priced: priced.length })
        : tr(locale, "Lines: {count} on file, {priced} with an amount.", "条目：共 {count} 条，其中 {priced} 条印了金额。", { count: pkgs.length, priced: priced.length }),
    );
    const lows = priced.map(lowOf).filter((value): value is number => value != null);
    const sameUnit =
      new Set(priced.map((pkg) => pkg.unit)).size === 1 && new Set(priced.map((pkg) => pkg.basis)).size === 1;
    if (lows.length > 1 && sameUnit) {
      const spread = Math.max(...lows) - Math.min(...lows);
      facts.push(
        tr(
          locale,
          "The cheapest and dearest lines are RM {spread} apart, on the same unit and tax wording.",
          "最低一条与最高一条相差 RM {spread}（计价单位和税项写法相同）。",
          { spread: spread.toLocaleString("en-MY") },
        ),
      );
    }
  }
  facts.push(unitFact(pkgs, locale));
  facts.push(taxFact(pkgs, locale));

  const banquet = !vendor || vendor.category === "banquet";
  const minimums = pkgs.filter((pkg) => pkg.minTables || pkg.minPax);
  if (!banquet && !minimums.length) {
    // A minimum table count means nothing for a studio or a gift shop.
  } else if (minimums.length) {
    const text = [
      ...new Set(
        minimums.map((pkg) =>
          pkg.minTables ? tr(locale, "{n} tables", "{n} 席", { n: pkg.minTables }) : tr(locale, "{n} persons", "{n} 位", { n: pkg.minPax ?? "" }),
        ),
      ),
    ].join(tr(locale, ", ", "、"));
    facts.push(tr(locale, "Minimum: {text}.", "最低要求：{text}。", { text }));
  } else {
    facts.push(tr(locale, "Minimum: not printed.", "最低席数：来源没有印出。"));
  }

  const dated = pkgs.filter((pkg) => pkg.validUntil || pkg.validFrom);
  if (dated.length) {
    const ends = [...new Set(dated.map((pkg) => pkg.validUntil).filter(Boolean))].join(tr(locale, ", ", "、"));
    facts.push(
      ends
        ? tr(locale, "Dates: valid until {ends}.", "有效期：至 {ends}。", { ends })
        : tr(locale, "Dates: a start date but no end date.", "有效期：印了开始日期，没有结束日期。"),
    );
  } else {
    facts.push(tr(locale, "Dates: no end date printed.", "有效期：来源没有印出结束日期。"));
  }

  const inclusions = pkgs.reduce((sum, pkg) => sum + pkg.inclusions.length, 0);
  facts.push(
    inclusions
      ? tr(
          locale,
          "Inclusions: {count} printed. Anything not listed is not treated as included.",
          "包含项目：共印出 {count} 项。没有写进名单的项目，不视为包含。",
          { count: inclusions },
        )
      : tr(locale, "Inclusions: none listed.", "包含项目：来源没有另列。"),
  );

  const stale = pkgs.filter((pkg) => pkg.stale);
  if (stale.length) {
    const zhStale = "过期：{count} 条已过印刷日期，仍然保留在页面上，以免读者以为那个数字从未公布过。";
    facts.push(
      stale.length === 1
        ? tr(locale, "Past date: 1 line is past its printed date. It stays visible, marked, so the earlier publication is not erased.", zhStale, { count: 1 })
        : tr(
            locale,
            "Past date: {count} lines are past their printed date. They stay visible, marked, so the earlier publication is not erased.",
            zhStale,
            { count: stale.length },
          ),
    );
  }
  const year = pkgs.find((pkg) => pkg.brochureYear)?.brochureYear;
  if (year) facts.push(tr(locale, "Brochure year: {year}; a newer edition may exist.", "手册年份：{year}，可能已有新版。", { year }));

  if (vendor && banquet) {
    facts.push(
      vendor.capacityNoteEn || vendor.capacityNoteZh
        ? tr(locale, "Capacity: printed, see above.", "容量：来源印了，见上文。")
        : tr(locale, "Capacity: not printed.", "容量：来源没有印出。"),
    );
  }
  return facts;
}

/**
 * Questions worth asking the vendor, one for each thing the saved source leaves out.
 * Nothing here is a claim about the vendor; each question exists because a field is blank.
 */
export function questionsToAsk(
  pkgs: PackagePrice[],
  locale: Locale,
  vendor?: Vendor,
  opts: { always?: boolean } = {},
): string[] {
  const questions: string[] = [];
  const priced = pkgs.filter((pkg) => lowOf(pkg) != null || pkg.priceAsPublished);
  if (!priced.length) {
    questions.push(tr(locale, "What does a wedding package cost? Ask for a dated price sheet.", "婚宴配套的价格是多少？请对方给一份写明日期的价目。"));
  }
  if (pkgs.some((pkg) => pkg.secondary)) {
    questions.push(
      tr(locale, "Which menu does the guide’s range match, and does it still apply?", "指南的区间对应哪一款菜单？这个区间现在还适用吗？"),
    );
  }
  const bases = new Set(pkgs.map((pkg) => pkg.basis));
  if (bases.has("as_printed") || !pkgs.length) {
    questions.push(tr(locale, "Does the price include service charge and SST?", "价格是否已含服务费和销售与服务税？"));
  }
  if ([...bases].some((basis) => basis === "plus_plus" || basis === "plus")) {
    const unstated = pkgs.some((pkg) => (pkg.basis === "plus_plus" || pkg.basis === "plus") && (!pkg.taxNote || /not stated/i.test(pkg.taxNote)));
    if (unstated) questions.push(tr(locale, "What percentage does each plus sign add?", "价格后面的加号各代表多少百分比？"));
  }
  if (pkgs.some((pkg) => pkg.unit === "per_person")) {
    questions.push(tr(locale, "How many guests do you seat per table, and what does a table come to at that number?", "每席安排几位？按这个人数，一席的总额是多少？"));
  }
  const minimumKnown =
    pkgs.some((pkg) => pkg.minTables || pkg.minPax) || /minimum/i.test(vendor?.capacityNoteEn ?? "");
  if (!minimumKnown && pkgs.every((pkg) => pkg.unit !== "package")) {
    questions.push(tr(locale, "What is the minimum number of tables for our date?", "我们的日期最低要订几席？"));
  }
  if (!pkgs.some((pkg) => pkg.validUntil)) {
    questions.push(tr(locale, "Until when does this price apply, and do weekends or public holidays cost more?", "这个价格适用到哪一天？周末和公共假期是否另计？"));
  }
  if (!pkgs.some((pkg) => pkg.inclusions.length)) {
    questions.push(tr(locale, "What does the price include, and what costs extra?", "价格包含哪些项目？哪些需要另外付费？"));
  }
  if (pkgs.some((pkg) => pkg.stale || pkg.brochureYear)) {
    questions.push(tr(locale, "Is there a newer sheet than this one?", "有没有比这一份更新的价目？"));
  }
  const allText = pkgs.map((pkg) => `${pkg.name} ${pkg.inclusions.join(" ")} ${pkg.notes ?? ""}`).join(" ");
  if (vendor?.venueKind === "studio" || (!vendor?.venueKind && vendor?.category === "bridal")) {
    if (!/retouch|edited|photos|images/i.test(allText)) {
      questions.push(tr(locale, "How many edited photos do we get, and how soon?", "会交付几张修好的照片？多久交付？"));
    }
    if (!/hour|location|session/i.test(allText)) {
      questions.push(tr(locale, "How long is the shoot, and where can it be?", "拍摄时长多久？可以在哪些地点拍？"));
    }
    if (!/gown|makeup|make-up|attire/i.test(allText)) {
      questions.push(tr(locale, "Are gowns, outfits and makeup included?", "婚纱、礼服和化妆是否包含在内？"));
    }
  }
  if (/gift|tea/.test(vendor?.venueKind ?? "")) {
    questions.push(tr(locale, "How far ahead do we need to order, and can it be delivered?", "要提前多久订购？可以送货，还是要自取？"));
    questions.push(
      tr(locale, "Can we choose what goes in each set, and how does that change the price?", "礼盒里的内容可以自己挑选吗？换了内容，价格怎样算？"),
    );
    if (!/minimum quantity|minimum order/i.test(allText)) {
      questions.push(tr(locale, "What is the smallest order you take?", "最少要订几份？"));
    }
  }
  if (opts.always) {
    questions.push(
      tr(locale, "Is this price open for our date and guest count?", "我们想要的日期和人数，这个价格还有档期吗？"),
    );
    if (pkgs.some((pkg) => pkg.inclusions.length)) {
      questions.push(
        tr(locale, "Which printed inclusions can be swapped or dropped, and does that change the price?", "印出的包含项目里，哪些可以更换或取消？更换后价格会不会变？"),
      );
    }
  }
  const capacityKnown =
    Boolean(vendor?.capacityNoteEn || vendor?.capacityNoteZh) ||
    Boolean(vendor?.facts?.some((fact) => /holds up to|capacit/i.test(fact.en)));
  if (vendor && !capacityKnown && vendor.category === "banquet") {
    questions.push(tr(locale, "How many tables does the room hold?", "宴会厅最多能摆几席？"));
  }
  return questions;
}

function amountText(pkg: PackagePrice, locale: Locale): string | null {
  const low = lowOf(pkg);
  if (pkg.rangeLow != null && pkg.rangeHigh != null) return `RM ${pkg.rangeLow.toLocaleString("en-MY")}–${pkg.rangeHigh.toLocaleString("en-MY")}`;
  // Chinese pages have always kept the English "from" here.
  if (low != null) return pkg.fromPrice ? tr(locale, "from {amount}", "from {amount}", { amount: `RM ${low.toLocaleString("en-MY")}` }) : `RM ${low.toLocaleString("en-MY")}`;
  return pkg.priceAsPublished || null;
}

/**
 * One paragraph that walks through this page's own figures in the order that makes
 * two sheets comparable: unit, tax wording, minimum, dates, and only then the amount.
 */
export function readingGuide(pkgs: PackagePrice[], locale: Locale, vendor: Vendor): string {
  const zh = locale === "zh";
  const name = vendor.name;
  const priced = pkgs.filter((pkg) => lowOf(pkg) != null || pkg.priceAsPublished);
  if (!priced.length) {
    return tr(
      locale,
      "{name}’s saved page prints no price, so the first step is a dated price sheet from the venue. When it arrives, read the unit first (per table, per person or a package), then the tax wording, then the minimum and the dates, and the amount last. Two figures can be compared directly only when their unit and tax wording match.",
      "{name} 的已保存页面没有印出价格，所以和别家比较之前，第一步是向对方索取一份写明日期的价目。拿到之后，先看计价单位是每席、每位还是整套，再看税项是净价还是另加，然后看最低席数和有效期，最后才看金额。只有单位和税项相同的两个数字，才能直接比较。",
      { name },
    );
  }
  // Lead with the line the rest of the page compares: the cheapest per-table line, if there is one.
  const lead = priced.find((pkg) => pkg.unit === "per_table") ?? priced[0];
  const unit = lead.unit === "per_table" ? tr(locale, "per table", "每席") : lead.unit === "per_person" ? tr(locale, "per person", "每位") : tr(locale, "one package", "整套");
  const basis = lead.basis === "nett" ? tr(locale, "nett", "净价") : lead.basis === "plus_plus" ? "++" : lead.basis === "plus" ? "+" : lead.basis === "before_tax" ? tr(locale, "before 8% service tax", "另加 8% 服务税") : tr(locale, "not printed", "没有印出");
  const order = (lead.notes || "").match(/minimum quantity of (\d+)/i);
  const min = lead.minTables
    ? tr(locale, "{n} tables", "{n} 席", { n: lead.minTables })
    : lead.minPax
      ? tr(locale, "{n} persons", "{n} 位", { n: lead.minPax })
      : order
        ? tr(locale, "an order of {n}", "最少订 {n} 份", { n: order[1] })
        : null;
  const end = lead.validUntil ?? null;
  const amount = amountText(lead, locale);
  const label = lineName(lead, locale, "name");
  const notPrinted = tr(locale, "not printed", "没有印出");
  return tr(
    locale,
    "To set {name} beside another venue, read {label} in this order: the unit ({unit}), the tax wording ({basis}), the minimum ({min}), the end date ({end}), and only then the amount ({amount}). Two figures with a different unit or tax wording cannot be compared directly.",
    "拿 {name} 和别家比较时，可以按这个顺序读 {label}：先看计价单位，这里是{unit}；再看税项，这里是{basis}；然后看最低要求，{min}；接着看有效期，{end}；最后才看金额，{amount}。单位或税项不同的两个数字，不能直接相比。",
    {
      name,
      label,
      unit,
      basis,
      min: zh ? (min ? `这里是 ${min}` : "来源没有印出") : (min ?? notPrinted),
      end: zh ? (end ? `印到 ${end}` : "来源没有印出结束日期") : (end ?? notPrinted),
      amount: zh ? (amount ? `原文是 ${amount}` : "没有印出") : (amount ?? notPrinted),
    },
  );
}

/** For a guide range: the three things the guide leaves open, asked about this venue's own figures. */
export function guideQuestions(vendor: Vendor, pkg: PackagePrice, locale: Locale): string[] {
  const low = pkg.rangeLow ?? pkg.amount;
  const high = pkg.rangeHigh;
  if (low == null) return [];
  const range = high != null ? `RM ${low.toLocaleString("en-MY")}–${high.toLocaleString("en-MY")}` : `RM ${low.toLocaleString("en-MY")}`;
  const name = vendor.name;
  const vars = { name, range, low: low.toLocaleString("en-MY"), high: high?.toLocaleString("en-MY") ?? "" };
  return [
    high != null
      ? tr(
          locale,
          "Which {name} menu is RM {low} and which is RM {high}, and does the range still apply?",
          "{name} 哪一款菜单是 RM {low}，哪一款是 RM {high}？这个区间现在还适用吗？",
          vars,
        )
      : tr(locale, "Which {name} menu is RM {low}, and does the range still apply?", "{name} 哪一款菜单是 RM {low}？这个区间现在还适用吗？", vars),
    tr(locale, "Does {range} include service charge and SST?", "{range} 是否已含服务费和销售与服务税？", vars),
    tr(locale, "How many tables does {name} need as a minimum for our date?", "{name} 在我们的日期最低要订几席？", vars),
  ];
}
