import type { Basis, PriceUnit } from "../src/lib/types.ts";
import { bulletLines, loose, need, needLoose, needSquash, sliceBetween } from "./util.ts";

export type Draft = {
  vendorSlug: string;
  key: string;
  name: string;
  nameZh?: string;
  amount: number | null;
  currency: "MYR";
  unit: PriceUnit;
  basis: Basis;
  fromPrice: boolean;
  paxPerTable?: number;
  minTables?: number;
  maxTables?: number;
  minPax?: number;
  maxPax?: number;
  inclusions: string[];
  validFrom?: string;
  validUntil?: string;
  taxNote?: string;
  notes?: string;
  tags: string[];
  /** When the only dating on the page is a past event, mark stale. */
  contextEnded?: string;
};

const SHOWCASE_ENDED = "2026-04-26";

function proseInclusions(section: string): string[] {
  const lines = section.split("\n").map((line) => line.trim()).filter(Boolean);
  const start = lines.findIndex((line) => /package includes/i.test(line));
  const end = lines.findIndex((line, index) => index > start && /^add on/i.test(line));
  const body = lines.slice(start + 1, end > start ? end : lines.length);
  const merged: string[] = [];
  for (const line of body) {
    if (/per table|per person|^minimum /i.test(line)) continue;
    const previous = merged[merged.length - 1] ?? "";
    const dangling = /\b(the|a|an|and|or|of|for|with|to|at|in|on|per)$/i.test(previous);
    const continues = merged.length > 0 && (/^[a-z(]/.test(line) || dangling);
    if (continues) merged[merged.length - 1] += ` ${line}`;
    else merged.push(line);
  }
  return merged.filter((line) => line.length > 20);
}

function money(amount: number, rest: Omit<Draft, "amount" | "currency">): Draft {
  return { amount, currency: "MYR", ...rest };
}

function ickl(text: string): Draft[] {
  const label = "ickl-brochure";
  need(text, "Junior Ballroom: Min 15 tables", label);
  need(text, "Grand Ballroom: Min 30 tables", label);
  need(text, "Exclusive package inclusions with a minimum of 25 tables:", label);
  const shared = [
    "9-course authentic oriental dinner crafted by Senior Executive Chinese Chef Wong",
    "Decorative ceremonial dummy wedding cake",
    "Two bottles of sparkling wine for toasting ceremony",
    "Fresh floral arrangements for the registration table, main table, and guest tables",
    "One function room for the bride and groom as a tea ceremony, changing or crew room",
    "Spend one night in our Bridal Suite and wake up to a romantic in-room breakfast or breakfast buffet at the Club InterContinental lounge",
    "Corkage waiver for one bottle of wine or hard liquor per table",
    "Free flow of two types of soft drinks and Chinese tea, up to a maximum of five hours",
  ];
  for (const line of shared) needLoose(text, line, label);
  const menus: Array<[string, string, number]> = [
    ["opulent-occasion", "Opulent Occasion", 3888],
    ["auspicious-affair", "Auspicious Affair", 4088],
    ["bountiful-blessings", "Bountiful Blessings", 4588],
  ];
  const titles = ["OPULENT OCCASION MENU", "AUSPICIOUS AFFAIR MENU", "BOUNTIFUL BLESSINGS MENU"];
  return menus.map(([key, name, amount], index) => {
    const literal = `Starting at RM${amount.toLocaleString("en-US")} nett per table of 10 persons`;
    need(text, literal, label);
    needSquash(text, titles[index], label);
    return money(amount, {
      vendorSlug: "intercontinental-kuala-lumpur",
      key,
      name,
      unit: "per_table",
      basis: "nett",
      fromPrice: true,
      paxPerTable: 10,
      inclusions: shared.map((line) => line.replace(/\s+/g, " ").trim()),
      taxNote: "Printed as nett. The hotel page also says prices are inclusive of prevailing taxes.",
      notes:
        "Junior Ballroom minimum 15 tables. Grand Ballroom minimum 30 tables. Some extra inclusions require 25 tables. Figure is printed as “starting at”.",
      tags: ["chinese-banquet", "dinner"],
    });
  });
}

function tao(text: string): Draft[] {
  const label = "tao";
  need(text, "Minimum Capacity: 80 persons", label);
  need(text, "Maximum Capacity: 100 persons", label);
  const inclusions = [
    "Authentic oriental dinner crafted by Senior Executive Chinese Chef Wong",
    "Decorative 3-tier ceremonial dummy wedding cake",
    "One bottle of sparkling wine for the toasting ceremony and one bottle of house wine per confirmed table",
    "Free flow of Chinese tea and soft drinks, up to a maximum of four hours during dinner",
    "Pre-dinner tidbits for one hour",
    "One private dining room for the bride and groom as a tea ceremony, changing or holding room",
    "Corkage waiver for one bottle of wine or hard liquor per table",
  ];
  for (const line of inclusions) need(text, line, label);
  const tiers: Array<[string, string, number, string]> = [
    ["opening", "Intimate Weddings opening price", 3688, "Starting at RM3,688 nett per table of 10 persons"],
    ["tale", "Tale as Old as Time", 3788, "Starting at RM3,788 nett per table of 10 persons"],
    ["stars", "Written in the Stars", 4188, "Starting at RM4,188 nett per table of 10 persons"],
    ["blossoms", "Blossoms of Love", 4588, "Starting at RM4,588 nett per table of 10 persons"],
  ];
  needSquash(text, "TALE AS OLD AS TIME MENU", label);
  needSquash(text, "WRITTEN IN THE STARS MENU", label);
  needSquash(text, "BLOSSOMS OF LOVE MENU", label);
  return tiers.map(([key, name, amount, literal]) => {
    need(text, literal, label);
    return money(amount, {
      vendorSlug: "intercontinental-kuala-lumpur",
      key: `tao-${key}`,
      name: key === "opening" ? name : `${name} menu`,
      unit: "per_table",
      basis: "nett",
      fromPrice: true,
      paxPerTable: 10,
      minPax: 80,
      maxPax: 100,
      inclusions,
      notes:
        key === "opening"
          ? "The opening price for Intimate Weddings at Tao, printed ahead of the named menus. The inclusions are printed once for all Tao menus."
          : "Inclusions are printed once for Intimate Weddings at Tao, ahead of the named menus. Tao Chinese Cuisine at InterContinental Kuala Lumpur.",
      tags: ["chinese-banquet", "dinner", "restaurant"],
    });
  });
}

function crowne(text: string): Draft[] {
  const label = "crowne";
  need(text, "A minimum of 20 tables is required for event at Merbau Ballroom.", label);
  need(text, "Offer is valid for weddings held on or before 31 December 2026.", label);
  need(text, "subject to 8% prevailing government tax.", label);
  need(text, "crowneplaza.com/kualalumpur", label);
  const tiers: Array<[string, string, string]> = [
    ["elegant-bliss", "Elegant Bliss", "MYR 2,888+ per table"],
    ["radiant-celebration", "Radiant Celebration", "MYR 3,288+ per table"],
    ["ultimate-dream", "Ultimate Dream", "MYR 3,688+ per table"],
  ];
  return tiers.map(([key, name, literal]) => {
    need(text, name, label);
    need(text, literal, label);
    const amount = Number(literal.replace(/[^\d]/g, ""));
    return money(amount, {
      vendorSlug: "crowne-plaza-kuala-lumpur-city-centre",
      key,
      name,
      unit: "per_table",
      basis: "plus",
      fromPrice: false,
      minTables: 20,
      inclusions: [],
      validUntil: "2026-12-31",
      taxNote: "Rate is quoted in Malaysian Ringgit (MYR) and subject to 8% prevailing government tax.",
      notes: "The factsheet does not print what the “+” adds beyond the 8% government tax line, and it does not print a menu. Deposit printed: MYR 5,000 nett.",
      tags: ["banquet"],
    });
  });
}

function parkroyal(text: string): Draft[] {
  const label = "parkroyal";
  need(text, "Prices quoted are applicable for weddings held on or before 31 December 2027.", label);
  need(text, "Prices quoted are exclusive of 8% Sales & Service Tax and any prevailing Government Tax.", label);
  return [
    packageFromBlock(text, "auspicious", "Chinese Auspicious", "Chinese Blissful", "MYR 3,088.00+ per table of ten (10) persons", 3088),
    packageFromBlock(text, "blissful", "Chinese Blissful", "Chinese Harmonious", "MYR 3,388.00+ per table of ten (10) persons", 3388),
    packageFromBlock(text, "harmonious", "Chinese Harmonious", "天作之合", "MYR 3,988.00+ per table of ten (10) persons", 3988),
  ];

  function packageFromBlock(source: string, key: string, start: string, end: string, literal: string, amount: number): Draft {
    const section = sliceBetween(source, start, end, label);
    need(section, literal, `${label}:${key}`);
    const inclusions = bulletLines(section);
    if (inclusions.length < 8) throw new Error(`${label}:${key}: expected inclusion bullets`);
    return money(amount, {
      vendorSlug: "parkroyal-collection-kuala-lumpur",
      key,
      name: start,
      unit: "per_table",
      basis: "plus",
      fromPrice: false,
      paxPerTable: 10,
      inclusions,
      validUntil: "2027-12-31",
      taxNote: "Prices quoted are exclusive of 8% Sales & Service Tax and any prevailing Government Tax.",
      notes: "2027 Chinese wedding PDF. The “+” is the hotel’s mark. No minimum table count is printed on this sheet.",
      tags: ["chinese-banquet", "dinner"],
    });
  }
}

function pullman(text: string, kind: "lunch" | "eternity" | "everafter"): Draft[] {
  const label = `pullman-${kind}`;
  need(text, "Minimum guarantee of 25 tables in Grand Ballroom", label);
  needLoose(text, "guarantee of 15 tables in Pullman Ballroom", label);
  need(text, "31 December 2026", label);
  const inclusions = bulletLines(text.split("NOTE:")[0] ?? text);
  if (inclusions.length < 8) throw new Error(`${label}: expected inclusion lines`);
  if (kind === "lunch") {
    need(text, "Wedding package at RM2,788 nett per table of 10 persons", label);
    need(text, "inclusive of 8% service tax", label);
    return [
      money(2788, {
        vendorSlug: "pullman-kuala-lumpur-city-centre",
        key: "chinese-lunch",
        name: "Chinese set wedding lunch",
        unit: "per_table",
        basis: "nett",
        fromPrice: false,
        paxPerTable: 10,
        minTables: 15,
        inclusions,
        validUntil: "2026-12-31",
        taxNote: "The wedding package price quoted is inclusive of 8% service tax. Other new government taxes are borne by the guest.",
        notes: "Weekend lunch. Pullman Ballroom minimum 15 tables. Grand Ballroom minimum 25 tables.",
        tags: ["chinese-banquet", "lunch"],
      }),
    ];
  }
  const price = kind === "eternity" ? 2988 : 3388;
  const literal =
    kind === "eternity"
      ? "Wedding package at RM2,988 per table of 10 persons"
      : "Wedding Package at RM3,388 per table of 10 persons";
  need(text, literal, label);
  need(text, "subject to an additional of 8% service tax", label);
  return [
    money(price, {
      vendorSlug: "pullman-kuala-lumpur-city-centre",
      key: kind,
      name: kind === "eternity" ? "Eternity Chinese set dinner" : "EverAfter Chinese set dinner",
      unit: "per_table",
      basis: "before_tax",
      fromPrice: false,
      paxPerTable: 10,
      minTables: 15,
      inclusions,
      validUntil: "2026-12-31",
      taxNote: "All prices quoted are subject to an additional of 8% service tax.",
      notes: "The PDF does not call this figure nett or ++. Pullman Ballroom minimum 15 tables. Grand Ballroom minimum 25 tables.",
      tags: ["chinese-banquet", "dinner"],
    }),
  ];
}

function hxc(text: string): Draft[] {
  const label = "hxc";
  need(text, "HAO XIANG CHI SEAFOOD (PUDU) SDN BHD", label);
  need(text, "The above package price includes Sales and Services Tax. (SST)", label);
  need(text, "accommodate up to 40 tables for banquet seating.", label);
  const nameLine = text.split("\n").find((line) => line.includes("天生一对") && line.includes("佳偶天成"));
  if (!nameLine) throw new Error(`${label}: package name line missing`);
  const names = ["天生一对", "天作之合", "天长地久", "佳偶天成"];
  let pos = -1;
  for (const name of names) {
    const at = nameLine.indexOf(name);
    if (at <= pos) throw new Error(`${label}: names are not in left-to-right order`);
    pos = at;
  }
  const region = text.slice(text.indexOf(nameLine), text.indexOf("10 PAX PER TABLE"));
  const nums = [...region.matchAll(/\b(1988|2488|2788|3688)\b/g)].map((match) => match[1]);
  if (nums.join(",") !== "1988,2488,2788,3688") {
    throw new Error(`${label}: expected four nett figures in order, got ${nums.join(",")}`);
  }
  const inclusions = [
    "Grand Ballroom with air-conditioning, stage for ceremonies and performances.",
    "Complimentary 6 pieces of wedding cards for each table.",
    "Complimentary wedding door gifts for all guests.",
    "Unlimited free-flow soft drinks and Chinese tea (for dine-in only).",
    "Corkage fees for wine and hard liquor are waived. (Service staff are not included.)",
    "Includes stage LED screen, stage lighting, and PA system.",
  ];
  for (const line of inclusions) need(text, line, label);
  const gloss: Record<string, string> = {
    天生一对: "Name as printed. No English package title is on the sheet.",
    天作之合: "Name as printed. No English package title is on the sheet.",
    天长地久: "Name as printed. No English package title is on the sheet.",
    佳偶天成: "Name as printed. No English package title is on the sheet.",
  };
  return names.map((name, index) =>
    money(Number(nums[index]), {
      vendorSlug: "hao-xiang-chi-pudu",
      key: `menu-${nums[index]}`,
      name,
      nameZh: name,
      unit: "per_table",
      basis: "nett",
      fromPrice: false,
      paxPerTable: 10,
      maxTables: 40,
      inclusions,
      taxNote: "The above package price includes Sales and Services Tax. (SST)",
      notes: `${gloss[name]} Food tasting is complimentary from 35 tables and half price from 30 tables. That is not a minimum booking.`,
      tags: ["chinese-banquet", "restaurant"],
    }),
  );
}

function eqPerson(text: string): Draft[] {
  const label = "eq-conservatory";
  need(text, "Offer is only applicable for bookings held at the Conservatory.", label);
  need(text, "Offer valid for weddings scheduled for 2026", label);
  const emerald = sliceBetween(text, "EMERALD", "DIAMOND", label);
  const diamond = text.slice(text.indexOf("DIAMOND"));
  need(emerald, "RM488+ PER PERSON", label);
  need(diamond, "RM538+ PER PERSON", label);
  need(emerald, "Minimum of 100 persons", label);
  need(diamond, "Minimum of 100 persons", label);
  return [
    tier("emerald", "Chinese Romance Emerald, Conservatory", 488, proseInclusions(emerald)),
    tier("diamond", "Chinese Romance Diamond, Conservatory", 538, proseInclusions(diamond)),
  ];
  function tier(key: string, name: string, amount: number, inclusions: string[]): Draft {
    if (inclusions.length < 6) throw new Error(`${label}:${key}: inclusions missing`);
    return money(amount, {
      vendorSlug: "eq-kuala-lumpur",
      key: `conservatory-${key}`,
      name,
      unit: "per_person",
      basis: "plus",
      fromPrice: false,
      minPax: 100,
      inclusions,
      validFrom: "2026-01-01",
      validUntil: "2027-12-31",
      taxNote: "Rate quoted is in Ringgit Malaysia and subject to prevailing government taxes.",
      notes: "Conservatory only. Priced per person, not per table. Valid for weddings scheduled for 2026–2027.",
      tags: ["chinese-banquet"],
    });
  }
}

function eqTable(text: string): Draft[] {
  const label = "eq-diamond";
  need(text, "Offer is only applicable for bookings held at the Diamond Ballroom.", label);
  need(text, "Offer valid for weddings scheduled for 2026", label);
  const emerald = sliceBetween(text, "EMERALD", "DIAMOND", label);
  const diamond = text.slice(text.indexOf("DIAMOND"));
  need(emerald, "RM4,688+ PER TABLE OF TEN (10) PERSONS", label);
  need(diamond, "RM5,388+ PER TABLE OF TEN (10) PERSONS", label);
  need(emerald, "Minimum 28 tables", label);
  need(diamond, "Minimum 28 tables", label);
  return [tier("emerald", "Chinese Romance Emerald, Diamond Ballroom", 4688, emerald), tier("diamond", "Chinese Romance Diamond, Diamond Ballroom", 5388, diamond)];
  function tier(key: string, name: string, amount: number, section: string): Draft {
    const inclusions = proseInclusions(section);
    if (inclusions.length < 6) throw new Error(`${label}:${key}: inclusions missing`);
    return money(amount, {
      vendorSlug: "eq-kuala-lumpur",
      key: `diamond-${key}`,
      name,
      unit: "per_table",
      basis: "plus",
      fromPrice: false,
      paxPerTable: 10,
      minTables: 28,
      inclusions,
      validFrom: "2026-01-01",
      validUntil: "2027-12-31",
      taxNote: "Rate quoted is in Ringgit Malaysia and subject to prevailing government taxes.",
      notes: "Diamond Ballroom only. Eight-course Chinese menus. Valid for weddings scheduled for 2026–2027.",
      tags: ["chinese-banquet", "dinner"],
    });
  }
}

function marriott(text: string): Draft[] {
  const label = "marriott-showcase";
  need(text, "25 & 26 April 2026", label);
  const note =
    "Printed on Marriott’s Malaysia weddings showcase for the event of 25–26 April 2026 at Renaissance KLCC. The page does not give these packages a separate validity date. WedBasket marks them stale because that showcase date has passed.";
  const acKl = sliceBetween(text, "AC Hotel by Marriott Kuala Lumpur", "AC Hotel by Marriott Puchong", label);
  need(acKl, "From MYR1,388++ per table of 10 persons", label);
  const acPuchong = sliceBetween(text, "AC Hotel by Marriott Puchong", "AC Hotel Kuala Lumpur", label);
  need(acPuchong, "From MYR1,388++ per table of 10 persons", label);
  const courtyard = sliceBetween(text, "Courtyard by Marriott Kuala Lumpur South", "Booth 17", label);
  need(courtyard, "Wedding package start from MYR 2,888+ per table of 10 persons", label);
  need(courtyard, "minimum reservation of 300 persons (30 tables)", label);
  const ritz = sliceBetween(text, "LI YEN CHINESE WEDDING PACKAGE", "THE MAJESTIC COLLECTION", label);
  need(ritz, "MYR2,688++", label);
  const majestic = sliceBetween(text, "THE MAJESTIC COLLECTION", "Booth 18", label);
  need(majestic, "From MYR2,788.00++ per table of 10 persons (minimum of 70 tables or a minimum spend of MYR180,000++)", label);
  const meridien = sliceBetween(text, "Le Meridien Kuala Lumpur", "Booth 7", label);
  need(meridien, "Special ROM Package @ MYR 290.00+ per person (minimum guarantee of 50 persons), applicable until 31 December 2027.", label);
  const bullets = (section: string) =>
    section
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => /^\d+\./.test(line))
      .map((line) => line.replace(/^\d+\.\s*/, ""));
  return [
    money(1388, {
      vendorSlug: "ac-hotel-kuala-lumpur",
      key: "from-table",
      name: "Wedding package",
      unit: "per_table",
      basis: "plus_plus",
      fromPrice: true,
      paxPerTable: 10,
      inclusions: bullets(acKl).slice(0, 6),
      taxNote: "Printed as MYR 1,388++. The page does not define the two pluses.",
      notes: note,
      tags: ["banquet"],
      contextEnded: SHOWCASE_ENDED,
    }),
    money(1388, {
      vendorSlug: "ac-hotel-puchong",
      key: "from-table",
      name: "Wedding package",
      unit: "per_table",
      basis: "plus_plus",
      fromPrice: true,
      paxPerTable: 10,
      inclusions: bullets(acPuchong).slice(0, 6),
      taxNote: "Printed as MYR 1,388++. The page does not define the two pluses.",
      notes: note,
      tags: ["banquet"],
      contextEnded: SHOWCASE_ENDED,
    }),
    money(2888, {
      vendorSlug: "courtyard-kuala-lumpur-south",
      key: "from-table",
      name: "Wedding package",
      unit: "per_table",
      basis: "plus",
      fromPrice: true,
      paxPerTable: 10,
      minTables: 30,
      minPax: 300,
      inclusions: bullets(courtyard).slice(0, 8),
      taxNote: "Printed as MYR 2,888+. The page does not define the plus.",
      notes: note,
      tags: ["banquet"],
      contextEnded: SHOWCASE_ENDED,
    }),
    money(2688, {
      vendorSlug: "the-ritz-carlton-kuala-lumpur",
      key: "li-yen",
      name: "Li Yen Chinese wedding package",
      unit: "per_table",
      basis: "plus_plus",
      fromPrice: true,
      paxPerTable: 10,
      inclusions: bullets(ritz).slice(0, 6),
      taxNote: "Printed as MYR 2,688++. The page does not define the two pluses.",
      notes: `${note} Choose three of the printed benefits.`,
      tags: ["chinese-banquet"],
      contextEnded: SHOWCASE_ENDED,
    }),
    money(2788, {
      vendorSlug: "the-majestic-hotel-kuala-lumpur",
      key: "collection",
      name: "The Majestic Collection",
      unit: "per_table",
      basis: "plus_plus",
      fromPrice: true,
      paxPerTable: 10,
      minTables: 70,
      inclusions: bullets(majestic).slice(0, 6),
      taxNote: "Printed as MYR 2,788.00++.",
      notes: `${note} Alternative to 70 tables: minimum spend of MYR 180,000++, as printed. That spend is not converted into a per-table price.`,
      tags: ["banquet"],
      contextEnded: SHOWCASE_ENDED,
    }),
    money(290, {
      vendorSlug: "le-meridien-kuala-lumpur",
      key: "rom",
      name: "ROM package, Pool Bar & Grill @ 8",
      unit: "per_person",
      basis: "plus",
      fromPrice: false,
      minPax: 50,
      inclusions: ["Special ROM Package, minimum guarantee of 50 persons."],
      validUntil: "2027-12-31",
      taxNote: "Printed as MYR 290.00+ per person.",
      notes:
        "This is the solemnisation package, not the Clarke Ballroom dinner. The dinner is only described as a percentage off an unpublished original price.",
      tags: ["rom"],
    }),
  ];
}

