import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Essay, PriceBlock } from "@/components/site";
import { VendorCard } from "@/components/vendor-card";
import { cardFor } from "@/lib/listing";
import { insightGroups } from "@/components/directory";
import { essay } from "@/content/essays";
import { catalog } from "@/lib/catalog";
import { copy, isLocale } from "@/lib/i18n";
import { areaName } from "@/lib/areas";
import { money } from "@/lib/money";
import { pageMeta } from "@/lib/seo";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  const zh = locale === "zh";
  return pageMeta({
    locale: zh ? "zh" : "en",
    path: "/",
    title: zh ? "婚篮 WedBasket — 吉隆坡婚宴价格" : "WedBasket 婚篮 — wedding banquet prices in KL",
    description: zh
      ? "吉隆坡与巴生谷中式婚宴公开价格，附出处、网址与读取日期。"
      : "Sourced Chinese wedding banquet prices in Kuala Lumpur and the Klang Valley, with source URL and retrieval date.",
  });
}

export default async function Home({ params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const t = copy(locale);
  const data = catalog();
  const seen = new Set<string>();
  const featured = data.packages
    .filter((pkg) => pkg.unit === "per_table" && pkg.amount != null && !pkg.stale)
    .sort((a, b) => a.amount! - b.amount!)
    .filter((pkg) => {
      if (seen.has(pkg.vendorSlug)) return false;
      seen.add(pkg.vendorSlug);
      return true;
    })
    .slice(0, 6);
  const lead = featured[0];
  const leadVendor = data.vendors.find((vendor) => vendor.slug === lead?.vendorSlug);
  const groups = insightGroups().slice(0, 4);
  const top = groups[0]?.high || 1;

  return (
    <>
      <section className="hero">
        <Image className="hero-photo" src="/editorial/venue.jpg" alt="" fill priority sizes="100vw" />
        <div className="hero-shade" />
        <div className="hero-copy">
          <h1>{t.heroTitle}</h1>
          <p className="lede">{t.heroLede}</p>
          <div className="hero-actions">
            <Link className="btn solid" href={`/${locale}/banquets/`}>
              {t.compare}
            </Link>
            <Link className="btn ghost" href={`/${locale}/guides/prices/`}>
              {t.guide}
            </Link>
          </div>
        </div>
        {lead && leadVendor ? (
          <aside className="hero-card">
            <p className="meta">{t.sampleKicker}</p>
            <h2>{leadVendor.name}</h2>
            <PriceBlock pkg={lead} locale={locale} />
            <Link href={`/${locale}/vendors/${leadVendor.slug}/`}>{t.view}</Link>
          </aside>
        ) : null}
      </section>
      <section className="section">
        <div className="wrap ruled">
          <div className="section-head">
            <h2 className="section-title">{t.categories}</h2>
          </div>
          <div className="mosaic">
            <Link className="tile lead" href={`/${locale}/banquets/`}>
              <Image src="/editorial/tables.jpg" alt="" fill sizes="(min-width: 760px) 60vw, 100vw" priority />
              <span>
                <strong>{t.banquetTitle}</strong>
                <small>{t.banquetLede}</small>
              </span>
            </Link>
            <Link className="tile" href={`/${locale}/bridal/`}>
              <Image src="/editorial/gown.jpg" alt="" fill sizes="40vw" />
              <span>
                <strong>{t.bridalTitle}</strong>
                <small>{locale === "zh" ? "摄影室自己的价目" : "Studio prices, in their words"}</small>
              </span>
            </Link>
            <Link className="tile" href={`/${locale}/church/`}>
              <Image src="/editorial/church.jpg" alt="" fill sizes="40vw" />
              <span>
                <strong>{locale === "zh" ? "教堂婚礼" : "Church weddings"}</strong>
                <small>{locale === "zh" ? "教堂费用尚未找到出处" : "Church fees not yet sourced"}</small>
              </span>
            </Link>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap ruled">
          <div className="section-head">
            <h2 className="section-title">{t.how}</h2>
            <p>{t.howLede}</p>
          </div>
          <div className="steps">
            {t.steps.map(([title, body]) => (
              <article className="step" key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
          <Essay paragraphs={essay("home", locale)} />
        </div>
      </section>
      <section className="section">
        <div className="wrap ruled">
          <div className="section-head">
            <h2 className="section-title">{t.featured}</h2>
            <p>{t.featuredLede}</p>
          </div>
          <div className="cards">
            {featured.map((pkg) => {
              const vendor = data.vendors.find((item) => item.slug === pkg.vendorSlug);
              if (!vendor) return null;
              return (
                <VendorCard
                  key={pkg.id}
                  locale={locale}
                  name={vendor.name}
                  area={vendor.areaSlug}
                  price={cardFor(pkg)}
                  href={`/${locale}/vendors/${vendor.slug}/`}
                />
              );
            })}
          </div>
          <p>
            <Link href={`/${locale}/banquets/`}>{t.allBanquets}</Link>
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap ruled split">
          <div>
            <h2 className="section-title">{t.insights}</h2>
            <p>{t.insightsLede}</p>
            <Link className="btn line" href={`/${locale}/guides/prices/`}>
              {t.seeGuide}
            </Link>
          </div>
          <div className="bars">
            {groups.map((group) => (
              <div className="bar-row" key={`${group.area}-${group.basis}`}>
                <strong>
                  {areaName(group.area, locale)} · {group.basis} · {money(group.median)}
                </strong>
                <div className="bar">
                  <i style={{ width: `${Math.max(8, (group.median / top) * 100)}%` }} />
                </div>
                <span className="meta">
                  n={group.count} · {money(group.low)}–{money(group.high)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
