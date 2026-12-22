-- Idempotent WedBasket enquiry schema. Safe to re-run. Binding: DB.
CREATE TABLE IF NOT EXISTS enquiries (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  details TEXT,
  page TEXT,
  locale TEXT,
  referrer TEXT,
  subject_slug TEXT,
  vendor_slug TEXT,
  package_id TEXT,
  event_date TEXT,
  guests INTEGER,
  tables_count INTEGER,
  budget TEXT,
  gclid TEXT,
  gbraid TEXT,
  wbraid TEXT,
  gad_campaignid TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_term TEXT,
  utm_content TEXT,
  landing_page TEXT,
  ad_click_at TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  notified_at TEXT,
  is_preview INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS enquiries_created_at_idx ON enquiries(created_at);

CREATE TABLE IF NOT EXISTS enquiry_rate (
  ip TEXT NOT NULL,
  window_start INTEGER NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (ip, window_start)
);