function sorot(text: string): Draft[] {
  const label = "sorot";
  need(text, "Single location from RM1,500. Dual location from RM2,500.", label);
  need(text, "Destination sessions (Melaka, Cameron Highlands, Langkawi) quoted separately based on travel requirements.", label);
  need(text, "2–3 hour session at 1–2 locations", label);
  need(text, "40–80 retouched images", label);
  const base = {
    vendorSlug: "sorot-studio",
    currency: "MYR" as const,
    unit: "package" as const,
    basis: "as_printed" as const,
    tags: ["pre-wedding"],
    taxNote: "The studio prints ringgit amounts and does not say nett or ++.",
  };
  return [
    { ...base, key: "single", name: "Single location", amount: 1500, fromPrice: true, inclusions: ["2–3 hour session at 1–2 locations is the service description on the page.", "40–80 retouched images."], notes: "Printed as “from RM1,500”." },
    { ...base, key: "dual", name: "Dual location", amount: 2500, fromPrice: true, inclusions: ["Printed together with the single-location from-price."], notes: "Printed as “from RM2,500”." },
    {
      ...base,
      key: "destination",
      name: "Destination session",
      amount: null,
      fromPrice: false,
      inclusions: [],
      notes: "Melaka, Cameron Highlands and Langkawi are named and quoted separately. No figure is printed.",
      tags: ["pre-wedding", "outstation"],
    },
  ];
}

