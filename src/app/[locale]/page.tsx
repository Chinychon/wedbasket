import Link from "next/link";
import type { Metadata } from "next";
import { catalog } from "@/lib/catalog";
import { copy, formatDate, isLocale } from "@/lib/i18n";
import { areaName } from "@/lib/areas";
import { notFound } from "next/navigation";
import { Photo, PriceBlock, VendorCard } from "@/components/site";
import { insightGroups } from "@/components/directory";
import { basisLabel, money } from "@/lib/money";
import { pageMetadata } from "@/lib/seo";
import type { Basis, Locale } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = raw === "zh" ? "zh" : "en";
  return pageMetadata({
    locale,
    path: "",
    absoluteTitle: true,
    title: locale === "zh" ? "吉隆坡婚宴价格一桌 · WedBasket" : "WedBasket · Wedding banquet prices per table in KL",
    description:
      locale === "zh"
        ? "吉隆坡与巴生谷中式婚宴每席公开价格，附观察日期与出处。净价与 ++ 分开列出。"
        : "Dated, sourced Chinese wedding banquet prices per table in Kuala Lumpur and the Klang Valley, in each hotel’s own terms.",
  });
}

export default async function Home({ params }: PageProps<"/[locale]">) {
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
  // One line per venue: its lowest current per-table price.
  const tickerSeen = new Set<string>();
  const ticker = data.packages
    .filter((pkg) => pkg.unit === "per_table" && pkg.amount != null && !pkg.stale)
    .sort((a, b) => a.amount! - b.amount!)
    .filter((pkg) => (tickerSeen.has(pkg.vendorSlug) ? false : (tickerSeen.add(pkg.vendorSlug), true)));
  const pricedVenues = new Set(data.packages.filter((pkg) => pkg.amount != null).map((pkg) => pkg.vendorSlug)).size;

  return (
    <>
      <section className="hero">
        <Photo className="hero-photo" name="venue" sizes="100vw" priority />
        <div className="hero-shade" />
        <div className="hero-copy">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1>{t.heroTitle}</h1>
          <p className="lede">{t.heroLede}</p>
          <dl className="hero-stats">
            <div>
              <dt>{t.venues}</dt>
              <dd>{pricedVenues}</dd>
            </div>
            <div>
              <dt>{t.priced}</dt>
              <dd>{data.packages.filter((pkg) => pkg.amount != null).length}</dd>
            </div>
            <div>
              <dt>{t.updated}</dt>
              <dd>{formatDate(data.asOf, locale)}</dd>
            </div>
          </dl>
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
              {t.observed} {formatDate(lead.observedAt, locale)}
            </p>
            <Link className="arrow-link" href={`/${locale}/vendors/${leadVendor.slug}`}>
              {t.view}
            </Link>
          </aside>
        ) : null}
      </section>
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...ticker, ...ticker].map((pkg, index) => {
            const vendor = data.vendors.find((item) => item.slug === pkg.vendorSlug);
            return (
              <span key={`${pkg.id}-${index}`}>
                {vendor?.name} <b>{money(pkg.amount ?? 0)}</b> <i>{basisLabel(pkg.basis, locale)}</i>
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
              <Photo name="venue" sizes="(min-width: 760px) 60vw, 100vw" />
              <span>
                <strong>{t.banquetTitle}</strong>
                <small>{t.banquetLede}</small>
              </span>
            </Link>
            <Link className="tile" href={`/${locale}/bridal`}>
              <Photo name="gown" sizes="(min-width: 760px) 40vw, 100vw" />
              <span>
                <strong>{t.bridalTitle}</strong>
                <small>{locale === "zh" ? "摄影室自己的价目" : "Studio prices, in their words"}</small>
              </span>
            </Link>
            <Link className="tile" href={`/${locale}/categories/church`}>
              <Photo name="church" sizes="(min-width: 760px) 40vw, 100vw" />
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
          <p className="section-foot">
            <Link className="btn line" href={`/${locale}/banquets`}>
              {t.allBanquets}
            </Link>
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
                  {areaName(group.area, locale)} · {basisLabel(group.basis as Basis, locale)}
                  <span className="bar-value">{money(group.median)}</span>
                </strong>
                <div className="bar">
                  <i style={{ width: `${Math.max(8, (group.median / top) * 100)}%` }} />
                </div>
                <span className="meta">
                  {t.medianLabel} · n={group.count} · {money(group.low)}–{money(group.high)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="closing">
        <Photo className="closing-photo" name="couple" sizes="100vw" />
        <div className="closing-shade" />
        <div className="wrap closing-copy">
          <p className="eyebrow">{t.enquireTitle}</p>
          <h2 className="section-title">{t.enquireLede}</h2>
          <div className="hero-actions">
            <Link className="btn solid" href={`/${locale}/enquire`}>
              {t.leaveEnquiry}
            </Link>
            <Link className="btn ghost" href={`/${locale}/banquets`}>
              {t.compare}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
