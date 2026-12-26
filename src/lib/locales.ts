/**
 * The one list of languages the site is built in. Everything that needs a locale list
 * (static params, the sitemap, hreflang, html lang, the language menu, the thin-page
 * check, the worker) reads it from here.
 *
 * English and Chinese are the authored languages: copy and data carry an `en` and a `zh`
 * string. Every other locale is translated from the English string through its catalog in
 * src/content/translations/<code>.json (see src/lib/localize.ts).
 *
 * Plain data only, with no imports: the worker and the Node scripts import this file too.
 */

export type LocaleInfo = {
  /** URL prefix and the key used everywhere in code: /en/, /zh/, /ms/. */
  code: string;
  /** hreflang value in <link rel="alternate">. */
  hreflang: string;
  /** <html lang> and <div lang> value. */
  htmlLang: string;
  /** Open Graph og:locale. */
  ogLocale: string;
  /** Name of the language in that language, for the language menu. */
  label: string;
  /** Short label for the menu button. */
  short: string;
  dir: "ltr" | "rtl";
  /** Which font stack the pages need: "latin" uses the Latin fonts only. */
  fonts: "latin" | "cjk";
  /** Thin-page threshold for scripts/check-pages.mjs (tokens: words, or CJK characters). */
  minWords: number;
};

export const LOCALES = [
  { code: "en", hreflang: "en", htmlLang: "en", ogLocale: "en_MY", label: "English", short: "EN", dir: "ltr", fonts: "latin", minWords: 350 },
  { code: "zh", hreflang: "zh-Hans", htmlLang: "zh-Hans", ogLocale: "zh_CN", label: "中文", short: "中文", dir: "ltr", fonts: "cjk", minWords: 350 },
  { code: "ms", hreflang: "ms-MY", htmlLang: "ms-MY", ogLocale: "ms_MY", label: "Bahasa Melayu", short: "BM", dir: "ltr", fonts: "latin", minWords: 350 },
] as const satisfies readonly LocaleInfo[];

export type Locale = (typeof LOCALES)[number]["code"];

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_CODES: Locale[] = LOCALES.map((item) => item.code);

export function isLocale(value: string): value is Locale {
  return (LOCALE_CODES as string[]).includes(value);
}

export function localeInfo(code: Locale): LocaleInfo {
  return LOCALES.find((item) => item.code === code) ?? LOCALES[0];
}

/** The locale a path belongs to: "/ms/faq/" -> "ms". Paths outside a locale give the default. */
export function localeFromPath(pathname: string): Locale {
  const first = (pathname || "/").split("/")[1] ?? "";
  return isLocale(first) ? first : DEFAULT_LOCALE;
}

/** Pages built in some languages only. Every other page is built in every locale. */
export const ONLY_IN: Record<string, Locale[]> = {
  "/guides/jilongpo-hunyan-jiage/": ["zh"],
};

/** A route param as a locale; anything unknown becomes the default. */
export function asLocale(value: string): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}
