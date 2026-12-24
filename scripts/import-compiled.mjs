#!/usr/bin/env node
/**
 * Idempotent import of compiled CSV rows.
 * Keeps source_url, source name and retrieved_date. Does not sign pipeline prices.
 * A single published figure is stored as an amount. A range stays a range.
 * A price with no currency symbol is kept as published text and is not turned into MYR.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const compiledDir = join(root, "data", "compiled");
const storeDir = "/cursor/stores/bot/wedbasket-data";

const FILES = [
  "01_hotel_ballroom_wedding_packages.csv",
  "02_chinese_restaurant_banquet_packages.csv",
  "03_church_wedding_fees.csv",
  "04_bridal_studio_photographer_packages.csv",
  "05_wedding_car_rental.csv",
  "06_tea_ceremony_guo_da_li.csv",
  "07_venue_capacities.csv",
];

const KNOWN_SLUGS = {
  "InterContinental Kuala Lumpur": "intercontinental-kuala-lumpur",
  "Pullman Kuala Lumpur City Centre": "pullman-kuala-lumpur-city-centre",
  "One World Hotel": "one-world-hotel",
  "Renaissance Kuala Lumpur Hotel & Convention Centre": "renaissance-kuala-lumpur",
  "Hao Xiang Chi": "hao-xiang-chi-pudu",
};

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      if (row.some((value) => value !== "")) rows.push(row);
      row = [];
      cell = "";
    } else if (ch !== "\r") cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    if (row.some((value) => value !== "")) rows.push(row);
  }
  const header = rows.shift();
  return rows.map((values) => Object.fromEntries(header.map((key, index) => [key, values[index] ?? ""])));
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function stableId(parts) {
  return createHash("sha256").update(parts.join("|")).digest("hex").slice(0, 16);
}

function readCompiled(name) {
  const local = join(compiledDir, name);
  const store = join(storeDir, name);
  const path = existsSync(store) ? store : local;
  if (!existsSync(path)) throw new Error(`missing ${name}`);
  return parseCsv(readFileSync(path, "utf8"));
}

function numbersIn(text) {
  // "RM1,688", "MYR 2,988.00" and the trailing form "4,288 nett MYR".
  const leading = [...text.matchAll(/(?:RM|MYR)\s*([0-9][0-9,]*(?:\.[0-9]+)?)/gi)].map((match) => match[1]);
  const trailing = [...text.matchAll(/([0-9][0-9,]*(?:\.[0-9]+)?)\s*(?:nett\s*)?(?:RM|MYR)\b/gi)].map((match) => match[1]);
  return [...leading, ...trailing].map((value) => Number(value.replace(/,/g, "")));
}

/** "MYR 2,988.00+ (MYR 3,227.04 nett)" prints a nett equivalent in brackets. The headline is the first figure. */
function withoutNettEquivalent(text) {
  return text.replace(/\((?:RM|MYR)\s*[0-9][0-9,.]*\s*nett\)/gi, "").trim();
}

export function parsePrice(text) {
  const published = (text || "").trim();
  const headline = withoutNettEquivalent(published);
  const currencyPrinted = /(?:RM|MYR)/i.test(published);
  const range = published.match(/(?:RM|MYR)?\s*([0-9][0-9,]*(?:\.[0-9]+)?)\s*[–-]\s*(?:RM|MYR)?\s*([0-9][0-9,]*(?:\.[0-9]+)?)/i);
  const found = numbersIn(headline);
  const fromPrice = /\b(from|starting at|starts from|ranging from)\b/i.test(published);
  // "rm1,688nett" has no word boundary before "nett", so match the letters alone.
  let basis = "as_printed";
  if (/nett/i.test(headline)) basis = "nett";
  else if (/\+\+/.test(headline)) basis = "plus_plus";
  else if (/\+/.test(headline)) basis = "plus";
  if (range && currencyPrinted) {
    return {
      priceAsPublished: published,
      amount: null,
      amountHigh: null,
      rangeLow: Number(range[1].replace(/,/g, "")),
      rangeHigh: Number(range[2].replace(/,/g, "")),
      currency: "MYR",
      fromPrice,
      basis,
    };
  }
  if (currencyPrinted && found.length === 1) {
    return { priceAsPublished: published, amount: found[0], amountHigh: null, rangeLow: null, rangeHigh: null, currency: "MYR", fromPrice, basis };
  }
  return {
    priceAsPublished: published,
    amount: null,
    amountHigh: null,
    rangeLow: null,
    rangeHigh: null,
    currency: currencyPrinted ? "MYR" : null,
    fromPrice,
    basis,
  };
}

function unitOf(text) {
  const value = (text || "").toLowerCase();
  if (value.includes("per person") || value.includes("per pax")) return "per_person";
  if (value.includes("per table")) return "per_table";
  if (value.includes("per hour")) return "package";
  if (value.includes("per day")) return "package";
  return "package";
}

