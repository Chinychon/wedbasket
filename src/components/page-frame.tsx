"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { copy } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export function PageFrame({ locale, children }: { locale: Locale; children: ReactNode }) {
  const pathname = usePathname() || "";
  const home = pathname === `/${locale}` || pathname === `/${locale}/`;
  if (home) return children;
  const t = copy(locale);
  return (
    <div className="wrap ruled inner-page">
      <div className="inner-grid">
        <div className="inner-main">{children}</div>
        <aside className="side-panel">
          <p className="meta">{t.onThisPage}</p>
          <p>{t.frameNote}</p>
          <p>
            <Link className="btn seal" href={`/${locale}/enquire/`}>
              {t.frameEnquire}
            </Link>
          </p>
          <p>
            <Link href={`/${locale}/sources/`}>{t.seeSources}</Link>
          </p>
          <p>
            <Link href={`/${locale}/vendors/`}>{t.venueIndex}</Link>
          </p>
          <p>
            <Link href={`/${locale}/prices/`}>{t.priceIndex}</Link>
          </p>
        </aside>
      </div>
    </div>
  );
}
