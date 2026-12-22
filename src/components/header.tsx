"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Mark, Wordmark } from "./site";
import { copy } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export function Header({ locale }: { locale: Locale }) {
  const pathname = usePathname() || `/${locale}`;
  const t = copy(locale);
  const rest = pathname.replace(/^\/(en|zh)(?=\/|$)/, "");
  const other: Locale = locale === "zh" ? "en" : "zh";
  const menu = useRef<HTMLDetailsElement>(null);

  // Close the mobile menu after navigating.
  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [pathname]);

  const links = t.nav.map(([label, href]) => {
    const target = `/${locale}${href}`;
    const current = pathname === target || pathname.startsWith(`${target}/`);
    return (
      <Link key={href} href={target} aria-current={current ? "page" : undefined}>
        {label}
      </Link>
    );
  });

  return (
    <header className="site-header">
      <Link className="brand" href={`/${locale}`} aria-label="WedBasket">
        <Mark />
        <Wordmark locale={locale} />
      </Link>
      <nav className="nav" aria-label={locale === "zh" ? "主导航" : "Primary"}>
        <div className="nav-links">{links}</div>
        <details className="menu" ref={menu}>
          <summary aria-label={t.menu}>
            <span className="burger" aria-hidden="true" />
            {t.menu}
          </summary>
          <div className="nav-links">{links}</div>
        </details>
        <Link className="lang" href={`/${other}${rest}`} hrefLang={other === "zh" ? "zh-Hans" : "en"} lang={other === "zh" ? "zh-Hans" : "en"}>
          {t.other}
        </Link>
      </nav>
    </header>
  );
}
