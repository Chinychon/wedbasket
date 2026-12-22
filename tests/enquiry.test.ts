import assert from "node:assert/strict";
import { test } from "node:test";
import { normaliseWhatsApp, parseEnquiry, whatsAppMessage } from "../src/lib/enquiry.ts";

const TODAY = "2026-12-22";

function form(values: Record<string, string>) {
  const base: Record<string, string> = { locale: "en", name: "Mei Ling", whatsapp: "012-345 6789", consent: "yes" };
  const all = { ...base, ...values };
  return (key: string) => all[key] ?? "";
}

test("Malaysian local numbers become +60", () => {
  assert.equal(normaliseWhatsApp("012-345 6789"), "+60123456789");
  assert.equal(normaliseWhatsApp("60 12 345 6789"), "+60123456789");
  assert.equal(normaliseWhatsApp("+65 8123 4567"), "+6581234567");
  assert.equal(normaliseWhatsApp("0065 8123 4567"), "+6581234567");
  assert.equal(normaliseWhatsApp("12345"), null);
  assert.equal(normaliseWhatsApp(""), null);
});

test("a minimal enquiry is accepted and cleaned", () => {
  const result = parseEnquiry(form({ name: "  Mei   Ling ", vendor: "hao-xiang-chi-pudu", path: "/en/enquire" }), TODAY);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.spam, false);
  assert.equal(result.value.name, "Mei Ling");
  assert.equal(result.value.whatsapp, "+60123456789");
  assert.equal(result.value.vendorSlug, "hao-xiang-chi-pudu");
  assert.equal(result.value.eventDate, null);
  assert.equal(result.value.guests, null);
});

test("missing consent, bad number and past date are reported together", () => {
  const result = parseEnquiry(form({ consent: "", whatsapp: "123", date: "2026-01-01" }), TODAY);
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.deepEqual(result.errors.sort(), ["consent", "date", "whatsapp"]);
});

test("impossible dates and numbers are rejected", () => {
  for (const date of ["2027-02-30", "27-01-01", "2040-01-01"]) {
    const result = parseEnquiry(form({ date }), TODAY);
    assert.equal(result.ok, false, date);
  }
  assert.equal(parseEnquiry(form({ tables: "2.5" }), TODAY).ok, false);
  assert.equal(parseEnquiry(form({ guests: "-4" }), TODAY).ok, false);
  assert.equal(parseEnquiry(form({ tables: "30", guests: "300", date: "2027-06-12" }), TODAY).ok, true);
});

test("an odd vendor value is dropped, not stored", () => {
  const result = parseEnquiry(form({ vendor: "<script>" }), TODAY);
  assert.equal(result.ok && result.value.vendorSlug, null);
});

test("a filled honeypot is flagged as spam", () => {
  const result = parseEnquiry(form({ company: "Acme" }), TODAY);
  assert.equal(result.ok && result.spam, true);
});

test("the WhatsApp text carries the reference and leaves blanks out", () => {
  const text = whatsAppMessage({ name: "Mei Ling", eventDate: null, guests: null, tables: 30, budget: null, notes: null }, "Hao Xiang Chi", "WB-1A2B3C4D");
  assert.equal(text, "WedBasket enquiry WB-1A2B3C4D\nHao Xiang Chi\nMei Ling\n30 tables");
});
