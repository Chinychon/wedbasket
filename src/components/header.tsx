"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mark, Wordmark } from "./brand";
import { copy } from "@/lib/i18n";
import { languageLinks } from "@/lib/language-switch";
import { localeFromPath } from "@/lib/locales";

export function Header({ paths }: { paths: string[] }) {
  const pathname = usePathname() || "/en/";
  const locale = localeFromPath(pathname);
  const t = copy(locale);
  const languages = languageLinks(pathname, paths);
  const current = languages.find((item) => item.current);
  return (
    <header className="site-header">
      <Link className="brand" href={`/${locale}/`}>
        <Mark />
        <Wordmark locale={locale} />
      </Link>
      <nav className="nav" aria-label={t.primaryNav}>
        <div className="nav-links">
          {t.nav.map(([label, href]) => (
            <Link key={href} href={`/${locale}${href}`}>
              {label}
            </Link>
          ))}
        </div>
        <details className="menu">
          <summary>{t.menu}</summary>
          <div className="nav-links">
            {t.nav.map(([label, href]) => (
              <Link key={href} href={`/${locale}${href}`}>
                {label}
              </Link>
            ))}
          </div>
        </details>
        <details className="lang-menu" key={pathname}>
          <summary className="lang" aria-label={t.language}>
            {current?.short ?? t.lang}
          </summary>
          <ul>
            {languages.map((item) => (
              <li key={item.locale}>
                <Link href={item.href} lang={item.lang} hrefLang={item.lang} aria-current={item.current ? "page" : undefined}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </nav>
    </header>
  );
}