function ketvondee(text: string): Draft[] {
  const label = "ketvondee";
  const indoor = sliceBetween(text, "INDOOR PRE-WEDDING PHOTOGRAPHY", "OUTDOOR PRE-WEDDING PHOTOGRAPHY", label);
  need(indoor, "RM1988", label);
  const outdoor = sliceBetween(text, "OUTDOOR PRE-WEDDING PHOTOGRAPHY", "WEDDING DAY VIDEOGRAPHY", label);
  needLoose(outdoor, "RM2588", label);
  return [
    money(1988, {
      vendorSlug: "ketvondee-studio",
      key: "indoor",
      name: "Indoor pre-wedding",
      unit: "package",
      basis: "as_printed",
      fromPrice: true,
      inclusions: [],
      notes: "Printed as “Package starts from RM1988”. Inclusions are not listed on the page.",
      tags: ["pre-wedding"],
    }),
    money(2588, {
      vendorSlug: "ketvondee-studio",
      key: "outdoor",
      name: "Outdoor pre-wedding",
      unit: "package",
      basis: "as_printed",
      fromPrice: true,
      inclusions: [],
      notes: "Printed as “Package starts from RM2588”. Inclusions are not listed on the page.",
      tags: ["pre-wedding"],
    }),
  ];
}

function unplanned(text: string): Draft[] {
  const label = "unplanned";
  const flat = loose(text);
  const anchors = [
    ["self-wardrobe", "6 hours, two outfits you bring", 2400, "with 2 self prepared wardrobe", "RM 2400"],
    ["one-gown", "6 hours, one gown and one suit", 3500, "with 1 gown and 1 men suit", "RM 3500"],
    ["two-gowns", "6 hours, two gowns and two suits", 4200, "with 2 gowns and 2 men suits", "RM 4200"],
  ] as const;
  for (const [, , , phrase, price] of anchors) {
    if (!flat.includes(loose(phrase)) || !flat.includes(price)) {
      throw new Error(`${label}: missing ${phrase} / ${price}`);
    }
  }
  need(text, "Outstation (Day trip - Within 100km)", label);
  need(text, "- RM 500", label);
  need(text, "Outstation (3D2N Within Malaysia)", label);
  need(text, "- RM 1000 + 2 nights accommodation (2 rooms)", label);
  const shared = [
    "6 hours of photography session",
    "2 makeup session by professional makeup artist",
    "All soft-copies return in high resolution",
  ];
  for (const line of shared) needLoose(text, line, label);
  const shoots = anchors.map(([key, name, amount]) =>
    money(amount, {
      vendorSlug: "unplanned-moments",
      key,
      name,
      unit: "package",
      basis: "as_printed",
      fromPrice: false,
      inclusions: shared,
      notes: "2026 pre-wedding page. Gown packages add That White Dress wardrobe and a printed security deposit of RM1000 per gown, paid to the dresser.",
      tags: ["pre-wedding"],
    }),
  );
  return [
    ...shoots,
    money(500, {
      vendorSlug: "unplanned-moments",
      key: "outstation-day",
      name: "Outstation day trip, within 100km",
      unit: "package",
      basis: "as_printed",
      fromPrice: false,
      inclusions: [],
      notes: "A travel fee, not a shoot package. Within Malaysia, as printed.",
      tags: ["outstation"],
    }),
    money(1000, {
      vendorSlug: "unplanned-moments",
      key: "outstation-3d2n",
      name: "Outstation 3 days, within Malaysia",
      unit: "package",
      basis: "as_printed",
      fromPrice: false,
      inclusions: [],
      notes: "Printed as RM 1000 plus 2 nights’ accommodation (2 rooms). Not an overseas country price.",
      tags: ["outstation"],
    }),
  ];
}

