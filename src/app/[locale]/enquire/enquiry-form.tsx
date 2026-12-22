"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { sendEnquiry, type EnquiryState } from "./actions";
import { track } from "@/components/track";
import { copy, fill } from "@/lib/i18n";
import type { EnquiryField } from "@/lib/enquiry";
import type { Locale } from "@/lib/types";

const initial: EnquiryState = { status: "idle" };

export function EnquiryForm({ locale, vendor, desk }: { locale: Locale; vendor: string; desk: string }) {
  const t = copy(locale);
  const [state, action, pending] = useActionState(sendEnquiry, initial);
  const summary = useRef<HTMLDivElement>(null);
  const errors = new Set<EnquiryField>(state.status === "invalid" ? state.errors : []);
  const values: Record<string, string> = state.status === "invalid" || state.status === "failed" ? state.values : {};
  const prior = (key: string) => values[key] ?? "";

  useEffect(() => {
    if (state.status === "sent") track("enquiry_submitted", { vendor: vendor || null, locale });
    if (state.status === "invalid" || state.status === "failed") {
      track("enquiry_rejected", { reason: state.status === "failed" ? state.reason : state.errors.join(",") });
    }
    if (state.status !== "idle") summary.current?.focus();
  }, [state, vendor, locale]);

  if (state.status === "sent") {
    const wa = desk ? `https://wa.me/${desk}?text=${encodeURIComponent(state.message)}` : "";
    return (
      <div className="done glass" ref={summary} tabIndex={-1} role="status">
        <p className="kicker">WedBasket</p>
        <h2>{t.sentTitle}</h2>
        <p>{fill(t.sentBody, { ref: state.ref })}</p>
        {wa ? (
          <>
            <p className="muted">{t.sentChat}</p>
            <p>
              <a className="btn seal" href={wa} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_clicked", { place: "enquiry_sent" })}>
                {t.chat}
              </a>
            </p>
          </>
        ) : null}
        <p>
          <Link href={`/${locale}/banquets`}>{t.compare}</Link>
        </p>
      </div>
    );
  }

  const fieldError = (field: EnquiryField) =>
    errors.has(field) ? (
      <span className="field-error" id={`${field}-error`}>
        {t.errors[field]}
      </span>
    ) : null;
  const describe = (field: EnquiryField) => (errors.has(field) ? `${field}-error` : undefined);

  return (
    <form className="form" action={action} noValidate key={state.status === "idle" ? "idle" : JSON.stringify(values)}>
      <div ref={summary} tabIndex={-1} aria-live="polite">
        {state.status === "invalid" ? <p className="form-alert">{t.errorTitle}</p> : null}
        {state.status === "failed" ? <p className="form-alert">{state.reason === "rate_limited" ? t.rateLimited : t.unavailable}</p> : null}
      </div>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="vendor" value={vendor} />
      <input type="hidden" name="path" value={`/${locale}/enquire`} />
      {/* Honeypot: hidden from people, tempting to bots. */}
      <div className="hp" aria-hidden="true">
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="form-grid">
        <label className="field">
          <span>{t.name}</span>
          <input name="name" defaultValue={prior("name")} required autoComplete="name" maxLength={120} aria-invalid={errors.has("name") || undefined} aria-describedby={describe("name")} />
          {fieldError("name")}
        </label>
        <label className="field">
          <span>{t.wa}</span>
          <input
            name="whatsapp"
            required
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+60 12 345 6789"
            maxLength={24}
            aria-invalid={errors.has("whatsapp") || undefined}
            aria-describedby={describe("whatsapp")}
          />
          {fieldError("whatsapp")}
        </label>
        <label className="field">
          <span>
            {t.date} <small>{t.optional}</small>
          </span>
          <input name="date" defaultValue={prior("date")} type="date" aria-invalid={errors.has("date") || undefined} aria-describedby={describe("date")} />
          {fieldError("date")}
        </label>
        <label className="field">
          <span>
            {t.tables} <small>{t.optional}</small>
          </span>
          <input name="tables" defaultValue={prior("tables")} type="number" inputMode="numeric" min={1} max={500} aria-invalid={errors.has("tables") || undefined} aria-describedby={describe("tables")} />
          {fieldError("tables")}
        </label>
        <label className="field">
          <span>
            {t.guests} <small>{t.optional}</small>
          </span>
          <input name="guests" defaultValue={prior("guests")} type="number" inputMode="numeric" min={1} max={5000} aria-invalid={errors.has("guests") || undefined} aria-describedby={describe("guests")} />
          {fieldError("guests")}
        </label>
        <label className="field">
          <span>
            {t.budget} <small>{t.optional}</small>
          </span>
          <input name="budget" defaultValue={prior("budget")} maxLength={120} placeholder={locale === "zh" ? "例如每席 RM3,000" : "e.g. RM3,000 a table"} />
        </label>
        <label className="field wide">
          <span>
            {t.notes} <small>{t.optional}</small>
          </span>
          <textarea name="notes" defaultValue={prior("notes")} rows={4} maxLength={2000} />
        </label>
      </div>
      <label className="consent">
        <input type="checkbox" name="consent" value="yes" required defaultChecked={prior("consent") === "yes"} aria-invalid={errors.has("consent") || undefined} aria-describedby={describe("consent")} />
        <span>
          {t.consent} <Link href={`/${locale}/privacy`}>{t.privacyLink}</Link>
        </span>
      </label>
      {fieldError("consent")}
      <div>
        <button className="btn seal" type="submit" disabled={pending}>
          {pending ? t.sending : t.send}
        </button>
      </div>
    </form>
  );
}