function areaOf(text) {
  const value = (text || "").toLowerCase();
  if (value.includes("klang valley")) return "klang-valley";
  if (value.includes("petaling") || value.includes("puchong") || value.includes("selangor") || value.includes("subang") || value.includes("shah alam") || value.includes("klang")) {
    if (value.includes("puchong")) return "puchong";
    if (value.includes("petaling")) return "petaling-jaya";
    return "selangor";
  }
  if (value.includes("putrajaya")) return "putrajaya";
  if (!value || value.includes("not stated") || value.includes("malaysia")) return "klang-valley";
  return "kuala-lumpur";
}

function provisional(venue, notes) {
  const blob = `${venue} ${notes}`.toLowerCase();
  return blob.includes("shangri-la") || blob.includes("four seasons") || blob.includes("pavilion hotel") || blob.includes("http 403");
}

function sourceName(url, fallback) {
  try {
    return `${fallback} · ${new URL(url).hostname}`;
  } catch {
    return fallback;
  }
}

/**
 * The restaurant CSV repeats the brand in the outlet column ("Hee Lai Ton, Pudu (Kuala Lumpur)")
 * and sometimes puts a research note there ("not stated", "(per The Wedding Notebook listing; …)").
 * Keep only the outlet: "Hee Lai Ton, Pudu".
 */
export function outletName(venue, outlet) {
  let place = String(outlet || "").trim();
  place = place.replace(/\((?:per |not stated)[^)]*\)/gi, "").replace(/^not stated$/i, "");
  place = place.replace(/\s*\((?:Kuala Lumpur|Selangor)\)\s*$/i, "");
  const brand = venue.trim();
  if (place.toLowerCase().startsWith(brand.toLowerCase())) place = place.slice(brand.length);
  place = place.replace(/^[\s,·-]+/, "").replace(/[\s.,]+$/, "").trim();
  place = place.replace(/,?\s*\b(?:Kuala Lumpur|Selangor|KL)$/i, "").replace(/^KL$/i, "").trim();
  if (/^group package/i.test(place)) return "Klang Valley outlets";
  // A street address belongs in the city line, not the name.
  if (/^level\b|\bjalan\b/i.test(place)) return "";
  return place;
}

function vendorRecord(name, category, kind, areaText, website, summary, summaryZh) {
  const slug = KNOWN_SLUGS[name] || slugify(name);
  return {
    slug,
    name,
    category,
    areaSlug: areaOf(areaText),
    city: areaText || "Kuala Lumpur",
    website: website || "",
    summaryEn: summary,
    summaryZh: summaryZh
      ? `${summaryZh}价格按原文收录，附出处网址和读取日期；没有印出的项目保持空白。`
      : `${name} 的价格按已保存的公开文件原文收录，并附出处网址和读取日期。没有印出的项目保持空白。`,
    sourceIds: [],
    venueKind: kind,
  };
}

function minTablesOf(text) {
  const match = String(text || "").match(/(\d+)\s*tables/i);
  return match ? Number(match[1]) : null;
}

function packageRecord(row, vendorSlug, name, priceText, unitText, sourceLabel, extra) {
  const price = parsePrice(priceText);
  const id = `compiled-${stableId([vendorSlug, name, priceText, row.source_url, row.retrieved_date])}`;
  return {
    id,
    vendorSlug,
    key: slugify(name) || id,
    name,
    amount: price.amount,
    amountHigh: price.rangeHigh,
    rangeLow: price.rangeLow,
    rangeHigh: price.rangeHigh,
    priceAsPublished: price.priceAsPublished,
    currency: price.currency || "MYR",
    currencyPrinted: Boolean(price.currency),
    unit: unitOf(unitText),
    unitAsPublished: unitText || "",
    basis: price.basis,
    fromPrice: price.fromPrice,
    inclusions: extra.inclusions ? extra.inclusions.split(";").map((item) => item.trim()).filter(Boolean) : [],
    observedAt: row.retrieved_date,
    sourceId: `compiled-${stableId([row.source_url])}`,
    sourceUrl: row.source_url,
    sourceName: sourceName(row.source_url, sourceLabel),
    snapshotSha: "",
    reviewStatus: "approved",
    stale: false,
    taxNote: row.tax_service_charge_note || "",
    notes: extra.notes || row.notes || "",
    minTables: extra.minTables ?? null,
    tags: extra.tags || [],
    provisional: Boolean(extra.provisional),
    secondary: Boolean(extra.secondary),
    brochureYear: extra.brochureYear || "",
  };
}

