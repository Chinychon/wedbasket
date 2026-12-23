import { areaName } from "./areas";
import { catalog, packagesFor, sourceFor, venueKind } from "./catalog";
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
  const area = areaName(vendor.areaSlug, locale);
  const kind = venueKind(vendor);
  const sources = [...new Set(packages.map((pkg) => pkg.sourceId))].map((id) => {
    const pkg = packages.find((item) => item.sourceId === id)!;
    return sourceFor(pkg);
  });
  const zh = locale === "zh";
  const paragraphs: string[] = [];

  paragraphs.push(zh ? vendor.summaryZh : vendor.summaryEn);

  if (zh) {
    paragraphs.push(
      `${vendor.name} 位于${area}。婚篮把它归入${kind === "studio" ? "婚纱摄影" : kind === "restaurant" ? "中餐厅宴会" : "酒店宴会厅"}。这一页只复述已保存文件里写明的事实：场地自己的摘要、容量（若有印出）、配套名称、价格、税项写法和出处。没有印出的项目保持空白。`,
    );
  } else {
    paragraphs.push(
      `${vendor.name} is filed under ${area}. WedBasket places it with ${kind === "studio" ? "bridal studios and photographers" : kind === "restaurant" ? "restaurant banquet rooms" : "hotel ballrooms"}. This page restates only what the saved files print: the venue’s own summary, a capacity line when one is printed, package names, prices, tax wording, and the source. Anything the sheet leaves out stays blank.`,
    );
  }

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
        ? `已保存的页面没有配套价格，因此这一页写「${unsourcedLabel(locale)}」。场地仍然列出，是因为文件确认了这家场地及其婚礼或摄影服务。没有价格，并不等于免费，也不等于场地拒绝报价。`
        : `The saved page does not print a package price, so this page says ${unsourcedLabel(locale)}. The venue stays listed because the file confirms the venue and its wedding or photography service. A missing price does not mean the venue is free, and it does not mean the venue refused to quote.`,
    );
  } else {
    const lines = pricedPkgs.map((pkg) => {
      const name = zh && pkg.nameZh ? pkg.nameZh : pkg.name;
      const amount = pkg.priceAsPublished || `${pkg.fromPrice ? (zh ? "起 " : "from ") : ""}${money(pkg.amount!)}`;
      return zh
        ? `${name}：${amount}，${basisLabel(pkg.basis, locale)}，${unitLabel(pkg.unit, locale)}${pkg.stale ? "，已过印刷日期" : ""}`
        : `${name}: ${amount}, ${basisLabel(pkg.basis, locale)}, ${unitLabel(pkg.unit, locale)}${pkg.stale ? ", past the printed date" : ""}`;
    });
    paragraphs.push(
      zh
        ? `已找到出处的价格如下。${lines.join("。")}。净价、加号和双加号保持原文，不做换算。`
        : `Prices on file: ${lines.join("; ")}. Nett, plus and plus-plus stay in the venue’s wording. WedBasket does not convert them.`,
    );
  }

  for (const pkg of packages) {
    const name = zh && pkg.nameZh ? pkg.nameZh : pkg.name;
    const bits: string[] = [];
    if (pkg.minTables) bits.push(zh ? `最低 ${pkg.minTables} 席` : `minimum ${pkg.minTables} tables`);
    if (pkg.maxTables) bits.push(zh ? `最多 ${pkg.maxTables} 席` : `up to ${pkg.maxTables} tables`);
    if (pkg.minPax) bits.push(zh ? `最低 ${pkg.minPax} 人` : `minimum ${pkg.minPax} persons`);
    if (pkg.validUntil) bits.push(zh ? `有效期至 ${pkg.validUntil}` : `valid until ${pkg.validUntil}`);
    if (pkg.taxNote) bits.push(pkg.taxNote);
    if (readerNote(pkg.notes)) bits.push(readerNote(pkg.notes));
    const inclusions = pkg.inclusions.slice(0, 6);
    if (zh) {
      paragraphs.push(
        `${name} 这一条照抄场地的价目。${bits.length ? bits.join("；") + "。" : "价目没有另印最低席数或有效期。"}${
          inclusions.length ? `印出的包含项目包括：${inclusions.join("；")}。` : "这一条没有另列包含项目。"
        }${pkg.amount == null && !pkg.priceAsPublished ? "价格尚未找到出处。" : ""}`,
      );
    } else {
      paragraphs.push(
        `${name} is copied from the venue’s sheet. ${bits.length ? bits.join("; ") + "." : "The sheet does not print a minimum or an end date for this line."} ${
          inclusions.length ? `Printed inclusions include: ${inclusions.join("; ")}.` : "This line does not list separate inclusions."
        }${pkg.amount == null && !pkg.priceAsPublished ? " Price not yet sourced." : ""}`,
      );
    }
  }

  if (sources.length) {
    paragraphs.push(
      zh
        ? `出处：${sources.map((source) => `${source.name}，${source.url}，读取于 ${source.retrievedAt}`).join("；")}。价格以这些文件为准。文件更新后，价格会重新核对。`
        : `Sources: ${sources.map((source) => `${source.name}, ${source.url}, retrieved ${source.retrievedAt}`).join("; ")}. The prices follow those files. When a file changes, the price is checked again before it stays on the page.`,
    );
  }

  const peers = catalog()
    .vendors.filter((item) => item.areaSlug === vendor.areaSlug && item.slug !== vendor.slug)
    .slice(0, 4)
    .map((item) => item.name);
  if (peers.length) {
    paragraphs.push(
      zh
        ? `同一地区还入档了：${peers.join("、")}。比较时请先看计价单位和税项，再看金额。同一地区不等于同一口径。`
        : `Other filed venues in the same area include ${peers.join(", ")}. Compare the unit and the tax wording before the amount. The same area does not mean the same kind of price.`,
    );
  }

  paragraphs.push(
    zh
      ? `这一页不是报价，也不是评价。它是对已保存公开文件的阅读笔记。若要确认某一天的价格，仍须向场地索取他们自己的最新价目。`
      : `This page is not a quote and not a review. It is a reading note on saved public files. A price for a particular date still has to come from the venue’s own current sheet.`,
  );

  if (!packages.some((pkg) => pkg.id.startsWith("compiled-"))) {
    paragraphs.push(...readingNotes(vendor, packages, locale));
  } else {
    const published = packages.map((pkg) => pkg.priceAsPublished || "").filter(Boolean);
    paragraphs.push(
      zh
        ? `${vendor.name} 这一页收录了 ${packages.length} 条公开价目。原文价格包括：${published.slice(0, 8).join("；")}。区间保持区间，没有货币符号的数字不改写成令吉。`
        : `${vendor.name} is filed here with ${packages.length} published lines. The wording on those lines includes: ${published.slice(0, 8).join("; ")}. A range stays a range. A figure with no currency symbol is not rewritten as ringgit.`,
    );
    paragraphs.push(
      zh
        ? `比较 ${vendor.name} 时，先读计价单位和税项原文，再读金额。这一页不把二手区间和场地自己的配套价混成一个数字，也不把每位价格乘成每席价格。城市写作 ${vendor.city}。出处和读取日期写在每一条价格下面。没有印出的包含项目，不会按常见做法补上。`
        : `When reading ${vendor.name}, check the unit and the tax wording before the amount. This page does not mix a secondary range with a venue’s own package price, and it does not multiply a per-person price into a table price. The city on file is ${vendor.city}. The source and the date read sit under each price. An inclusion the sheet does not print is not added from common practice.`,
    );
  }
  return paragraphs;
}

