import { copy } from "./i18n";
import type { Locale } from "./locales";

/** Area slugs in display order, with the English name. Each locale's names live in its copy. */
export const AREAS: Record<string, string> = copy("en").areas;

export function areaName(slug: string, locale: Locale): string {
  return copy(locale).areas[slug] ?? slug;
}