function main() {
  const vendors = new Map();
  const packages = [];
  const sources = new Map();
  const capacities = [];
  const churchFees = [];

  function addSource(url, retrieved, label) {
    const id = `compiled-${stableId([url])}`;
    if (!sources.has(id)) {
      sources.set(id, { id, name: sourceName(url, label), url, fetchedAt: `${retrieved}T00:00:00Z`, sha256: "", bytes: 0, status: 0, robotsNotes: "Compiled row. Source URL and retrieval date supplied with the row." });
    }
    return id;
  }

  function addVendor(record) {
    if (!vendors.has(record.slug)) vendors.set(record.slug, record);
    return vendors.get(record.slug);
  }

  for (const row of readCompiled(FILES[0])) {
    const provisionalRow = provisional(row.venue, row.notes);
    const vendor = addVendor(
      vendorRecord(
        row.venue,
        "banquet",
        "hotel",
        row.area,
        row.source_url,
        `${row.venue} wedding packages compiled from the venue’s published sheet. Prices are copied as published.`,
        `${row.venue} 的婚宴配套，整理自场地公布的价目。`,
      ),
    );
    const sourceId = addSource(row.source_url, row.retrieved_date, row.venue);
    vendor.sourceIds = [...new Set([...vendor.sourceIds, sourceId])];
    const brochureYear = /One World/i.test(row.venue) ? "2025" : "";
    packages.push(
      packageRecord(row, vendor.slug, row.package_name, row.price_as_published, row.price_unit, row.venue, {
        inclusions: row.inclusions,
        notes: [row.notes, row.valid_dates && row.valid_dates !== "not stated" ? row.valid_dates : "", row.minimum_booking, brochureYear ? "Brochure year 2025." : "", provisionalRow ? "Provisional: the brochure blocked direct download and was read through a fetch tool." : ""].filter(Boolean).join(" "),
        tags: ["compiled", row.wedding_type, provisionalRow ? "provisional" : "", brochureYear ? "brochure-2025" : ""].filter(Boolean),
        provisional: provisionalRow,
        brochureYear,
        minTables: minTablesOf(row.minimum_booking),
      }),
    );
  }

  for (const row of readCompiled(FILES[1])) {
    const secondary = /secondary/i.test(row.source_type);
    const outlet = outletName(row.venue, row.outlet_or_location);
    const vendorName = outlet ? `${row.venue}, ${outlet}` : row.venue;
    const vendor = addVendor(
      vendorRecord(
        vendorName,
        "banquet",
        "restaurant",
        row.outlet_or_location || "Kuala Lumpur",
        row.source_url,
        secondary
          ? `${row.venue} appears in a secondary guide. The figure is a published range, not the restaurant’s own package sheet.`
          : `${row.venue} banquet packages compiled from the restaurant’s own published brochure.`,
        secondary
          ? `${row.venue} 出现在二手指南里。数字是指南公布的区间，不是餐厅自己的配套价目。`
          : `${row.venue} 的婚宴配套，整理自餐厅自己公布的手册。`,
      ),
    );
    // A venue is "secondary" only when every row for it comes from the secondary guide.
    vendor.secondary = vendor.secondary === undefined ? secondary : vendor.secondary && secondary;
    const sourceId = addSource(row.source_url, row.retrieved_date, secondary ? "The Wedding Notebook" : row.venue);
    vendor.sourceIds = [...new Set([...vendor.sourceIds, sourceId])];
    packages.push(
      packageRecord(row, vendor.slug, row.package_name || row.venue, row.price_as_published, row.price_unit, secondary ? "The Wedding Notebook secondary guide" : row.venue, {
        inclusions: row.inclusions,
        notes: [row.notes, row.source_type, row.minimum_booking, secondary ? "Secondary source. Kept separate from the venue’s own published prices." : ""].filter(Boolean).join(" "),
        tags: ["compiled", "restaurant", secondary ? "secondary" : "own-brochure"],
        secondary,
        minTables: minTablesOf(row.minimum_booking),
      }),
    );
  }

  for (const row of readCompiled(FILES[2])) {
    addSource(row.source_url, row.retrieved_date, row.authority_or_venue);
    churchFees.push({
      id: `church-${stableId([row.fee_item, row.source_url])}`,
      authority: row.authority_or_venue,
      location: row.location,
      item: row.fee_item,
      priceAsPublished: row.fee_as_published,
      appliesTo: row.applies_to,
      taxNote: row.tax_service_charge_note,
      sourceUrl: row.source_url,
      sourceName: sourceName(row.source_url, row.authority_or_venue),
      retrievedAt: row.retrieved_date,
      notes: row.notes,
    });
  }

  for (const row of readCompiled(FILES[3])) {
    const vendor = addVendor(
      vendorRecord(row.vendor, "bridal", "studio", row.location, row.source_url, `${row.vendor} packages compiled from the vendor’s own published page.`, `${row.vendor} 的配套，整理自商家自己公布的网页。`),
    );
    const sourceId = addSource(row.source_url, row.retrieved_date, row.vendor);
    vendor.sourceIds = [...new Set([...vendor.sourceIds, sourceId])];
    const currencyMissing = !/(?:RM|MYR)/i.test(row.price_as_published);
    packages.push(
      packageRecord(row, vendor.slug, row.package_or_item, row.price_as_published, "package", row.vendor, {
        inclusions: row.inclusions,
        notes: [row.notes, row.original_or_other_price_as_published, currencyMissing ? "Currency symbol not printed on the source page." : ""].filter(Boolean).join(" "),
        tags: ["compiled", row.category, currencyMissing ? "currency-not-printed" : ""].filter(Boolean),
      }),
    );
  }

  for (const row of readCompiled(FILES[4])) {
    const vendor = addVendor(vendorRecord(row.provider, "bridal", "car", row.base, row.source_url, `${row.provider} wedding and family car rates compiled from the provider’s published page.`, `${row.provider} 的婚车和家庭用车租价，整理自商家公布的网页。`));
    vendor.category = "banquet";
    vendor.venueKind = "car";
    const sourceId = addSource(row.source_url, row.retrieved_date, row.provider);
    vendor.sourceIds = [...new Set([...vendor.sourceIds, sourceId])];
    packages.push(
      packageRecord(row, vendor.slug, `${row.car} · ${row.service_type}`, row.price_as_published, row.price_unit, row.provider, {
        inclusions: row.minimum_or_conditions,
        notes: [row.notes, row.seats ? `${row.seats} seats` : ""].filter(Boolean).join(" "),
        tags: ["compiled", "car", row.price_unit],
      }),
    );
  }

  for (const row of readCompiled(FILES[5])) {
    const vendor = addVendor(vendorRecord(row.vendor, "bridal", "gift", row.location, row.source_url, `${row.vendor} published prices for guo da li, hui li or tea-ceremony items.`, `${row.vendor} 公布的过大礼、回礼或敬茶用品价格。`));
    vendor.venueKind = /tea/i.test(row.category) ? "tea" : "gift";
    const sourceId = addSource(row.source_url, row.retrieved_date, row.vendor);
    vendor.sourceIds = [...new Set([...vendor.sourceIds, sourceId])];
    packages.push(
      packageRecord(row, vendor.slug, row.item, row.price_as_published, "package", row.vendor, {
        inclusions: row.contents_or_inclusions,
        notes: [row.notes, row.other_price_as_published, row.minimum_order, row.category].filter(Boolean).join(" "),
        tags: ["compiled", row.category],
      }),
    );
  }

  for (const row of readCompiled(FILES[6])) {
    addSource(row.source_url, row.retrieved_date, row.venue);
    capacities.push({
      id: `cap-${stableId([row.venue, row.space, row.source_url, row.capacity_as_published])}`,
      venue: row.venue,
      space: row.space,
      location: row.location,
      capacityTables: row.capacity_tables,
      capacityPax: row.capacity_pax,
      capacityAsPublished: row.capacity_as_published,
      setup: row.setup,
      sourceUrl: row.source_url,
      sourceName: sourceName(row.source_url, row.venue),
      retrievedAt: row.retrieved_date,
      notes: row.notes,
    });
  }

  const grandHyatt = capacities.find((row) => /Grand Hyatt/i.test(row.venue));
  if (grandHyatt) {
    addVendor(
      vendorRecord(
        "Grand Hyatt Kuala Lumpur",
        "banquet",
        "hotel",
        grandHyatt.location,
        grandHyatt.sourceUrl,
        "Grand Hyatt Kuala Lumpur has a published capacity figure. No package price was collected.",
        "Grand Hyatt Kuala Lumpur 有公布的容量数字，没有收集到配套价格。",
      ),
    );
  }

  const payload = {
    importedAt: new Date().toISOString(),
    rowCounts: {
      hotels: readCompiled(FILES[0]).length,
      restaurants: readCompiled(FILES[1]).length,
      church: churchFees.length,
      bridal: readCompiled(FILES[3]).length,
      cars: readCompiled(FILES[4]).length,
      teaAndGifts: readCompiled(FILES[5]).length,
      capacities: capacities.length,
    },
    vendors: [...vendors.values()],
    packages,
    sources: [...sources.values()],
    churchFees,
    capacities,
  };
  writeFileSync(join(root, "data", "compiled.json"), JSON.stringify(payload, null, 2));
  console.log(
    `imported hotels ${payload.rowCounts.hotels} restaurants ${payload.rowCounts.restaurants} church ${payload.rowCounts.church} bridal ${payload.rowCounts.bridal} cars ${payload.rowCounts.cars} tea ${payload.rowCounts.teaAndGifts} capacities ${payload.rowCounts.capacities} vendors ${payload.vendors.length} packages ${payload.packages.length}`,
  );
}

// Run only as a script, so tests can import the helpers.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