function readingNotes(vendor: Vendor, packages: PackagePrice[], locale: Locale): string[] {
  const zh = locale === "zh";
  const pricedCount = packages.filter((pkg) => pkg.amount != null || Boolean(pkg.priceAsPublished)).length;
  const units = [...new Set(packages.map((pkg) => pkg.unit))];
  const bases = [...new Set(packages.map((pkg) => pkg.basis))];
  if (zh) {
    return [
      `${vendor.name} 这一页把已保存的公开文件读成笔记，而不是把场地写成推荐名单。文件里出现的配套有 ${packages.length} 条，其中 ${pricedCount} 条印了金额。计价单位是 ${units.join("、") || "未印"}。税项写法是 ${bases.join("、") || "未印"}。这些差别决定两家场地能不能放在同一列比较。`,
      `若价目印了包含项目，本页只转述那些句子，不补上常见但未印出的服务。若价目只写礼遇、折扣或宴会厅名称，本页保留这些事实，价格一行继续写尚未找到出处。新人可以把这一页当作核对清单：先看单位，再看最低席数，再看出处日期，最后才看金额。`,
      `城市写作 ${vendor.city}。官网链接指向场地自己的页面。电话或电邮只在入档资料里已有时才出现。婚篮不在这一页放置 WhatsApp 按钮，预览查询表也不会把资料送到场地。`,
      `同一配套若同时出现在配套页，两页读的是同一份文件。配套页方便按名称查找。场地页把该场地的全部条目放在一起，并写明哪些条目有价格、哪些没有。过了印刷日期的展示价会标明，不会从页面上删掉，以免读者以为那个数字从未公布过。`,
    ];
  }
  return [
    `${vendor.name} is written here as a reading note on saved public files, not as a recommendation. The files contain ${packages.length} package lines, and ${pricedCount} of those lines print an amount. The units on file are ${units.join(", ") || "not printed"}. The tax wording on file is ${bases.join(", ") || "not printed"}. Those differences decide whether two venues can sit in the same comparison.`,
    `Where a sheet prints inclusions, this page restates those sentences and does not add services that are merely common. Where a sheet prints perks, a discount, or a ballroom name and no package price, those facts stay and the price line still says Price not yet sourced. A useful reading order is unit, then minimum, then source date, and only then the amount.`,
    `The city on file is ${vendor.city}. The website link goes to the venue’s own page. A phone number or email appears only when the filed record already has one. This page has no WhatsApp button, and the preview enquiry form does not send details to the venue.`,
    `If the same package also has its own page, both pages read the same file. The package page is for finding a line by name. The venue page keeps every line together and says which lines have a price. A showcase figure past its printed date is marked and left visible, so the earlier publication is not erased.`,
  ];
}

