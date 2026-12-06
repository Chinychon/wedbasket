"use server";

import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { redirect } from "next/navigation";

function digits(value: string): string {
  return value.replace(/[^\d+]/g, "");
}

export async function sendEnquiry(formData: FormData) {
  const locale = String(formData.get("locale") || "en");
  const name = String(formData.get("name") || "").trim();
  const whatsapp = digits(String(formData.get("whatsapp") || ""));
  const eventDate = String(formData.get("date") || "");
  const guests = Number(formData.get("guests") || 0) || null;
  const tables = Number(formData.get("tables") || 0) || null;
  const budget = String(formData.get("budget") || "").trim();
  const notes = String(formData.get("notes") || "").trim();
  const vendor = String(formData.get("vendor") || "").trim();
  if (name.length < 2 || whatsapp.replace(/\D/g, "").length < 8) {
    redirect(`/${locale}/enquire?error=1&vendor=${encodeURIComponent(vendor)}`);
  }
  const dir = join(process.cwd(), "data");
  mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(join(dir, "enquiries.sqlite"));
  db.exec(`CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL,
    locale TEXT,
    vendor_slug TEXT,
    name TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    event_date TEXT,
    guests INTEGER,
    tables INTEGER,
    budget TEXT,
    notes TEXT
  )`);
  db.prepare(
    `INSERT INTO enquiries (created_at, locale, vendor_slug, name, whatsapp, event_date, guests, tables, budget, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(new Date().toISOString(), locale, vendor, name, whatsapp, eventDate, guests, tables, budget, notes);
  db.close();
  const q = new URLSearchParams({ sent: "1", vendor, name, whatsapp, date: eventDate, guests: String(guests ?? ""), tables: String(tables ?? ""), budget, notes });
  redirect(`/${locale}/enquire?${q.toString()}`);
}
