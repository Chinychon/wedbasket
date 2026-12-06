import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PriceBlock } from "@/components/site";
import { packagesFor, vendorBySlug } from "@/lib/catalog";
import { isLocale } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

const PAGES = {
  church: {
    en: ["Church venues", "No church fee has been copied from a parish or diocese page yet. WedBasket will not guess a donation or a hall charge."],
    zh: ["教堂场地", "还没有从堂区或教区页面抄到费用。婚篮不会估计奉献金或礼堂收费。"],
  },
  rom: {
    en: ["ROM and solemnisation", "A hotel solemnisation price is listed only when the venue prints one. Civil registry fees are not on file yet."],
    zh: ["注册与证婚", "只有场地自己印出的证婚价格才会列出。民事登记处的收费还没有入档。"],
  },
  "tea-ceremony": {
    en: ["Tea ceremony and gatekeeping", "No tea-ceremony package or gatekeeping set has a filed price yet."],
    zh: ["敬茶与拦门", "敬茶或拦门配套还没有已核实的价格。"],
  },
  "guo-da-li": {
    en: ["Guo da li", "Betrothal gift sets are a later category. Nothing is priced here yet."],
    zh: ["过大礼", "聘礼礼篮是后面的类别。这里还没有价格。"],
  },
  cars: {
    en: ["Wedding cars", "No car-hire sheet has been filed."],
    zh: ["婚车", "还没有收录租车价目。"],
  },
  gowns: {
    en: ["Gowns", "Gown hire that is bundled into a photo package stays on that studio’s page. Standalone gown shops are not priced yet."],
    zh: ["礼服", "含在摄影配套里的礼服仍写在摄影室页面。独立礼服店还没有标价。"],
  },
  planners: {
    en: ["Planners and musicians", "Christian planners and musicians are in the brief. No fee schedule has been filed."],
    zh: ["策划与乐手", "基督教婚礼策划和乐手在计划中。还没有收录收费表。"],
  },
} as const;

export function generateStaticParams() {
  return Object.keys(PAGES).flatMap((slug) => [
    { locale: "en", slug },
    { locale: "zh", slug },
  ]);
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const page = PAGES[slug as keyof typeof PAGES];
  if (!page) return {};
  const [title] = locale === "zh" ? page.zh : page.en;
  return { title: `${title} · WedBasket` };
}

export default async function Category({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: raw, slug } = await params;
  if (!isLocale(raw)) notFound();
  const page = PAGES[slug as keyof typeof PAGES];
  if (!page) notFound();
  const locale = raw as Locale;
  const [title, body] = locale === "zh" ? page.zh : page.en;
  const rom = slug === "rom" ? packagesFor("le-meridien-kuala-lumpur").filter((pkg) => pkg.tags.includes("rom")) : [];
  const vendor = vendorBySlug("le-meridien-kuala-lumpur");
  return (
    <div className="wrap page-hero">
      <p className="kicker">WedBasket</p>
      <h1>{title}</h1>
      <p style={{ maxWidth: "40rem" }}>{body}</p>
      {rom.map((pkg) => (
        <section className="package" key={pkg.id}>
          <h2>{vendor?.name}</h2>
          <PriceBlock pkg={pkg} locale={locale} />
          <p>{pkg.notes}</p>
          <Link href={`/${locale}/vendors/le-meridien-kuala-lumpur`}>{locale === "zh" ? "查看场地" : "Open the venue"}</Link>
        </section>
      ))}
      <p>
        <Link className="btn seal" href={`/${locale}/enquire`}>
          {locale === "zh" ? "先留下查询" : "Leave an enquiry"}
        </Link>
      </p>
    </div>
  );
}
