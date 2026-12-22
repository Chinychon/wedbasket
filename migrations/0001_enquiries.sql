-- Couple enquiries from /[locale]/enquire. Cloudflare D1 (SQLite).
-- Apply with: npm run db:migrate:local  /  npm run db:migrate:remote
--
-- One row per enquiry. The site only ever INSERTs and does a rate-limit COUNT;
-- nothing reads enquiries back to the browser. The desk reads them with
-- `wrangler d1 execute` or the Cloudflare dashboard, and moves `status` along.

CREATE TABLE IF NOT EXISTS enquiries (
  id            TEXT PRIMARY KEY,                          -- random UUID, safe to quote to a couple
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  locale        TEXT NOT NULL CHECK (locale IN ('en', 'zh')),
  vendor_slug   TEXT CHECK (vendor_slug IS NULL OR length(vendor_slug) BETWEEN 1 AND 80),
  name          TEXT NOT NULL CHECK (length(name) BETWEEN 2 AND 120),
  whatsapp      TEXT NOT NULL CHECK (length(whatsapp) BETWEEN 8 AND 16 AND whatsapp GLOB '+[0-9]*'),
  event_date    TEXT CHECK (event_date IS NULL OR event_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  guests        INTEGER CHECK (guests IS NULL OR guests BETWEEN 1 AND 5000),
  tables        INTEGER CHECK (tables IS NULL OR tables BETWEEN 1 AND 500),
  budget        TEXT CHECK (budget IS NULL OR length(budget) <= 120),
  notes         TEXT CHECK (notes IS NULL OR length(notes) <= 2000),
  consent_at    TEXT NOT NULL,                             -- when the couple agreed to be introduced
  source_path   TEXT CHECK (source_path IS NULL OR length(source_path) <= 300),
  status        TEXT NOT NULL DEFAULT 'new'
                CHECK (status IN ('new', 'contacted', 'introduced', 'closed', 'spam')),
  status_note   TEXT
);

-- Desk inbox: newest first, optionally per venue or per status.
CREATE INDEX IF NOT EXISTS enquiries_created_at_idx ON enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS enquiries_vendor_created_idx ON enquiries (vendor_slug, created_at DESC);
CREATE INDEX IF NOT EXISTS enquiries_status_created_idx ON enquiries (status, created_at DESC);
-- Rate limit lookup: recent rows for one number.
CREATE INDEX IF NOT EXISTS enquiries_whatsapp_created_idx ON enquiries (whatsapp, created_at DESC);