const EXTRACTORS: Record<string, (text: string) => Draft[]> = {
  "ickl-brochure-pdf": ickl,
  "ickl-tao-pdf": tao,
  "ickl-chinese-html": () => [],
  "crowne-plaza-klcc-pdf": crowne,
  "parkroyal-collection-kl-pdf": parkroyal,
  "pullman-klcc-lunch-pdf": (text) => pullman(text, "lunch"),
  "pullman-klcc-eternity-pdf": (text) => pullman(text, "eternity"),
  "pullman-klcc-everafter-pdf": (text) => pullman(text, "everafter"),
  "hxc-pudu-pdf": hxc,
  "eq-conservatory-chinese-pdf": eqPerson,
  "eq-diamond-chinese-pdf": eqTable,
  "marriott-my-showcase-html": marriott,
  "sofitel-damansara-html": () => [],
  "one-world-html": () => [],
  "sunway-resort-html": () => [],
  "mandarin-oriental-kl-html": () => [],
  "sorot-prewedding-html": sorot,
  "ketvondee-packages-html": ketvondee,
  "unplanned-prewedding-html": unplanned,
  "st-regis-kl-events-html": () => [],
  // The page prints venues and services but no price; it backs vendor facts only.
  "grand-hyatt-kl-weddings-html": () => [],
};

export function extractSource(sourceId: string, text: string): Draft[] {
  const extractor = EXTRACTORS[sourceId];
  if (!extractor) throw new Error(`No extractor for ${sourceId}`);
  return extractor(text);
}

export function knownSourceIds(): string[] {
  return Object.keys(EXTRACTORS);
}
