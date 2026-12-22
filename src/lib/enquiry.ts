// Enquiry parsing and validation. Pure functions with no imports, so the
// node:test suite can load this file directly (see tests/enquiry.test.ts).

export type EnquiryField = "name" | "whatsapp" | "date" | "guests" | "tables" | "budget" | "notes" | "consent";

export type EnquiryInput = {
  locale: "en" | "zh";
  vendorSlug: string | null;
  name: string;
  whatsapp: string;
  eventDate: string | null;
  guests: number | null;
  tables: number | null;
  budget: string | null;
  notes: string | null;
  sourcePath: string | null;
};

export type ParseResult =
  | { ok: true; value: EnquiryInput; spam: boolean }
  | { ok: false; errors: EnquiryField[]; locale: "en" | "zh" };

type Getter = (key: string) => string;

const LIMITS = { name: 120, budget: 120, notes: 2000, vendor: 80, path: 300 };

function clip(value: string, max: number): string {
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

/**
 * Normalise a phone number to "+<digits>". A Malaysian local number written
 * with a leading 0 ("012-345 6789") becomes +60…; "60…" becomes "+60…".
 * Returns null when the result is not a plausible E.164 number.
 */
export function normaliseWhatsApp(raw: string): string | null {
  const trimmed = raw.trim();
  let digits = trimmed.replace(/\D/g, "");
  if (!digits) return null;
  if (trimmed.startsWith("+")) {
    // already international
  } else if (digits.startsWith("00")) {
    digits = digits.slice(2);
  } else if (digits.startsWith("0")) {
    digits = `60${digits.slice(1)}`;
  }
  if (digits.length < 8 || digits.length > 15) return null;
  return `+${digits}`;
}

function wholeNumber(raw: string, min: number, max: number): number | null | "bad" {
  if (!raw.trim()) return null;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) return "bad";
  return value;
}

function weddingDate(raw: string, today: string): string | null | "bad" {
  const value = raw.trim();
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "bad";
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return "bad";
  const limit = new Date(`${today}T00:00:00Z`);
  limit.setUTCFullYear(limit.getUTCFullYear() + 5);
  if (value < today || parsed > limit) return "bad";
  return value;
}

/**
 * Validate a submitted enquiry. `today` is the server's date (YYYY-MM-DD),
 * passed in so tests are deterministic.
 */
export function parseEnquiry(get: Getter, today: string): ParseResult {
  const locale = get("locale") === "zh" ? "zh" : "en";
  const errors: EnquiryField[] = [];

  const name = clip(get("name"), LIMITS.name);
  if (name.length < 2) errors.push("name");

  const whatsapp = normaliseWhatsApp(get("whatsapp"));
  if (!whatsapp) errors.push("whatsapp");

  const eventDate = weddingDate(get("date"), today);
  if (eventDate === "bad") errors.push("date");

  const guests = wholeNumber(get("guests"), 1, 5000);
  if (guests === "bad") errors.push("guests");

  const tables = wholeNumber(get("tables"), 1, 500);
  if (tables === "bad") errors.push("tables");

  const budget = clip(get("budget"), LIMITS.budget) || null;
  const notes = get("notes").trim().slice(0, LIMITS.notes) || null;

  if (get("consent") !== "yes") errors.push("consent");

  if (errors.length) return { ok: false, errors, locale };

  const vendor = get("vendor").trim();
  const vendorSlug = /^[a-z0-9-]{1,80}$/.test(vendor) ? vendor : null;
  const path = get("path").trim();
  const sourcePath = path.startsWith("/") ? path.slice(0, LIMITS.path) : null;

  return {
    ok: true,
    // A filled honeypot means a bot. The caller pretends it worked and saves nothing.
    spam: get("company").trim() !== "",
    value: {
      locale,
      vendorSlug,
      name,
      whatsapp: whatsapp!,
      eventDate: eventDate as string | null,
      guests: guests as number | null,
      tables: tables as number | null,
      budget,
      notes,
      sourcePath,
    },
  };
}

/** The text pre-filled into the desk's WhatsApp chat. */
export function whatsAppMessage(input: Pick<EnquiryInput, "name" | "eventDate" | "guests" | "tables" | "budget" | "notes">, venue: string | null, ref: string): string {
  return [
    `WedBasket enquiry ${ref}`,
    venue ?? "",
    input.name,
    input.eventDate ?? "",
    input.guests ? `${input.guests} guests` : "",
    input.tables ? `${input.tables} tables` : "",
    input.budget ?? "",
    input.notes ?? "",
  ]
    .filter(Boolean)
    .join("\n");
}
