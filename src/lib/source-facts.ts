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
  const zh = locale === "zh";
  const units = [...new Set(pkgs.map((pkg) => pkg.unit))];
  const parts = units.map((unit) => {
    if (unit === "per_table") {
      const sizes = [...new Set(pkgs.filter((pkg) => pkg.unit === unit).map(pax).filter(Boolean))];
      const size = sizes.length === 1 ? sizes[0] : null;
      return zh
        ? `每席${size ? `（每席 ${size} 位）` : ""}，总额要按席数相乘`
        : `per table${size ? ` of ${size}` : ""}, so a total depends on the table count`;
    }
    if (unit === "per_person") {
      return zh
        ? "每位，每席总额取决于每席坐几位，所以本页不把它换算成每席价格"
        : "per person, so a table total depends on how many sit at each table, and this page does not convert it";
    }
    return zh ? "整套配套，是配套的标价，不是每位价格" : "one package, the price of the package as listed rather than a per-guest figure";
  });
  return zh ? `计价单位：${parts.join("；")}。` : `Unit: ${parts.join("; ")}.`;
}

function taxFact(pkgs: PackagePrice[], locale: Locale): string {
  const zh = locale === "zh";
  const bases = [...new Set(pkgs.map((pkg) => pkg.basis))];
  const parts = bases.map((basis) => {
    const note = pkgs.find((pkg) => pkg.basis === basis && pkg.taxNote)?.taxNote ?? "";
    const unstated = !note || /not stated|what it adds is not stated/i.test(note);
    if (basis === "nett") return zh ? "净价，来源这样写" : "nett, in the source’s own word";
    if (basis === "plus_plus" || basis === "plus") {
      const sign = basis === "plus_plus" ? "++" : "+";
      if (zh) return unstated ? `${sign}，表示价格之外另有附加费用，但来源没有写明加多少` : `${sign}，来源的说明是：${note}`;
      return unstated ? `${sign}, meaning charges are added on top, though the source does not say how much` : `${sign}; the source says: ${note}`;
    }
    if (basis === "before_tax") return zh ? "另加 8% 服务税，来源这样写" : "before 8% service tax, as the source puts it";
    return zh ? "来源没有印出税费写法" : "not printed by the source";
  });
  return zh ? `税项：${parts.join("；")}。` : `Tax wording: ${parts.join("; ")}.`;
}

