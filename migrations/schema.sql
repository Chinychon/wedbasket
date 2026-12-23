-- WedBasket D1 schema. Binding name: DB. Database name: wedbasket.
-- Prices are stored exactly as published. A missing amount stays NULL.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS sources (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  retrieved_at TEXT NOT NULL,
  sha256 TEXT,
  bytes INTEGER,
  http_status INTEGER,
  robots_notes TEXT
);

CREATE TABLE IF NOT EXISTS vendors (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  area_slug TEXT NOT NULL,
  city TEXT NOT NULL,
  website TEXT,
  phone TEXT,
  email TEXT,
  summary_en TEXT,
  summary_zh TEXT,
  capacity_note_en TEXT,
  capacity_note_zh TEXT,
  venue_kind TEXT,
  secondary INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS packages (
  id TEXT PRIMARY KEY,
  vendor_slug TEXT NOT NULL,
  package_key TEXT NOT NULL,
  name TEXT NOT NULL,
  name_zh TEXT,
  amount REAL,
  currency TEXT NOT NULL DEFAULT 'MYR',
  unit TEXT NOT NULL,
  basis TEXT NOT NULL,
  from_price INTEGER NOT NULL DEFAULT 0,
  pax_per_table INTEGER,
  min_tables INTEGER,
  max_tables INTEGER,
  min_pax INTEGER,
  max_pax INTEGER,
  inclusions_json TEXT,
  valid_from TEXT,
  valid_until TEXT,
  tax_note TEXT,
  notes TEXT,
  tags_json TEXT,
  stale INTEGER NOT NULL DEFAULT 0,
  stale_reason TEXT,
  review_status TEXT NOT NULL,
  source_id TEXT NOT NULL,
  source_url TEXT NOT NULL,
  source_name TEXT NOT NULL,
  retrieved_at TEXT NOT NULL,
  snapshot_sha TEXT,
  price_as_published TEXT,
  provisional INTEGER NOT NULL DEFAULT 0,
  secondary INTEGER NOT NULL DEFAULT 0,
  brochure_year TEXT,
  FOREIGN KEY (vendor_slug) REFERENCES vendors(slug),
  FOREIGN KEY (source_id) REFERENCES sources(id)
);

CREATE TABLE IF NOT EXISTS church_fees (
  id TEXT PRIMARY KEY,
  authority TEXT NOT NULL,
  item TEXT NOT NULL,
  price_as_published TEXT NOT NULL,
  applies_to TEXT,
  tax_note TEXT,
  source_url TEXT NOT NULL,
  source_name TEXT NOT NULL,
  retrieved_at TEXT NOT NULL,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS capacities (
  id TEXT PRIMARY KEY,
  venue TEXT NOT NULL,
  space TEXT NOT NULL,
  location TEXT,
  capacity_as_published TEXT NOT NULL,
  setup TEXT,
  source_url TEXT NOT NULL,
  source_name TEXT NOT NULL,
  retrieved_at TEXT NOT NULL,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS photos (
  id TEXT PRIMARY KEY,
  file_name TEXT NOT NULL,
  page_url TEXT NOT NULL,
  image_url TEXT NOT NULL,
  author TEXT NOT NULL,
  licence TEXT NOT NULL,
  licence_url TEXT NOT NULL,
  caption TEXT NOT NULL,
  r2_key TEXT
);

CREATE INDEX IF NOT EXISTS idx_packages_vendor ON packages(vendor_slug);
CREATE INDEX IF NOT EXISTS idx_packages_source ON packages(source_id);
CREATE INDEX IF NOT EXISTS idx_vendors_area ON vendors(area_slug);
CREATE INDEX IF NOT EXISTS idx_vendors_category ON vendors(category);
