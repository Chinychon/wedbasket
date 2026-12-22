"use client";

import { useState } from "react";
import { copy } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export function EnquireForm({ locale, venue }: { locale: Locale; venue?: string }) {
  const t = copy(locale);
  const [sent, setSent] = useState(false);
  return (
    <form
      className="form"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      {venue ? <p className="note">{venue}</p> : null}
      <p className="preview-banner">{t.previewNote}</p>
      {sent ? <p className="ok">{t.sent}</p> : null}
      <label className="field">
        {t.name}
        <input name="name" required />
      </label>
      <label className="field">
        {t.phone}
        <input name="phone" inputMode="tel" />
      </label>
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
        <textarea name="notes" rows={4} />
      </label>
      <button className="btn seal" type="submit">
        {t.send}
      </button>
    </form>
  );
}
