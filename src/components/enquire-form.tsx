"use client";

import { useEffect, useRef, useState } from "react";
import { copy } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { track } from "./enquiry-analytics";

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: { sitekey: string; callback: (token: string) => void }) => string;
      reset: (id: string) => void;
    };
    __WEDBASKET_TURNSTILE__?: string;
  }
}

const ATTR_KEY = "wedbasket:ad-attribution:v1";

function readAttribution() {
  const params = new URLSearchParams(window.location.search);
  const keys = ["gclid", "gbraid", "wbraid", "gad_campaignid", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
  const fresh: Record<string, string> = {};
  for (const key of keys) {
    const value = params.get(key);
    if (value) fresh[key] = value;
  }
  if (Object.keys(fresh).length) {
    fresh.landing_page = window.location.pathname;
    fresh.ad_click_at = new Date().toISOString();
    localStorage.setItem(ATTR_KEY, JSON.stringify({ savedAt: Date.now(), values: fresh }));
    return fresh;
  }
  try {
    const saved = JSON.parse(localStorage.getItem(ATTR_KEY) || "null") as { savedAt: number; values: Record<string, string> } | null;
    if (saved && Date.now() - saved.savedAt < 90 * 24 * 60 * 60 * 1000) return saved.values;
  } catch {
    return {};
  }
  return {};
}

export function EnquireForm({ locale, venue }: { locale: Locale; venue?: string }) {
  const t = copy(locale);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [banner, setBanner] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const siteKey = useRef("");
  const token = useRef("");
  const widgetId = useRef("");
  const widget = useRef<HTMLDivElement>(null);
  const sending = useRef(false);
  const enquiryId = useRef("");
  const notes = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    enquiryId.current = crypto.randomUUID();
    readAttribution();
    // A venue page links here with #referrer=vendor:slug&venue=Name. Start the note with the venue.
    const asked = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("venue");
    if (asked && notes.current && !notes.current.value) {
      notes.current.value = locale === "zh" ? `想询问：${asked}。` : `I'd like to ask about ${asked}. `;
    }
    const key = window.__WEDBASKET_TURNSTILE__ || "";
    siteKey.current = key;
    if (!key) return;
    const render = () => {
      if (!widget.current || !window.turnstile || widgetId.current) return;
      widgetId.current = window.turnstile.render(widget.current, {
        sitekey: key,
        callback: (value) => {
          token.current = value;
        },
      });
    };
    if (window.turnstile) render();
    else {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = render;
      document.body.appendChild(script);
    }
  }, [locale]);

  if (status === "sent") {
    return (
      <div className="ok" role="status">
        <p>{t.sentLive}</p>
        {banner ? <p>{banner}</p> : null}
      </div>
    );
  }

  return (
    <form
      className="form"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        if (sending.current) return;
        const form = event.currentTarget;
        const data = new FormData(form);
        const name = String(data.get("name") || "").trim();
        const phone = String(data.get("phone") || "").trim();
        const nextErrors = [];
        if (name.length < 2) nextErrors.push("name");
        if (phone.replace(/\D/g, "").length < 8) nextErrors.push("phone");
        track("form_submit_attempted", { locale, page: window.location.pathname });
        if (nextErrors.length) {
          setErrors(nextErrors);
          setBanner(t.enquiryError);
          track("form_validation_failed", { fields: nextErrors, locale });
          return;
        }
        if (siteKey.current && !token.current) {
          setBanner(t.verifyError);
          track("inquiry_submit_failed", { reason: "no_verification_token", locale });
          return;
        }
        sending.current = true;
        setStatus("sending");
        setErrors([]);
        const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        const details = [
          venue ? `Venue: ${venue}` : "",
          data.get("date") ? `Date: ${data.get("date")}` : "",
          data.get("guests") ? `Guests: ${data.get("guests")}` : "",
          data.get("tables") ? `Tables: ${data.get("tables")}` : "",
          data.get("budget") ? `Budget: ${data.get("budget")}` : "",
          data.get("notes") ? String(data.get("notes")) : "",
        ]
          .filter(Boolean)
          .join("\n");
        try {
          const response = await fetch("/api/enquiry", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              id: enquiryId.current,
              name,
              phone,
              details,
              page: window.location.pathname,
              locale,
              company_website: data.get("company_website"),
              turnstileToken: token.current,
              referrer: hash.get("referrer") || "",
              vendor_slug: (hash.get("referrer") || "").startsWith("vendor:") ? (hash.get("referrer") || "").slice(7) : "",
              package_id: hash.get("package") || "",
              event_date: data.get("date"),
              guests: data.get("guests"),
              tables: data.get("tables"),
              budget: data.get("budget"),
              ...readAttribution(),
            }),
          });
          const payload = (await response.json()) as { ok?: boolean; preview?: boolean };
          if (response.status === 429) {
            setStatus("error");
            setBanner(t.rateError);
            track("inquiry_submit_failed", { reason: "rate_limited", status: 429, locale });
            return;
          }
          if (response.status === 403) {
            setStatus("error");
            setBanner(t.verifyError);
            track("inquiry_submit_failed", { reason: "verification", status: 403, locale });
            return;
          }
          if (!response.ok || !payload.ok) {
            setStatus("error");
            setBanner(t.enquiryError);
            track("inquiry_submit_failed", { reason: "server_error", status: response.status, locale });
            return;
          }
          setBanner(payload.preview ? t.previewStored : "");
          setStatus("sent");
          track("inquiry_submitted", { locale, page: window.location.pathname });
        } catch {
          setStatus("error");
          setBanner(t.enquiryError);
          track("inquiry_submit_failed", { reason: "network", locale });
        } finally {
          sending.current = false;
          if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
          token.current = "";
        }
      }}
    >
      {venue ? <p className="note">{venue}</p> : null}
      <p className="preview-banner preview-only">{t.previewNote}</p>
      <p className="note">{t.privacyLine}</p>
      {banner ? (
        <p className="stale" role="alert">
          {banner}
        </p>
      ) : null}
      <label className="field">
        {t.name}
        <input name="name" required minLength={2} autoComplete="name" aria-invalid={errors.includes("name")} />
      </label>
      {errors.includes("name") ? (
        <p className="stale" role="alert">
          {t.nameError}
        </p>
      ) : null}
      <label className="field">
        {t.phone}
        <input name="phone" required inputMode="tel" autoComplete="tel" aria-invalid={errors.includes("phone")} />
      </label>
      {errors.includes("phone") ? (
        <p className="stale" role="alert">
          {t.phoneError}
        </p>
      ) : null}
      <label className="field">
        {t.date}
        <input name="date" type="date" />
      </label>
      <label className="field">
        {t.guests}
        <input name="guests" type="number" min={1} />
      </label>
      <label className="field">
        {t.tables}
        <input name="tables" type="number" min={1} />
      </label>
      <label className="field">
        {t.budget}
        <input name="budget" />
      </label>
      <label className="field">
        {t.notes}
        <textarea ref={notes} name="notes" rows={4} maxLength={2000} />
      </label>
      <label className="hp" aria-hidden="true">
        Company website
        <input name="company_website" tabIndex={-1} autoComplete="off" />
      </label>
      <div ref={widget} />
      <button className="btn seal" type="submit" disabled={status === "sending"}>
        {status === "sending" ? t.sending : t.send}
      </button>
    </form>
  );
}
