import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { catalog } from "@/lib/catalog";
import { copy, isLocale } from "@/lib/i18n";
import { areaName } from "@/lib/areas";
import { notFound } from "next/navigation";
import { PriceBlock, VendorCard } from "@/components/site";
import { insightGroups, JsonLd } from "@/components/directory";
import { money } from "@/lib/money";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const zh = locale === "zh";
  return {
    title: zh ? "婚篮 WedBasket — 吉隆坡婚宴价格" : "WedBasket — wedding banquet prices per table in KL",
    description: zh
      ? "吉隆坡与巴生谷中式婚宴每席公开价格，附观察日期与出处。建议中文名：婚篮。"
      : "Dated, sourced Chinese wedding banquet prices per table in Kuala Lumpur and the Klang Valley.",
    alternates: { languages: { en: "/en", "zh-Hans": "/zh" } },
  };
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
  const ticker = data.packages.filter((pkg) => pkg.unit === "per_table" && pkg.amount != null).slice(0, 12);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "WedBasket",
          alternateName: "婚篮",
          description: t.heroLede,
          inLanguage: locale === "zh" ? "zh-Hans" : "en",
        }}
      />
      <section className="hero">
        <Image className="hero-photo" src="/editorial/venue.jpg" alt="" fill priority sizes="100vw" />
        <div className="hero-shade" />
        <div className="hero-copy">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1>{t.heroTitle}</h1>
          <p className="lede">{t.heroLede}</p>
          <div className="hero-actions">
            <Link className="btn solid" href={`/${locale}/banquets`}>
              {t.compare}
            </Link>
            <Link className="btn ghost" href={`/${locale}/guides/prices`}>
              {t.guide}
            </Link>
          </div>
        </div>
        {lead && leadVendor ? (
          <aside className="hero-card glass">
            <p className="kicker">{t.sampleKicker}</p>
            <h2>{leadVendor.name}</h2>
            <PriceBlock pkg={lead} locale={locale} />
            <p className="meta">
              {t.observed} {lead.observedAt}
            </p>
            <Link href={`/${locale}/vendors/${leadVendor.slug}`}>{t.view}</Link>
          </aside>
        ) : null}
      </section>
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...ticker, ...ticker].map((pkg, index) => {
            const vendor = data.vendors.find((item) => item.slug === pkg.vendorSlug);
            return (
              <span key={`${pkg.id}-${index}`}>
                {vendor?.name} · <b>{money(pkg.amount ?? 0)}</b>
              </span>
            );
          })}
        </div>
      </div>
      <section className="section">
        <div className="wrap">
          <div className="section-head rise">
            <p className="kicker">01</p>
            <h2 className="section-title">{t.categories}</h2>
          </div>
          <div className="mosaic">
            <Link className="tile lead" href={`/${locale}/banquets`}>
              <Image src="/editorial/venue.jpg" alt="" fill sizes="(min-width: 760px) 60vw, 100vw" />
              <span>
                <strong>{t.banquetTitle}</strong>
                <small>{t.banquetLede}</small>
              </span>
            </Link>
            <Link className="tile" href={`/${locale}/bridal`}>
              <Image src="/editorial/gown.jpg" alt="" fill sizes="40vw" />
              <span>
                <strong>{t.bridalTitle}</strong>
                <small>{locale === "zh" ? "摄影室自己的价目" : "Studio prices, in their words"}</small>
              </span>
            </Link>
            <Link className="tile" href={`/${locale}/categories/church`}>
              <Image src="/editorial/church.jpg" alt="" fill sizes="40vw" />
              <span>
                <strong>{locale === "zh" ? "教堂与仪式" : "Churches and rites"}</strong>
                <small>{locale === "zh" ? "费用核实前先空着" : "Fees stay blank until a source is filed"}</small>
              </span>
            </Link>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">02</p>
            <h2 className="section-title">{t.how}</h2>
            <p>{t.howLede}</p>
          </div>
          <div className="steps">
            {t.steps.map(([num, title, body]) => (
              <article className="step rise" key={num}>
                <b>{num}</b>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">03</p>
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
                  pkg={pkg}
                  href={`/${locale}/vendors/${vendor.slug}`}
                />
              );
            })}
          </div>
          <p>
            <Link href={`/${locale}/banquets`}>{t.allBanquets}</Link>
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap split">
          <div>
            <p className="kicker">04</p>
            <h2 className="section-title">{t.insights}</h2>
            <p>{t.insightsLede}</p>
            <Link className="btn line" href={`/${locale}/guides/prices`}>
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
      <section className="section">
        <div className="wrap split">
          <figure className="figure">
            <Image src="/editorial/couple.jpg" alt="" width={1400} height={900} />
            <figcaption>Unsplash. {t.footerNote}</figcaption>
          </figure>
          <figure className="figure">
            <Image src="/editorial/floral.jpg" alt="" width={1400} height={900} />
            <figcaption>Unsplash. {t.footerNote}</figcaption>
          </figure>
        </div>
      </section>
    </>
  );
}
