"use server";

import { vendorBySlug } from "@/lib/catalog";
import { parseEnquiry, whatsAppMessage, type EnquiryField } from "@/lib/enquiry";
import { saveEnquiry } from "@/lib/enquiries-store";

export type EnquiryState =
  | { status: "idle" }
  | { status: "invalid"; errors: EnquiryField[]; values: Record<string, string> }
  | { status: "failed"; reason: "rate_limited" | "unavailable"; values: Record<string, string> }
  | { status: "sent"; ref: string; message: string };

/**
 * Server action for the enquiry form (used with useActionState).
 * Nothing the couple typed is put in a URL: the result comes back as state.
 */
export async function sendEnquiry(_previous: EnquiryState, formData: FormData): Promise<EnquiryState> {
  const get = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };
  // Sent back on an error so the form can refill itself (React resets it after an action).
  const values = Object.fromEntries(
    ["name", "whatsapp", "date", "guests", "tables", "budget", "notes", "consent"].map((key) => [key, get(key).slice(0, 2000)]),
  );
  const today = new Date().toISOString().slice(0, 10);
  const parsed = parseEnquiry(get, today);
  if (!parsed.ok) return { status: "invalid", errors: parsed.errors, values };

  const venue = parsed.value.vendorSlug ? vendorBySlug(parsed.value.vendorSlug) : undefined;
  const input = { ...parsed.value, vendorSlug: venue ? venue.slug : null };

  if (parsed.spam) {
    return { status: "sent", ref: "WB-OK", message: whatsAppMessage(input, venue?.name ?? null, "") };
  }

  const result = await saveEnquiry(input);
  if (!result.saved) return { status: "failed", reason: result.reason, values };
  const ref = `WB-${result.id.slice(0, 8).toUpperCase()}`;
  return { status: "sent", ref, message: whatsAppMessage(input, venue?.name ?? null, ref) };
}
