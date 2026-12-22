import Link from "next/link";
import type { Locale, PackagePrice } from "@/lib/types";
import { BRAND, ZH_NAME_CONFIRMED } from "@/lib/brand";
import { catalog } from "@/lib/catalog";
import { copy, formatDate } from "@/lib/i18n";
import { basisLabel, money, unitLabel } from "@/lib/money";
import { areaName } from "@/lib/areas";

export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M16 26h32M18 26c1 14 6 20 14 20s13-6 14-20" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M24 32h16M27 37h10" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function Wordmark({ locale }: { locale: Locale }) {
  if (locale === "zh" && ZH_NAME_CONFIRMED) {
    return (
      <span className="wordmark">
        <span className="zh-name">{BRAND.zh}</span>
        <small>WedBasket</small>
      </span>
    );
  }
  return (
    <span className="wordmark">
      <strong>
        <em>Wed</em>Basket
      </strong>
      <small>{locale === "zh" ? "公开婚宴价格" : "Published prices"}</small>
    </span>
  );
}

const PHOTOS = {
  venue: { w: 1920, h: 1240 },
  gown: { w: 1600, h: 2400 },
  church: { w: 1600, h: 1067 },
  couple: { w: 1600, h: 1067 },
  floral: { w: 1600, h: 1067 },
} as const;

export type PhotoName = keyof typeof PHOTOS;

/**
 * Editorial stock photo, pre-sized to WebP at 800 and 1600/1920 px
 * (public/editorial/*.webp). Workers has no Next image optimiser, so the
 * sizes are made once with scripts/optimise-images.py.
 */
export function Photo({
  name,
  sizes,
  className,
  priority,
}: {
  name: PhotoName;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  const { w, h } = PHOTOS[name];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={`/editorial/${name}-${w}.webp`}
      srcSet={`/editorial/${name}-800.webp 800w, /editorial/${name}-${w}.webp ${w}w`}
      sizes={sizes}
      width={w}
      height={h}
      alt=""
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
}

export function Footer({ locale }: { locale: Locale }) {
  const t = copy(locale);
  const data = catalog();
  const year = data.asOf.slice(0, 4);
  return (
    <footer className="site-footer">
      <div className="wrap foot-grid">
        <div className="foot-brand">
          <Wordmark locale={locale} />
          <p>{t.rights}</p>
          <p className="meta">
            {t.updated} {formatDate(data.asOf, locale)}
          </p>
        </div>
        <nav aria-label={t.guides}>
          <p className="kicker">{t.guides}</p>
          <ul className="foot-links">
            {t.nav.map(([label, href]) => (
              <li key={href}>
                <Link href={`/${locale}${href}`}>{label}</Link>
              </li>
            ))}
            <li>
              <Link href={`/${locale}/privacy`}>{t.privacy}</Link>
            </li>
          </ul>
        </nav>
        <div>
          <p className="kicker">Unsplash</p>
          <p>{t.footerNote}</p>
          <p className="credits">
            <a href="https://images.unsplash.com/photo-1519167758481-83f550bb49b3" rel="noreferrer">Ballroom</a>
            {" · "}
            <a href="https://images.unsplash.com/photo-1519741497674-611481863552" rel="noreferrer">Couple</a>
            {" · "}
            <a href="https://images.unsplash.com/photo-1594552072238-b8a33785b261" rel="noreferrer">Gown</a>
            {" · "}
            <a href="https://images.unsplash.com/photo-1438032005730-c779502df39b" rel="noreferrer">Church</a>
            {" · "}
            <a href="https://images.unsplash.com/photo-1520854221256-17451cc331bf" rel="noreferrer">Hands</a>
          </p>
        </div>
      </div>
      <div className="wrap foot-base">
        <span>© {year} WedBasket</span>
        <Link href={locale === "zh" ? "/en" : "/zh"} lang={locale === "zh" ? "en" : "zh-Hans"}>
          {t.other}
        </Link>
      </div>
    </footer>
  );
}

export function PriceBlock({ pkg, locale, compact }: { pkg: PackagePrice; locale: Locale; compact?: boolean }) {
  const t = copy(locale);
  if (pkg.amount == null) {
    return (
      <p className={compact ? "price compact" : "price"}>
        <strong className="on-request">{t.onRequest}</strong>
      </p>
    );
  }
  return (
    <p className={compact ? "price compact" : "price"}>
      {pkg.fromPrice ? <span className="kicker">{t.from}</span> : null}
      <strong>{money(pkg.amount)}</strong>
      <em>
        <span className="basis">{basisLabel(pkg.basis, locale)}</span> · {unitLabel(pkg.unit, locale)}
        {pkg.paxPerTable ? ` · ${t.tablesOf}` : ""}
      </em>
      {pkg.stale ? <span className="stale">{t.stale}</span> : null}
    </p>
  );
}

export function VendorCard({
  locale,
  name,
  area,
  pkg,
  href,
  count,
}: {
  locale: Locale;
  name: string;
  area: string;
  pkg: PackagePrice | null;
  href: string;
  count?: number;
}) {
  const t = copy(locale);
  return (
    <Link className={pkg?.amount != null ? "vendor-card rise" : "vendor-card rise muted-card"} href={href}>
      <header>
        <span className="meta area">{areaName(area, locale)}</span>
        <h2>{name}</h2>
      </header>
      {pkg ? (
        <PriceBlock pkg={pkg} locale={locale} compact />
      ) : (
        <p className="price compact">
          <strong className="on-request">{t.onRequest}</strong>
        </p>
      )}
      <footer>
        {pkg?.minTables ? (
          <span>
            {t.minTables} {pkg.minTables}
          </span>
        ) : null}
        {count && count > 1 ? (
          <span>
            {count} {t.packages}
          </span>
        ) : null}
        {pkg?.observedAt ? (
          <span>
            {t.observed} {formatDate(pkg.observedAt, locale)}
          </span>
        ) : null}
      </footer>
    </Link>
  );
}