export function sourceFacts(pkgs: PackagePrice[], locale: Locale, vendor?: Vendor): string[] {
  const zh = locale === "zh";
  if (!pkgs.length) return [];
  const facts: string[] = [];
  const priced = pkgs.filter((pkg) => lowOf(pkg) != null || pkg.priceAsPublished);
  if (pkgs.length > 1) {
    facts.push(
      zh
        ? `条目：共 ${pkgs.length} 条，其中 ${priced.length} 条印了金额。`
        : `Lines: ${pkgs.length} on file, ${priced.length === pkgs.length ? "all" : priced.length} with an amount.`,
    );
    const lows = priced.map(lowOf).filter((value): value is number => value != null);
    const sameUnit =
      new Set(priced.map((pkg) => pkg.unit)).size === 1 && new Set(priced.map((pkg) => pkg.basis)).size === 1;
    if (lows.length > 1 && sameUnit) {
      const spread = Math.max(...lows) - Math.min(...lows);
      facts.push(
        zh
          ? `最低一条与最高一条相差 RM ${spread.toLocaleString("en-MY")}（计价单位和税项写法相同）。`
          : `The cheapest and dearest lines are RM ${spread.toLocaleString("en-MY")} apart, on the same unit and tax wording.`,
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
    const text = [...new Set(minimums.map((pkg) => (pkg.minTables ? (zh ? `${pkg.minTables} 席` : `${pkg.minTables} tables`) : zh ? `${pkg.minPax} 位` : `${pkg.minPax} persons`)))].join(zh ? "、" : ", ");
    facts.push(zh ? `最低要求：${text}。` : `Minimum: ${text}.`);
  } else {
    facts.push(zh ? "最低席数：来源没有印出。" : "Minimum: not printed.");
  }

  const dated = pkgs.filter((pkg) => pkg.validUntil || pkg.validFrom);
  if (dated.length) {
    const ends = [...new Set(dated.map((pkg) => pkg.validUntil).filter(Boolean))].join(zh ? "、" : ", ");
    facts.push(zh ? `有效期：${ends ? `至 ${ends}` : "印了开始日期，没有结束日期"}。` : `Dates: ${ends ? `valid until ${ends}` : "a start date but no end date"}.`);
  } else {
    facts.push(zh ? "有效期：来源没有印出结束日期。" : "Dates: no end date printed.");
  }

  const inclusions = pkgs.reduce((sum, pkg) => sum + pkg.inclusions.length, 0);
  facts.push(
    inclusions
      ? zh
        ? `包含项目：共印出 ${inclusions} 项。没有写进名单的项目，不视为包含。`
        : `Inclusions: ${inclusions} printed. Anything not listed is not treated as included.`
      : zh
        ? "包含项目：来源没有另列。"
        : "Inclusions: none listed.",
  );

  const stale = pkgs.filter((pkg) => pkg.stale);
  if (stale.length) {
    facts.push(
      zh
        ? `过期：${stale.length} 条已过印刷日期，仍然保留在页面上，以免读者以为那个数字从未公布过。`
        : stale.length === 1
          ? "Past date: 1 line is past its printed date. It stays visible, marked, so the earlier publication is not erased."
          : `Past date: ${stale.length} lines are past their printed date. They stay visible, marked, so the earlier publication is not erased.`,
    );
  }
  const year = pkgs.find((pkg) => pkg.brochureYear)?.brochureYear;
  if (year) facts.push(zh ? `手册年份：${year}，可能已有新版。` : `Brochure year: ${year}; a newer edition may exist.`);

  if (vendor && banquet) {
    facts.push(
      vendor.capacityNoteEn || vendor.capacityNoteZh
        ? zh
          ? "容量：来源印了，见上文。"
          : "Capacity: printed, see above."
        : zh
          ? "容量：来源没有印出。"
          : "Capacity: not printed.",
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
  const zh = locale === "zh";
  const questions: string[] = [];
  const priced = pkgs.filter((pkg) => lowOf(pkg) != null || pkg.priceAsPublished);
  if (!priced.length) {
    questions.push(zh ? "婚宴配套的价格是多少？请对方给一份写明日期的价目。" : "What does a wedding package cost? Ask for a dated price sheet.");
  }
  if (pkgs.some((pkg) => pkg.secondary)) {
    questions.push(
      zh
        ? "指南的区间对应哪一款菜单？这个区间现在还适用吗？"
        : "Which menu does the guide’s range match, and does it still apply?",
    );
  }
  const bases = new Set(pkgs.map((pkg) => pkg.basis));
  if (bases.has("as_printed") || !pkgs.length) {
    questions.push(zh ? "价格是否已含服务费和销售与服务税？" : "Does the price include service charge and SST?");
  }
  if ([...bases].some((basis) => basis === "plus_plus" || basis === "plus")) {
    const unstated = pkgs.some((pkg) => (pkg.basis === "plus_plus" || pkg.basis === "plus") && (!pkg.taxNote || /not stated/i.test(pkg.taxNote)));
    if (unstated) questions.push(zh ? "价格后面的加号各代表多少百分比？" : "What percentage does each plus sign add?");
  }
  if (pkgs.some((pkg) => pkg.unit === "per_person")) {
    questions.push(zh ? "每席安排几位？按这个人数，一席的总额是多少？" : "How many guests do you seat per table, and what does a table come to at that number?");
  }
  const minimumKnown =
    pkgs.some((pkg) => pkg.minTables || pkg.minPax) || /minimum/i.test(vendor?.capacityNoteEn ?? "");
  if (!minimumKnown && pkgs.every((pkg) => pkg.unit !== "package")) {
    questions.push(zh ? "我们的日期最低要订几席？" : "What is the minimum number of tables for our date?");
  }
  if (!pkgs.some((pkg) => pkg.validUntil)) {
    questions.push(zh ? "这个价格适用到哪一天？周末和公共假期是否另计？" : "Until when does this price apply, and do weekends or public holidays cost more?");
  }
  if (!pkgs.some((pkg) => pkg.inclusions.length)) {
    questions.push(zh ? "价格包含哪些项目？哪些需要另外付费？" : "What does the price include, and what costs extra?");
  }
  if (pkgs.some((pkg) => pkg.stale || pkg.brochureYear)) {
    questions.push(zh ? "有没有比这一份更新的价目？" : "Is there a newer sheet than this one?");
  }
  const allText = pkgs.map((pkg) => `${pkg.name} ${pkg.inclusions.join(" ")} ${pkg.notes ?? ""}`).join(" ");
  if (vendor?.venueKind === "studio" || (!vendor?.venueKind && vendor?.category === "bridal")) {
    if (!/retouch|edited|photos|images/i.test(allText)) {
      questions.push(zh ? "会交付几张修好的照片？多久交付？" : "How many edited photos do we get, and how soon?");
    }
    if (!/hour|location|session/i.test(allText)) {
      questions.push(zh ? "拍摄时长多久？可以在哪些地点拍？" : "How long is the shoot, and where can it be?");
    }
    if (!/gown|makeup|make-up|attire/i.test(allText)) {
      questions.push(zh ? "婚纱、礼服和化妆是否包含在内？" : "Are gowns, outfits and makeup included?");
    }
  }
  if (/gift|tea/.test(vendor?.venueKind ?? "")) {
    questions.push(zh ? "要提前多久订购？可以送货，还是要自取？" : "How far ahead do we need to order, and can it be delivered?");
    questions.push(
      zh ? "礼盒里的内容可以自己挑选吗？换了内容，价格怎样算？" : "Can we choose what goes in each set, and how does that change the price?",
    );
    if (!/minimum quantity|minimum order/i.test(allText)) {
      questions.push(zh ? "最少要订几份？" : "What is the smallest order you take?");
    }
  }
  if (opts.always) {
    questions.push(
      zh ? "我们想要的日期和人数，这个价格还有档期吗？" : "Is this price open for our date and guest count?",
    );
    if (pkgs.some((pkg) => pkg.inclusions.length)) {
      questions.push(
        zh
          ? "印出的包含项目里，哪些可以更换或取消？更换后价格会不会变？"
          : "Which printed inclusions can be swapped or dropped, and does that change the price?",
      );
    }
  }
  const capacityKnown =
    Boolean(vendor?.capacityNoteEn || vendor?.capacityNoteZh) ||
    Boolean(vendor?.facts?.some((fact) => /holds up to|capacit/i.test(fact.en)));
  if (vendor && !capacityKnown && vendor.category === "banquet") {
    questions.push(zh ? "宴会厅最多能摆几席？" : "How many tables does the room hold?");
  }
  return questions;
}

function amountText(pkg: PackagePrice): string | null {
  const low = lowOf(pkg);
  if (pkg.rangeLow != null && pkg.rangeHigh != null) return `RM ${pkg.rangeLow.toLocaleString("en-MY")}–${pkg.rangeHigh.toLocaleString("en-MY")}`;
  if (low != null) return `${pkg.fromPrice ? "from " : ""}RM ${low.toLocaleString("en-MY")}`;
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
    return zh
      ? `${name} 的已保存页面没有印出价格，所以和别家比较之前，第一步是向对方索取一份写明日期的价目。拿到之后，先看计价单位是每席、每位还是整套，再看税项是净价还是另加，然后看最低席数和有效期，最后才看金额。只有单位和税项相同的两个数字，才能直接比较。`
      : `${name}’s saved page prints no price, so the first step is a dated price sheet from the venue. When it arrives, read the unit first (per table, per person or a package), then the tax wording, then the minimum and the dates, and the amount last. Two figures can be compared directly only when their unit and tax wording match.`;
  }
  // Lead with the line the rest of the page compares: the cheapest per-table line, if there is one.
  const lead = priced.find((pkg) => pkg.unit === "per_table") ?? priced[0];
  const unit = lead.unit === "per_table" ? (zh ? "每席" : "per table") : lead.unit === "per_person" ? (zh ? "每位" : "per person") : zh ? "整套" : "one package";
  const basis = lead.basis === "nett" ? (zh ? "净价" : "nett") : lead.basis === "plus_plus" ? "++" : lead.basis === "plus" ? "+" : lead.basis === "before_tax" ? (zh ? "另加 8% 服务税" : "before 8% service tax") : zh ? "没有印出" : "not printed";
  const order = (lead.notes || "").match(/minimum quantity of (\d+)/i);
  const min = lead.minTables
    ? zh
      ? `${lead.minTables} 席`
      : `${lead.minTables} tables`
    : lead.minPax
      ? zh
        ? `${lead.minPax} 位`
        : `${lead.minPax} persons`
      : order
        ? zh
          ? `最少订 ${order[1]} 份`
          : `an order of ${order[1]}`
        : null;
  const end = lead.validUntil ?? null;
  const amount = amountText(lead);
  const label = zh && lead.nameZh ? lead.nameZh : lead.name;
  if (zh) {
    return `拿 ${name} 和别家比较时，可以按这个顺序读 ${label}：先看计价单位，这里是${unit}；再看税项，这里是${basis}；然后看最低要求，${min ? `这里是 ${min}` : "来源没有印出"}；接着看有效期，${end ? `印到 ${end}` : "来源没有印出结束日期"}；最后才看金额，${amount ? `原文是 ${amount}` : "没有印出"}。单位或税项不同的两个数字，不能直接相比。`;
  }
  return `To set ${name} beside another venue, read ${label} in this order: the unit (${unit}), the tax wording (${basis}), the minimum (${min ?? "not printed"}), the end date (${end ?? "not printed"}), and only then the amount (${amount ?? "not printed"}). Two figures with a different unit or tax wording cannot be compared directly.`;
}

/** For a guide range: the three things the guide leaves open, asked about this venue's own figures. */
export function guideQuestions(vendor: Vendor, pkg: PackagePrice, locale: Locale): string[] {
  const zh = locale === "zh";
  const low = pkg.rangeLow ?? pkg.amount;
  const high = pkg.rangeHigh;
  if (low == null) return [];
  const range = high != null ? `RM ${low.toLocaleString("en-MY")}–${high.toLocaleString("en-MY")}` : `RM ${low.toLocaleString("en-MY")}`;
  const name = vendor.name;
  return zh
    ? [
        `${name} 哪一款菜单是 RM ${low.toLocaleString("en-MY")}${high != null ? `，哪一款是 RM ${high.toLocaleString("en-MY")}` : ""}？这个区间现在还适用吗？`,
        `${range} 是否已含服务费和销售与服务税？`,
        `${name} 在我们的日期最低要订几席？`,
      ]
    : [
        `Which ${name} menu is RM ${low.toLocaleString("en-MY")}${high != null ? ` and which is RM ${high.toLocaleString("en-MY")}` : ""}, and does the range still apply?`,
        `Does ${range} include service charge and SST?`,
        `How many tables does ${name} need as a minimum for our date?`,
      ];
}
