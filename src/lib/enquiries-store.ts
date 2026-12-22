import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { EnquiryInput } from "./enquiry";

/** Most enquiries one WhatsApp number may send in RATE_WINDOW_MINUTES. */
export const RATE_LIMIT = 3;
const RATE_WINDOW_MINUTES = 10;

export type SaveResult = { saved: true; id: string } | { saved: false; reason: "rate_limited" | "unavailable" };

async function database(): Promise<D1Database | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return (env as CloudflareEnv).DB ?? null;
  } catch {
    return null;
  }
}

/**
 * Store one enquiry in D1 (binding DB, schema in migrations/0001_enquiries.sql).
 * Locally, `next dev` gets a SQLite-backed D1 from wrangler via
 * initOpenNextCloudflareForDev() in next.config.ts. Run `npm run db:migrate:local` once.
 */
export async function saveEnquiry(input: EnquiryInput): Promise<SaveResult> {
  const db = await database();
  if (!db) return { saved: false, reason: "unavailable" };
  try {
    const since = new Date(Date.now() - RATE_WINDOW_MINUTES * 60_000).toISOString();
    const recent = await db
      .prepare("SELECT COUNT(*) AS n FROM enquiries WHERE whatsapp = ?1 AND created_at >= ?2")
      .bind(input.whatsapp, since)
      .first<{ n: number }>();
    if ((recent?.n ?? 0) >= RATE_LIMIT) return { saved: false, reason: "rate_limited" };

    const id = crypto.randomUUID();
    await db
      .prepare(
        `INSERT INTO enquiries
           (id, locale, vendor_slug, name, whatsapp, event_date, guests, tables, budget, notes, consent_at, source_path)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)`,
      )
      .bind(
        id,
        input.locale,
        input.vendorSlug,
        input.name,
        input.whatsapp,
        input.eventDate,
        input.guests,
        input.tables,
        input.budget,
        input.notes,
        new Date().toISOString(),
        input.sourcePath,
      )
      .run();
    return { saved: true, id };
  } catch (error) {
    console.error("enquiry insert failed", error);
    return { saved: false, reason: "unavailable" };
  }
}
