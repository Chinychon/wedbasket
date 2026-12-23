#!/usr/bin/env node
/**
 * Idempotent catalog sync.
 * Reads signed pipeline output and optional teammate files, then writes
 * data/d1.json and migrations/seed.sql. Safe to re-run: rows upsert by stable keys.
 * Does not sign prices. Unsigned packages stay out of the public catalog.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_NAMES = {
  "ickl-brochure-pdf": "InterContinental Kuala Lumpur Chinese wedding brochure 2026",
  "ickl-tao-pdf": "InterContinental Kuala Lumpur Tao intimate weddings 2026",
  "ickl-chinese-html": "InterContinental Kuala Lumpur Chinese wedding page",
  "crowne-plaza-klcc-pdf": "Crowne Plaza Kuala Lumpur City Centre 2026 wedding factsheet",
  "parkroyal-collection-kl-pdf": "PARKROYAL COLLECTION Kuala Lumpur Chinese wedding package 2027",
  "pullman-klcc-lunch-pdf": "Pullman Kuala Lumpur City Centre 2026 Chinese set wedding lunch",
  "pullman-klcc-eternity-pdf": "Pullman Kuala Lumpur City Centre 2026 Eternity Chinese set dinner",
  "pullman-klcc-everafter-pdf": "Pullman Kuala Lumpur City Centre 2026 EverAfter Chinese set dinner",
  "hxc-pudu-pdf": "Hao Xiang Chi ICC Pudu Sky Ballroom wedding package 2026",
  "eq-conservatory-chinese-pdf": "EQ Kuala Lumpur Conservatory Chinese wedding package",
  "eq-diamond-chinese-pdf": "EQ Kuala Lumpur Diamond Ballroom Chinese wedding package",
  "marriott-my-showcase-html": "Marriott Bonvoy Weddings Malaysia showcase",
  "sofitel-damansara-html": "Sofitel Kuala Lumpur Damansara weddings page",
  "one-world-html": "One World Hotel weddings page",
  "sunway-resort-html": "Sunway Resort Hotel weddings page",
  "grand-hyatt-kl-weddings-html": "Grand Hyatt Kuala Lumpur weddings page",
  "mandarin-oriental-kl-html": "Mandarin Oriental Kuala Lumpur celebrate page",
  "sorot-prewedding-html": "Sorot Studio pre-wedding and engagement photography page",
  "ketvondee-packages-html": "Ketvondee Studio packages page",
  "unplanned-prewedding-html": "Unplanned Moments pre-wedding 2026 page",
  "st-regis-kl-events-html": "The St. Regis Kuala Lumpur events page",
};

function sql(value) {
  if (value == null) return "NULL";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "NULL";
  if (typeof value === "boolean") return value ? "1" : "0";
  return `'${String(value).replace(/'/g, "''")}'`;
}

function venueKind(vendor) {
  if (vendor.category === "bridal") return "studio";
  if (vendor.slug === "hao-xiang-chi-pudu") return "restaurant";
  return "hotel";
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function loadPublished() {
  const path = join(root, "data", "published.json");
  if (!existsSync(path)) throw new Error("data/published.json missing. Run npm run pipeline first.");
  return readJson(path);
}

function loadApprovals() {
  const path = join(root, "data", "review", "approvals.json");
  if (!existsSync(path)) return { items: {} };
  return readJson(path);
}

function compiledCatalog() {
  const path = join(root, "data", "compiled.json");
  if (!existsSync(path)) return { vendors: [], packages: [], sources: [], churchFees: [], capacities: [] };
  return readJson(path);
}

function upsertPackage(map, row) {
  if (!row || !row.id) return;
  if (!row.source_url || !row.source_name || !row.retrieved_at) {
    throw new Error(`package ${row.id} is missing source_url, source_name or retrieved_at`);
  }
  map.set(row.id, row);
}

function main() {
  const catalog = loadPublished();
  const approvals = loadApprovals();
  const signedCount = Object.keys(approvals.items || {}).length;
  if (!signedCount) {
    console.error("pipeline:sign gate: no approvals on file. Public prices stay unpublished.");
  }

  const sources = new Map();
  for (const source of catalog.sources) {
    sources.set(source.id, {
      id: source.id,
      name: SOURCE_NAMES[source.id] || source.id,
      url: source.url,
      retrieved_at: source.fetchedAt.slice(0, 10),
      sha256: source.sha256,
      bytes: source.bytes,
      http_status: source.status,
      robots_notes: source.robotsNotes,
    });
  }

  const vendors = new Map();
  for (const vendor of catalog.vendors) {
    vendors.set(vendor.slug, {
      slug: vendor.slug,
      name: vendor.name,
      category: vendor.category,
      area_slug: vendor.areaSlug,
      city: vendor.city,
      website: vendor.website,
      phone: vendor.phone ?? null,
      email: vendor.email ?? null,
      summary_en: vendor.summaryEn,
      summary_zh: vendor.summaryZh,
      capacity_note_en: vendor.capacityNoteEn ?? null,
      capacity_note_zh: vendor.capacityNoteZh ?? null,
      venue_kind: venueKind(vendor),
      secondary: 0,
    });
  }

  const compiled = compiledCatalog();
  for (const source of compiled.sources || []) {
    if (!sources.has(source.id)) {
      sources.set(source.id, {
        id: source.id,
        name: source.name || source.id,
        url: source.url,
        retrieved_at: (source.fetchedAt || "").slice(0, 10),
        sha256: source.sha256 || null,
        bytes: source.bytes || null,
        http_status: source.status || null,
        robots_notes: source.robotsNotes || null,
      });
    }
  }
  for (const vendor of compiled.vendors || []) {
    if (vendors.has(vendor.slug)) continue;
    vendors.set(vendor.slug, {
      slug: vendor.slug,
      name: vendor.name,
      category: vendor.category,
      area_slug: vendor.areaSlug,
      city: vendor.city,
      website: vendor.website || null,
      phone: null,
      email: null,
      summary_en: vendor.summaryEn,
      summary_zh: vendor.summaryZh,
      capacity_note_en: null,
      capacity_note_zh: null,
      venue_kind: vendor.venueKind || venueKind(vendor),
      secondary: vendor.secondary ? 1 : 0,
    });
  }

  const packages = new Map();
  for (const pkg of catalog.packages) {
    if (pkg.reviewStatus !== "approved") continue;
    const source = sources.get(pkg.sourceId);
    upsertPackage(packages, {
      id: pkg.id,
      vendor_slug: pkg.vendorSlug,
      package_key: pkg.key,
      name: pkg.name,
      name_zh: pkg.nameZh ?? null,
      amount: pkg.amount,
      currency: pkg.currency,
      unit: pkg.unit,
      basis: pkg.basis,
      from_price: pkg.fromPrice ? 1 : 0,
      pax_per_table: pkg.paxPerTable ?? null,
      min_tables: pkg.minTables ?? null,
      max_tables: pkg.maxTables ?? null,
      min_pax: pkg.minPax ?? null,
      max_pax: pkg.maxPax ?? null,
      inclusions_json: JSON.stringify(pkg.inclusions || []),
      valid_from: pkg.validFrom ?? null,
      valid_until: pkg.validUntil ?? null,
      tax_note: pkg.taxNote ?? null,
      notes: pkg.notes ?? null,
      tags_json: JSON.stringify(pkg.tags || []),
      stale: pkg.stale ? 1 : 0,
      stale_reason: pkg.staleReason ?? null,
      review_status: pkg.reviewStatus,
      source_id: pkg.sourceId,
      source_url: pkg.sourceUrl,
      source_name: source?.name || SOURCE_NAMES[pkg.sourceId] || pkg.sourceId,
      retrieved_at: (pkg.observedAt || source?.retrieved_at || "").slice(0, 10),
      snapshot_sha: pkg.snapshotSha,
    });
  }

  for (const pkg of compiled.packages || []) {
    if (!pkg.sourceUrl || !pkg.sourceName || !pkg.observedAt) {
      throw new Error(`compiled package ${pkg.id} is missing source columns`);
    }
    upsertPackage(packages, {
      id: pkg.id,
      vendor_slug: pkg.vendorSlug,
      package_key: pkg.key,
      name: pkg.name,
      name_zh: null,
      amount: pkg.amount,
      currency: pkg.currency || "MYR",
      unit: pkg.unit,
      basis: pkg.basis,
      from_price: pkg.fromPrice ? 1 : 0,
      pax_per_table: null,
      min_tables: null,
      max_tables: null,
      min_pax: null,
      max_pax: null,
      inclusions_json: JSON.stringify(pkg.inclusions || []),
      valid_from: null,
      valid_until: null,
      tax_note: pkg.taxNote || null,
      notes: pkg.notes || null,
      tags_json: JSON.stringify(pkg.tags || []),
      stale: 0,
      stale_reason: null,
      review_status: "imported",
      source_id: pkg.sourceId,
      source_url: pkg.sourceUrl,
      source_name: pkg.sourceName,
      retrieved_at: pkg.observedAt,
      snapshot_sha: null,
      price_as_published: pkg.priceAsPublished,
      provisional: pkg.provisional ? 1 : 0,
      secondary: pkg.secondary ? 1 : 0,
      brochure_year: pkg.brochureYear || null,
    });
  }

  const photos = readJson(join(root, "data", "photos.json")).map((photo) => ({
    id: photo.id,
    file_name: photo.file,
    page_url: photo.pageUrl,
    image_url: photo.imageUrl,
    author: photo.author,
    licence: photo.licence,
    licence_url: photo.licenceUrl,
    caption: photo.caption,
    r2_key: `editorial/${photo.file}`,
  }));

  const payload = {
    generatedAt: new Date().toISOString(),
    sources: [...sources.values()],
    vendors: [...vendors.values()],
    packages: [...packages.values()],
    photos,
    churchFees: compiled.churchFees || [],
    capacities: compiled.capacities || [],
  };

  mkdirSync(join(root, "data"), { recursive: true });
  writeFileSync(join(root, "data", "d1.json"), JSON.stringify(payload, null, 2));

  const lines = [
    "-- Idempotent seed. Safe to re-run. Upserts by primary key.",
    "PRAGMA foreign_keys = ON;",
  ];
  for (const row of payload.sources) {
    lines.push(
      `INSERT INTO sources (id, name, url, retrieved_at, sha256, bytes, http_status, robots_notes) VALUES (${sql(row.id)}, ${sql(row.name)}, ${sql(row.url)}, ${sql(row.retrieved_at)}, ${sql(row.sha256)}, ${sql(row.bytes)}, ${sql(row.http_status)}, ${sql(row.robots_notes)}) ON CONFLICT(id) DO UPDATE SET name=excluded.name, url=excluded.url, retrieved_at=excluded.retrieved_at, sha256=excluded.sha256, bytes=excluded.bytes, http_status=excluded.http_status, robots_notes=excluded.robots_notes;`,
    );
  }
  for (const row of payload.vendors) {
    lines.push(
      `INSERT INTO vendors (slug, name, category, area_slug, city, website, phone, email, summary_en, summary_zh, capacity_note_en, capacity_note_zh, venue_kind, secondary) VALUES (${sql(row.slug)}, ${sql(row.name)}, ${sql(row.category)}, ${sql(row.area_slug)}, ${sql(row.city)}, ${sql(row.website)}, ${sql(row.phone)}, ${sql(row.email)}, ${sql(row.summary_en)}, ${sql(row.summary_zh)}, ${sql(row.capacity_note_en)}, ${sql(row.capacity_note_zh)}, ${sql(row.venue_kind)}, ${sql(row.secondary || 0)}) ON CONFLICT(slug) DO UPDATE SET name=excluded.name, category=excluded.category, area_slug=excluded.area_slug, city=excluded.city, website=excluded.website, phone=excluded.phone, email=excluded.email, summary_en=excluded.summary_en, summary_zh=excluded.summary_zh, capacity_note_en=excluded.capacity_note_en, capacity_note_zh=excluded.capacity_note_zh, venue_kind=excluded.venue_kind, secondary=excluded.secondary;`,
    );
  }
  for (const row of payload.packages) {
    lines.push(
      `INSERT INTO packages (id, vendor_slug, package_key, name, name_zh, amount, currency, unit, basis, from_price, pax_per_table, min_tables, max_tables, min_pax, max_pax, inclusions_json, valid_from, valid_until, tax_note, notes, tags_json, stale, stale_reason, review_status, source_id, source_url, source_name, retrieved_at, snapshot_sha, price_as_published, provisional, secondary, brochure_year) VALUES (${sql(row.id)}, ${sql(row.vendor_slug)}, ${sql(row.package_key)}, ${sql(row.name)}, ${sql(row.name_zh)}, ${sql(row.amount)}, ${sql(row.currency)}, ${sql(row.unit)}, ${sql(row.basis)}, ${sql(row.from_price)}, ${sql(row.pax_per_table)}, ${sql(row.min_tables)}, ${sql(row.max_tables)}, ${sql(row.min_pax)}, ${sql(row.max_pax)}, ${sql(row.inclusions_json)}, ${sql(row.valid_from)}, ${sql(row.valid_until)}, ${sql(row.tax_note)}, ${sql(row.notes)}, ${sql(row.tags_json)}, ${sql(row.stale)}, ${sql(row.stale_reason)}, ${sql(row.review_status)}, ${sql(row.source_id)}, ${sql(row.source_url)}, ${sql(row.source_name)}, ${sql(row.retrieved_at)}, ${sql(row.snapshot_sha)}, ${sql(row.price_as_published ?? null)}, ${sql(row.provisional || 0)}, ${sql(row.secondary || 0)}, ${sql(row.brochure_year ?? null)}) ON CONFLICT(id) DO UPDATE SET vendor_slug=excluded.vendor_slug, package_key=excluded.package_key, name=excluded.name, name_zh=excluded.name_zh, amount=excluded.amount, currency=excluded.currency, unit=excluded.unit, basis=excluded.basis, from_price=excluded.from_price, pax_per_table=excluded.pax_per_table, min_tables=excluded.min_tables, max_tables=excluded.max_tables, min_pax=excluded.min_pax, max_pax=excluded.max_pax, inclusions_json=excluded.inclusions_json, valid_from=excluded.valid_from, valid_until=excluded.valid_until, tax_note=excluded.tax_note, notes=excluded.notes, tags_json=excluded.tags_json, stale=excluded.stale, stale_reason=excluded.stale_reason, review_status=excluded.review_status, source_id=excluded.source_id, source_url=excluded.source_url, source_name=excluded.source_name, retrieved_at=excluded.retrieved_at, snapshot_sha=excluded.snapshot_sha, price_as_published=excluded.price_as_published, provisional=excluded.provisional, secondary=excluded.secondary, brochure_year=excluded.brochure_year;`,
    );
  }
  for (const row of payload.photos) {
    lines.push(
      `INSERT INTO photos (id, file_name, page_url, image_url, author, licence, licence_url, caption, r2_key) VALUES (${sql(row.id)}, ${sql(row.file_name)}, ${sql(row.page_url)}, ${sql(row.image_url)}, ${sql(row.author)}, ${sql(row.licence)}, ${sql(row.licence_url)}, ${sql(row.caption)}, ${sql(row.r2_key)}) ON CONFLICT(id) DO UPDATE SET file_name=excluded.file_name, page_url=excluded.page_url, image_url=excluded.image_url, author=excluded.author, licence=excluded.licence, licence_url=excluded.licence_url, caption=excluded.caption, r2_key=excluded.r2_key;`,
    );
  }
  for (const row of payload.churchFees) {
    lines.push(
      `INSERT INTO church_fees (id, authority, item, price_as_published, applies_to, tax_note, source_url, source_name, retrieved_at, notes) VALUES (${sql(row.id)}, ${sql(row.authority)}, ${sql(row.item)}, ${sql(row.priceAsPublished)}, ${sql(row.appliesTo)}, ${sql(row.taxNote)}, ${sql(row.sourceUrl)}, ${sql(row.sourceName)}, ${sql(row.retrievedAt)}, ${sql(row.notes)}) ON CONFLICT(id) DO UPDATE SET authority=excluded.authority, item=excluded.item, price_as_published=excluded.price_as_published, applies_to=excluded.applies_to, tax_note=excluded.tax_note, source_url=excluded.source_url, source_name=excluded.source_name, retrieved_at=excluded.retrieved_at, notes=excluded.notes;`,
    );
  }
  for (const row of payload.capacities) {
    lines.push(
      `INSERT INTO capacities (id, venue, space, location, capacity_as_published, setup, source_url, source_name, retrieved_at, notes) VALUES (${sql(row.id)}, ${sql(row.venue)}, ${sql(row.space)}, ${sql(row.location)}, ${sql(row.capacityAsPublished)}, ${sql(row.setup)}, ${sql(row.sourceUrl)}, ${sql(row.sourceName)}, ${sql(row.retrievedAt)}, ${sql(row.notes)}) ON CONFLICT(id) DO UPDATE SET venue=excluded.venue, space=excluded.space, location=excluded.location, capacity_as_published=excluded.capacity_as_published, setup=excluded.setup, source_url=excluded.source_url, source_name=excluded.source_name, retrieved_at=excluded.retrieved_at, notes=excluded.notes;`,
    );
  }
  writeFileSync(join(root, "migrations", "seed.sql"), `${lines.join("\n")}\n`);
  console.log(
    `synced sources ${payload.sources.length} vendors ${payload.vendors.length} packages ${payload.packages.length} photos ${payload.photos.length} signed ${signedCount}`,
  );
}

main();
