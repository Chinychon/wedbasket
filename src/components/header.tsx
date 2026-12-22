"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mark, Wordmark } from "./brand";
import { copy } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export function Header() {
  const pathname = usePathname() || "/en/";
  const locale: Locale = pathname.startsWith("/zh") ? "zh" : "en";
  const t = copy(locale);
  const rest = pathname.replace(/^\/(en|zh)/, "") || "/";
  const other = locale === "zh" ? "en" : "zh";
  return (
    <header className="site-header">
      <Link className="brand" href={`/${locale}/`}>
        <Mark />
        <Wordmark locale={locale} />
      </Link>
      <nav className="nav" aria-label="Primary">
        <div className="nav-links">
          {t.nav.map(([label, href]) => (
            <Link key={href} href={`/${locale}${href}`}>
              {label}
            </Link>
          ))}
        </div>
        <details className="menu">
          <summary>{locale === "zh" ? "目录" : "Menu"}</summary>
          <div className="nav-links">
            {t.nav.map(([label, href]) => (
              <Link key={href} href={`/${locale}${href}`}>
                {label}
              </Link>
            ))}
          </div>
        </details>
        <Link className="lang" href={`/${other}${rest.endsWith("/") ? rest : `${rest}/`}`}>
          {t.other}
        </Link>
      </nav>
    </header>
  );
}
