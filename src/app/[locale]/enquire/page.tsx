import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sendEnquiry } from "./actions";
import { vendorBySlug } from "@/lib/catalog";
import { copy, isLocale } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return { title: locale === "zh" ? "查询档期" : "Enquire" };
}

export default async function Enquire({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const t = copy(locale);
  const query = await searchParams;
  const one = (key: string) => (Array.isArray(query[key]) ? query[key][0] : query[key]) ?? "";
  const vendor = one("vendor");
  const venue = vendor ? vendorBySlug(vendor) : undefined;
  const sent = one("sent") === "1";
  const message = [
    "WedBasket enquiry",
    venue ? venue.name : "",
    one("name"),
    one("whatsapp"),
    one("date"),
    one("guests") ? `${one("guests")} guests` : "",
    one("tables") ? `${one("tables")} tables` : "",
    one("budget"),
    one("notes"),
  ]
    .filter(Boolean)
    .join("\n");
  const desk = process.env.NEXT_PUBLIC_WHATSAPP_E164?.replace(/\D/g, "");
  const wa = desk ? `https://wa.me/${desk}?text=${encodeURIComponent(message)}` : "";
  return (
    <div className="wrap page-hero">
      <p className="kicker">WedBasket</p>
      <h1>{locale === "zh" ? "查询" : "Enquire"}</h1>
      <p style={{ maxWidth: "36rem", color: "var(--muted)" }}>
        {venue ? venue.name : locale === "zh" ? "告诉我们婚期、席数和预算。" : "Tell us the date, the number of tables, and the budget."}
      </p>
      {sent ? <p className="ok">{t.sent}</p> : null}
      {one("error") ? <p className="stale">{locale === "zh" ? "请留下姓名和有效的 WhatsApp 号码。" : "Add your name and a WhatsApp number."}</p> : null}
      <form className="form" action={sendEnquiry}>
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="vendor" value={vendor} />
        <label className="field">
          {t.name}
          <input name="name" required defaultValue={one("name")} />
        </label>
        <label className="field">
          {t.wa}
          <input name="whatsapp" required inputMode="tel" placeholder="+60" defaultValue={one("whatsapp")} />
        </label>
        <label className="field">
          {t.date}
          <input name="date" type="date" defaultValue={one("date")} />
        </label>
        <label className="field">
          {t.guests}
          <input name="guests" type="number" min={1} defaultValue={one("guests")} />
        </label>
        <label className="field">
          {t.tables}
          <input name="tables" type="number" min={1} defaultValue={one("tables")} />
        </label>
        <label className="field">
          {t.budget}
          <input name="budget" defaultValue={one("budget")} />
        </label>
        <label className="field">
          {t.notes}
          <textarea name="notes" rows={4} defaultValue={one("notes")} />
        </label>
        <button className="btn seal" type="submit">
          {t.send}
        </button>
      </form>
      {wa ? (
        <p>
          <a className="btn solid" href={wa}>
            {t.chat}
          </a>
        </p>
      ) : (
        <p className="note">{t.noChat}</p>
      )}
    </div>
  );
}
