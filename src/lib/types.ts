export type { Locale } from "./locales";

export type Basis = "nett" | "plus_plus" | "plus" | "before_tax" | "as_printed";

export type PriceUnit = "per_table" | "per_person" | "package";

export type ReviewStatus = "approved" | "pending_review" | "rejected";

export type VendorFact = {
  en: string;
  zh: string;
  /** Exact words from the vendor's saved snapshot; the pipeline refuses a fact whose quote is missing. */
  quote: string;
  /** Listed as a perk for Marriott's wedding showcase rather than as a standing offer. */
  showcase?: boolean;
};

export type Vendor = {
  slug: string;
  name: string;
  category: "banquet" | "bridal";
  areaSlug: string;
  city: string;
  website: string;
  phone?: string;
  email?: string;
  summaryEn: string;
  summaryZh: string;
  capacityNoteEn?: string;
  capacityNoteZh?: string;
  sourceIds: string[];
  venueKind?: "hotel" | "restaurant" | "studio" | "car" | "gift" | "tea";
  secondary?: boolean;
  facts?: VendorFact[];
};

export type PackagePrice = {
  id: string;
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
  observedAt: string;
  sourceId: string;
  sourceUrl: string;
  snapshotSha: string;
  reviewStatus: ReviewStatus;
  reviewerNote?: string;
  stale: boolean;
  staleReason?: string;
  taxNote?: string;
  notes?: string;
  tags: string[];
  priceAsPublished?: string;
  rangeLow?: number | null;
  rangeHigh?: number | null;
  currencyPrinted?: boolean;
  unitAsPublished?: string;
  sourceName?: string;
  provisional?: boolean;
  secondary?: boolean;
  brochureYear?: string;
};

export type SourceRecord = {
  id: string;
  url: string;
  fetchedAt: string;
  sha256: string;
  bytes: number;
  status: number;
  robotsNotes: string;
};

export type SkippedSource = {
  id: string;
  url?: string;
  reason: string;
};

export type Catalog = {
  generatedAt: string;
  asOf: string;
  staleAfterMonths: number;
  vendors: Vendor[];
  packages: PackagePrice[];
  sources: SourceRecord[];
  skipped: SkippedSource[];
  issues: { level: "error" | "warning"; message: string }[];
};
