/**
 * Brand settings in one place.
 *
 * The Chinese name 婚篮 and the line 价格写在明处 were proposed when the site was
 * first built and have not been confirmed by the owner. Until ZH_NAME_CONFIRMED
 * is true, the Chinese site uses "WedBasket" as its name and the public pages
 * carry no "suggested name" notes. Flip it to true to use 婚篮 everywhere.
 */
export const ZH_NAME_CONFIRMED = false;

export const BRAND = {
  en: "WedBasket",
  zh: ZH_NAME_CONFIRMED ? "婚篮" : "WedBasket",
  zhAlternate: ZH_NAME_CONFIRMED ? "婚篮" : undefined,
} as const;

/** Site origin with no trailing slash. Set NEXT_PUBLIC_SITE_URL at build time. */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

/** Desk WhatsApp in international digits, or "" when not configured. */
export function deskWhatsApp(): string {
  return (process.env.NEXT_PUBLIC_WHATSAPP_E164 || "").replace(/\D/g, "");
}

export const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY || "";
export const POSTHOG_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";
