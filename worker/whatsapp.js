import { localeFromPath } from "../src/lib/locales.ts";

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
};

export const WHATSAPP_LABEL = { en: "Ask on WhatsApp", zh: "WhatsApp 查询", ms: "Tanya di WhatsApp" };

export function whatsappHref(number, pathname) {
  const digits = String(number || "").replace(/\D/g, "");
  if (!digits) return "";
  const locale = COPY[localeFromPath(pathname)] ? localeFromPath(pathname) : "en";
  const parts = pathname.split("/").filter(Boolean);
  let context = "general";
  let subject = "";
  if (parts[1] === "vendors" && parts[2]) {
    context = "venue";
    subject = parts[2];
  } else if (parts[1] === "packages" && parts[2]) {
    context = "package";
    subject = parts[2];
  } else if (parts[1] === "guides" || parts[1] === "prices") {
    context = "guide";
    subject = parts[2] || parts[1];
  } else if (parts[1] === "enquire") {
    context = "enquire";
  }
  const message = COPY[locale][context].replace("{subject}", subject);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
