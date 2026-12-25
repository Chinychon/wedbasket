import { localeFromPath, type Locale } from "./locales";

export type WhatsAppContext = "general" | "venue" | "package" | "guide" | "enquire";

const COPY = {
  en: {
    general: "Hi WedBasket, I'd like help comparing wedding prices in the Klang Valley.",
    venue: "Hi WedBasket, I'm looking at {subject} and I'd like help with this venue's published wedding price.",
    package: "Hi WedBasket, I'm looking at the {subject} package and I'd like help understanding what it includes.",
    guide: "Hi WedBasket, I'm reading {subject} and I'd like help comparing the published prices.",
    enquire: "Hi WedBasket, I'd like to ask about a wedding price on your site.",
  },
  zh: {
    general: "你好，婚篮。我想比较巴生谷的婚礼价格。",
    venue: "你好，婚篮。我在看{subject}，想了解这家场地公布的婚礼价格。",
    package: "你好，婚篮。我在看{subject}配套，想了解包含哪些项目。",
    guide: "你好，婚篮。我在读{subject}，想比较已公布的价格。",
    enquire: "你好，婚篮。我想询问网站上的婚礼价格。",
  },
  ms: {
    general: "Hai WedBasket, saya ingin bantuan membandingkan harga majlis perkahwinan di Lembah Klang.",
    venue: "Hai WedBasket, saya sedang melihat {subject} dan ingin bantuan tentang harga perkahwinan yang diterbitkan oleh tempat ini.",
    package: "Hai WedBasket, saya sedang melihat pakej {subject} dan ingin bantuan memahami apa yang termasuk.",
    guide: "Hai WedBasket, saya sedang membaca {subject} dan ingin bantuan membandingkan harga yang diterbitkan.",
    enquire: "Hai WedBasket, saya ingin bertanya tentang harga perkahwinan di laman anda.",
  },
} as const satisfies Record<Locale, Record<WhatsAppContext, string>>;

export function whatsappMessage(locale: Locale, context: WhatsAppContext, subject = ""): string {
  const template = COPY[locale][context];
  return template.replace("{subject}", subject).trim();
}

export function whatsappUrl(number: string, message: string): string {
  const digits = number.replace(/\D/g, "");
  if (!digits) return "";
  return message ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : `https://wa.me/${digits}`;
}

export function contextFromPath(pathname: string): { context: WhatsAppContext; subject: string; locale: Locale } {
  const locale = localeFromPath(pathname);
  const parts = pathname.split("/").filter(Boolean);
  if (parts[1] === "vendors" && parts[2]) return { context: "venue", subject: parts[2], locale };
  if (parts[1] === "packages" && parts[2]) return { context: "package", subject: parts[2], locale };
  if (parts[1] === "guides" || parts[1] === "prices") return { context: "guide", subject: parts[2] || parts[1], locale };
  if (parts[1] === "enquire") return { context: "enquire", subject: "", locale };
  return { context: "general", subject: "", locale };
}
