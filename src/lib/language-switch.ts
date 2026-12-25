import { LOCALES, localeFromPath, type Locale } from "./locales";

function normalize(path: string): string {
  if (!path || path === "/") return "/";
  return path.endsWith("/") ? path : `${path}/`;
}

export function pageExists(locale: Locale, path: string, paths: string[]): boolean {
  const normalized = normalize(path);
  return paths.includes(`/${locale}${normalized === "/" ? "/" : normalized}`);
}

/** The path without its locale prefix: "/ms/faq/" -> "/faq/". */
export function stripLocale(pathname: string): string {
  const locale = localeFromPath(pathname);
  const rest = pathname.startsWith(`/${locale}`) ? pathname.slice(locale.length + 1) : pathname;
  return normalize(rest || "/");
}

/** Same path in another language, or the nearest hub that exists there. */
export function languageHref(pathname: string, target: Locale, paths: string[]): string {
  const rest = stripLocale(pathname);
  if (pageExists(target, rest, paths)) return `/${target}${rest === "/" ? "/" : rest}`;
  if (rest.startsWith("/guides/") && pageExists(target, "/guides/prices/", paths)) return `/${target}/guides/prices/`;
  const parts = rest.split("/").filter(Boolean);
  while (parts.length) {
    parts.pop();
    const hub = parts.length ? `/${parts.join("/")}/` : "/";
    if (pageExists(target, hub, paths)) return `/${target}${hub === "/" ? "/" : hub}`;
  }
  return `/${target}/`;
}

export type LanguageLink = { locale: Locale; label: string; short: string; lang: string; href: string; current: boolean };

/** One entry per locale, in registry order, for the language menu. */
export function languageLinks(pathname: string, paths: string[]): LanguageLink[] {
  const current = localeFromPath(pathname);
  return LOCALES.map((item) => ({
    locale: item.code,
    label: item.label,
    short: item.short,
    lang: item.htmlLang,
    href: item.code === current ? `/${current}${stripLocale(pathname)}` : languageHref(pathname, item.code, paths),
    current: item.code === current,
  }));
}
