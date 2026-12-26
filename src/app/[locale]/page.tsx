import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Essay, PriceBlock } from "@/components/site";
import { VendorCard } from "@/components/vendor-card";
import { cardFor } from "@/lib/listing";
import { insightGroups } from "@/components/directory";
import { essay } from "@/content/essays";
import { catalog, isBanquetVenue } from "@/lib/catalog";
import { copy, isLocale } from "@/lib/i18n";
import { areaName } from "@/lib/areas";
import { basisLabel, money } from "@/lib/money";
import { pageMeta } from "@/lib/seo";
import type { Basis, Locale } from "@/lib/types";
import { tr } from "@/lib/localize";
import { asLocale } from "@/lib/locales";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">) {
  const { locale: rawLocale } = await params;
  const locale = asLocale(rawLocale);
  return pageMeta({
    locale,
    path: "/",
    title: tr(locale, "WedBasket 婚篮 — wedding banquet prices in KL", "婚篮 WedBasket — 吉隆坡婚宴价格"),
    description: tr(locale, "Sourced Chinese wedding banquet prices in Kuala Lumpur and the Klang Valley, with source URL and retrieval date.", "吉隆坡与巴生谷中式婚宴公开价格，附出处、网址与读取日期。"),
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
    .filter((pkg) => {
      if (pkg.unit !== "per_table" || pkg.amount == null || pkg.stale || pkg.secondary || pkg.provisional) return false;
      const vendor = data.vendors.find((item) => item.slug === pkg.vendorSlug);
      return Boolean(vendor && isBanquetVenue(vendor));
    })
    .sort((a, b) => a.amount! - b.amount!)
    .filter((pkg) => {
      if (seen.has(pkg.vendorSlug)) return false;
      seen.add(pkg.vendorSlug);
      return true;
    })
    .slice(0, 6);
  // One current nett and one current ++ table price, set side by side.
  const example = (basis: Basis, label: string) => {
    const pkg = data.packages
      .filter((item) => {
        if (item.unit !== "per_table" || item.basis !== basis || item.amount == null) return false;
        if (item.stale || item.secondary || item.provisional) return false;
        const vendor = data.vendors.find((entry) => entry.slug === item.vendorSlug);
        return Boolean(vendor && isBanquetVenue(vendor));
      })
      .sort((a, b) => a.amount! - b.amount!)[0];
    const vendor = pkg && data.vendors.find((entry) => entry.slug === pkg.vendorSlug);
    return pkg && vendor ? { pkg, vendor, label } : null;
  };
  const examples = [example("nett", t.nettCard), example("plus_plus", t.plusCard)].filter(
    (item): item is NonNullable<typeof item> => item !== null,
  );
  const groups = insightGroups().slice(0, 4);
  const top = groups[0]?.high || 1;

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <Image className="hero-photo" src="/editorial/venue.jpg" alt="" fill priority sizes="100vw" />
        <div className="hero-shade" />
        <h1 id="hero-title" className="hero-words">
          {t.heroWords.map((word, index) => (
            <span key={word} className={`hw hw${index + 1}`} style={{ animationDelay: `${120 + index * 140}ms` }}>
              {word}{" "}
            </span>
          ))}
        </h1>
        <Link className="hero-media" href={`/${locale}/banquets/`}>
          <Image src="/editorial/hands.jpg" alt="" fill sizes="(min-width: 760px) 36vw, 90vw" priority />
          <span className="hero-media-label">{t.compare} ▸</span>
        </Link>
        <p className="hero-lede">{t.heroLede}</p>
        <div className="hero-actions">
          <Link className="btn solid" href={`/${locale}/banquets/`}>
            {t.compare}
          </Link>
          <Link className="btn ghost" href={`/${locale}/guides/prices/`}>
            {t.guide}
          </Link>
        </div>
        <span className="scroll-cue" aria-hidden="true">
          {t.scroll}
        </span>
      </section>
      <section className="statement">
        <div className="wrap">
          <div className="statement-head reveal">
            <p className="kicker">{t.statementKicker}</p>
            <h2 className="section-title">{t.statementTitle}</h2>
            <p className="lede">{t.statementBody}</p>
          </div>
          <div className="compare-pair">
            {examples.map(({ pkg, vendor, label }) => (
              <aside className="hero-card reveal" key={pkg.id}>
                <p className="kicker">{label}</p>
                <h3>{vendor.name}</h3>
                <PriceBlock pkg={pkg} locale={locale} />
                <Link className="text-link" href={`/${locale}/vendors/${vendor.slug}/`}>
                  {t.view}
                </Link>
              </aside>
            ))}
          </div>
        </div>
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
                <small>{tr(locale, "Studio prices, in their words", "摄影室自己的价目")}</small>
              </span>
            </Link>
            <Link className="tile" href={`/${locale}/church/`}>
              <Image src="/editorial/church.jpg" alt="" fill sizes="40vw" />
              <span>
                <strong>{tr(locale, "Church weddings", "教堂婚礼")}</strong>
                <small>{tr(locale, "Church fees not yet sourced", "教堂费用尚未找到出处")}</small>
              </span>
            </Link>
          </div>
        </div>
      </section>
      <section className="section how">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker">{t.how}</p>
            <h2 className="section-title">{t.howLede}</h2>
          </div>
          <ol className="big-steps">
            {t.steps.map(([title, body], index) => (
              <li className="reveal" key={title}>
                <span className="step-no">{String(index + 1).padStart(2, "0")}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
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
                  {areaName(group.area, locale)} · {basisLabel(group.basis as Basis, locale)} · {money(group.median)}
                </strong>
                <div className="bar">
                  <i style={{ width: `${Math.max(8, (group.median / top) * 100)}%` }} />
                </div>
                <span className="meta">
                  {group.count === 1 ? tr(locale, "1 venue", "1 家") : tr(locale, "{count} venues", "{count} 家", { count: group.count })} · {money(group.low)}–{money(group.high)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="closing">
        <Image className="closing-photo" src="/editorial/tables.jpg" alt="" fill sizes="100vw" />
        <div className="closing-shade" />
        <div className="closing-copy">
          <p className="closing-words">
            {t.closing.map((word) => (
              <span key={word}>{word}</span>
            ))}
          </p>
          <Link className="btn solid" href={`/${locale}/banquets/`}>
            {t.compare}
          </Link>
        </div>
      </section>
      <section className="section home-notes">
        <div className="wrap">
          <Essay paragraphs={essay("home", locale)} />
        </div>
      </section>
    </>
  );
}
