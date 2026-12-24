import type { Locale } from "./types";

function normalize(path: string): string {
  if (!path || path === "/") return "/";
  return path.endsWith("/") ? path : `${path}/`;
}

export function pageExists(locale: Locale, path: string, paths: string[]): boolean {
  const normalized = normalize(path);
  return paths.includes(`/${locale}${normalized === "/" ? "/" : normalized}`);
}

/** Same path in the other language, or the nearest hub that exists there. */
export function languageSwitchHref(pathname: string, paths: string[]): string {
  const locale: Locale = pathname.startsWith("/zh") ? "zh" : "en";
  const other: Locale = locale === "zh" ? "en" : "zh";
  const rest = normalize(pathname.replace(/^\/(en|zh)/, "") || "/");
  if (pageExists(other, rest, paths)) return `/${other}${rest === "/" ? "/" : rest}`;
  if (rest.startsWith("/guides/") && pageExists(other, "/guides/prices/", paths)) return `/${other}/guides/prices/`;
  const parts = rest.split("/").filter(Boolean);
  while (parts.length) {
    parts.pop();
    const hub = parts.length ? `/${parts.join("/")}/` : "/";
    if (pageExists(other, hub, paths)) return `/${other}${hub === "/" ? "/" : hub}`;
  }
  return `/${other}/`;
}
