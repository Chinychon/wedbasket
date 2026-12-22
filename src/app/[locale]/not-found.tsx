"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { copy } from "@/lib/i18n";

// Rendered for notFound() inside a locale, e.g. /en/vendors/unknown-hotel.
export default function NotFound() {
  const locale = (usePathname() ?? "").startsWith("/zh") ? "zh" : "en";
  const t = copy(locale);
  return (
    <div className="wrap page-hero empty-state">
      <p className="kicker">404</p>
      <h1>{t.notFoundTitle}</h1>
      <p className="lede-muted">{t.notFoundBody}</p>
      <p className="inline-actions">
        <Link className="btn seal" href={`/${locale}/banquets`}>
          {t.allBanquets}
        </Link>
        <Link className="btn line" href={`/${locale}`}>
          WedBasket
        </Link>
      </p>
    </div>
  );
}