export function packageEssay(vendor: Vendor, pkg: PackagePrice, locale: Locale): string[] {
  const zh = locale === "zh";
  const name = zh && pkg.nameZh ? pkg.nameZh : pkg.name;
  const source = sourceFor(pkg);
  const paragraphs = venueEssay(vendor, locale).slice(0, 2);
  if (zh) {
    paragraphs.push(
      `${name} 是 ${vendor.name} 价目上的单独一条。${
        pkg.priceAsPublished
          ? `印出的原文是 ${pkg.priceAsPublished}。`
          : pkg.amount == null
            ? "这一条没有印出价格，因此写价格尚未找到出处。"
            : `印出的金额是 ${pkg.fromPrice ? "起 " : ""}${money(pkg.amount)}，${basisLabel(pkg.basis, locale)}，${unitLabel(pkg.unit, locale)}。`
      }${pkg.taxNote ? `税项原文：${pkg.taxNote}。` : ""}${readerNote(pkg.notes)}`,
    );
    paragraphs.push(
      `出处是 ${source.name}，网址 ${source.url}，读取于 ${source.retrievedAt}。这一页把该配套从场地页里单独列出，方便按名称查找，内容仍以同一份文件为准。`,
    );
  } else {
    paragraphs.push(
      `${name} is a single line on the ${vendor.name} sheet. ${
        pkg.priceAsPublished
          ? `The published wording is ${pkg.priceAsPublished}.`
          : pkg.amount == null
            ? "This line does not print a price, so the page says Price not yet sourced."
            : `The printed amount is ${pkg.fromPrice ? "from " : ""}${money(pkg.amount)}, ${basisLabel(pkg.basis, locale)}, ${unitLabel(pkg.unit, locale)}.`
      }${pkg.taxNote ? ` Tax wording: ${pkg.taxNote}.` : ""} ${readerNote(pkg.notes)}`,
    );
    paragraphs.push(
      `The source is ${source.name}, at ${source.url}, retrieved ${source.retrievedAt}. This page lists the package on its own so it can be found by name. The figures still come from the same file as the venue page.`,
    );
  }
  if (pkg.inclusions.length) {
    paragraphs.push(
      zh
        ? `印出的包含项目：${pkg.inclusions.join("；")}。没有写进这份名单的项目，不视为包含。`
        : `Printed inclusions: ${pkg.inclusions.join("; ")}. An item that is not on this list is not treated as included.`,
    );
  }
  paragraphs.push(
    zh
      ? `同一场地的其他配套留在场地页。比较时请看单位、最低席数和日期，不要只看金额。`
      : `The venue’s other packages stay on the venue page. Compare the unit, the minimum, and the date, not only the amount.`,
  );
  paragraphs.push(...readingNotes(vendor, [pkg], locale));
  return tidy(paragraphs);
}
